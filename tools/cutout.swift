// Cut the subject(s) out of a picture with Apple's Vision framework (macOS 14+).
//
//   swift tools/cutout.swift <in.jpg> <out-dir> [max-width]
//
// Writes, for picture "teeth.jpg":
//   <out-dir>/teeth-fg.png   every subject on a transparent background (for parallax)
//   <out-dir>/teeth-bg.jpg   the picture with the subjects softly blurred away, so the
//                            foreground can drift over it without a sharp double edge
//   <out-dir>/teeth-<n>.png  each subject on its own (lizard and T-Rex separately)
//   prints JSON: each subject's box as fractions of the picture (x, y from top-left, w, h)
import Foundation
import Vision
import CoreImage
import CoreImage.CIFilterBuiltins
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
guard args.count >= 3 else { print("usage: cutout <in> <out-dir> [max-width]"); exit(1) }
let inURL = URL(fileURLWithPath: args[1])
let outDir = URL(fileURLWithPath: args[2], isDirectory: true)
let maxW = args.count > 3 ? Double(args[3])! : 1920
let name = inURL.deletingPathExtension().lastPathComponent
try? FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)

guard var image = CIImage(contentsOf: inURL) else { print("cannot read \(inURL.path)"); exit(1) }
if image.extent.width > maxW {
  let s = maxW / image.extent.width
  image = image.transformed(by: CGAffineTransform(scaleX: s, y: s))
}
let ctx = CIContext()
let cg = ctx.createCGImage(image, from: image.extent)!

let req = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(cgImage: cg)
try handler.perform([req])
guard let obs = req.results?.first else { print("{\"subjects\":[]}"); exit(0) }

func write(_ img: CIImage, _ url: URL, jpeg: Bool = false) {
  let space = CGColorSpace(name: CGColorSpace.sRGB)!
  if jpeg {
    try! ctx.writeJPEGRepresentation(of: img, to: url, colorSpace: space,
      options: [kCGImageDestinationLossyCompressionQuality as CIImageRepresentationOption: 0.82])
  } else {
    try! ctx.writePNGRepresentation(of: img, to: url, format: .RGBA8, colorSpace: space)
  }
}

func maskImage(_ set: IndexSet) -> CIImage {
  let buf = try! obs.generateScaledMaskForImage(forInstances: set, from: handler)
  return CIImage(cvPixelBuffer: buf)
}

let W = image.extent.width, H = image.extent.height
let clear = CIImage(color: .clear).cropped(to: image.extent)

// all subjects
let all = obs.allInstances
let mAll = maskImage(all)
write(image.applyingFilter("CIBlendWithMask", parameters: [
  kCIInputBackgroundImageKey: clear, kCIInputMaskImageKey: mAll]), outDir.appendingPathComponent("\(name)-fg.png"))

// background: subjects (grown a little) replaced by a heavy blur of the picture
let grown = mAll.applyingFilter("CIMorphologyMaximum", parameters: ["inputRadius": 18])
  .applyingFilter("CIGaussianBlur", parameters: ["inputRadius": 14]).cropped(to: image.extent)
let blurred = image.clampedToExtent().applyingFilter("CIGaussianBlur", parameters: ["inputRadius": 60]).cropped(to: image.extent)
write(blurred.applyingFilter("CIBlendWithMask", parameters: [
  kCIInputBackgroundImageKey: image, kCIInputMaskImageKey: grown]), outDir.appendingPathComponent("\(name)-bg.jpg"), jpeg: true)

// each subject on its own, with its box
var boxes: [String] = []
for i in all.sorted() {
  let m = maskImage(IndexSet(integer: i))
  write(image.applyingFilter("CIBlendWithMask", parameters: [
    kCIInputBackgroundImageKey: clear, kCIInputMaskImageKey: m]), outDir.appendingPathComponent("\(name)-\(i).png"))
  // bounding box of the mask (CoreImage's origin is bottom-left)
  let cgm = ctx.createCGImage(m, from: image.extent, format: .L8, colorSpace: CGColorSpaceCreateDeviceGray())!
  let data = cgm.dataProvider!.data! as Data
  let bpr = cgm.bytesPerRow, w = cgm.width, h = cgm.height
  var minX = w, minY = h, maxX = -1, maxY = -1, count = 0
  data.withUnsafeBytes { (p: UnsafeRawBufferPointer) in
    for y in Swift.stride(from: 0, to: h, by: 2) {
      for x in Swift.stride(from: 0, to: w, by: 2) where p[y * bpr + x] > 127 {
        count += 1
        if x < minX { minX = x }; if x > maxX { maxX = x }
        if y < minY { minY = y }; if y > maxY { maxY = y }
      }
    }
  }
  if maxX < 0 { continue }
  let f = { (v: Double) in String(format: "%.4f", v) }
  boxes.append("{\"n\":\(i),\"x\":\(f(Double(minX)/W)),\"y\":\(f(Double(minY)/H)),\"w\":\(f(Double(maxX-minX)/W)),\"h\":\(f(Double(maxY-minY)/H)),\"area\":\(f(Double(count*4)/(W*H)))}")
}
print("{\"image\":\"\(name)\",\"w\":\(Int(W)),\"h\":\(Int(H)),\"subjects\":[\(boxes.joined(separator: ","))]}")
