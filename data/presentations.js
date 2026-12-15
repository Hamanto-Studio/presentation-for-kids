/*
  All presentations live here.
  To add a new one: copy the T-Rex block, change the id/title/slides,
  and put its pictures in images/<id>/.

  Slide types:
    "hello"   – opening slide. The presenter says their own name.
    "picture" – one big picture + the story sentence as a subtitle.
    "thanks"  – closing slide. Next press = confetti + applause.

  "say"   – the story sentence shown as a subtitle. Wrap the key word in **stars**.
  "voice" – (optional) what Practice mode reads aloud, if different from "say".
*/
window.PRESENTATIONS = [
  {
    id: "trex",
    title: "My Favorite Dinosaur",
    cover: "images/trex/cover.jpg",
    color: "#e8742c",
    slides: [
      {
        type: "hello",
        image: "images/common/hello.jpg",
        text: "Hello! My name is…",
        say: "Today I will tell you about my **favorite dinosaur**!",
        voice: "Hello! My name is... ... Today I will tell you about my favorite dinosaur!",
        gesture: "👋"
      },
      {
        type: "picture",
        image: "images/trex/portrait.jpg",
        say: "This is **T-Rex**. T-Rex is my favorite!",
        scene: { from: { x: 52, y: 40, s: 1.18 }, gesture: "👉" }
      },
      {
        type: "picture",
        image: "images/trex/lizard.jpg",
        say: "T-Rex is not a lizard. T-Rex is a **dinosaur**!",
        // start on the little lizard... then pull back: it's a dinosaur!
        scene: {
          from: { x: 80, y: 62, s: 2.6 }, to: { x: 80, y: 62, s: 2.3 }, ms: 2200, gesture: "🙅",
          reveal: { kind: "camera", to: { x: 50, y: 50, s: 1 }, ms: 1900, word: "dinosaur" }
        }
      },
      {
        type: "picture",
        image: "images/trex/huge.jpg",
        say: "T-Rex is very **big**. As big as a school bus!",
        // close on the T-Rex... pull back and the school bus is right there beside it
        scene: {
          from: { x: 66, y: 30, s: 1.9 }, to: { x: 66, y: 32, s: 1.75 }, ms: 2200, gesture: "🙆",
          reveal: { kind: "camera", to: { x: 50, y: 50, s: 1 }, ms: 1900, word: "school bus" }
        }
      },
      {
        type: "picture",
        image: "images/trex/teeth.jpg",
        say: "T-Rex has big, sharp **teeth**. As big as bananas!",
        scene: {
          from: { x: 55, y: 48, s: 1.12 }, gesture: "😬",
          reveal: {
            kind: "prop", word: "bananas",
            cam: { x: 74, y: 58, s: 1.9 },
            src: "images/props/banana.webp",
            at: { x: 87, y: 60, w: 7.5, rot: 64 },         // standing up like a tooth, beside the front teeth
            rings: [{ x: 68.2, y: 58.5, r: 44 }, { x: 87, y: 60, r: 62 }]
          }
        }
      },
      {
        type: "picture",
        image: "images/trex/arms.jpg",
        say: "T-Rex has **tiny arms**. It can't even touch its nose!",
        scene: {
          from: { x: 62, y: 40, s: 1.15 }, to: { x: 64, y: 34, s: 1.35 }, gesture: "🤏",
          reveal: {
            kind: "reach", word: "touch",
            from: { x: 74.5, y: 30 }, to: { x: 80, y: 11 }, stop: 0.5, ring: 58
          }
        }
      },
      {
        type: "picture",
        image: "images/trex/stomp.jpg",
        say: "T-Rex can **stomp, stomp, stomp**! And ROAR!",
        sfx: "audio/sfx/trex-stomp.mp3",
        scene: {
          from: { x: 50, y: 55, s: 1.12 }, gesture: "🦶",
          reveal: {
            kind: "stomp", word: "stomp", count: 3, gap: 560,
            dust: [{ x: 26, y: 86 }, { x: 58, y: 80 }, { x: 26, y: 86 }],
            roar: { x: 83, y: 27 }
          }
        }
      },
      {
        type: "picture",
        image: "images/trex/long-ago.jpg",
        say: "T-Rex lived a **long, long time ago**.",
        scene: {
          from: { x: 42, y: 58, s: 1.3 }, to: { x: 50, y: 52, s: 1.04 }, ms: 2600, gesture: "👈",
          reveal: { kind: "timeline", word: "long", now: "🧒", then: "🦖" }
        }
      },
      {
        type: "picture",
        image: "images/trex/museum.jpg",
        say: "Now we can only see T-Rex **bones** in the museum.",
        // look up from the children to the skeleton, like they do
        scene: {
          from: { x: 50, y: 82, s: 1.5 }, to: { x: 50, y: 50, s: 1 }, ms: 2800, gesture: "👀",
          reveal: { kind: "sweep", word: "bones", clip: "inset(0 0 40% 0)", ms: 2600 }
        }
      },
      {
        type: "thanks",
        image: "images/common/thanks.jpg",
        text: "Thank you!",
        say: "That's why I **love** T-Rex!",
        voice: "That's why I love T-Rex. Thank you!",
        gesture: "🙇"
      },
      {
        // Grown-ups ask, the child answers. Easy first: finish the sentence, what, do it, why.
        type: "questions",
        title: "Questions?",
        questions: [
          { image: "images/trex/huge.jpg", ask: "T-Rex is as big as a school…?", answer: "Yes! As big as a school **bus**!" },
          { image: "images/trex/teeth.jpg", ask: "What is as big as T-Rex's teeth?", answer: "**Bananas!** Big, sharp teeth." },
          { image: "images/trex/stomp.jpg", ask: "Can you stomp and roar like T-Rex?", answer: "Stomp, stomp, stomp… **ROAR!**" },
          { image: "images/trex/portrait.jpg", ask: "Why is T-Rex your favorite?", answer: "Thank you for **telling us**!" }
        ]
      }
    ]
  },
  {
    id: "dolphin",
    title: "Dolphin, My Sea Friend",
    cover: "images/dolphin/cover.jpg",
    color: "#1e8fd6",
    slides: [
      {
        type: "hello",
        image: "images/common/hello.jpg",
        text: "Hello! My name is…",
        say: "Today I will tell you about my **favorite sea animal**!",
        voice: "Hello! My name is... ... Today I will tell you about my favorite sea animal!"
      },
      {
        type: "picture",
        image: "images/dolphin/portrait.jpg",
        say: "This is a **dolphin**. Dolphins are my favorite!"
      },
      {
        type: "picture",
        image: "images/dolphin/breathe-together.jpg",
        say: "Dolphins are not fish. They breathe **air**, like us!"
      },
      {
        type: "picture",
        image: "images/dolphin/boat-aerial.jpg",
        say: "Dolphins are **big**. As long as a little boat!"
      },
      {
        type: "picture",
        image: "images/dolphin/blowhole.jpg",
        say: "Dolphins have a **blowhole**. It's a nose on top of the head!"
      },
      {
        type: "picture",
        image: "images/dolphin/smile.jpg",
        say: "Dolphins look like they always **smile**!"
      },
      {
        type: "picture",
        image: "images/dolphin/jump.jpg",
        say: "Dolphins can **jump, jump, jump**! And click, click, squeak!",
        sfx: "audio/sfx/dolphin-jump.mp3"
      },
      {
        type: "picture",
        image: "images/dolphin/family.jpg",
        say: "Dolphins live in the big blue **ocean** with their family."
      },
      {
        type: "picture",
        image: "images/dolphin/watching.jpg",
        say: "We can see dolphins from a **boat** at sea!"
      },
      {
        type: "thanks",
        image: "images/common/thanks.jpg",
        text: "Thank you!",
        say: "That's why I **love** dolphins!",
        voice: "That's why I love dolphins. Thank you!"
      }
    ]
  },
  {
    id: "humpback",
    title: "The Giant Humpback Whale",
    cover: "images/humpback/cover.jpg",
    color: "#4f5bd5",
    slides: [
      {
        type: "hello",
        image: "images/common/hello.jpg",
        text: "Hello! My name is…",
        say: "Today I will tell you about my **favorite sea animal**!",
        voice: "Hello! My name is... ... Today I will tell you about my favorite sea animal!"
      },
      {
        type: "picture",
        image: "images/humpback/portrait.jpg",
        say: "This is a **humpback whale**. Humpbacks are my favorite!"
      },
      {
        type: "picture",
        image: "images/humpback/milk.jpg",
        say: "Humpbacks are not fish. Baby humpbacks drink **milk** from their mama!"
      },
      {
        type: "picture",
        image: "images/humpback/boat-aerial.jpg",
        say: "Humpbacks are **huge**. Much bigger than a boat!"
      },
      {
        type: "picture",
        image: "images/humpback/flipper-car.jpg",
        say: "Humpbacks have very long **flippers**. As long as a car!"
      },
      {
        type: "picture",
        image: "images/humpback/tiny-food.jpg",
        say: "Humpbacks are huge, but they eat **tiny** food!"
      },
      {
        type: "picture",
        image: "images/humpback/splash.jpg",
        say: "Humpbacks can **jump** and **splash**! SPLASH!",
        sfx: "audio/sfx/whale-splash.mp3"
      },
      {
        type: "picture",
        image: "images/humpback/sing-notes.jpg",
        say: "Humpbacks **sing** songs in the deep blue sea. Ooo-ooo!",
        sfx: "audio/sfx/whale-song.mp3"
      },
      {
        type: "picture",
        image: "images/humpback/tail.jpg",
        say: "We can see humpbacks from a **boat**. Look, a tail!"
      },
      {
        type: "thanks",
        image: "images/common/thanks.jpg",
        text: "Thank you!",
        say: "That's why I **love** humpbacks!",
        voice: "That's why I love humpbacks. Thank you!"
      }
    ]
  },
  {
    id: "cat",
    title: "My Favorite Pet",
    cover: "images/cat/cover.jpg",
    color: "#d94f8a",
    slides: [
      {
        type: "hello",
        image: "images/common/hello.jpg",
        text: "Hello! My name is…",
        say: "Today I will tell you about my **favorite pet**!",
        voice: "Hello! My name is... ... Today I will tell you about my favorite pet!"
      },
      { type: "picture", image: "images/cat/portrait.jpg", say: "This is a **cat**. Cats are my favorite!" },
      { type: "picture", image: "images/cat/lion.jpg", say: "A cat is like a little **lion**!" },
      { type: "picture", image: "images/cat/box.jpg", say: "Cats are **small**. They can fit in a box!" },
      { type: "picture", image: "images/cat/paws.jpg", say: "Cats have soft **paws** with pink toe beans!" },
      { type: "picture", image: "images/cat/sleep.jpg", say: "Cats **sleep** a lot. All day long!" },
      {
        type: "picture",
        image: "images/cat/jump.jpg",
        say: "Cats can **jump, jump, jump**! And purr, purr, meow!",
        sfx: "audio/sfx/cat-meow.mp3"
      },
      { type: "picture", image: "images/cat/play.jpg", say: "Cats love to **play** with a ball of yarn!" },
      { type: "picture", image: "images/cat/home.jpg", say: "Cats live in our **home**. We pet them gently!" },
      {
        type: "thanks",
        image: "images/common/thanks.jpg",
        text: "Thank you!",
        say: "That's why I **love** cats!",
        voice: "That's why I love cats. Thank you!"
      }
    ]
  },
  {
    id: "unicorn",
    title: "My Magic Unicorn",
    cover: "images/unicorn/cover.jpg",
    color: "#9b5de5",
    slides: [
      {
        type: "hello",
        image: "images/common/hello.jpg",
        text: "Hello! My name is…",
        say: "Today I will tell you about my **favorite magic animal**!",
        voice: "Hello! My name is... ... Today I will tell you about my favorite magic animal!"
      },
      { type: "picture", image: "images/unicorn/portrait.jpg", say: "This is a **unicorn**. Unicorns are my favorite!" },
      { type: "picture", image: "images/unicorn/horse.jpg", say: "A unicorn looks like a horse. But it has a **horn**!" },
      { type: "picture", image: "images/unicorn/rainbow.jpg", say: "A unicorn has a **rainbow** mane. Red, yellow, blue!" },
      { type: "picture", image: "images/unicorn/foal.jpg", say: "A unicorn has a baby, a little **foal**!" },
      { type: "picture", image: "images/unicorn/sparkles.jpg", say: "A unicorn's horn makes **sparkles**. Twinkle, twinkle!" },
      {
        type: "picture",
        image: "images/unicorn/gallop.jpg",
        say: "A unicorn can **gallop, gallop, gallop**! And neigh!",
        sfx: "audio/sfx/unicorn-gallop.mp3"
      },
      { type: "picture", image: "images/unicorn/forest.jpg", say: "In stories, unicorns live in a **magic forest**." },
      { type: "picture", image: "images/unicorn/toys.jpg", say: "Unicorns are **pretend**. We find them in books and toys!" },
      {
        type: "thanks",
        image: "images/common/thanks.jpg",
        text: "Thank you!",
        say: "That's why I **love** unicorns!",
        voice: "That's why I love unicorns. Thank you!"
      }
    ]
  }
];
