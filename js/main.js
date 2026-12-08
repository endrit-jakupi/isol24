(function () {
  "use strict";

  var LANGS = ["de", "fr", "en"];
  var STORAGE_KEY = "isol24-lang";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var currentLang = "de";

  function t(key) {
    var dict = window.I18N[currentLang] || window.I18N.de;
    return dict[key] != null ? dict[key] : window.I18N.de[key];
  }

  /* ---------- Language ---------- */
  function applyLanguage(lang) {
    if (LANGS.indexOf(lang) === -1) lang = "de";
    currentLang = lang;
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
    });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
      el.setAttribute("alt", t(el.getAttribute("data-i18n-alt")));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
    });
    document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      el.setAttribute("title", t(el.getAttribute("data-i18n-title")));
    });

    document.title = t("meta.title");
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", t("meta.description"));

    document.querySelector(".lang-current").textContent = lang.toUpperCase();
    document.querySelectorAll(".lang-menu [data-lang]").forEach(function (b) {
      b.setAttribute("aria-checked", String(b.dataset.lang === lang));
    });

    // keep a pending form message in the new language
    var status = document.querySelector(".form-status");
    if (status && status.dataset.key) status.textContent = t(status.dataset.key);

    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* storage unavailable */ }
  }

  function initialLanguage() {
    var param = new URLSearchParams(location.search).get("lang");
    if (param && LANGS.indexOf(param) !== -1) return param;
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved && LANGS.indexOf(saved) !== -1) return saved;
    } catch (e) { /* storage unavailable */ }
    return "de";
  }

  var langToggle = document.querySelector(".lang-toggle");
  var langMenu = document.getElementById("lang-menu");
  var langItems = Array.prototype.slice.call(langMenu.querySelectorAll("button"));

  function openLang(open, focusFirst) {
    langMenu.hidden = !open;
    langToggle.setAttribute("aria-expanded", String(open));
    if (open && focusFirst) {
      var active = langMenu.querySelector('[aria-checked="true"]') || langItems[0];
      active.focus();
    }
  }
  langToggle.addEventListener("click", function () {
    openLang(langMenu.hidden, false);
  });
  langToggle.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openLang(true, true);
    }
  });
  langMenu.addEventListener("keydown", function (e) {
    var i = langItems.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); langItems[(i + 1) % langItems.length].focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); langItems[(i - 1 + langItems.length) % langItems.length].focus(); }
    if (e.key === "Escape") { openLang(false); langToggle.focus(); }
    if (e.key === "Tab") openLang(false);
  });
  langItems.forEach(function (b) {
    b.addEventListener("click", function () {
      applyLanguage(b.dataset.lang);
      openLang(false);
      langToggle.focus();
    });
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".lang")) openLang(false);
  });

  applyLanguage(initialLanguage());

  /* ---------- Mobile menu ---------- */
  var menuToggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
  }
  // close the menu if the screen gets wide (e.g. an iPad turned sideways)
  var wideScreen = window.matchMedia("(min-width: 901px)");
  if (wideScreen.addEventListener) {
    wideScreen.addEventListener("change", function (e) { if (e.matches) setMenu(false); });
  }
  menuToggle.addEventListener("click", function () {
    setMenu(!nav.classList.contains("is-open"));
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      menuToggle.focus();
    }
  });

  /* ---------- Logo: back to the top of the homepage ---------- */
  // The header and footer logos link to #top (the sticky header). The browser sees the
  // header as already on screen and would not move, so scroll to the very top ourselves.
  document.querySelectorAll('a[href="#top"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      setMenu(false);
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    });
  });

  /* ---------- Active nav link ---------- */
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll("a"));
  if ("IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navLinks.forEach(function (a) {
      var href = a.getAttribute("href");
      if (href.charAt(0) !== "#") return; // links to another page
      var s = document.querySelector(href);
      if (s) sectionObserver.observe(s);
    });
  }

  // Arriving from another page (e.g. referenzen.html → index.html#kontakt):
  // jump to the section once images have loaded and the layout is final.
  if (location.hash.length > 1) {
    window.addEventListener("load", function () {
      var target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
    });
  }

  /* ---------- Scroll reveal ---------- */
  // Content rises in as it scrolls into view. Works on every page and for new sections:
  // listed parts are picked up automatically, any other element can use data-reveal,
  // and a new section with none of these gets its container content revealed.
  var REVEAL = [
    ".section-head > *",
    ".svc-item",
    ".ref",
    ".project",
    ".gallery-grid li",
    ".contact-info > *",
    ".contact-form > .field",
    ".contact-form > .form-actions",
    "[data-reveal]"
  ].join(",");
  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealEls = Array.prototype.slice.call(document.querySelectorAll(REVEAL));
    document.querySelectorAll("main > section:not(.hero)").forEach(function (sec) {
      if (!sec.querySelector(REVEAL)) {
        sec.querySelectorAll(".container > *").forEach(function (el) { revealEls.push(el); });
      }
    });
    var revealObserver = new IntersectionObserver(function (entries) {
      // items that appear together come in one after another, top-left first
      var shown = entries.filter(function (e) { return e.isIntersecting; });
      shown.sort(function (a, b) {
        return (a.boundingClientRect.top - b.boundingClientRect.top) || (a.boundingClientRect.left - b.boundingClientRect.left);
      });
      shown.forEach(function (e, i) {
        e.target.style.setProperty("--reveal-delay", Math.min(i, 6) * 0.09 + "s");
        e.target.classList.add("is-in");
        revealObserver.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    revealEls.forEach(function (el) {
      if (el.closest(".hero")) return;
      el.classList.add("reveal");
      revealObserver.observe(el);
    });
  }

  /* ---------- References: click a strip to open it (one at a time) ---------- */
  var refs = Array.prototype.slice.call(document.querySelectorAll(".ref"));
  refs.forEach(function (ref) {
    ref.querySelector(".ref-btn").addEventListener("click", function () {
      var open = !ref.classList.contains("is-open");
      refs.forEach(function (other) {
        var on = other === ref && open;
        other.classList.toggle("is-open", on);
        other.querySelector(".ref-btn").setAttribute("aria-expanded", String(on));
      });
    });
  });

  /* ---------- Services list (+ opens the text) ---------- */
  document.querySelectorAll(".svc-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      btn.closest(".svc-item").classList.toggle("is-open", open);
    });
  });

  /* ---------- Before / after sliders ---------- */
  // The divider follows the page scroll: scrolling down wipes from "Vorher" to "Nachher",
  // scrolling back up reverses it. Nothing moves on its own. Once a visitor drags a slider
  // (or uses the arrow keys), that slider stays where they left it until it has left the screen.
  var WIPE_START = 0.85; // slider centre at 85% of the screen height: divider at the right (all "Vorher")
  var WIPE_END = 0.35;   // slider centre at 35%: divider at the left (all "Nachher")
  var sliders = [];
  document.querySelectorAll(".ba").forEach(function (ba) {
    var range = ba.querySelector(".ba-range");
    var slider = { ba: ba, held: false };
    var dragging = false;

    function setPos(p) {
      p = Math.max(0, Math.min(100, p));
      ba.style.setProperty("--pos", p + "%");
      range.value = Math.round(p);
      ba.dataset.side = p < 20 ? "after" : p > 80 ? "before" : "";
    }
    slider.setPos = setPos;

    function fromPointer(e) {
      var r = ba.getBoundingClientRect();
      setPos(((e.clientX - r.left) / r.width) * 100);
    }

    ba.addEventListener("pointerdown", function (e) {
      slider.held = true;
      dragging = true;
      ba.setPointerCapture(e.pointerId);
      fromPointer(e);
    });
    ba.addEventListener("pointermove", function (e) {
      if (dragging) fromPointer(e);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (type) {
      ba.addEventListener(type, function () { dragging = false; });
    });
    range.addEventListener("input", function () {
      slider.held = true;
      setPos(Number(range.value));
    });
    sliders.push(slider);
  });

  if (sliders.length && !reduceMotion) {
    var wipeQueued = false;
    function wipe() {
      wipeQueued = false;
      var vh = window.innerHeight;
      sliders.forEach(function (s) {
        var r = s.ba.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) { s.held = false; return; } // off screen: scroll takes over again
        if (s.held) return;
        var centre = (r.top + r.height / 2) / vh;
        var t = (WIPE_START - centre) / (WIPE_START - WIPE_END); // 0 → 1 while scrolling down
        s.setPos(100 - Math.max(0, Math.min(1, t)) * 100);
      });
    }
    function queueWipe() {
      if (!wipeQueued) { wipeQueued = true; requestAnimationFrame(wipe); }
    }
    window.addEventListener("scroll", queueWipe, { passive: true });
    window.addEventListener("resize", queueWipe);
    wipe();
  }

  /* ---------- Gallery lightbox ---------- */
  var dialog = document.getElementById("lightbox");
  if (dialog) { // pages without photos (e.g. referenzen.html) have no lightbox
    var lbImg = dialog.querySelector(".lb-img");
    var items = Array.prototype.slice.call(document.querySelectorAll(".g-item"));
    var index = 0;
    var lastFocus = null;

    function show(i) {
      index = (i + items.length) % items.length;
      var img = items[index].querySelector("img");
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
    }
    items.forEach(function (btn, i) {
      btn.setAttribute("aria-haspopup", "dialog");
      btn.addEventListener("click", function () {
        lastFocus = btn;
        show(i);
        if (typeof dialog.showModal === "function") dialog.showModal();
        else dialog.setAttribute("open", "");
      });
    });
    var single = items.length < 2;
    dialog.querySelector(".lb-prev").hidden = single;
    dialog.querySelector(".lb-next").hidden = single;
    dialog.querySelector(".lb-close").addEventListener("click", function () { dialog.close(); });
    dialog.querySelector(".lb-prev").addEventListener("click", function () { show(index - 1); });
    dialog.querySelector(".lb-next").addEventListener("click", function () { show(index + 1); });
    dialog.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", function () {
      if (lastFocus) lastFocus.focus({ focusVisible: false });
    });
  }

  /* ---------- Contact form (Web3Forms) ---------- */
  var form = document.getElementById("contact-form");
  if (!form) return; // the gallery page has no form
  var status = form.querySelector(".form-status");
  var sendBtn = form.querySelector(".btn-send");
  var sendLabel = sendBtn.querySelector(".send-label");

  function setStatus(key, kind) {
    status.dataset.key = key || "";
    status.textContent = key ? t(key) : "";
    status.className = "form-status" + (kind ? " is-" + kind : "");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var firstInvalid = null;
    form.querySelectorAll(".field input, .field textarea").forEach(function (field) {
      var ok = field.checkValidity();
      field.closest(".field").classList.toggle("is-invalid", !ok);
      field.setAttribute("aria-invalid", String(!ok));
      if (!ok && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.reportValidity();
      return;
    }

    var data = new FormData(form);
    var payload = {};
    data.forEach(function (v, k) { payload[k] = v; });
    payload.subject = "[isol24.ch] " + payload.subject;
    payload.language = currentLang.toUpperCase();

    sendBtn.disabled = true;
    sendLabel.textContent = t("contact.sending");
    sendLabel.removeAttribute("data-i18n");
    setStatus("", "");

    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (res) { return res.json().then(function (json) { return { ok: res.ok, json: json }; }); })
      .then(function (r) {
        if (r.ok && r.json.success) {
          form.reset();
          setStatus("contact.success", "success");
        } else {
          throw new Error(r.json && r.json.message);
        }
      })
      .catch(function () {
        setStatus("contact.error", "error");
      })
      .finally(function () {
        sendBtn.disabled = false;
        sendLabel.setAttribute("data-i18n", "contact.send");
        sendLabel.textContent = t("contact.send");
      });
  });

  form.querySelectorAll(".field input, .field textarea").forEach(function (field) {
    field.addEventListener("input", function () {
      if (field.checkValidity()) {
        field.closest(".field").classList.remove("is-invalid");
        field.removeAttribute("aria-invalid");
      }
    });
  });
})();
