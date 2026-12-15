# Little Presenters

Picture-story presentations that help children from about 3 to 5 years old get used to standing up and talking in front of people. It starts with the family at home on the TV.

The child doesn't read anything. **Each picture is the prompt.** On every slide the child says one short sentence about what's on the screen. A parent presents first as an example, then the child has a go.

## Presentations

| id | Title | Slides | Pictures |
|---|---|---|---|
| `trex` | My Favorite Dinosaur | 10 | Realistic, made with ChatGPT |
| `dolphin` | Dolphin, My Sea Friend | 10 | Realistic, made with ChatGPT |
| `humpback` | The Giant Humpback Whale | 10 | Realistic, made with ChatGPT |

## How to use it

**Run it** (from this folder):

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765 in Chrome. You can also double-click `index.html`, and it works without internet. In Claude Code, the `kids-presentations` entry in `.claude/launch.json` starts the same server.

**On the TV:** connect the laptop, open the site and press the **⛶ Full screen** button on the menu. Then pick a story. Full screen stays on while you go from the menu to a story and back, because the menu and the player are one page.

**Everything is a button, so you don't need the keyboard:**

| Button | What it does |
|---|---|
| ⌂ Menu (top left) | Back to the menu |
| › big round arrow (right) | Next slide. On the last slide it turns into 👏 for confetti and applause |
| ‹ big round arrow (left) | Previous slide |
| The dots (top) | Jump straight to that slide |
| ⛶ (top right) | Full screen on or off |
| Hear It Again (Practice) | Play the sentence again |

Clicking the picture also goes to the next slide. After 3 seconds without moving the mouse, the buttons fade so the picture stands out. Move the mouse or touch the screen and they come back.

**In full screen, no buttons show at all**, only the picture and its sentence, like a real presentation. Use the clicker, click the picture (next) or right-click (back). Press **Esc** to leave full screen and the buttons come back.

The keys still work too:

| Action | Keys |
|---|---|
| Next slide | Space, →, ↓, Enter, Page Down, click |
| Previous slide | ←, ↑, Page Up, Backspace, right-click |
| Full screen | F |
| Repeat the voice (Practice) | R |
| Menu | Esc or H |

A presentation clicker (laser pointer) works too, because it sends Page Down and Page Up.

The address of a story is `index.html#trex` (Show) or `index.html#trex/practice`. The old `present.html?id=trex` links still work and go there.

**Two modes:**
- **▶ Show** is the real presentation. Each picture fills the screen and the story sentence appears as a subtitle, with the key word highlighted.
- **Practice** works the same way, but a recorded child's voice (ElevenLabs "Veda Sky", a young girl) says each sentence, so it sounds like a child presenting and the child can copy it. Press "Hear it again" or **R** to repeat.

**The Practice voice** is made with the ElevenLabs CLI and saved as `audio/<id>/01.mp3`, `02.mp3` … (one per slide), so it plays without internet. To make or update it:

```bash
elevenlabs auth login
```

```bash
node tools/make-voices.mjs
```

The script only remakes slides whose words changed (it remembers them in `audio/<id>/texts.json`). Add a deck id to do one deck (`node tools/make-voices.mjs dolphin`), or `--force` to remake everything. Change the voice with `VOICE_ID=... node tools/make-voices.mjs`. If a slide has no file yet, the browser's built-in voice reads it instead.

**Sound effects:** a few slides play one short, quiet sound when they appear, only where the sentence is a sound: the T-Rex stomp, the dolphin's jump and squeak, the humpback's splash and song. They're in `audio/sfx/`, levelled to the same soft volume and played at 40%. In Practice, the voice waits until the sound ends. Add one to a slide with `sfx: "audio/sfx/<name>.mp3"`, but keep them rare so they stay fun and not annoying.

**Look:** the design follows Apple's current glass style: translucent glass buttons and captions floating over the pictures, SF-style line icons, iOS-style page dots, and press feedback on every button. It respects the system settings for reduced motion and reduced transparency.

On the last slide, each press of Next sets off confetti and applause. Both are drawn and synthesized in code.

## How a presentation is built

**The see-it rule:** everything a sentence says must be visible in its picture. If the sentence says "as big as a school bus", the bus is in the picture. If it says "drinks milk", you can see the milk. Sounds get a symbol, like music notes for a singing whale. The sentence still appears as a subtitle, but the picture alone has to tell it.

Every presentation follows the same 10-slide story:

1. **Hello:** "Hello! My name is…" A generic stage picture, so anyone can present.
2. **Meet it:** "This is T-Rex. T-Rex is my favorite!"
3. **Surprise:** "T-Rex is not a lizard. T-Rex is a **dinosaur**!"
4. **Size:** compared with something the child knows ("as big as a school bus").
5. **A body part:** compared with something the child knows ("teeth as big as bananas").
6. **A funny thing:** "**tiny arms**, it can't even touch its nose!"
7. **An action with a sound:** "**stomp, stomp, stomp**! And ROAR!"
8. **Where or when it lives:** "a **long, long time ago**."
9. **Where we can see it now:** "**bones** in the museum."
10. **Thanks:** "That's why I **love** T-Rex!" followed by "Thank you!", confetti and applause.

Most sentences start the same way ("T-Rex is… T-Rex has… T-Rex can…"), which gives the child a pattern to hold on to.

To make a new one, ask Claude to **make a new presentation about \<animal\>**. The project skill in [.claude/skills/new-kids-presentation](.claude/skills/new-kids-presentation/SKILL.md) walks through the whole process: story, image prompts, generating the pictures in your ChatGPT, saving them and adding the slides.

## Files

```
index.html               The menu and the slide player (#trex, #trex/practice)
present.html             Old address, forwards to index.html
data/presentations.js    ALL the content: every presentation, slide, sentence, picture
js/present.js            Menu, slides, buttons, keys, practice voice
js/scenes.js             Slide animation: camera, depth layers and the "surprise" (see below)
js/questions.js          The questions after the story
js/confetti.js           Confetti (canvas)
js/applause.js           Applause and cheer (Web Audio, no sound file)
css/style.css            Look and feel
images/common/           hello.jpg, thanks.jpg shared by every presentation
images/<id>/             Slide pictures for one presentation (JPG, 1920 px wide) + cover.jpg
images/<id>/layers/      Depth layers per picture: <name>-bg.jpg + <name>-fg.webp (tools/cutout.swift)
images/props/            Real things a slide compares with (banana.webp), cut out
images/originals/<id>/   Full-size PNGs as ChatGPT made them (kept, not used by the site)
audio/<id>/              Practice voice, one MP3 per slide + texts.json (made by tools/make-voices.mjs)
tools/make-voices.mjs    Makes the Practice voice with the ElevenLabs CLI (also the questions)
tools/cutout.swift       Cuts the animal out of a picture with Apple Vision, for the depth layers
audio/sfx/               The few slide sound effects (ElevenLabs sound effects)
```

Adding a presentation only touches `data/presentations.js`, `images/` and `audio/`. You don't need to change any code.

## Slide format

```js
{
  id: "trex",                       // used in the URL and the images folder
  title: "My Favorite Dinosaur",    // shown on the home card
  cover: "images/trex/cover.jpg",   // home card picture (900 px)
  color: "#e8742c",                 // accent colour for buttons and highlights
  slides: [
    { type: "hello",   image: "images/common/hello.jpg", text: "Hello! My name is…",
      say: "Today I will tell you about my **favorite dinosaur**!",
      voice: "Hello! My name is... ... Today I will tell you about my favorite dinosaur!" },
    { type: "picture", image: "images/trex/portrait.jpg", say: "This is **T-Rex**. T-Rex is my favorite!" },
    // …
    { type: "thanks",  image: "images/common/thanks.jpg", text: "Thank you!",
      say: "That's why I **love** T-Rex!", voice: "That's why I love T-Rex. Thank you!" }
  ]
}
```

- `say` is the subtitle. Wrap the key word in `**stars**` to highlight it.
- `voice` is optional. The Practice voice says it instead of `say`. Use `...` for a pause.
- `sfx` is optional: a short sound played once when the slide appears (or with the surprise, if the slide has one). Use it on one or two slides per deck at most.
- `scene` is optional: animation for a picture slide, see "Animation and questions". `gesture` on a hello or thanks slide shows a cue there too.
- If a picture is missing, the slide shows a "Picture coming soon" placeholder, so the story can be tested before the pictures exist.

## Animation and questions (T-Rex first)

Each picture slide can have a `scene`. It does three things:

1. **The camera glides in and settles**, then holds still while the child talks. The cut-out animal (`fg`) drifts a little more than the background (`bg`), which gives the photo depth.
2. **A surprise on the first Next press**, showing what the sentence names: the camera pulls back from the bus, a real banana lands next to a tooth, dots reach for the nose and stop short, the ground shakes three times and then ROAR, a path runs back to long ago, a museum light passes along the bones. The Next arrow glows yellow while a surprise is waiting. In Practice, the surprise happens when the voice reaches its `word`.
3. **A gesture cue** in the corner, a picture of what to do with your body: 👋 wave, 🙆 show how big, 😬 show your teeth, 🤏 tiny arms, 🦶 stomp.

After the thank-you slide, a `questions` slide lets grown-ups ask 3–4 questions. Every press steps along: the question with its picture as the hint, then the answer said back as a full sentence with a star, then back to the cards.

Animation rules, from research on 3–5 year olds (Takacs & Bus 2016; Lillard 2011; Cooney Center 2026; Mavilidi 2015; dialogic reading):
- Animate only what the sentence names. Use real things (a real banana, a real bus), never decoration like sparkles or bouncing frames.
- Move one thing at a time, with realistic motion: no magic and no morphing.
- The grown-up decides when the surprise comes. Nothing advances on a timer.
- Give every slide a body gesture: moving the body with the words helps children remember.
- Questions only at the end, 3–4 of them, easy first: finish the sentence, then "what", then "do it with me", then "why". Wait 5–10 seconds, then point at the picture as the hint. Praise what the child did ("You stomped so loud!").

```js
scene: {
  from: { x: 55, y: 48, s: 1.12 },   // camera start: focus point in % of the picture, zoom
  to:   { x: 50, y: 50, s: 1 },      // where it settles (default: whole picture)
  gesture: "😬",
  reveal: { kind: "prop", word: "bananas", cam: { x: 74, y: 58, s: 1.9 },
            src: "images/props/banana.webp", at: { x: 87, y: 60, w: 7.5, rot: 64 },
            rings: [{ x: 68.2, y: 58.5, r: 44 }] }
}
```

Surprise kinds: `camera` (move to `to`), `prop` (a cut-out thing arrives at `at`, then `rings`), `reach` (from `from` toward `to`, stopping at `stop`), `stomp` (`count` shakes, `dust` points, `roar` point), `timeline` (`now` → `then`), `sweep` (a light passes over the cut-out; `clip` limits it). Positions are % of the picture, so measure them on the picture with a grid.

Make the layers for a picture (macOS 14+, no installs):

```bash
swift tools/cutout.swift images/trex/teeth.jpg /tmp/cut     # prints each subject's box
cwebp -q 82 -alpha_q 90 /tmp/cut/teeth-fg.png -o images/trex/layers/teeth-fg.webp
sips -s format jpeg -s formatOptions 80 /tmp/cut/teeth-bg.jpg --out images/trex/layers/teeth-bg.jpg
```

A slide without layers still gets the camera move on the plain picture.

## Ideas for later

- A public website with all the presentations.
- More animals and dinosaurs: see the skill.
- The fallback emoji is always 🦖. A non-dinosaur deck could use its own emoji.
