/* =============================================================
   ADELITAS — main.js
   Vanilla JS, patrón IIFE (funciona en file://, FTP y CDN).
   Sin frameworks, sin librerías. Scroll reveals con IntersectionObserver.
   Cada init va envuelto en safe(): un fallo no rompe el resto.
   ============================================================= */
(function () {
  "use strict";

  var DATA = window.__ADELITAS__ || {};
  var $ = function (s, sc) { return (sc || document).querySelector(s); };
  var $$ = function (s, sc) { return Array.prototype.slice.call((sc || document).querySelectorAll(s)); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "]", e); }
  }

  /* ---------------------------------------------------------
     Idioma (EN / ES)
     El inglés vive en el HTML; el español en data-es.
     --------------------------------------------------------- */
  var lang = "en";

  function t(key) {
    var pack = (DATA.i18n && DATA.i18n[lang]) || {};
    return pack[key] || key;
  }

  function applyLang(next) {
    lang = next === "es" ? "es" : "en";
    document.documentElement.lang = lang;

    $$("[data-es]").forEach(function (el) {
      // data-html: el texto lleva markup (p. ej. <strong>) y se intercambia como HTML
      var isHTML = el.hasAttribute("data-html");
      if (!el.hasAttribute("data-en")) {
        el.setAttribute("data-en", isHTML ? el.innerHTML.trim() : el.textContent);
      }
      var value = lang === "es" ? el.getAttribute("data-es") : el.getAttribute("data-en");
      if (isHTML) { el.innerHTML = value; } else { el.textContent = value; }
    });
    $$("[data-es-aria]").forEach(function (el) {
      if (!el.hasAttribute("data-en-aria")) el.setAttribute("data-en-aria", el.getAttribute("aria-label") || "");
      el.setAttribute("aria-label", lang === "es" ? el.getAttribute("data-es-aria") : el.getAttribute("data-en-aria"));
    });
    $$("[data-es-ph]").forEach(function (el) {
      if (!el.hasAttribute("data-en-ph")) el.setAttribute("data-en-ph", el.getAttribute("placeholder") || "");
      el.setAttribute("placeholder", lang === "es" ? el.getAttribute("data-es-ph") : el.getAttribute("data-en-ph"));
    });

    $$(".lang button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });

    try { localStorage.setItem("adelitas-lang", lang); } catch (e) {}

    // Refrescos de lo que arma JS
    safe(paintChile, "paintChile");
    safe(paintOpenStatus, "paintOpenStatus");
    safe(paintClock, "paintClock");
  }

  function initLang() {
    var stored = null;
    try { stored = localStorage.getItem("adelitas-lang"); } catch (e) {}
    // El sitio es en inglés por defecto: el español se elige, no se adivina.
    var qs = new URLSearchParams(location.search).get("lang");
    applyLang(qs || stored || "en");

    $$(".lang button").forEach(function (b) {
      b.addEventListener("click", function () { applyLang(b.getAttribute("data-lang")); });
    });
  }

  /* ---------------------------------------------------------
     Hora de Santa Fe (independiente de la zona del visitante)
     --------------------------------------------------------- */
  function santaFeNow() {
    var tz = DATA.timezone || "America/Denver";
    try {
      return new Date(new Date().toLocaleString("en-US", { timeZone: tz }));
    } catch (e) {
      return new Date();
    }
  }

  function fmt12(h, m) {
    var suffix = h >= 12 ? "PM" : "AM";
    var hh = h % 12; if (hh === 0) hh = 12;
    return hh + (m ? ":" + String(m).padStart(2, "0") : "") + " " + suffix;
  }

  /* ---------------------------------------------------------
     Píldora "¿está abierto ahora?"
     --------------------------------------------------------- */
  function paintOpenStatus() {
    var pill = $("[data-open-pill]");
    var label = $("[data-open-text]");
    if (!pill || !label || !DATA.hours) return;

    var now = santaFeNow();
    var day = now.getDay();
    var today = DATA.hours[day];
    var minutes = now.getHours() * 60 + now.getMinutes();
    var open = today && minutes >= today[0] * 60 && minutes < today[1] * 60;

    pill.classList.toggle("pill--open", !!open);
    pill.classList.toggle("pill--closed", !open);

    if (open) {
      label.textContent = t("openNow") + " · " + t("closesAt").replace("{time}", fmt12(today[1], 0));
    } else {
      var beforeOpen = today && minutes < today[0] * 60;
      if (beforeOpen) {
        label.textContent = t("closed") + " · " + t("opensAt").replace("{time}", fmt12(today[0], 0));
      } else {
        var next = DATA.hours[(day + 1) % 7];
        label.textContent = t("closed") + " · " + t("opensTomorrow").replace("{time}", fmt12(next[0], 0));
      }
    }
  }

  /* ---------------------------------------------------------
     Reloj de Santa Fe + aviso de desayuno
     --------------------------------------------------------- */
  function paintClock() {
    var out = $("[data-local-clock]");
    if (!out) return;
    var now = santaFeNow();
    out.textContent = fmt12(now.getHours(), now.getMinutes());

    var live = $("[data-breakfast-live]");
    if (live) {
      var day = now.getDay();
      var open = DATA.hours[day];
      var minutes = now.getHours() * 60 + now.getMinutes();
      var serving = open && minutes >= open[0] * 60 && now.getHours() < 11;
      live.hidden = !serving;
    }
  }

  function initClock() {
    paintClock();
    setInterval(function () { safe(paintClock, "paintClock"); }, 30000);
    setInterval(function () { safe(paintOpenStatus, "paintOpenStatus"); }, 60000);
  }

  /* ---------------------------------------------------------
     Tabla de horarios: resaltar el día de hoy
     --------------------------------------------------------- */
  function initHoursTable() {
    var table = $("[data-hours]");
    if (!table) return;
    var day = String(santaFeNow().getDay());
    $$("tr[data-day]", table).forEach(function (tr) {
      tr.classList.toggle("is-today", tr.getAttribute("data-day") === day);
    });
  }

  /* ---------------------------------------------------------
     Header sticky + barra inferior móvil
     --------------------------------------------------------- */
  function initChrome() {
    var header = $("[data-header]");
    var bar = $("[data-actionbar]");
    if (bar) document.body.classList.add("has-actionbar");

    var onScroll = function () {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      if (header) header.classList.toggle("is-scrolled", y > 8);
      if (bar) bar.classList.toggle("is-visible", y > 400);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------------------------------------------------
     Red / Green / Christmas
     --------------------------------------------------------- */
  var chileKey = "red";

  function paintChile() {
    var section = $("[data-chile-section]");
    if (!section || !DATA.chile) return;
    var item = DATA.chile[chileKey];
    if (!item) return;

    section.setAttribute("data-chile", chileKey);

    var img = $("[data-chile-img]", section);
    if (img && img.getAttribute("src") !== item.img) img.setAttribute("src", item.img);
    if (img) img.setAttribute("alt", item.alt[lang] || item.alt.en);

    var name = $("[data-chile-name]", section);
    if (name) name.textContent = item.name[lang] || item.name.en;

    var desc = $("[data-chile-desc]", section);
    if (desc) {
      desc.textContent = item.desc[lang] || item.desc.en;
      desc.removeAttribute("data-es");   // ya lo maneja este módulo
      desc.removeAttribute("data-en");
    }

    $$("[data-chile-tab]", section).forEach(function (tab) {
      var active = tab.getAttribute("data-chile-tab") === chileKey;
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("tabindex", active ? "0" : "-1");
    });

    var panel = $("#panel-chile", section);
    if (panel) panel.setAttribute("aria-labelledby", "tab-" + chileKey);
  }

  function initChile() {
    var section = $("[data-chile-section]");
    if (!section) return;
    var tabs = $$("[data-chile-tab]", section);
    if (!tabs.length) return;

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        chileKey = tab.getAttribute("data-chile-tab");
        paintChile();
      });
      tab.addEventListener("keydown", function (e) {
        var dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!dir) return;
        e.preventDefault();
        var next = tabs[(i + dir + tabs.length) % tabs.length];
        chileKey = next.getAttribute("data-chile-tab");
        paintChile();
        next.focus();
      });
    });

    paintChile();
  }

  /* ---------------------------------------------------------
     Reveals al scroll — threshold bajo + red de seguridad
     --------------------------------------------------------- */
  function initReveals() {
    var items = $$(".reveal");
    if (!items.length) return;

    // Escalonado de 60ms entre hermanos
    items.forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentNode.children, function (n) {
        return n.classList && n.classList.contains("reveal");
      });
      var i = sibs.indexOf(el);
      if (i > 0) el.style.setProperty("--d", Math.min(i, 6) * 60 + "ms");
    });

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-revealed"); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-revealed");
        io.unobserve(e.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -2% 0px" });

    items.forEach(function (el) { io.observe(el); });

    // Red de seguridad: a los 6s se revela TODO lo que siga oculto.
    // Sin condiciones: el contenido nunca puede quedar invisible.
    setTimeout(function () {
      $$(".reveal:not(.is-revealed)").forEach(function (el) {
        el.classList.add("is-revealed");
      });
    }, 6000);
  }

  /* ---------------------------------------------------------
     Contadores
     --------------------------------------------------------- */
  function initCounters() {
    var nodes = $$("[data-count]");
    if (!nodes.length) return;

    var run = function (el) {
      var end = parseInt(el.getAttribute("data-count"), 10);
      if (isNaN(end)) return;
      if (reduced) { el.textContent = end; return; }

      var start = end > 1900 ? end - 27 : 0;
      var t0 = null;
      var step = function (ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min((ts - t0) / 1200, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(start + (end - start) * eased);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if (!("IntersectionObserver" in window)) { nodes.forEach(run); return; }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        run(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.05 });

    nodes.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------
     Anclas con offset de header
     --------------------------------------------------------- */
  function initAnchors() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var offset = (document.querySelector(".header") || {}).offsetHeight || 56;
      var extra = document.querySelector(".menu-tools") ? 108 : 12;
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.pageYOffset - offset - extra,
        behavior: reduced ? "auto" : "smooth"
      });
      if (history.replaceState) history.replaceState(null, "", id);
    });
  }

  /* ---------------------------------------------------------
     Formulario de eventos → compone un mailto
     (sitio estático: no hay backend, y es honesto decirlo)
     --------------------------------------------------------- */
  function initEventForm() {
    var form = $("[data-event-form]");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var get = function (n) { return (form.elements[n] && form.elements[n].value || "").trim(); };
      var name = get("name"), phone = get("phone"), date = get("date"), guests = get("guests");
      var note = form.querySelector(".form-note");

      if (!name || !phone || !date || !guests) {
        if (note) { note.textContent = t("formIncomplete"); note.style.color = "var(--chile-red)"; }
        return;
      }

      var body = t("mailBody")
        .replace("{name}", name).replace("{phone}", phone)
        .replace("{date}", date).replace("{guests}", guests);

      if (note) { note.textContent = t("formSent"); note.style.color = "var(--chile-verde)"; }
      window.location.href = "mailto:" + DATA.email +
        "?subject=" + encodeURIComponent(t("mailSubject")) +
        "&body=" + encodeURIComponent(body);
    });
  }

  /* ---------------------------------------------------------
     Año del footer
     --------------------------------------------------------- */
  function initYear() {
    var y = $("[data-year]");
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------------------
     PÁGINA MENÚ — buscador + chips de categoría
     --------------------------------------------------------- */
  function initMenuSearch() {
    var input = $("[data-menu-search]");
    if (!input) return;
    var items = $$(".menu-item");
    var empty = $("[data-menu-empty]");

    // Sin acentos y en minúscula: "camarón" y "camaron" tienen que encontrar lo mismo
    var norm = function (s) {
      return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    };

    // El índice de búsqueda incluye el texto visible, las palabras clave
    // y las dos traducciones, así se busca en inglés o en español siempre.
    items.forEach(function (item) {
      var alt = $$("[data-es]", item).map(function (el) {
        return (el.getAttribute("data-es") || "") + " " + (el.getAttribute("data-en") || "");
      }).join(" ");
      item.setAttribute("data-haystack",
        norm(item.textContent + " " + (item.getAttribute("data-search") || "") + " " + alt));
    });

    var run = function () {
      var q = norm(input.value.trim());
      var hits = 0;

      items.forEach(function (item) {
        var hay = item.getAttribute("data-haystack") || "";
        var show = !q || hay.indexOf(q) !== -1;
        item.hidden = !show;
        if (show) hits++;
      });

      // Ocultar secciones sin resultados
      $$(".menu-section").forEach(function (sec) {
        var visible = $$(".menu-item", sec).some(function (i) { return !i.hidden; });
        sec.hidden = !!q && !visible;
      });

      if (empty) {
        empty.textContent = t("noResults");
        empty.classList.toggle("is-visible", hits === 0);
      }
    };

    input.addEventListener("input", run);
    run();
  }

  function initMenuChips() {
    var chips = $$(".chip");
    var sections = $$(".menu-section");
    if (!chips.length || !sections.length) return;

    if (!("IntersectionObserver" in window)) return;

    var setActive = function (id) {
      chips.forEach(function (c) {
        c.classList.toggle("is-active", c.getAttribute("href") === "#" + id);
      });
    };

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) setActive(e.target.id);
      });
    }, { rootMargin: "-30% 0px -60% 0px", threshold: 0.01 });

    sections.forEach(function (s) { io.observe(s); });
    setActive(sections[0].id);

    // Mantener el chip activo a la vista dentro del scroller horizontal
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        chips.forEach(function (x) { x.classList.remove("is-active"); });
        c.classList.add("is-active");
      });
    });
  }

  function initWeeklySpecials() {
    var rows = $$("[data-special-day]");
    if (!rows.length) return;
    var day = String(santaFeNow().getDay());
    rows.forEach(function (r) {
      r.classList.toggle("is-today", r.getAttribute("data-special-day") === day);
    });
  }

  /* ---------------------------------------------------------
     Boot
     --------------------------------------------------------- */
  function boot() {
    safe(initLang, "initLang");
    safe(initChrome, "initChrome");
    safe(paintOpenStatus, "paintOpenStatus");
    safe(initClock, "initClock");
    safe(initHoursTable, "initHoursTable");
    safe(initChile, "initChile");
    safe(initReveals, "initReveals");
    safe(initCounters, "initCounters");
    safe(initAnchors, "initAnchors");
    safe(initEventForm, "initEventForm");
    safe(initYear, "initYear");
    safe(initMenuSearch, "initMenuSearch");
    safe(initMenuChips, "initMenuChips");
    safe(initWeeklySpecials, "initWeeklySpecials");
    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
