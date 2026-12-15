---
name: new-kids-presentation
description: Make a new picture-story presentation for the Little Presenters site (kids-presentations) about an animal or dinosaur, the same way the T-Rex deck "My Favorite Dinosaur" was made — write the 10-slide story for a 3–5 year old who cannot read yet (every idea must be visible in the picture), get it approved, generate realistic pictures in the user's own ChatGPT (in their Chrome), save and resize them, add the deck to data/presentations.js, make its Practice voice with the ElevenLabs CLI, and check it in the browser. Use when the user asks for a new presentation, deck, story or slides about an animal, dinosaur or other topic for the kids, or to redo pictures for an existing one.
---

# New kids presentation

The site helps children from about 3 to 5 years old get brave about talking in front of people. They can't read, so **the picture is the script**. Each slide has one picture and one short spoken sentence, and a parent presents first as an example. Keep that goal in mind for every choice: if a slide is hard to say from the picture alone, it's the wrong slide.

## The see-it rule (most important)

**Everything the sentence says must be visible in the picture.** The subtitle stays, but a child who can't read has to be able to "read" the sentence off the picture:
- **Every comparison object must be in the picture,** next to the animal at the same distance, so the sizes really match: "as big as a school bus" → the bus is there; "flippers as long as a car" → a car is there.
- **Every fact must be shown, not just named:** "drinks milk" → the baby feeding under its mama, with a little milk cloud; "breathes air, like us" → the animal and a person both breathing above the water, with fish below.
- **Sounds and actions you can't photograph get a picture symbol:** "sings songs" → music notes floating out of the whale. Symbols are fine; letters and words are not.
- **For size, prefer a straight-down aerial (drone) view with the two things side by side and parallel.** A boat further back looks smaller than it is and confuses the comparison.

Check this twice: once when you write the picture ideas in step 2, and again when you review each finished picture in step 3. The first dolphin and whale decks broke this rule on 6 of their 16 pictures (a car that wasn't there, a boat far away, milk you couldn't see, singing you couldn't see), and all 6 had to be made again.

The finished reference is the `trex` deck in `data/presentations.js`. Read it before starting, and read `README.md` for the file layout and slide format.

## 1. Agree on the topic

Ask only what isn't clear already (use AskUserQuestion, at most one round):
- **Which animal** (and the child's word for it, e.g. "T-Rex", not "Tyrannosaurus").
- **Language:** English unless told otherwise. The Practice voice comes from ElevenLabs (`tools/make-voices.mjs`, model `eleven_multilingual_v2`), which speaks many languages, but the voice should suit the language. The browser fallback voice in `js/present.js` is `en-US`, so say so for another language.
- **Picture style:** realistic documentary photos, like T-Rex, unless the user wants another style.

Pick an `id` (lowercase, dash-separated: `stegosaurus`, `blue-whale`) and an accent `color` that differs from existing decks (T-Rex is `#e8742c`; try greens, blues, purples).

## 2. Write the story and get it approved

Use the same 10-slide shape as T-Rex. Slides 1 and 10 reuse the shared stage pictures, so only 8 new pictures are needed.

| # | Beat | Pattern | T-Rex example |
|---|---|---|---|
| 1 | hello | "Today I will tell you about my **favorite \<group\>**!" | favorite dinosaur |
| 2 | meet it | "This is **X**. X is my favorite!" | portrait |
| 3 | surprise / what it is | "X is not a \<look-alike\>. X is a **\<real group\>**!" | not a lizard, a dinosaur |
| 4 | size | "X is very **big/small**. As big as a \<thing kids know\>!" | school bus |
| 5 | body part | "X has \<adj\> **\<part\>**. As \<adj\> as \<thing kids know\>!" | teeth like bananas |
| 6 | funny fact | "X has/can **\<funny thing\>**. \<funny consequence\>!" | tiny arms, can't touch its nose |
| 7 | action + sound | "X can **\<verb, verb, verb\>**! And \<SOUND\>!" | stomp… ROAR |
| 8 | where / when | "X lives/lived **\<place or long ago\>**." | long, long time ago |
| 9 | where we see it now | "Now we can see X **\<zoo / museum / ocean\>**." | bones in the museum |
| 10 | thanks | "That's why I **love** X!" then "Thank you!" | |

Rules for the sentences:
- **One idea per slide**, at most two very short sentences, words a 4-year-old already says.
- **Start most sentences with the animal's name** ("X is… X has… X can…"). The repeated pattern is what lets the child remember it.
- **One key word in `**stars**`** per slide. It gets highlighted, and it should be the thing you can *see* in the picture.
- **Compare with everyday things** (bus, banana, house, car, your hand), not numbers.
- **Make the facts true, but say them simply.** Gently fix mistakes like "dinosaurs are not animals" (they are; the T-Rex deck uses "not a lizard" instead). Check any fact you aren't sure of.
- **Keep it friendly:** no blood or hunting scenes, nothing scary. Slide 9 for an animal that's alive today can be a zoo, an aquarium or "in the ocean".
- Adapt beats when the animal needs it (e.g. a sea creature's "action" is swim/splash). Keep 10 slides unless the user asks otherwise.

In the picture idea column, name every object the sentence mentions (the bus, the car, the milk, the music notes), so the see-it rule is checked before anything is made.

Show the story as a table (#, picture idea, what the child says) and **wait for the user's OK or changes before making any pictures**. Pictures are slow to make, sentences are cheap to change.

## 3. Generate the pictures in the user's ChatGPT

The user wants their own ChatGPT to make the pictures, in **their Google Chrome**, where they're signed in. Use Claude in Chrome (`mcp__claude-in-chrome__*`; read the `anthropic-skills:chrome-browser` skill first). Open https://chatgpt.com in a new tab. If it shows a login page, ask the user to sign in; never type their login.

Make all pictures **in one new chat** so the animal looks the same in every picture. Send them one at a time and wait for each image to finish before sending the next.

First prompt (sets the style; adapt the animal and scene):

> Generate an image: A realistic, documentary-style photo of a friendly-looking \<ANIMAL\> \<SCENE FOR SLIDE 2\>. Mouth closed, calm, not scary, bright daylight, for a presentation for 3-year-olds who cannot read yet, so the picture must SHOW the whole idea. Wide landscape 16:9, no text in the image.

Every next prompt:

> Next image, same realistic documentary style, same friendly \<ANIMAL\>: \<SCENE\>. \<mood words: playful / calm / not scary\>. Wide landscape 16:9, no text.

Scene tips that worked for T-Rex:
- **Size:** put it next to the comparison object ("standing next to a yellow school bus in a sunny green meadow").
- **Body part:** close-up, with the comparison object in the picture if it helps ("calm smile-like way, not roaring, no blood").
- **Funny fact:** make the funny thing **easy to see** ("the arms should be easy to see, trying to reach a leaf it can't reach").
- **Action:** "one big foot lifted, a little dust kicking up, energetic and fun (not attacking)".
- **Now:** "a few small children and parents looking up at it in wonder (seen from behind, faces not visible)".
- Always: **no text** in the image, bright warm light, nothing scary, **16:9**.

Look at each result with a screenshot. Read the slide's sentence and point at each thing it names in the picture. If something is missing, too small or far away, or the picture is scary, ask ChatGPT for a fix in the same chat before moving on. Starting a fix prompt with "These are for 3-year-olds who can't read yet, so each picture must SHOW the whole idea" works well.

Pictures fill the screen and get cropped to fit. On a 16:9 TV you see the whole picture, but in a tall browser window the sides are cut off. Keep the animal and its comparison object close together near the middle.

Practical notes from making the dolphin and humpback decks:
- ChatGPT may open an announcement pop-up over the chat on first load, which swallows the first prompt. Close it, then type the prompt.
- One picture takes about 20–30 s. A single Chrome `javascript_tool` call times out at about 45 s, so poll in calls of 35 s or less. Send one prompt per batch, then wait.
- Don't count `<img>` tags to tell when a picture is done: the chat unloads pictures that scroll out of view. Instead, check that the stop button is gone, no "Creating image" text remains, and a loaded `main img` wider than 500 px comes after the text of the prompt you just sent (`compareDocumentPosition`). Keep the helper on `window`, and define it again after any navigation.
- Several near-identical "face" pictures (portrait, breathing, smiling) can come out of one chat. Give each prompt a clearly different pose or scene.
- ChatGPT's page markup changes: in December 2026 the user messages had no `data-message-author-role` and the send button had no `data-testid`. Find the prompt by its text (a TreeWalker over `main`), type into `.ProseMirror[contenteditable="true"]` with `execCommand('insertText')`, and press Return with the `computer` tool.
- A chat can silently stop answering (your message shows, no reply, no error), even after a reload. Don't resend in that chat: start a new chat, repeat the full first-prompt style plus the look of the animal, and carry on there.
- When downloading, name each picture by the prompt text that comes before it in the page, not by its position: the first picture may already be unloaded, which shifts every name by one.
- With many slides, it's quicker to make all the pictures, download them, and review 360 px thumbnails locally than to screenshot each one in the chat.

The hello and thanks stage pictures already exist in `images/common/` and are shared by every deck. Don't make new ones unless asked.

## 4. Save the pictures

Download straight from the ChatGPT page with the Chrome `javascript_tool`. The chat scrolls inside an inner element, so scroll it to load every image, then fetch each one as a blob and save it with a clear name. In the earlier session the final working approach was to scroll the chat, collect the `main img` elements wider than 500 px in page order, drop duplicates, then:

```js
const a = document.createElement('a');
a.href = URL.createObjectURL(blob);
a.download = 'kp-<id>-<slide-name>.png';
document.body.appendChild(a); a.click(); a.remove();
await new Promise(r => setTimeout(r, 800));   // pause between files
```

Name files after the slide: `portrait`, `not-a-<x>`, `huge`, `<part>`, `<funny>`, `<action>`, `long-ago` or `<place>`, `<now-place>`.

**Chrome blocks several downloads in a row from one page.** If only the first file arrives in `~/Downloads`, ask the user to click the blocked-download icon at the right end of Chrome's address bar and choose "Always allow https://chatgpt.com to download multiple files". That's their browser setting to change, not yours. Then download again. Afterwards, check `~/Downloads` for duplicates like `name (1).png` and delete those.

Then convert and file them (macOS `sips`, no installs needed):

```bash
ID=<id>; P=~/dev/kids-presentations/images
mkdir -p $P/$ID $P/originals/$ID
for f in ~/Downloads/kp-$ID-*.png; do
  n=$(basename "$f" .png); n=${n#kp-$ID-}
  sips -s format jpeg -s formatOptions 82 -Z 1920 "$f" --out $P/$ID/$n.jpg >/dev/null
  mv "$f" $P/originals/$ID/$n.png
done
sips -s format jpeg -s formatOptions 80 -Z 900 $P/originals/$ID/portrait.png --out $P/$ID/cover.jpg >/dev/null
ls -la $P/$ID
```

- Slide pictures: JPEG quality 82, longest side 1920 px, in `images/<id>/`.
- Home card: `cover.jpg`, quality 80, 900 px, made from the portrait.
- Full-size PNGs go in `images/originals/<id>/` (kept for re-cropping, not loaded by the site).

Check each saved picture really matches its slide: make 400 px copies in the scratchpad and look at them.

## 5. Add the deck

Append a block to `window.PRESENTATIONS` in `data/presentations.js`, copying the `trex` block's shape exactly:
- `hello` slide: `image: "images/common/hello.jpg"`, `text: "Hello! My name is…"`, `say` = the slide 1 sentence, and `voice` = `"Hello! My name is... ... " + the same sentence without stars`. The pause lets the child say their name in Practice mode.
- 8 `picture` slides: `image: "images/<id>/<name>.jpg"`, `say` with one `**key word**`.
- `thanks` slide: `image: "images/common/thanks.jpg"`, `text: "Thank you!"`, `say: "That's why I **love** X!"`, `voice: "That's why I love X. Thank you!"`.

Bump the `?v=` number on `data/presentations.js` in `index.html`, so a browser that cached the old file loads the new deck. (`present.html` is only an old address that forwards to `index.html#<id>`.)

No code changes are needed. If the topic isn't a dinosaur, the 🦖 fallback emoji in `js/present.js` will still show for missing pictures. Mention it, but don't change it unless asked.

## 5b. Make the Practice voice (ElevenLabs CLI)

Practice mode plays `audio/<id>/01.mp3` … `10.mp3`, one per slide, made from each slide's `voice` (or its `say` without the stars):

```bash
node tools/make-voices.mjs <id>
```

- The CLI is `elevenlabs` (npm `@elevenlabs/cli`). If it answers 401 / unauthorized, the sign-in has run out: ask the user to run `elevenlabs auth login` themselves (it opens their browser). Never sign in for them.
- The script only remakes slides whose words changed (`audio/<id>/texts.json` remembers them), so it's safe to re-run after editing sentences. `--force` remakes everything.
- Voice: a **child's voice**, because the presenters are children: the default in `tools/make-voices.mjs` is ElevenLabs "Veda Sky" (`IR4Yywb88oVWHqzWLjAs`), the user's choice. Use it for every deck so the children hear one familiar voice. `VOICE_ID` overrides it.
- A missing file isn't an error: the player falls back to the browser's own voice for that slide.

## 5c. Sound effects (optional, keep them rare)

Only for one or two slides whose sentence *is* a sound (stomp, splash, squeak, a song). Make a 2–3 s sound, level it, and add `sfx: "audio/sfx/<name>.mp3"` to the slide:

```bash
elevenlabs text-to-sound-effects convert --text "<gentle description>, no music" --duration-seconds 2.5 --prompt-influence 0.5 --quiet -o audio/sfx/<name>.mp3
```

```bash
ffmpeg -y -i audio/sfx/<name>.mp3 -af "loudnorm=I=-23:TP=-3:LRA=11,afade=t=out:st=2.1:d=0.4" -b:a 128k /tmp/x.mp3 && mv /tmp/x.mp3 audio/sfx/<name>.mp3
```

Describe it as gentle and friendly (never scary, no music). The player plays it once at 40% volume, and in Practice the voice waits for it.

## 5d. Animate it (scenes and questions)

The T-Rex deck is the reference: every picture slide has a `scene`, and a `questions` slide follows the thanks slide. Read README.md, "Animation and questions", for the format and the research rules. In short:
- Cut each picture into layers with `swift tools/cutout.swift` (Apple Vision; prints each subject's box), then `cwebp` the foreground into `images/<id>/layers/`.
- Measure positions on a gridded copy of each picture (ffmpeg `drawgrid` every 5%), then write `from`/`to` camera moves and one `reveal` that SHOWS what the sentence names, plus a `gesture` emoji.
- A comparison object that isn't in the picture (the banana) is a real photo made in ChatGPT "on a plain white background", cut out the same way, saved in `images/props/`.
- Write 3–4 questions, easy first (finish the sentence, what, do it with me, why). Each uses a slide picture as its hint, and its `answer` is the grown-up saying it back in a full sentence. `node tools/make-voices.mjs <id>` makes q1/a1… in the grown-up voice.
- Check every surprise in the browser with screenshots before and after the Next press: the rings must sit on the right spot.

## 6. Check it

Start the site with `preview_start {name: "kids-presentations"}` (from `.claude/launch.json`, serves port 8765). If the pane already had the home page open, reload it, because the cached `index.html` still points at the old `?v=`. Then:
1. The home page shows the new card with its cover next to T-Rex.
2. **Show:** press → through every slide. Each picture loads (no "Picture coming soon"), the subtitle has its highlighted word, and the dots move. On the last slide, Next fires confetti.
3. **Practice:** the "Hear it again" button is there, each slide requests `audio/<id>/NN.mp3` with no 404 (check the network list), and no console errors appear. The pane can't play sound out loud, so say that it wasn't heard; you can listen to one file with `afplay audio/<id>/02.mp3`.
4. **Buttons:** the 🏠 Menu button goes back to the menu, the big › and ‹ arrows move, and the arrow turns into 👏 on the last slide.
5. T-Rex still works.

Finish with a screenshot of the home page and one picture slide, the story table, and how to present it (open the site, press ⛶ Full screen on the menu, then pick the card).

## Worked example: the T-Rex prompts

These are the prompts actually sent for `trex`, in order, in one ChatGPT chat:

1. **huge:** a friendly-looking Tyrannosaurus rex standing next to a yellow school bus in a sunny green meadow, to show how HUGE the T-Rex is (much taller and as long as the bus). Mouth closed, calm, not scary.
2. **teeth:** close-up of the head showing its big sharp teeth, mouth slightly open in a calm smile-like way (not roaring, not scary, no blood), green jungle background.
3. **arms:** side view of the full T-Rex clearly showing its funny TINY short arms (the arms should be easy to see), maybe trying to reach a leaf it can't reach, playful and funny.
4. **long-ago:** wide prehistoric landscape, T-Rex walking peacefully in the distance, giant ferns, a volcano with a little smoke far away, a few flying pterosaurs, warm golden sunlight, calm and beautiful.
5. **hello (common):** a small, cozy children's stage with red velvet curtains opened, a warm golden spotlight on an empty spot, a microphone on a stand. Square 1:1, no people.
6. **thanks (common):** the same stage celebrating: confetti and streamers falling through the spotlight, a few balloons, a joyful "well done!" feeling. Square 1:1, no people.
7. **portrait:** front three-quarter view, standing proudly in a sunny green meadow like it's saying hello.
8. **lizard:** the T-Rex next to a small green lizard on a rock, both looking at each other in a friendly, funny way.
9. **stomp:** running and stomping across a sunny open plain, one big foot lifted, a little dust, energetic and fun (not attacking).
10. **museum:** a complete T-Rex skeleton in a bright modern natural history museum, a few small children and parents looking up in wonder (seen from behind, faces not visible).
