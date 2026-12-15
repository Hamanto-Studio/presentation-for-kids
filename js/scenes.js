// Scenes: gentle motion that SHOWS what the sentence says.
//
// What the research behind this asks for (see README, "Animation rules"):
//  - Animate only the thing the sentence names, when it is said.
//  - One moving thing at a time, realistic motion, no decoration.
//  - The picture holds still while the child talks.
//  - The presenter decides when the surprise happens (press Next), never a timer.
//
// A picture slide can have a `scene` (data/presentations.js):
//   scene: {
//     from: {x, y, s},   // where the camera starts: focus point in % of the picture, zoom
//     to:   {x, y, s},   // where it settles (default: the whole picture)
//     gesture: "🦶",     // a picture cue for the child: what to do with their body
//     reveal: {...}      // optional surprise on the first Next press (kinds below)
//   }
// Layers come from tools/cutout.swift: images/<id>/layers/<name>-bg.jpg and -fg.webp.
// The cut-out animal (fg) moves a little more than the background (bg): that's the depth.
(function () {
  const EASE = "cubic-bezier(.22,1,.36,1)";        // quick start, long soft landing, no bounce
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const NS = "http://www.w3.org/2000/svg";
  const W = 1600, H = 900;                          // overlay units: x% * 16, y% * 9
  const px = p => [p.x * W / 100, p.y * H / 100];

  function el(tag, cls, parent) {
    const e = tag.startsWith("svg:") ? document.createElementNS(NS, tag.slice(4)) : document.createElement(tag);
    if (cls) e.setAttribute("class", cls);
    if (parent) parent.appendChild(e);
    return e;
  }
  function picture(src, cls, parent) {
    const i = el("img", cls, parent);
    i.src = src; i.alt = ""; i.draggable = false;
    return i;
  }

  // Camera: bring focus point (x%, y%) to the middle at zoom s, never showing an edge.
  function camT(c) {
    const s = c.s || 1, lim = 50 * (1 - 1 / s);
    const clamp = v => Math.max(-lim, Math.min(lim, v));
    return `scale(${s}) translate(${clamp(50 - c.x)}%, ${clamp(50 - c.y)}%)`;
  }
  const FULL = { x: 50, y: 50, s: 1 };

  function build(slide, deckId, slideEl) {
    const sc = slide.scene;
    const layerBase = slide.image.replace(/\/([^/]+)\.jpg$/, "/layers/$1");
    slideEl.classList.add("scene");

    const shaker = el("div", "shaker");
    const cam = el("div", "cam", shaker);
    const bg = picture(layerBase + "-bg.jpg", "layer bg", cam);
    const fg = picture(layerBase + "-fg.webp", "layer fg", cam);
    // No layers made yet? Show the plain picture, still with the camera move.
    bg.onerror = () => { bg.onerror = null; bg.src = slide.image; fg.remove(); };
    fg.onerror = () => fg.remove();
    const fx = el("svg:svg", "fx", cam);
    fx.setAttribute("viewBox", `0 0 ${W} ${H}`);
    slideEl.prepend(shaker);

    let camNow = sc.to || FULL;
    let revealed = !sc.reveal;
    let busy = null;
    const timers = new Set();

    // ---- building blocks ----
    function moveCam(to, ms = 1400) {
      const fromT = getComputedStyle(cam).transform;        // start from where it is now
      const prev = camNow; camNow = to;
      cam.getAnimations().forEach(a => a.cancel());
      if (reduce.matches) { cam.style.transform = camT(to); return Promise.resolve(); }
      cam.style.transform = camT(to);
      cam.animate([{ transform: fromT === "none" ? camT(prev) : fromT }, { transform: camT(to) }],
        { duration: ms, easing: EASE });
      // depth: the cut-out drifts a little further than the background, then lands in place
      const k = 0.05;
      fg.animate([{ transform: `translate(${(to.x - prev.x) * k}%, ${(to.y - prev.y) * k}%) scale(${1 + Math.abs((to.s || 1) - (prev.s || 1)) * 0.03})` },
        { transform: "none" }], { duration: ms, easing: EASE });
      return wait(ms * 0.8);
    }

    function ring(p, r, delay = 0) {
      const [cx, cy] = px(p);
      const c = el("svg:circle", "ring", fx);
      c.setAttribute("cx", cx); c.setAttribute("cy", cy); c.setAttribute("r", r);
      const len = 2 * Math.PI * r;
      c.style.strokeDasharray = len;
      if (reduce.matches) return wait(0);
      c.animate([{ strokeDashoffset: len, opacity: 0 }, { strokeDashoffset: 0, opacity: 1 }],
        { duration: 650, delay, easing: EASE, fill: "backwards" });
      return wait(delay + 650);
    }

    function puff(p, size = 90) {
      const [cx, cy] = px(p);
      for (let i = 0; i < 3; i++) {
        const c = el("svg:circle", "dust", fx);
        const dx = (i - 1) * size * 0.55;
        c.setAttribute("cx", cx + dx); c.setAttribute("cy", cy); c.setAttribute("r", size * 0.35);
        const a = c.animate([
          { transform: "translate(0,0) scale(.4)", opacity: 0.85 },
          { transform: `translate(${dx * 0.6}px, ${-size * 0.45}px) scale(1.5)`, opacity: 0 }],
          { duration: 900, easing: "cubic-bezier(.2,.7,.3,1)" });
        a.onfinish = () => c.remove();
        c.style.transformOrigin = `${cx + dx}px ${cy}px`;
      }
    }

    function shake(amount = 1.1) {
      if (reduce.matches) return;
      shaker.animate([
        { transform: "translateY(0)" }, { transform: `translateY(${amount}%)` },
        { transform: `translateY(${-amount * 0.35}%)` }, { transform: "translateY(0)" }],
        { duration: 300, easing: "ease-out" });
    }

    function soundRings(p) {
      const [cx, cy] = px(p);
      for (let i = 0; i < 3; i++) {
        const c = el("svg:circle", "wave", fx);
        c.setAttribute("cx", cx); c.setAttribute("cy", cy); c.setAttribute("r", 40);
        c.style.transformOrigin = `${cx}px ${cy}px`;
        const a = c.animate([{ transform: "scale(.6)", opacity: 0.9 }, { transform: "scale(4.2)", opacity: 0 }],
          { duration: 1300, delay: i * 260, easing: "cubic-bezier(.2,.6,.3,1)", fill: "backwards" });
        a.onfinish = () => c.remove();
      }
    }

    // ---- the surprise kinds ----
    const kinds = {
      // The camera moves to show the answer: pull back from the bus to the whole T-Rex.
      async camera(r) { await moveCam(r.to || FULL, r.ms || 1700); },

      // Something real arrives and sits next to the thing it is compared with.
      async prop(r) {
        if (r.cam) await moveCam(r.cam, 1100);
        const p = picture(r.src, "prop", cam);
        Object.assign(p.style, { left: r.at.x + "%", top: r.at.y + "%", width: r.at.w + "%",
          transform: `translate(-50%,-50%) rotate(${r.at.rot || 0}deg)` });
        if (!reduce.matches) {
          p.animate([
            { transform: `translate(${r.fromX || 160}%, -50%) rotate(${(r.at.rot || 0) + 25}deg)`, opacity: 0 },
            { opacity: 1, offset: 0.25 },
            { transform: `translate(-50%,-50%) rotate(${r.at.rot || 0}deg)`, opacity: 1 }],
            { duration: 1000, easing: EASE });
          await wait(1000);
        }
        for (const g of r.rings || []) await ring(g, g.r);
      },

      // An arm reaches for something it can't touch: the line stops short and wobbles.
      async reach(r) {
        if (r.cam) await moveCam(r.cam, 1000);
        if (r.ring) await ring(r.from, r.ring);
        const [ax, ay] = px(r.from), [bx, by] = px(r.to);
        const goal = el("svg:circle", "goal", fx);
        goal.setAttribute("cx", bx); goal.setAttribute("cy", by); goal.setAttribute("r", r.goalR || 34);
        // dots step out from the hand toward the goal... and stop short of it
        const stop = r.stop || 0.55, len = Math.hypot(bx - ax, by - ay);
        const n = Math.max(3, Math.round(len * stop / 34));
        const dots = el("svg:g", "reach", fx);
        if (!reduce.matches) goal.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: "backwards" });
        for (let i = 1; i <= n; i++) {
          const t = (i / n) * stop;
          const d = el("svg:circle", "", dots);
          d.setAttribute("cx", ax + (bx - ax) * t); d.setAttribute("cy", ay + (by - ay) * t); d.setAttribute("r", 9);
          if (!reduce.matches) d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: i * 110, fill: "backwards" });
        }
        if (reduce.matches) return;
        await wait(n * 110 + 250);
        // a little "can't reach!" stretch and slide back
        const ux = (bx - ax) / len * 14, uy = (by - ay) / len * 14;
        dots.animate([{ transform: "translate(0,0)" }, { transform: `translate(${ux}px,${uy}px)` },
          { transform: "translate(0,0)" }, { transform: `translate(${ux * 0.6}px,${uy * 0.6}px)` }, { transform: "translate(0,0)" }],
          { duration: 800, easing: "ease-in-out" });
      },

      // Stomp, stomp, stomp: each stomp shakes the ground a little and kicks up dust. Then ROAR.
      async stomp(r) {
        const n = r.count || 3, gap = r.gap || 560;
        for (let i = 0; i < n; i++) {
          shake(1.1);
          puff(r.dust[i % r.dust.length], 110);
          await wait(gap);
        }
        if (r.roar) {
          await wait(150);
          moveCam(r.roarCam || { ...camNow, s: (camNow.s || 1) * 1.06 }, 600);
          soundRings(r.roar);
          await wait(1300);
        }
      },

      // Long, long ago: a path runs back from "now" (a child) to the time of T-Rex.
      async timeline(r) {
        const strip = el("div", "timeline", slideEl);
        strip.innerHTML = `<span class="tl-then">${r.then || "🦖"}</span><span class="tl-track"><i></i></span><span class="tl-now">${r.now || "🧒"}</span>`;
        const track = strip.querySelector(".tl-track i");
        if (reduce.matches) { track.style.transform = "scaleX(1)"; return; }
        strip.animate([{ opacity: 0, transform: "translate(-50%, 12px)" }, { opacity: 1, transform: "translate(-50%, 0)" }],
          { duration: 500, easing: EASE, fill: "backwards" });
        await wait(450);
        track.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 2200, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
        await wait(2200);
        strip.querySelector(".tl-then").animate([{ transform: "scale(1)" }, { transform: "scale(1.35)" }, { transform: "scale(1)" }],
          { duration: 600, easing: EASE });
      },

      // A soft museum light passes along the bones.
      async sweep(r) {
        const s = picture(layerBase + "-fg.webp", "layer sweep", cam);
        if (r.clip) s.style.clipPath = r.clip;
        if (reduce.matches) { s.remove(); return; }
        const a = s.animate([{ maskPosition: "130% 0" }, { maskPosition: "-30% 0" }],
          { duration: r.ms || 2400, easing: "cubic-bezier(.45,0,.3,1)" });
        await a.finished.catch(() => {});
        s.remove();
      },
    };

    // ---- the slide's life ----
    function intro() {
      if (sc.gesture) {
        const g = el("div", "cue glass", slideEl);
        g.textContent = sc.gesture;
        g.setAttribute("aria-hidden", "true");
      }
      const from = sc.from || { x: 50, y: 52, s: 1.08 };
      const to = sc.to || FULL;
      camNow = from;
      cam.style.transform = camT(from);
      if (reduce.matches) { cam.style.transform = camT(to); camNow = to; return; }
      // fade the slide in while the camera glides and settles, then everything holds still
      requestAnimationFrame(() => moveCam(to, sc.ms || 1900));
    }

    async function reveal() {
      if (revealed) return false;
      revealed = true;
      slideEl.classList.add("revealed");
      const r = sc.reveal;
      busy = (kinds[r.kind] || (async () => {}))(r);
      await busy;
      busy = null;
      return true;
    }

    return {
      intro,
      reveal,
      get pending() { return !revealed; },
      get word() { return sc.reveal && sc.reveal.word; },
      stop() { timers.forEach(clearTimeout); },
    };
  }

  window.Scenes = { build };
})();
