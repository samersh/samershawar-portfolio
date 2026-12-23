/* Samer Shawar — portfolio interactions */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- hero video: honor reduced-motion (poster stays as the still) ---- */
  if (reduced) {
    document.querySelectorAll("video.hero-bg, .hv-bg video, .hv-visual video").forEach(function (v) {
      v.removeAttribute("autoplay");
      v.pause();
    });
  }

  /* ---- hero video: user pause/play control ---- */
  var pauseBtn = document.querySelector(".hv-pause");
  var heroVideo = document.querySelector(".hv-bg video");
  if (pauseBtn && heroVideo) {
    var setPaused = function (paused) {
      pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
      pauseBtn.setAttribute("aria-label", paused ? "Play background motion" : "Pause background motion");
      pauseBtn.textContent = paused ? "Play motion" : "Pause motion";
    };
    if (reduced) setPaused(true);
    pauseBtn.addEventListener("click", function () {
      if (heroVideo.paused) { heroVideo.play(); setPaused(false); }
      else { heroVideo.pause(); setPaused(true); }
    });
  }

  /* ---- hero video: load the 2.7 MB loop only where it earns its weight ---- */
  if (heroVideo) {
    var src = heroVideo.querySelector("source[data-src]");
    var conn = navigator.connection || {};
    var wide = window.matchMedia("(min-width: 700px)").matches;
    var okToLoad = src && wide && !reduced && !conn.saveData;
    if (okToLoad) {
      src.setAttribute("src", src.getAttribute("data-src"));
      heroVideo.load();
      var p = heroVideo.play();
      if (p && p.catch) p.catch(function () { /* poster stays; user can press Play */ });
    } else if (pauseBtn) {
      pauseBtn.hidden = true;       /* nothing to pause: poster only */
    }
  }

  /* ---- scroll reveals ---- */
  var revealables = document.querySelectorAll(".reveal, .reveal-line");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---- custom cursor: blend-mode disc + contextual label ---- */
  var fine = window.matchMedia("(pointer: fine)").matches;
  if (fine && !reduced) {
    var dot = document.createElement("div");
    var disc = document.createElement("div");
    var text = document.createElement("div");
    dot.className = "cursor-dot";
    disc.className = "cursor-disc is-hidden";
    text.className = "cursor-text";
    document.body.appendChild(dot);
    document.body.appendChild(disc);
    document.body.appendChild(text);
    document.body.classList.add("cursor-on");

    var mx = -100, my = -100, dx = -100, dy = -100, seen = false;
    document.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
      if (!seen) { seen = true; dx = mx; dy = my; disc.classList.remove("is-hidden"); }
    }, { passive: true });
    document.addEventListener("mouseleave", function () { disc.classList.add("is-hidden"); });
    document.addEventListener("mouseenter", function () { disc.classList.remove("is-hidden"); });

    (function follow() {
      dx += (mx - dx) * 0.2;
      dy += (my - dy) * 0.2;
      disc.style.transform = "translate3d(" + dx + "px," + dy + "px,0)";
      text.style.transform = "translate3d(" + dx + "px," + dy + "px,0)";
      requestAnimationFrame(follow);
    })();

    function labelFor(el) {
      if (el.closest(".work-row a, .case-figure, .case-grid-2 figure, .work-preview, [data-cursor='view']")) return "View";
      if (el.closest("a[href^='mailto'], .big-mail")) return "Write";
      if (el.closest("a[target='_blank']")) return "Open";
      if (el.closest("a, button")) return "";
      return null;
    }

    document.addEventListener("mouseover", function (e) {
      var l = labelFor(e.target);
      if (l === null) {
        disc.classList.remove("is-active");
        text.classList.remove("is-active");
        text.textContent = "";
        return;
      }
      disc.classList.add("is-active");
      if (l) { text.textContent = l; text.classList.add("is-active"); }
      else { text.classList.remove("is-active"); text.textContent = ""; }
    });
  }

  /* ---- reading progress on case pages ---- */
  if (document.querySelector(".case-hero")) {
    var bar = document.createElement("div");
    bar.className = "progress-bar";
    document.body.appendChild(bar);
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(function () {
          var max = document.documentElement.scrollHeight - window.innerHeight;
          bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
          ticking = false;
        });
      }
    }, { passive: true });
  }

  /* ---- active nav section highlight (homepage) ---- */
  var navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  if (navAnchors.length && "IntersectionObserver" in window) {
    var sections = [];
    navAnchors.forEach(function (a) {
      var sec = document.querySelector(a.getAttribute("href"));
      if (sec) sections.push({ a: a, sec: sec });
    });
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          sections.forEach(function (s) {
            s.a.classList.toggle("active", s.sec === e.target);
          });
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    sections.forEach(function (s) { secIO.observe(s.sec); });
  }

  /* ---- story: GSAP ScrollTrigger (parallax, reveals, depth on stack) ---- */
  var chaps = document.querySelectorAll(".chap[data-i]");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (chaps.length && window.gsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    var wide = window.matchMedia("(min-width: 981px)").matches;
    chaps.forEach(function (c, i) {
      var img = c.querySelector(".bg img"), inner = c.querySelector(".inner");
      // slow drift of the photo while the chapter is on screen
      gsap.fromTo(img, { yPercent: -5, scale: 1.12 }, { yPercent: 5, scale: 1.12, ease: "none",
        scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true } });
      // text rises in as the chapter arrives
      gsap.from(inner.children, { y: 36, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: "power3.out",
        scrollTrigger: { trigger: c, start: wide ? "top 55%" : "top 70%", once: true } });
      // on desktop the next chapter slides over this one: push this one back
      if (wide && chaps[i + 1]) {
        gsap.to([inner, c.querySelector(".bgcap")], { autoAlpha: 0, y: -40, ease: "none",
          scrollTrigger: { trigger: chaps[i + 1], start: "top bottom", end: "top 35%", scrub: true } });
        gsap.to(img, { scale: 1.22, ease: "none",
          scrollTrigger: { trigger: chaps[i + 1], start: "top bottom", end: "top top", scrub: true } });
      }
    });
  }

  /* ---- lightbox for story photos ---- */
  var lb = document.querySelector(".lb");
  if (lb && typeof lb.showModal === "function") {
    var lbImg = lb.querySelector("img"), lbCap = lb.querySelector(".lbcap"),
        lbPrev = lb.querySelector(".lb-prev"), lbNext = lb.querySelector(".lb-next"),
        group = [], idx = 0;
    var render = function () {
      var b = group[idx];
      lbImg.src = b.getAttribute("data-lb");
      lbImg.alt = b.getAttribute("data-cap") || "";
      lbCap.textContent = (b.getAttribute("data-cap") || "") + (group.length > 1 ? "  ·  " + (idx + 1) + " / " + group.length : "");
      lbPrev.disabled = idx === 0; lbNext.disabled = idx === group.length - 1;
    };
    var step = function (d) { var n = idx + d; if (n < 0 || n >= group.length) return; idx = n; render(); };
    chaps.forEach(function (c) {
      var btns = [].slice.call(c.querySelectorAll("[data-lb]"));
      // the caption pill opens the same photo as the first thumbnail; keep one entry per photo
      var seen = {}, uniq = [];
      btns.forEach(function (b) { var k = b.getAttribute("data-lb"); if (!(k in seen)) { seen[k] = uniq.length; uniq.push(b); } });
      btns.forEach(function (b) {
        b.addEventListener("click", function () {
          group = uniq; idx = seen[b.getAttribute("data-lb")]; render();
          lb.showModal(); document.documentElement.style.overflow = "hidden";
        });
      });
    });
    lb.querySelector(".lb-close").addEventListener("click", function () { lb.close(); });
    lbPrev.addEventListener("click", function () { step(-1); });
    lbNext.addEventListener("click", function () { step(1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener("close", function () { document.documentElement.style.overflow = ""; lbImg.src = ""; });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") step(-1); else if (e.key === "ArrowRight") step(1);
    });
  }

  /* ---- footer year ---- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
