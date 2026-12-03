/* Portfolio interactions: navigation, config-driven links, galleries, lightbox, reveal. */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.add("js");

  /* ---------- Config-driven links (email, LinkedIn, CV) ---------- */
  function applyConfig() {
    var cfg = window.PORTFOLIO_CONFIG || {};
    var isValidUrl = function (v) { return /^https?:\/\//i.test(v); };

    var handlers = {
      email: function (el, label) {
        var v = (cfg.email || "").trim();
        if (v && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
          el.href = "mailto:" + v;
          if (label) label.textContent = v;
          return true;
        }
        return false;
      },
      linkedin: function (el, label) {
        var v = (cfg.linkedin || "").trim();
        if (v && isValidUrl(v)) {
          el.href = v;
          el.target = "_blank";
          el.rel = "noopener noreferrer";
          if (label) label.textContent = label.closest(".contact-link") ? v.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "") : "LinkedIn";
          return true;
        }
        return false;
      },
      cv: function (el, label) {
        var v = (cfg.cvUrl || "").trim();
        if (v) {
          el.href = v;
          el.setAttribute("download", "");
          if (label) label.textContent = "Download CV";
          return true;
        }
        return false;
      }
    };

    document.querySelectorAll("[data-config]").forEach(function (el) {
      var key = el.getAttribute("data-config");
      var label = el.querySelector("[data-config-label]");
      var ok = handlers[key] && handlers[key](el, label);
      if (!ok && key !== "cv") {
        // Unconfigured: keep it visibly labelled as a placeholder and non-navigating.
        el.classList.add("is-placeholder");
        el.removeAttribute("href");
        el.setAttribute("aria-disabled", "true");
        el.setAttribute("title", "Not available yet");
      }
      // An unset CV keeps its "CV available on request" label and links to #contact.
    });
  }

  /* ---------- Header state + mobile menu ---------- */
  function initNav() {
    var header = document.querySelector(".site-header");
    var toggle = document.querySelector(".nav-toggle");
    var menu = document.getElementById("nav-menu");
    if (!header || !toggle || !menu) return;

    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 12); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.querySelector(".sr-only").textContent = open ? "Close menu" : "Open menu";
      menu.classList.toggle("is-open", open);
      header.classList.toggle("menu-open", open);
    };

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) setOpen(false);
    });

    // Highlight the nav link for the section in view
    if (!("IntersectionObserver" in window)) return;
    var links = {};
    menu.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = links[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          Object.keys(links).forEach(function (k) {
            links[k].classList.remove("is-active");
            links[k].removeAttribute("aria-current");
          });
          link.classList.add("is-active");
          link.setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  /* ---------- Project galleries ---------- */
  function initGalleries() {
    document.querySelectorAll("[data-gallery]").forEach(function (gallery) {
      var mainImg = gallery.querySelector(".gallery-main img");
      var caption = gallery.querySelector(".gallery-main figcaption");
      var thumbs = gallery.querySelectorAll(".gallery-thumbs button");

      thumbs.forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (btn.classList.contains("is-active")) return;
          thumbs.forEach(function (b) { b.classList.remove("is-active"); b.setAttribute("aria-pressed", "false"); });
          btn.classList.add("is-active");
          btn.setAttribute("aria-pressed", "true");

          mainImg.classList.add("is-loading");
          var next = new Image();
          next.onload = function () {
            mainImg.src = btn.dataset.src;
            mainImg.width = Number(btn.dataset.w);
            mainImg.height = Number(btn.dataset.h);
            mainImg.alt = btn.dataset.alt || "";
            caption.textContent = btn.dataset.caption || "";
            mainImg.classList.remove("is-loading");
          };
          next.onerror = function () {
            // Keep the current chart if the new one fails to load.
            mainImg.classList.remove("is-loading");
            btn.classList.remove("is-active");
            btn.disabled = true;
          };
          next.src = btn.dataset.src;
        });
      });
    });
  }

  /* ---------- Lightbox ---------- */
  function initLightbox() {
    var dialog = document.querySelector(".lightbox");
    if (!dialog || typeof dialog.showModal !== "function") return; // graceful: images still visible inline
    var img = dialog.querySelector(".lightbox-img");
    var cap = dialog.querySelector(".lightbox-caption");
    var lastTrigger = null;

    document.querySelectorAll(".gallery-zoom").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var source = btn.querySelector("img");
        var figcap = btn.closest("figure").querySelector("figcaption");
        img.src = source.currentSrc || source.src;
        img.alt = source.alt;
        cap.textContent = figcap ? figcap.textContent : "";
        lastTrigger = btn;
        dialog.showModal();
      });
    });

    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) dialog.close(); // click on backdrop
    });
    dialog.addEventListener("close", function () {
      if (lastTrigger) lastTrigger.focus();
    });
  }

  /* ---------- Image error fallback ---------- */
  function initImageFallbacks() {
    document.querySelectorAll(".gallery img").forEach(function (im) {
      im.addEventListener("error", function () {
        var holder = im.closest(".gallery-zoom");
        if (!holder || holder.dataset.failed) return;
        holder.dataset.failed = "1";
        holder.disabled = true;
        holder.style.background = "transparent";
        holder.innerHTML = '<span style="display:block;padding:3rem 1rem;text-align:center;color:var(--text-3);font-size:.9rem">Chart unavailable. See the notebook on GitHub.</span>';
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    items.forEach(function (el) { io.observe(el); });
  }

  function initYear() {
    var y = document.querySelector("[data-year]");
    if (y) y.textContent = String(new Date().getFullYear());
  }

  function init() {
    applyConfig();
    initNav();
    initGalleries();
    initLightbox();
    initImageFallbacks();
    initReveal();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
