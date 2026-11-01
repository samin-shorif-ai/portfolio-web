/* ============================================================
   SAMIN SHORIF — PORTFOLIO ©2026
   GSAP + ScrollTrigger + Lenis + Three.js
   ============================================================ */
(function () {
  "use strict";

  var EMAIL = "saminshorif.ai@gmail.com";
  var isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // named PostHog events, so the dashboard reads "contact_click: calendly" instead of raw clicks.
  // Safe when analytics is off (local file, ?notrack, ad blocker): the call just does nothing.
  function track(name, props) {
    try { if (window.posthog && window.posthog.capture) window.posthog.capture(name, props); } catch (err) {}
  }
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-track]");
    if (el) track("contact_click", { channel: el.getAttribute("data-track") });
    var cs = e.target.closest && e.target.closest("[data-case]");
    if (cs) track("case_study_opened", { project: cs.getAttribute("data-case") });
  });

  /* ---------- graceful degradation if CDNs fail ---------- */
  if (!window.gsap) {
    document.body.removeAttribute("data-loading");
    var pre = document.getElementById("preloader");
    if (pre) pre.style.display = "none";
    return;
  }

  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);

  /* ============================================================
     SMOOTH SCROLL (Lenis)
     ============================================================ */
  var lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.stop();
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  function scrollToTarget(sel) {
    var target = sel === "#top" ? 0 : document.querySelector(sel);
    if (target === null) return;
    if (lenis) {
      lenis.scrollTo(target, {
        duration: 1.4,
        // safety net: if something above the target changed height mid-scroll
        // (an image or font arriving late), finish the trip instead of stopping short
        onComplete: function () {
          if (target === 0) return;
          var off = target.getBoundingClientRect().top;
          var atBottom = lenis.scroll >= lenis.limit - 2;
          if (Math.abs(off) > 2 && !(off > 0 && atBottom)) lenis.scrollTo(target, { duration: 0.6 });
        }
      });
    } else if (target === 0) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }

  /* ============================================================
     TEXT SPLITTING HELPERS
     ============================================================ */
  function splitChars(el) {
    var text = el.textContent;
    el.textContent = "";
    var frag = document.createDocumentFragment();
    for (var i = 0; i < text.length; i++) {
      var s = document.createElement("span");
      s.className = "char";
      s.textContent = text[i];
      frag.appendChild(s);
    }
    el.appendChild(frag);
    return el.querySelectorAll(".char");
  }

  function splitWords(el) {
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach(function (w, i) {
      var s = document.createElement("span");
      s.className = "word";
      s.textContent = w;
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
    return el.querySelectorAll(".word");
  }

  /* ============================================================
     HERO TITLE PREP
     ============================================================ */
  var heroChars = [];
  document.querySelectorAll("[data-split]").forEach(function (el) {
    var chars = splitChars(el);
    heroChars = heroChars.concat(Array.prototype.slice.call(chars));
  });
  if (heroChars.length) gsap.set(heroChars, { yPercent: 115 });
  if (document.querySelector("[data-hero-fade]")) gsap.set("[data-hero-fade]", { opacity: 0, y: 24 });

  /* ============================================================
     PRELOADER → HERO INTRO
     ============================================================ */
  function heroIntro() {
    if (!heroChars.length) return;
    var tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.to(heroChars, { yPercent: 0, duration: 1.3, stagger: 0.04 })
      .to("[data-hero-fade]", { opacity: 1, y: 0, duration: 1, stagger: 0.07 }, "-=0.9");
  }

  var preloader = document.getElementById("preloader");

  // arriving from another page of this site (e.g. the case study's "All projects") means the visitor
  // has already seen the intro, so they don't wait for it a second time
  var cameFromSite = false;
  try { cameFromSite = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (err) {}

  // an address like samin.cloud/#contact lands on that section once the page is ready
  function goToHash() {
    if (!location.hash || location.hash.length < 2) return;
    var t = null;
    try { t = document.querySelector(location.hash); } catch (err) {}
    if (!t) return;
    if (lenis) lenis.scrollTo(t, { immediate: true, force: true });
    else t.scrollIntoView();
  }

  function finishLoad() {
    document.body.removeAttribute("data-loading");
    if (lenis) lenis.start();
    ScrollTrigger.refresh();
    goToHash();
    heroIntro();
  }

  if (reduceMotion) {
    if (preloader) preloader.style.display = "none";
    document.body.removeAttribute("data-loading");
    if (heroChars.length) gsap.set(heroChars, { yPercent: 0 });
    if (document.querySelector("[data-hero-fade]")) gsap.set("[data-hero-fade]", { opacity: 1, y: 0 });
    if (lenis) lenis.start();
    goToHash();
  } else if (!preloader || cameFromSite) {
    if (preloader) preloader.style.display = "none";
    finishLoad();
  } else {
    // 1.8s total, curtain fully gone at the end: name rises (0.8s), the line fades in under it,
    // a short hold so it can be read, then the curtain lifts (0.7s). The hero starts animating
    // while the curtain is still moving.
    gsap.timeline({ onComplete: function () { preloader.style.display = "none"; } })
      .to(".preloader__name", { y: 0, yPercent: 0, duration: 0.8, ease: "expo.out", startAt: { yPercent: 110 } })
      .to(".preloader__tag", { opacity: 1, duration: 0.5, ease: "power2.out" }, 0.25)
      .to(".preloader__inner", { opacity: 0, duration: 0.25, ease: "power1.out" }, 1.1)
      .to(preloader, { yPercent: -100, duration: 0.7, ease: "expo.inOut" }, 1.1)
      .add(finishLoad, 1.3);
  }

  /* ============================================================
     CUSTOM CURSOR
     ============================================================ */
  var cursor = document.getElementById("cursor");
  var cursorLabel = document.getElementById("cursorLabel");
  var cursorTip = document.getElementById("cursorTip");

  if (!isTouch && cursor) {
    var cx = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3.out" });
    var cy = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3.out" });

    window.addEventListener("mousemove", function (e) {
      cx(e.clientX); cy(e.clientY);
      cursor.classList.remove("is-hidden");
      // near the right edge the tooltip flips to the left, so it never runs off-screen
      cursor.classList.toggle("tip-left", e.clientX > window.innerWidth - 260);
    });
    document.documentElement.addEventListener("mouseleave", function () {
      cursor.classList.add("is-hidden");
    });

    document.addEventListener("mouseover", function (e) {
      // data-tip = small pill with a name; data-cursor = big circle with a verb (VIEW, DRAG, NEXT).
      // They never show together: a tip wins.
      var tipEl = e.target.closest("[data-tip]");
      cursor.classList.toggle("has-tip", !!tipEl);
      if (tipEl) cursorTip.textContent = tipEl.getAttribute("data-tip");

      var labelled = tipEl ? null : e.target.closest("[data-cursor]");
      if (labelled) {
        cursorLabel.textContent = labelled.getAttribute("data-cursor");
        cursor.classList.add("is-active");
        cursor.classList.remove("is-link");
        // hide the OS cursor so the hand/grab icon can't sit on top of the label
        document.documentElement.classList.add("hide-native-cursor");
        return;
      }
      var link = e.target.closest("a, button");
      cursor.classList.remove("is-active");
      cursor.classList.toggle("is-link", !!link);
      document.documentElement.classList.remove("hide-native-cursor");
    });
  }

  /* ============================================================
     NAV — scroll state, hide on scroll down
     ============================================================ */
  var nav = document.getElementById("nav");
  var lastY = 0;

  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: function (self) {
      var y = self.scroll();
      nav.classList.toggle("is-scrolled", y > 40);
      if (y > 300 && y > lastY + 4 && !menuOpen) nav.classList.add("is-hidden");
      else if (y < lastY - 4 || y <= 300) nav.classList.remove("is-hidden");
      lastY = y;
    }
  });

  /* ============================================================
     MOBILE MENU
     ============================================================ */
  var burger = document.getElementById("navBurger");
  var menu = document.getElementById("menu");
  var menuOpen = false;

  // the panel grows down out of the (now solid) bar; power3 starts moving sooner than expo,
  // so there's no dead moment between the tap and the menu appearing
  var menuTl = gsap.timeline({
    paused: true,
    // give the bar its normal see-through look back only once the menu is fully gone
    onReverseComplete: function () { nav.classList.remove("is-menu-open"); }
  });
  menuTl
    .set(menu, { visibility: "visible" })
    .to(menu, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power3.inOut" })
    .to(".menu__links a", { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: "expo.out" }, "-=0.25");

  // fromHistory = the browser's back/forward button caused this, so history is already right
  function toggleMenu(force, fromHistory) {
    var next = typeof force === "boolean" ? force : !menuOpen;
    if (next === menuOpen) return;
    menuOpen = next;
    burger.classList.toggle("is-open", menuOpen);
    if (menuOpen) nav.classList.add("is-menu-open"); // removed by menuTl when the close finishes
    burger.setAttribute("aria-expanded", String(menuOpen));
    burger.setAttribute("aria-label", menuOpen ? "Close menu" : "Open menu");
    menu.setAttribute("aria-hidden", String(!menuOpen));
    if (menuOpen) {
      menuTl.timeScale(1).play();
      if (lenis) lenis.stop();
      // the open menu gets its own history entry, so the phone's back button closes it
      if (!fromHistory) history.pushState({ menu: true }, "");
    } else {
      menuTl.timeScale(1.5).reverse();
      if (lenis) lenis.start();
      // closed from inside the page: drop that entry too, or the next back press does nothing
      if (!fromHistory && history.state && history.state.menu) history.back();
    }
  }
  burger.addEventListener("click", function () { toggleMenu(); });
  window.addEventListener("popstate", function (e) {
    toggleMenu(!!(e.state && e.state.menu), true);
  });

  /* ============================================================
     ANCHOR SCROLLING
     ============================================================ */
  document.querySelectorAll("[data-scroll-to]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      var sel = el.getAttribute("data-scroll-to");
      if (menuOpen) {
        toggleMenu(false);
        setTimeout(function () { scrollToTarget(sel); }, 450);
      } else {
        scrollToTarget(sel);
      }
    });
  });

  /* ============================================================
     MARQUEE
     ============================================================ */
  var marqueeTrack = document.getElementById("marqueeTrack");
  if (!reduceMotion && marqueeTrack) {
    gsap.to(marqueeTrack, { xPercent: -50, duration: 22, ease: "none", repeat: -1 });
  }

  /* ============================================================
     GENERIC REVEALS
     ============================================================ */
  document.querySelectorAll("[data-reveal]").forEach(function (el) {
    gsap.to(el, {
      opacity: 1, y: 0,
      duration: 1.1, ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true }
    });
  });

  /* ============================================================
     ABOUT — word-by-word statement
     ============================================================ */
  var statement = document.getElementById("aboutStatement");
  if (statement) {
    var words = splitWords(statement);
    gsap.to(words, {
      opacity: 1, stagger: 0.06, ease: "none",
      scrollTrigger: {
        trigger: statement,
        start: "top 80%",
        end: "bottom 45%",
        scrub: 0.6
      }
    });
  }

  /* ============================================================
     CONTACT — line reveals
     ============================================================ */
  document.querySelectorAll("[data-split-line]").forEach(function (line, i) {
    var inner = document.createElement("span");
    while (line.firstChild) inner.appendChild(line.firstChild);
    line.appendChild(inner);
    if (reduceMotion) return;
    gsap.fromTo(inner, { yPercent: 115 }, {
      yPercent: 0, duration: 1.2, ease: "expo.out", delay: i * 0.1,
      scrollTrigger: { trigger: line, start: "top 90%", once: true }
    });
  });

  /* ============================================================
     PROJECT ACCORDIONS
     ============================================================ */
  var projects = Array.prototype.slice.call(document.querySelectorAll(".project"));

  function closeProject(p) {
    p.classList.remove("is-open");
    p.querySelector(".project__go").setAttribute("aria-expanded", "false");
    gsap.to(p.querySelector(".project__body"), {
      height: 0, duration: 0.55, ease: "power3.inOut",
      onComplete: function () { ScrollTrigger.refresh(); }
    });
  }

  projects.forEach(function (p) {
    var head = p.querySelector(".project__go");
    var body = p.querySelector(".project__body");
    if (!head || !body) return;   // cards with their own case-study page are plain links

    head.addEventListener("click", function () {
      var isOpen = p.classList.contains("is-open");
      projects.forEach(function (other) {
        if (other !== p && other.classList.contains("is-open")) closeProject(other);
      });
      if (isOpen) {
        closeProject(p);
      } else {
        p.classList.add("is-open");
        head.setAttribute("aria-expanded", "true");
        track("project_opened", { project: p.querySelector(".project__title").textContent.trim() });
        gsap.to(body, {
          height: "auto", duration: 0.65, ease: "power3.inOut",
          onComplete: function () { ScrollTrigger.refresh(); }
        });
      }
    });
  });

  /* ============================================================
     PHOTO FRAME — one framed photo; the next one is revealed upward over it, with a slow settle.
     Click / tap or arrow keys: next. Swipe: either way.
     ============================================================ */
  var stackEl = document.getElementById("photoStack");
  if (stackEl) {
    var cards = Array.prototype.slice.call(stackEl.querySelectorAll(".photo-stack__card"));
    var countEl = document.getElementById("photoCount");
    var ticks = Array.prototype.slice.call(document.querySelectorAll("#photoTicks i"));
    var current = 0;
    var busy = false;

    function two(n) { return (n < 10 ? "0" : "") + n; }
    function mark(i) {
      cards.forEach(function (c, k) { c.setAttribute("aria-hidden", String(k !== i)); });
      ticks.forEach(function (t, k) { t.classList.toggle("is-on", k === i); });
      if (countEl) countEl.textContent = two(i + 1) + " / " + two(cards.length);
    }
    cards.forEach(function (c, i) {
      gsap.set(c, { zIndex: i === 0 ? 2 : 1, clipPath: i === 0 ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)" });
    });
    mark(0);

    function go(dir) {
      if (busy || cards.length < 2) return;
      var from = current;
      var to = (current + dir + cards.length) % cards.length;
      current = to;
      mark(to);
      if (reduceMotion) {
        gsap.set(cards[from], { zIndex: 1, clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(cards[to], { zIndex: 2, clipPath: "inset(0% 0% 0% 0%)" });
        return;
      }
      busy = true;
      var fromImg = cards[from].querySelector("img");
      var toImg = cards[to].querySelector("img");
      // next photo wipes up from the bottom edge (or down from the top when going back)
      var hidden = dir > 0 ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)";
      gsap.set(cards[to], { zIndex: 3, clipPath: hidden });
      gsap.set(toImg, { scale: 1.22 });
      var tl = gsap.timeline({
        defaults: { ease: "power3.inOut" },
        onComplete: function () {
          gsap.set(cards[from], { zIndex: 1, clipPath: "inset(100% 0% 0% 0%)" });
          gsap.set(fromImg, { scale: 1, yPercent: 0 });
          gsap.set(cards[to], { zIndex: 2 });
          busy = false;
        }
      });
      tl.to(cards[to], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9 }, 0)
        .to(fromImg, { scale: 1.08, yPercent: dir > 0 ? -4 : 4, duration: 0.9 }, 0)
        .to(toImg, { scale: 1, duration: 0.9, ease: "power2.out" }, 0);
    }

    stackEl.addEventListener("click", function () { go(1); });
    stackEl.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    });
    // swipe: a clear horizontal drag moves the photo; the click that follows is swallowed
    var swipeX = null, swiped = false;
    stackEl.addEventListener("pointerdown", function (e) { swipeX = e.clientX; swiped = false; });
    stackEl.addEventListener("pointerup", function (e) {
      if (swipeX === null) return;
      var dx = e.clientX - swipeX;
      swipeX = null;
      if (Math.abs(dx) > 40) { swiped = true; go(dx < 0 ? 1 : -1); }
    });
    stackEl.addEventListener("click", function (e) {
      if (swiped) { e.stopImmediatePropagation(); swiped = false; }
    }, true);
  }

  /* ============================================================
     MAGNETIC ELEMENTS
     ============================================================ */
  if (!isTouch && !reduceMotion) {
    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      var xTo = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" });
      var yTo = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" });
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
      });
      el.addEventListener("mouseleave", function () { xTo(0); yTo(0); });
    });
  }

  /* ============================================================
     TECH SPHERE — 3D rotating icon cloud (DOM-based)
     ============================================================ */
  var TOOLS = [
    ["Next.js", "nextdotjs"],       ["Tailwind CSS", "tailwindcss"],
    ["Supabase", "supabase"],       ["MongoDB", "mongodb"],
    ["Vercel", "vercel"],           ["Netlify", "netlify"],
    ["Claude API", "anthropic"],    ["n8n", "n8n"],
    ["Make", "make"],               ["Zapier", "zapier"],
    ["Excalidraw", "excalidraw"],   ["PostHog", "posthog"],
    ["Docker", "docker"],           ["Google Cloud", "googlecloud"],
    ["Git", "git"],                 ["GitHub", "github"],
    ["Hugging Face", "huggingface"],["Notion", "notion"],
    ["Postman", "postman"],         ["Linear", "linear"],
    ["Ngrok", "ngrok"],             ["Blender", "blender"],
    ["DaVinci Resolve", "davinciresolve"], ["GIMP", "gimp"]
  ];

  var sphereEl = document.getElementById("sphere");
  if (sphereEl) {
    var SVGNS = "http://www.w3.org/2000/svg";

    var items = TOOLS.map(function (tool, i) {
      var div = document.createElement("div");
      div.className = "sphere-item";
      div.setAttribute("data-tip", tool[0]);   // the cursor pill on a computer; tap-to-name on a phone

      var img = document.createElement("img");
      img.alt = tool[0];
      img.loading = "lazy";
      img.src = "https://cdn.simpleicons.org/" + tool[1] + "/e8e6e1";
      img.onerror = function () {
        var initials = tool[0].replace(/[^A-Za-z0-9 ]/g, "").split(" ")
          .map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase();
        var span = document.createElement("span");
        span.textContent = initials;
        div.replaceChild(span, img);
      };
      div.appendChild(img);
      sphereEl.appendChild(div);

      // Fibonacci sphere distribution
      var y = 1 - (i / (TOOLS.length - 1)) * 2;
      var rXZ = Math.sqrt(1 - y * y);
      var theta = Math.PI * (3 - Math.sqrt(5)) * i;
      return { el: div, x: Math.cos(theta) * rXZ, y: y, z: Math.sin(theta) * rXZ,
               px: 0, py: 0, pz: 0 };
    });

    // --- build the connecting web: link each node to its 3 nearest neighbours ---
    var edges = [];
    var edgeSet = {};
    var K = 3;
    for (var a = 0; a < items.length; a++) {
      var dists = [];
      for (var b = 0; b < items.length; b++) {
        if (a === b) continue;
        var dx = items[a].x - items[b].x,
            dy = items[a].y - items[b].y,
            dz = items[a].z - items[b].z;
        dists.push([b, dx * dx + dy * dy + dz * dz]);
      }
      dists.sort(function (m, n) { return m[1] - n[1]; });
      for (var k = 0; k < K; k++) {
        var nb = dists[k][0];
        var key = a < nb ? a + "_" + nb : nb + "_" + a;
        if (!edgeSet[key]) { edgeSet[key] = 1; edges.push([a, nb]); }
      }
    }

    var web = document.createElementNS(SVGNS, "svg");
    web.setAttribute("class", "stack__web");
    var lineEls = edges.map(function () {
      var ln = document.createElementNS(SVGNS, "line");
      web.appendChild(ln);
      return ln;
    });
    sphereEl.insertBefore(web, sphereEl.firstChild);

    var rotY = 0, rotX = -0.32;
    var velY = 0, velX = 0;
    var tiltPhase = Math.random() * Math.PI * 2;
    var baseSpeed = reduceMotion ? 0 : 0.0036;
    var dragging = false, lastPX = 0, lastPY = 0;
    var radius = 0, half = 0;
    var sphereVisible = true;

    function setRadius() {
      half = sphereEl.clientWidth / 2;
      radius = half - (window.innerWidth < 520 ? 36 : 52);
    }
    setRadius();
    window.addEventListener("resize", setRadius);

    var tapItem = null, downX = 0, downY = 0;
    var hintEl = document.getElementById("sphereHint");
    var hintTimer = null;
    // phones have no hover, so tapping a tool shows its name in the line under the sphere for a moment
    function showToolName(name) {
      if (!hintEl || !name) return;
      hintEl.textContent = name.toUpperCase();
      hintEl.classList.add("is-name");
      clearTimeout(hintTimer);
      hintTimer = setTimeout(function () {
        hintEl.textContent = "DRAG TO SPIN";
        hintEl.classList.remove("is-name");
      }, 1800);
    }

    sphereEl.addEventListener("pointerdown", function (e) {
      dragging = true;
      lastPX = downX = e.clientX; lastPY = downY = e.clientY;
      tapItem = e.target.closest(".sphere-item");
      // a mouse keeps hold of the drag; a finger must not, so the browser stays free to take a
      // vertical swipe as page scroll (touch-action: pan-y) instead of the sphere swallowing it
      if (e.pointerType !== "touch") sphereEl.setPointerCapture(e.pointerId);
    });
    sphereEl.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      velY = (e.clientX - lastPX) * 0.0045;
      velX = e.pointerType === "touch" ? 0 : -(e.clientY - lastPY) * 0.003;
      rotY += velY;
      rotX += velX;
      rotX = Math.max(-1.25, Math.min(1.25, rotX));
      lastPX = e.clientX; lastPY = e.clientY;
    });
    function endDrag() { dragging = false; }
    sphereEl.addEventListener("pointerup", function (e) {
      if (e.pointerType === "touch" && tapItem && Math.hypot(e.clientX - downX, e.clientY - downY) < 8) {
        showToolName(tapItem.getAttribute("data-tip"));
      }
      endDrag();
    });
    sphereEl.addEventListener("pointercancel", endDrag);

    function renderSphere() {
      if (!dragging) {
        velY *= 0.95;
        velX *= 0.9;
        rotY += baseSpeed + velY;
        // precess the tilt so the two pole icons are never frozen on the axis
        tiltPhase += reduceMotion ? 0 : 0.0042;
        var targetX = -0.32 + Math.sin(tiltPhase) * 0.6;
        rotX += velX + (targetX - rotX) * 0.025;
        rotX = Math.max(-1.25, Math.min(1.25, rotX));
      }
      var cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      var cosX = Math.cos(rotX), sinX = Math.sin(rotX);

      var i, p;
      for (i = 0; i < items.length; i++) {
        p = items[i];
        var x1 = p.x * cosY + p.z * sinY;
        var z1 = -p.x * sinY + p.z * cosY;
        var y2 = p.y * cosX - z1 * sinX;
        var z2 = p.y * sinX + z1 * cosX;
        p.px = x1; p.py = y2; p.pz = z2;

        var scale = 0.55 + ((z2 + 1) / 2) * 0.6;
        var opacity = 0.18 + ((z2 + 1) / 2) * 0.82;
        p.el.style.transform =
          "translate(-50%,-50%) translate3d(" + (x1 * radius).toFixed(1) + "px," +
          (y2 * radius).toFixed(1) + "px,0) scale(" + scale.toFixed(3) + ")";
        p.el.style.opacity = opacity.toFixed(2);
        p.el.style.zIndex = Math.round((z2 + 1) * 50) + 2;
      }

      // redraw the web
      for (i = 0; i < edges.length; i++) {
        var A = items[edges[i][0]], B = items[edges[i][1]];
        var ln = lineEls[i];
        ln.setAttribute("x1", (half + A.px * radius).toFixed(1));
        ln.setAttribute("y1", (half + A.py * radius).toFixed(1));
        ln.setAttribute("x2", (half + B.px * radius).toFixed(1));
        ln.setAttribute("y2", (half + B.py * radius).toFixed(1));
        var depth = (A.pz + B.pz) * 0.5;          // -1 (back) .. 1 (front)
        ln.setAttribute("stroke-opacity", (0.04 + ((depth + 1) / 2) * 0.2).toFixed(3));
      }
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        sphereVisible = entries[0].isIntersecting;
      }, { rootMargin: "100px" }).observe(sphereEl);
    }

    gsap.ticker.add(function () {
      if (sphereVisible) renderSphere();
    });
  }

  /* ============================================================
     HERO — Three.js particle wave
     three.js is ~600 KB, so it no longer blocks the page: it downloads in the background
     (started at the bottom of this file) and the wave fades in whenever it arrives.
     ============================================================ */
  function initThree() {
    if (!window.THREE) return;
    var canvas = document.getElementById("heroCanvas");
    var hero = document.getElementById("hero");
    if (!canvas) return;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: false });
    } catch (e) { return; }

    var scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0d0e0c, 10, 30);

    var camera = new THREE.PerspectiveCamera(55, 1, 0.1, 60);
    camera.position.set(0, 5.4, 13);

    var isSmall = window.innerWidth < 820;
    var COLS = isSmall ? 70 : 120;
    var ROWS = isSmall ? 42 : 64;
    var SPACING = 0.6;

    var count = COLS * ROWS;
    var positions = new Float32Array(count * 3);
    var idx = 0;
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        positions[idx++] = (c - COLS / 2) * SPACING;
        positions[idx++] = 0;
        positions[idx++] = 4 - r * SPACING;
      }
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    var mat = new THREE.PointsMaterial({
      color: 0xd6fb41,
      size: 0.05,
      transparent: true,
      opacity: 0,              // faded in below, so a late arrival doesn't pop in
      sizeAttenuation: true,
      depthWrite: false
    });
    scene.add(new THREE.Points(geo, mat));
    gsap.to(mat, { opacity: 0.5, duration: 1.6, ease: "power2.out" });

    var mouseX = 0;
    if (!isTouch) {
      window.addEventListener("mousemove", function (e) {
        mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      });
    }

    function resize() {
      var w = hero.clientWidth, h = hero.clientHeight;
      renderer.setSize(w, h, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);

    var heroVisible = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        heroVisible = entries[0].isIntersecting;
      }).observe(hero);
    }

    var clock = new THREE.Clock();
    var pos = geo.attributes.position;

    gsap.ticker.add(function () {
      if (!heroVisible) return;
      var t = clock.getElapsedTime();
      for (var i = 0; i < count; i++) {
        var x = pos.array[i * 3];
        var z = pos.array[i * 3 + 2];
        pos.array[i * 3 + 1] =
          Math.sin(x * 0.45 + t * 1.1) * 0.32 +
          Math.cos(z * 0.38 + t * 0.9) * 0.32;
      }
      pos.needsUpdate = true;

      camera.position.x += (mouseX * 1.8 - camera.position.x) * 0.04;
      camera.lookAt(0, 0, -4);
      renderer.render(scene, camera);
    });

    // fade the wave out as the hero scrolls away
    gsap.to(canvas, {
      opacity: 0,
      scrollTrigger: { trigger: hero, start: "40% top", end: "bottom top", scrub: true }
    });
  }

  if (!reduceMotion && document.getElementById("heroCanvas")) {
    var threeScript = document.createElement("script");
    threeScript.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.149.0/three.min.js";
    threeScript.async = true;
    threeScript.onload = initThree;
    document.head.appendChild(threeScript);
  }

  /* ============================================================
     HERO PARALLAX ON SCROLL
     ============================================================ */
  if (!reduceMotion && document.querySelector(".hero__center")) {
    gsap.to(".hero__center", {
      yPercent: 18, opacity: 0.25, ease: "none",
      scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true }
    });
  }

  /* ============================================================
     EMAIL — phones open the mail app (mailto works there);
     computers copy the address, because a mailto link silently does
     nothing on a computer that has no mail app set up (most Gmail-in-browser users)
     ============================================================ */
  var emailBtn = document.getElementById("emailBtn");
  var emailText = document.getElementById("emailText");
  if (emailBtn && !isTouch) {
    var emailTimer;
    emailBtn.setAttribute("data-tip", "Copy email address");
    emailBtn.addEventListener("click", function (e) {
      e.preventDefault();
      function done() {
        emailBtn.style.minWidth = emailBtn.offsetWidth + "px"; // keep the pill's width steady
        emailText.textContent = "Copied to clipboard";
        emailBtn.classList.add("is-copied");
        clearTimeout(emailTimer);
        emailTimer = setTimeout(function () {
          emailText.textContent = EMAIL;
          emailBtn.classList.remove("is-copied");
          emailBtn.style.minWidth = "";
        }, 2200);
      }
      // copying failed (old browser, blocked permission): fall back to the mail app
      function fallback() { window.location.href = emailBtn.href; }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(EMAIL).then(done, fallback);
      } else {
        var ta = document.createElement("textarea");
        ta.value = EMAIL;
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (err) {}
        document.body.removeChild(ta);
        if (ok) done(); else fallback();
      }
    });
  }

})();
