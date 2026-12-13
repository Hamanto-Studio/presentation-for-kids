#!/usr/bin/env node
// Make the Practice-mode voice for every slide with the ElevenLabs CLI.
//
//   node tools/make-voices.mjs            all presentations
//   node tools/make-voices.mjs dolphin    just one
//   node tools/make-voices.mjs --force    remake every file, even unchanged ones
//
// Writes audio/<id>/01.mp3, 02.mp3 ... (one per slide) and audio/<id>/texts.json,
// which remembers what each file says. A slide is only remade when its words
// changed, so re-running is cheap. Needs `elevenlabs auth login` once.
//
// Voice settings can be changed with environment variables:
//   VOICE_ID=...   MODEL_ID=...   SPEED=0.9
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VOICE_ID = process.env.VOICE_ID || "IR4Yywb88oVWHqzWLjAs"; // "Veda Sky": a bright young girl, like the children presenting
const MODEL_ID = process.env.MODEL_ID || "eleven_multilingual_v2";
const SPEED = process.env.SPEED || "0.9";

const args = process.argv.slice(2);
const force = args.includes("--force");
const only = args.filter(a => !a.startsWith("--"));

// Load data/presentations.js the same way the browser does.
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "data/presentations.js"), "utf8"), sandbox);
const decks = sandbox.window.PRESENTATIONS.filter(p => !only.length || only.includes(p.id));
if (!decks.length) { console.error("No presentation called: " + only.join(", ")); process.exit(1); }

// Same words the player used to read aloud: `voice`, or the sentence without ** marks.
const spoken = s => s.voice || (s.say || s.text || "").replace(/\*\*/g, "");
const fileName = n => String(n + 1).padStart(2, "0") + ".mp3";

let made = 0, kept = 0;
for (const deck of decks) {
  const dir = path.join(ROOT, "audio", deck.id);
  fs.mkdirSync(dir, { recursive: true });
  const listFile = path.join(dir, "texts.json");
  const old = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, "utf8")) : {};
  const now = {};

  deck.slides.forEach((slide, n) => {
    const name = fileName(n);
    const text = spoken(slide);
    now[name] = text;
    const out = path.join(dir, name);
    if (!force && old[name] === text && fs.existsSync(out)) { kept++; return; }

    process.stdout.write(`${deck.id}/${name}  "${text}" ... `);
    execFileSync("elevenlabs", [
      "text-to-speech", "convert",
      "--voice-id", VOICE_ID,
      "--model-id", MODEL_ID,
      "--text", text,
      "--voice-settings.speed", SPEED,
      "--voice-settings.stability", "0.6",
      "--voice-settings.similarity-boost", "0.75",
      "--output-format", "mp3_44100_128",
      "--quiet",
      "-o", out,
    ], { stdio: ["ignore", "inherit", "inherit"] });
    console.log("done");
    made++;
  });

  // Drop files for slides that no longer exist.
  for (const f of fs.readdirSync(dir)) {
    if (f.endsWith(".mp3") && !(f in now)) fs.rmSync(path.join(dir, f));
  }
  fs.writeFileSync(listFile, JSON.stringify(now, null, 2) + "\n");
}
console.log(`Made ${made} voice file(s), kept ${kept} unchanged.`);
