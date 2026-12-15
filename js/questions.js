// Questions after the story: the grown-ups ask, the child answers.
//
// Slide in data/presentations.js:
//   { type: "questions", questions: [
//       { image: "images/trex/huge.jpg", ask: "T-Rex is as big as a school…?", answer: "A school **bus**!" },
//       ... ] }
//
// How it runs (every step is one Next press, so a clicker works; cards can be tapped too):
//   all cards -> a question (its picture is the hint) -> the answer, said back in a full
//   sentence (the "expand" step of dialogic reading) and a star -> all cards -> ...
// Keep it to 3-4 questions, easy first: finish-the-sentence, what, do-it-with-me, why.
(function () {
  const EASE = "cubic-bezier(.22,1,.36,1)";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const sayHTML = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  function build(slide, slideEl, hooks) {
    const qs = slide.questions || [];
    const done = new Set();
    let open = -1;          // which question is on screen, -1 = all cards
    let answered = false;   // has the answer been shown for the open question

    slideEl.classList.add("qa");
    const grid = document.createElement("div");
    grid.className = "qa-grid";
    const head = document.createElement("h2");
    head.className = "qa-head";
    head.innerHTML = `<span class="qa-mark">?</span> ${slide.title || "Questions"}`;
    slideEl.append(head, grid);

    const cards = qs.map((q, n) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "qa-card";
      b.innerHTML = `<img alt="" draggable="false"><span class="qa-num">${n + 1}</span><span class="qa-star">★</span><span class="qa-ask"></span>`;
      b.querySelector("img").src = q.image;
      b.querySelector(".qa-ask").textContent = q.ask;
      b.addEventListener("click", e => { e.stopPropagation(); show(n); });
      grid.appendChild(b);
      return b;
    });

    const view = document.createElement("div");
    view.className = "qa-view";
    view.hidden = true;
    view.innerHTML = `<img class="bg" alt="" draggable="false"><p class="qa-question"></p><p class="subtitle qa-answer"></p>`;
    slideEl.appendChild(view);
    const vImg = view.querySelector("img"), vQ = view.querySelector(".qa-question"), vA = view.querySelector(".qa-answer");

    function anim(node, frames, opts) { if (!reduce.matches) node.animate(frames, { easing: EASE, ...opts }); }

    function show(n) {
      open = n; answered = false;
      const q = qs[n];
      vImg.src = q.image;
      vQ.textContent = q.ask;
      vA.innerHTML = "";
      vA.hidden = true;
      grid.hidden = head.hidden = true;
      view.hidden = false;
      slideEl.classList.add("asking");
      hooks.light(false);
      anim(vImg, [{ transform: "scale(1.06)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 700 });
      anim(vQ, [{ transform: "translate(-50%, -16px)", opacity: 0 }, { transform: "translate(-50%, 0)", opacity: 1 }], { duration: 600, delay: 150, fill: "backwards" });
      hooks.ask(n, q);
    }

    function answer() {
      answered = true;
      done.add(open);
      const q = qs[open];
      vA.innerHTML = `<span class="qa-got">★</span> ` + sayHTML(q.answer);
      vA.hidden = false;                     // rises in with the caption's own CSS animation
      anim(vA.querySelector(".qa-got"), [{ transform: "scale(0) rotate(-90deg)" }, { transform: "scale(1.3) rotate(10deg)" }, { transform: "scale(1)" }], { duration: 700 });
      hooks.answer(open, q);
    }

    function cardsView() {
      hooks.hush();
      open = -1;
      view.hidden = true;
      grid.hidden = head.hidden = false;
      slideEl.classList.remove("asking");
      hooks.light(true);
      cards.forEach((c, n) => c.classList.toggle("done", done.has(n)));
      const last = [...done].pop();
      if (last != null) anim(cards[last].querySelector(".qa-star"), [{ transform: "scale(0)" }, { transform: "scale(1.4)" }, { transform: "scale(1)" }], { duration: 650 });
      hooks.state(done.size === qs.length);
    }

    return {
      intro() {
        cardsView();
        cards.forEach((c, n) => anim(c, [{ transform: "translateY(24px)", opacity: 0 }, { transform: "none", opacity: 1 }],
          { duration: 600, delay: 120 + n * 90, fill: "backwards" }));
      },
      // true = handled here; false = let the player move to another slide
      next() {
        if (open >= 0) { answered ? cardsView() : answer(); return true; }
        const todo = qs.findIndex((_, n) => !done.has(n));
        if (todo >= 0) { show(todo); return true; }
        hooks.cheer();          // all answered: every press is more cheering
        return true;
      },
      back() {
        if (open >= 0) { cardsView(); return true; }
        return false;
      },
      get finished() { return done.size === qs.length; },
    };
  }

  window.Questions = { build };
})();
