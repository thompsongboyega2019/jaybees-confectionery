/**
 * Jaybees Confectionery — site scripts
 * Vanilla JS, no dependencies. Progressive enhancement throughout:
 * every feature degrades gracefully if its markup isn't on the page.
 */
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------------------------------------------------
     Sticky header shadow + scroll state
  ------------------------------------------------------------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* -------------------------------------------------------------
     Mobile nav toggle
  ------------------------------------------------------------- */
  var navToggle = document.querySelector(".nav-toggle");
  if (navToggle && header) {
    navToggle.addEventListener("click", function () {
      var expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      header.classList.toggle("nav-open", !expanded);
    });

    // Close mobile nav after choosing a link
    document.querySelectorAll(".nav-links a").forEach(function (link) {
      link.addEventListener("click", function () {
        navToggle.setAttribute("aria-expanded", "false");
        header.classList.remove("nav-open");
      });
    });
  }

  /* -------------------------------------------------------------
     Back-to-top button
  ------------------------------------------------------------- */
  var backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    window.addEventListener(
      "scroll",
      function () {
        backToTop.classList.toggle("is-visible", window.scrollY > 600);
      },
      { passive: true }
    );
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* -------------------------------------------------------------
     Hero headline rotator — changes headline every 5 seconds
  ------------------------------------------------------------- */
  var rotator = document.querySelector("[data-headline-rotator]");
  if (rotator) {
    var lines = Array.prototype.slice.call(rotator.querySelectorAll(".line"));
    if (lines.length > 1) {
      var activeIndex = lines.findIndex(function (l) {
        return l.classList.contains("is-active");
      });
      if (activeIndex < 0) activeIndex = 0;

      var rotate = function () {
        var current = lines[activeIndex];
        var nextIndex = (activeIndex + 1) % lines.length;
        var next = lines[nextIndex];

        current.classList.remove("is-active");
        current.setAttribute("aria-hidden", "true");
        next.classList.add("is-active");
        next.removeAttribute("aria-hidden");

        activeIndex = nextIndex;
      };

      window.setInterval(rotate, 5000);
    }
  }

  /* -------------------------------------------------------------
     Hero image slider — 5 images, slide in/out, dots + arrows
  ------------------------------------------------------------- */
  var slider = document.querySelector("[data-hero-slider]");
  if (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll(".hero-slide"));
    var dotsWrap = slider.querySelector(".hero-slider__dots");
    var prevBtn = slider.querySelector(".hero-slider__nav--prev");
    var nextBtn = slider.querySelector(".hero-slider__nav--next");
    var current = 0;
    var timer = null;
    var AUTOPLAY_MS = 5000;

    var dots = [];
    if (dotsWrap) {
      slides.forEach(function (_, i) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", "Show slide " + (i + 1) + " of " + slides.length);
        if (i === 0) dot.classList.add("is-active");
        dot.addEventListener("click", function () {
          goTo(i);
          restartAutoplay();
        });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    function goTo(index) {
      var prevIndex = current;
      slides[prevIndex].classList.remove("is-active");
      slides[prevIndex].classList.add("is-exiting");
      window.setTimeout(function () {
        slides[prevIndex].classList.remove("is-exiting");
      }, 720);

      current = (index + slides.length) % slides.length;
      slides[current].classList.add("is-active");

      dots.forEach(function (d, i) {
        d.classList.toggle("is-active", i === current);
      });
    }

    function next() {
      goTo(current + 1);
    }
    function prev() {
      goTo(current - 1);
    }

    function startAutoplay() {
      if (prefersReducedMotion) return;
      timer = window.setInterval(next, AUTOPLAY_MS);
    }
    function stopAutoplay() {
      if (timer) window.clearInterval(timer);
    }
    function restartAutoplay() {
      stopAutoplay();
      startAutoplay();
    }

    if (nextBtn) nextBtn.addEventListener("click", function () { next(); restartAutoplay(); });
    if (prevBtn) prevBtn.addEventListener("click", function () { prev(); restartAutoplay(); });

    slider.addEventListener("mouseenter", stopAutoplay);
    slider.addEventListener("mouseleave", startAutoplay);
    slider.addEventListener("focusin", stopAutoplay);
    slider.addEventListener("focusout", startAutoplay);

    startAutoplay();
  }

  /* -------------------------------------------------------------
     Gallery filter
  ------------------------------------------------------------- */
  var filterBar = document.querySelector("[data-gallery-filter]");
  if (filterBar) {
    var filterButtons = Array.prototype.slice.call(filterBar.querySelectorAll(".filter-btn"));
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-gallery-item]"));

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        filterButtons.forEach(function (b) {
          b.classList.remove("is-active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-pressed", "true");

        var category = btn.getAttribute("data-filter");
        items.forEach(function (item) {
          var match = category === "all" || item.getAttribute("data-category") === category;
          item.hidden = !match;
        });
      });
    });
  }

  /* -------------------------------------------------------------
     Gallery lightbox
  ------------------------------------------------------------- */
  var lightbox = document.querySelector("[data-lightbox]");
  if (lightbox) {
    var lightboxImg = lightbox.querySelector("img");
    var lightboxCaption = lightbox.querySelector("figcaption");
    var closeBtn = lightbox.querySelector(".gallery-lightbox__close");
    var lastFocused = null;

    function openLightbox(trigger) {
      var img = trigger.querySelector("img");
      if (!img) return;
      lastFocused = trigger;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      if (lightboxCaption) {
        lightboxCaption.textContent = trigger.getAttribute("data-caption") || img.alt;
      }
      lightbox.classList.add("is-open");
      closeBtn.focus();
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
      if (lastFocused) lastFocused.focus();
    }

    document.querySelectorAll("[data-gallery-item]").forEach(function (item) {
      item.addEventListener("click", function () {
        openLightbox(item);
      });
    });

    closeBtn.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && lightbox.classList.contains("is-open")) closeLightbox();
    });
  }

  /* -------------------------------------------------------------
     Contact form validation (client-side only — no backend)
  ------------------------------------------------------------- */
  var form = document.querySelector("[data-contact-form]");
  if (form) {
    var status = form.querySelector(".form-status");

    var validators = {
      name: function (v) { return v.trim().length >= 2 || "Please enter your full name."; },
      email: function (v) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || "Please enter a valid email address.";
      },
      phone: function (v) {
        if (!v.trim()) return true;
        return /^[0-9+()\-\s]{7,}$/.test(v.trim()) || "Please enter a valid phone number.";
      },
      message: function (v) { return v.trim().length >= 10 || "Tell us a little more (10+ characters)."; }
    };

    function validateField(field) {
      var name = field.name;
      var validator = validators[name];
      if (!validator) return true;
      var result = validator(field.value);
      var wrapper = field.closest(".form-field");
      var errorEl = wrapper ? wrapper.querySelector(".field-error") : null;

      if (result === true) {
        if (wrapper) wrapper.classList.remove("has-error");
        if (errorEl) errorEl.textContent = "";
        return true;
      }
      if (wrapper) wrapper.classList.add("has-error");
      if (errorEl) errorEl.textContent = result;
      return false;
    }

    Array.prototype.forEach.call(form.elements, function (field) {
      if (!field.name || !validators[field.name]) return;
      field.addEventListener("blur", function () { validateField(field); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;
      Array.prototype.forEach.call(form.elements, function (field) {
        if (field.name && validators[field.name]) {
          if (!validateField(field)) valid = false;
        }
      });

      if (!valid) {
        if (status) {
          status.textContent = "Please fix the highlighted fields and try again.";
          status.classList.remove("is-success");
          status.style.display = "block";
          status.style.background = "rgba(122,46,58,0.1)";
          status.style.border = "1px solid var(--color-berry)";
        }
        return;
      }

      // No backend is connected yet — acknowledge receipt locally.
      if (status) {
        status.textContent = "Thank you! Your enquiry has been noted — our team will reach out within 24 hours.";
        status.classList.add("is-success");
        status.style.display = "block";
        status.style.background = "";
        status.style.border = "";
      }
      form.reset();
    });
  }

  /* -------------------------------------------------------------
     Newsletter form (footer) — client-side acknowledgement only
  ------------------------------------------------------------- */
  document.querySelectorAll("[data-newsletter-form]").forEach(function (nlForm) {
    nlForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = nlForm.querySelector("input[type='email']");
      var note = nlForm.querySelector(".newsletter-note");
      if (input && input.value && note) {
        note.textContent = "Thanks for subscribing — sweet updates are on the way!";
        nlForm.reset();
      }
    });
  });

  /* -------------------------------------------------------------
     Set current year in footer
  ------------------------------------------------------------- */
  document.querySelectorAll("[data-current-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
