// Menu + slide player on one page (index.html).
// Address: index.html               -> menu
//          index.html#trex          -> show the T-Rex story
//          index.html#trex/practice -> practice mode (reads each slide aloud)
(function () {
  const menuEl = document.getElementById("menu");
  const stageEl = document.getElementById("stage");
  const shelf = document.getElementById("shelf");
  const dotsEl = document.getElementById("dots");
  const nextBtn = document.getElementById("btn-next");
  const backBtn = document.getElementById("btn-back");
  const replayBtn = document.getElementById("btn-replay");
  let slideEl = document.getElementById("slide");

  let pres = null;      // the story being shown, or null on the menu
  let practice = false;
  let index = 0;
  let ctrl = null;      // the current slide's scene or questions, if it has one
  let cheered = false;  // the thank-you slide has had its applause

  // ---------- Menu ----------
  function link(p, mode) { return "#" + encodeURIComponent(p.id) + (mode ? "/" + mode : ""); }

  for (const p of window.PRESENTATIONS) {
    const card = document.createElement("div");
    card.className = "card";
    card.style.setProperty("--accent", p.color || "#e8742c");
    card.innerHTML = `
      <a href="${link(p)}" class="card-img" tabindex="-1" aria-hidden="true"><img src="${p.cover}" alt=""></a>
      <div class="card-panel">
        <div class="card-title"></div>
        <div class="card-actions">
          <a class="show" href="${link(p)}"><svg class="icon"><use href="#i-play"/></svg>Show</a>
          <a class="practice-btn glass" href="${link(p, "practice")}"><svg class="icon"><use href="#i-speaker"/></svg>Practice</a>
        </div>
      </div>`;
    card.querySelector(".card-title").textContent = p.title;
    const cover = card.querySelector("img");
    cover.onerror = () => cover.replaceWith(Object.assign(document.createElement("span"), { className: "card-fallback", textContent: "🦖" }));
    shelf.appendChild(card);
  }

  // ---------- Full screen ----------
  const root = document.documentElement;
  const isFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function toggleFullscreen() {
    if (!isFullscreen()) (root.requestFullscreen || root.webkitRequestFullscreen)?.call(root);
    else (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
  }
  // In full screen the page gets the "is-fullscreen" class, and the CSS hides
  // every button: presenting shows only the picture and its sentence.
  function updateFullscreenButtons() {
    const on = isFullscreen();
    root.classList.toggle("is-fullscreen", on);
    document.querySelectorAll(".fs-btn").forEach(b => {
      b.setAttribute("aria-label", on ? "Exit full screen" : "Full screen");
      b.title = on ? "Exit full screen" : "Full screen";
      const label = b.querySelector(".fs-label");
      if (label) label.textContent = on ? "Exit Full Screen" : "Full Screen";
      b.querySelector(".fs-use")?.setAttribute("href", on ? "#i-shrink" : "#i-expand");
    });
  }
  document.querySelectorAll(".fs-btn").forEach(b =>
    b.addEventListener("click", e => { e.stopPropagation(); toggleFullscreen(); }));
  document.addEventListener("fullscreenchange", updateFullscreenButtons);
  document.addEventListener("webkitfullscreenchange", updateFullscreenButtons);
  updateFullscreenButtons();

  // ---------- Practice voice ----------
  const hasVoice = "speechSynthesis" in window;
  let voice = null;
  function pickVoice() {
    const vs = speechSynthesis.getVoices().filter(v => v.lang.startsWith("en"));
    const prefer = ["Samantha", "Karen", "Moira", "Google US English", "Allison", "Ava"];
    voice = prefer.map(n => vs.find(v => v.name.includes(n))).find(Boolean) || vs[0] || null;
  }
  if (hasVoice) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }
  const plain = text => text.replace(/\*\*/g, "");

  // The voice is a recorded ElevenLabs file: audio/<id>/01.mp3, 02.mp3 ...
  // (made by tools/make-voices.mjs). If a file is missing, the browser's own
  // voice reads the sentence instead, so Practice always says something.
  const clip = new Audio();
  clip.preload = "auto";
  const audioFile = n => `audio/${pres.id}/${String(n + 1).padStart(2, "0")}.mp3`;

  function speakWithBrowser(s, onStart) {
    if (!hasVoice) return;
    const u = new SpeechSynthesisUtterance(s.voice || plain(s.say || s.text || ""));
    if (onStart) u.onstart = onStart;
    if (voice) u.voice = voice;
    u.lang = "en-US";
    u.rate = 0.85;
    u.pitch = 1.1;
    speechSynthesis.speak(u);
  }

  // In Practice the surprise happens when the voice reaches its word
  // ("...as big as BANANAS"): the same moment the presenter would press Next.
  function syncReveal(text, getProgress, n) {
    const c = ctrl;
    if (!c || !c.pending || !c.word) return;
    const at = Math.max(0, text.toLowerCase().indexOf(c.word.toLowerCase())) / Math.max(1, text.length);
    const tick = () => {
      if (!pres || index !== n || ctrl !== c || !c.pending) return;
      if (getProgress() >= at) revealNow();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // what: { src, text } for a question or answer; nothing = the current slide
  function speak(what) {
    if (!pres || !practice) return;
    hush();
    const n = index, s = what ? { voice: what.text } : pres.slides[n];
    const text = s.voice || plain(s.say || s.text || "");
    let fellBack = false;
    const fallback = () => {
      if (fellBack || !pres || index !== n) return;
      fellBack = true;
      const t0 = performance.now(), est = text.length * 75;   // about how long the browser voice takes
      speakWithBrowser(s, () => { if (!what) syncReveal(text, () => (performance.now() - t0) / est, n); });
    };
    clip.onerror = fallback;
    clip.src = what ? what.src : audioFile(n);
    clip.onplaying = () => { if (!what) syncReveal(text, () => clip.currentTime / (clip.duration || 1), n); };
    clip.play().catch(err => {
      // NotAllowedError = the browser wants a tap first; AbortError = we moved on.
      if (err.name !== "NotAllowedError" && err.name !== "AbortError") fallback();
    });
  }
  function hush() {
    clip.pause();
    if (hasVoice) speechSynthesis.cancel();
  }

  // ---------- Sound effects ----------
  // A few slides have a short, quiet sound (slide field `sfx`), played once
  // when the slide appears: a splash, a whale song. Never on a loop.
  const sfx = new Audio();
  sfx.volume = 0.4;
  let sfxDone = Promise.resolve();
  function playSfx(src) {
    sfx.pause();
    sfx.src = src;
    sfxDone = new Promise(resolve => {
      const finish = () => { clearTimeout(t); resolve(); };
      const t = setTimeout(finish, 4000);          // never hold the voice back for long
      sfx.onended = sfx.onerror = sfx.onpause = finish;
      sfx.play().catch(finish);
    });
    return sfxDone;
  }
  function stopSfx() { sfx.pause(); }

  // ---------- Slides ----------
  // "T-Rex is a **dinosaur**!" -> T-Rex is a <strong>dinosaur</strong>!
  function sayHTML(text) {
    const esc = text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    return esc.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  }

  function missing(src) {
    const d = document.createElement("div");
    d.className = "missing";
    d.innerHTML = `<div class="emoji">🦖</div><div>Picture coming soon</div><code></code>`;
    d.querySelector("code").textContent = src;
    return d;
  }

  function img(src, cls) {
    const i = document.createElement("img");
    i.src = src;
    i.className = cls;
    i.alt = "";
    i.draggable = false;
    return i;
  }

  function render() {
    const s = pres.slides[index];
    const fresh = slideEl.cloneNode(false); // restart the entrance animation
    fresh.className = "slide";              // drop card-slide left over from hello/thanks
    slideEl.replaceWith(fresh);
    slideEl = fresh;
    stageEl.classList.toggle("light", s.type !== "picture");

    ctrl = null;
    cheered = false;
    if (s.type === "picture" && s.scene && window.Scenes) {
      ctrl = window.Scenes.build(s, pres.id, fresh);
      const sub = document.createElement("p");
      sub.className = "subtitle";
      sub.innerHTML = sayHTML(s.say || "");
      fresh.appendChild(sub);
      ctrl.intro();
    } else if (s.type === "questions" && window.Questions) {
      stageEl.classList.remove("light");
      ctrl = window.Questions.build(s, fresh, {
        ask: (n, q) => speak({ src: `audio/${pres.id}/q${n + 1}.mp3`, text: q.ask }),
        answer: (n, q) => speak({ src: `audio/${pres.id}/a${n + 1}.mp3`, text: plain(q.answer) }),
        hush,
        light: on => stageEl.classList.toggle("light", on),
        state: all => { nextBtn.classList.toggle("clap", all); },
        cheer: () => { window.Confetti.burst(); window.Applause.play(); },
      });
      ctrl.intro();
    } else if (s.type === "picture") {
      const i = img(s.image, "bg");
      i.onerror = () => i.replaceWith(missing(s.image));
      fresh.appendChild(i);
      if (s.say) {
        const sub = document.createElement("p");
        sub.className = "subtitle";
        sub.innerHTML = sayHTML(s.say);
        fresh.appendChild(sub);
      }
    } else {
      fresh.classList.add("card-slide");
      const i = img(s.image, "hero");
      i.onerror = () => {
        const f = document.createElement("div");
        f.className = "hero-fallback";
        f.textContent = s.type === "thanks" ? "👏" : "🎤";
        i.replaceWith(f);
      };
      fresh.appendChild(i);
      if (s.gesture) {
        const g = document.createElement("div");
        g.className = "cue glass";
        g.textContent = s.gesture;
        fresh.appendChild(g);
      }
      const h = document.createElement("h1");
      h.textContent = s.text;
      if (s.type === "thanks" && s.say) {
        // "That's why I love T-Rex!" comes before "Thank you!"
        const p = document.createElement("p");
        p.innerHTML = sayHTML(s.say);
        fresh.appendChild(p);
        fresh.appendChild(h);
      } else {
        fresh.appendChild(h);
        if (s.say) {
          const p = document.createElement("p");
          p.innerHTML = sayHTML(s.say);
          fresh.appendChild(p);
        }
      }
    }

    [...dotsEl.children].forEach((d, n) => {
      d.className = n === index ? "on" : n < index ? "done" : "";
    });

    // On the first slide there is nothing to go back to.
    // On the thank-you slide "next" becomes the clapping button.
    const last = s.type === "thanks";
    backBtn.disabled = index === 0;
    nextBtn.classList.toggle("clap", last);
    nextBtn.setAttribute("aria-label", last ? "Clap!" : "Next");
    markReveal();
    if (s.type === "questions") { stopSfx(); return; }   // the questions speak for themselves

    // Sound first (if the slide has one), then the Practice voice.
    // A slide with a surprise plays its sound with the surprise instead.
    stopSfx();
    hush();
    if (s.sfx && !(ctrl && ctrl.pending)) {
      const n = index;
      setTimeout(() => {                           // let the picture land first
        if (!pres || index !== n) return;
        playSfx(s.sfx).then(() => { if (pres && index === n) speak(); });
      }, 350);
    } else {
      speak();
    }
  }

  function goTo(n) {
    if (n < 0 || n >= pres.slides.length || n === index) return;
    index = n;
    window.Confetti.stop();
    render();
  }

  // A waiting surprise makes the Next arrow glow, so the grown-up knows to press.
  function markReveal() {
    nextBtn.classList.toggle("has-reveal", !!(ctrl && ctrl.pending));
  }
  function revealNow() {
    if (!ctrl || !ctrl.pending) return;
    const s = pres.slides[index];
    if (s.sfx) playSfx(s.sfx);
    ctrl.reveal();
    markReveal();
  }

  function next() {
    if (!pres) return;
    const s = pres.slides[index];
    if (ctrl && ctrl.pending) { revealNow(); return; }     // first press: the surprise
    if (ctrl && ctrl.next && ctrl.next()) return;            // the questions step along
    if (s.type === "thanks") {
      const more = index < pres.slides.length - 1;
      if (!cheered || !more) {
        window.Confetti.burst(); // cheer; on the very last slide every press cheers again
        window.Applause.play();
        cheered = true;
        nextBtn.classList.toggle("clap", !more);
        return;
      }
    }
    goTo(index + 1);
  }

  function back() {
    if (!pres) return;
    if (ctrl && ctrl.back && ctrl.back()) return;
    goTo(index - 1);
  }

  // ---------- Switching between menu and player ----------
  function openStory(p, mode) {
    pres = p;
    practice = mode === "practice";
    index = 0;
    document.title = p.title + (practice ? " · Practice" : "");
    document.documentElement.style.setProperty("--accent", p.color || "#e8742c");
    stageEl.classList.toggle("practice", practice);

    // Preload all pictures so slides change instantly.
    p.slides.forEach(s => { if (s.image) new Image().src = s.image; });

    dotsEl.replaceChildren(...p.slides.map((_, n) => {
      const d = document.createElement("button");
      d.type = "button";
      d.setAttribute("aria-label", "Slide " + (n + 1));
      d.addEventListener("click", e => { e.stopPropagation(); goTo(n); });
      return d;
    }));

    document.body.className = "playing";
    menuEl.hidden = true;
    stageEl.hidden = false;
    window.Confetti.stop();
    render();
    wake();
  }

  function showMenu() {
    pres = null;
    hush();
    stopSfx();
    window.Confetti.stop();
    document.title = "Little Presenters";
    document.documentElement.style.removeProperty("--accent");
    document.body.className = "home";
    stageEl.hidden = true;
    menuEl.hidden = false;
  }

  function route() {
    const [id, mode] = decodeURIComponent(location.hash.slice(1)).split("/");
    const p = window.PRESENTATIONS.find(x => x.id === id);
    if (p) openStory(p, mode);
    else showMenu();
  }
  addEventListener("popstate", route);

  function goMenu() {
    // Step back in history when we came from the menu, so the browser's
    // own Back button doesn't jump into the story again.
    if (history.state && history.state.fromMenu) history.back();
    else { history.replaceState(null, "", location.pathname); route(); }
  }
  shelf.addEventListener("click", e => {
    const a = e.target.closest("a");
    if (!a) return;
    e.preventDefault();
    history.pushState({ fromMenu: true }, "", a.getAttribute("href"));
    route();
  });

  // ---------- Buttons, clicks and keys in the player ----------
  document.getElementById("btn-menu").addEventListener("click", e => { e.stopPropagation(); goMenu(); });
  nextBtn.addEventListener("click", e => { e.stopPropagation(); next(); });
  backBtn.addEventListener("click", e => { e.stopPropagation(); back(); });
  replayBtn.addEventListener("click", e => { e.stopPropagation(); speak(); });

  // A clicked button must not keep keyboard focus, or the clicker's
  // Space/Enter would press that button again on top of "next".
  document.addEventListener("mousedown", e => { if (e.target.closest("button")) e.preventDefault(); });

  // Clicking the picture itself still means "next" (a clicker or a mouse both work).
  stageEl.addEventListener("click", next);
  stageEl.addEventListener("contextmenu", e => { e.preventDefault(); back(); });

  document.addEventListener("keydown", e => {
    if (e.repeat) return;
    const k = e.key;
    if (k === "f" || k === "F") { toggleFullscreen(); return; }
    if (!pres) return;
    if (k === " " || k === "ArrowRight" || k === "Enter" || k === "PageDown" || k === "ArrowDown") {
      e.preventDefault(); next();
    } else if (k === "ArrowLeft" || k === "PageUp" || k === "ArrowUp" || k === "Backspace") {
      e.preventDefault(); back();
    } else if (k === "r" || k === "R") {
      speak();
    } else if (k === "Escape" || k === "h" || k === "H") {
      goMenu();
    }
  });

  // Buttons fade back after a few still seconds, so the picture is the star.
  // Any mouse move or touch brings them back.
  let idleTimer = 0;
  function wake() {
    stageEl.classList.remove("idle");
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => stageEl.classList.add("idle"), 3000);
  }
  ["pointermove", "pointerdown"].forEach(t => stageEl.addEventListener(t, wake));

  route();
})();
