/* Layout site — small enhancements only. The site works without JS. */
(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  var isStatic = params.has("static");

  /* Current year */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* Sticky header state */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("mobile-menu");
  if (toggle && menu) {
    var closeMenu = function () {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      document.body.classList.remove("no-scroll");
    };
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.classList.toggle("no-scroll", open);
    });
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  /* Layout wall filter */
  var grid = document.getElementById("layout-grid");
  var count = document.getElementById("layout-count");
  var chips = document.querySelectorAll(".filter-chip");

  function applyFilter(filter) {
    if (!grid) return;
    var tiles = grid.querySelectorAll(".layout-tile");
    var shown = 0;
    tiles.forEach(function (tile) {
      var match = filter === "all" || tile.getAttribute("data-photos") === filter;
      tile.hidden = !match;
      if (match) shown++;
    });
    if (count) {
      if (filter === "all") {
        count.textContent = "Showing all " + shown + " layouts";
      } else if (filter === "5") {
        count.textContent = "Showing " + shown + " layouts for 5+ photos";
      } else {
        count.textContent = "Showing " + shown + " layouts for " + filter + " photos";
      }
    }
  }

  if (chips.length) {
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (other) {
          other.classList.remove("is-active");
          other.setAttribute("aria-pressed", "false");
        });
        chip.classList.add("is-active");
        chip.setAttribute("aria-pressed", "true");
        applyFilter(chip.getAttribute("data-filter"));
      });
    });
  }

  /* Reveal on scroll */
  if (!isStatic && "IntersectionObserver" in window &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var targets = document.querySelectorAll(
      ".section-head, .feature-card, .step, .layout-tile, .studio-art, .studio-copy, .faq-intro, .faq-list, .cta-card, .support-card"
    );
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

    targets.forEach(function (el, index) {
      el.classList.add("reveal");
      var siblings = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : index;
      if (siblings > 0 && siblings < 4) {
        el.style.transitionDelay = (siblings * 55) + "ms";
      }
      observer.observe(el);
    });
  }
})();
