(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Active nav link ---------- */
  var path = location.pathname.split("/").pop();
  var isHome = path === "" || path === "index.html";
  document.querySelectorAll(".nav-links a, .mobile-menu a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (isHome ? href === "/" : href === path) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    }
  });

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.querySelector(".mobile-menu");
  if (toggle && menu) {
    var closeMenu = function () {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      document.body.classList.remove("menu-open");
    };
    toggle.addEventListener("click", function () {
      var isOpen = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
      document.body.classList.toggle("menu-open", isOpen);
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ---------- Nav hide on scroll down / show on scroll up ---------- */
  var navWrap = document.querySelector(".nav-wrap");
  var navEl = document.querySelector(".nav");
  var lastScroll = window.scrollY;
  var ticking = false;
  function onScroll() {
    var current = window.scrollY;
    if (navEl) navEl.classList.toggle("is-scrolled", current > 8);
    if (navWrap && !document.body.classList.contains("menu-open")) {
      var macHero = document.querySelector("[data-mac-hero]");
      var inHero = macHero && current < macHero.offsetHeight;
      if (!inHero && current > lastScroll && current > 160) {
        navWrap.classList.add("nav-hidden");
      } else {
        navWrap.classList.remove("nav-hidden");
      }
    }
    lastScroll = current;

    var backToTop = document.querySelector(".back-to-top");
    if (backToTop) backToTop.classList.toggle("is-visible", current > 480);

    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  });

  /* ---------- Scroll reveal ----------
     Content is visible by default. Only elements that start below the screen are hidden and
     eased in as they approach, so nothing readable depends on this running. */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if (revealEls.length && !prefersReducedMotion && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            var delay = el.getAttribute("data-reveal-delay") || 0;
            setTimeout(function () { el.classList.add("is-visible"); }, Number(delay));
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px 8% 0px" }
    );
    revealEls.forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add("will-reveal");
        observer.observe(el);
      }
    });
  }

  /* Auto-stagger groups */
  document.querySelectorAll("[data-reveal-group]").forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) {
      if (child.hasAttribute("data-reveal")) {
        child.setAttribute("data-reveal-delay", Math.min(i, 3) * 40);
      }
    });
  });

  /* ---------- Back to top ---------- */
  var backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".accordion-trigger").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var expanded = btn.getAttribute("aria-expanded") === "true";
      var panel = document.getElementById(btn.getAttribute("aria-controls"));
      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.classList.toggle("is-open", !expanded);
    });
  });

  /* ---------- Portfolio filter ---------- */
  var filterTabs = document.querySelectorAll(".filter-tab");
  var projectCards = document.querySelectorAll("[data-category]");
  if (filterTabs.length && projectCards.length) {
    filterTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        filterTabs.forEach(function (t) { t.setAttribute("aria-pressed", "false"); });
        tab.setAttribute("aria-pressed", "true");
        var filter = tab.getAttribute("data-filter");
        projectCards.forEach(function (card) {
          var show = filter === "all" || card.getAttribute("data-category") === filter;
          card.style.display = show ? "" : "none";
        });
      });
    });
  }

  /* ---------- Contact form: validate, then send through Web3Forms ---------- */
  var form = document.querySelector("#contact-form");
  if (form) {
    /* Pricing buttons link here as contact.html?plan=<key>. Pick the matching choice
       (and website package). Unknown keys are ignored. */
    var PLANS = {
      "lead-generation": { interest: "Lead Generation (quoted)" },
      "essential-website": { interest: "Website only", pkg: "Essential Website ($899)" },
      "professional-website": { interest: "Website only", pkg: "Professional Website ($1,499)" },
      "business-growth-website": { interest: "Website only", pkg: "Business Growth Website (from $2,499)" }
    };
    var interestRadios = form.querySelectorAll('input[name="interest"]');
    var packageField = form.querySelector("[data-package-field]");
    var packageSelect = form.querySelector("#package");
    var planKey = new URLSearchParams(window.location.search).get("plan");
    if (planKey && Object.prototype.hasOwnProperty.call(PLANS, planKey)) {
      var plan = PLANS[planKey];
      interestRadios.forEach(function (r) { if (r.value === plan.interest) r.checked = true; });
      if (plan.pkg && packageSelect) packageSelect.value = plan.pkg;
    }
    /* The package dropdown only matters for "Website only". Without JavaScript it stays visible. */
    function syncPackage() {
      if (!packageField) return;
      var picked = form.querySelector('input[name="interest"]:checked');
      packageField.hidden = !(picked && picked.value === "Website only");
    }
    interestRadios.forEach(function (r) { r.addEventListener("change", syncPackage); });
    syncPackage();

    /* Show or clear a field's error and keep it linked for screen readers */
    function setFieldError(field, bad) {
      var wrap = field.closest(".field");
      if (!wrap) return;
      wrap.classList.toggle("has-error", bad);
      var error = wrap.querySelector(".error");
      var hint = wrap.querySelector(".hint");
      var ids = [];
      if (bad && error) ids.push(error.id);
      if (hint) ids.push(hint.id);
      if (bad) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
      if (ids.length) field.setAttribute("aria-describedby", ids.join(" "));
      else field.removeAttribute("aria-describedby");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;
      form.querySelectorAll("[required]").forEach(function (field) {
        var value = field.value.trim();
        var ok = value.length > 0;
        if (field.type === "email" && ok) {
          ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        }
        setFieldError(field, !ok);
        if (!ok) valid = false;
      });
      /* phone is optional; only complain if something was typed that can't be a phone number */
      var phone = form.querySelector("#phone");
      if (phone) {
        var phoneVal = phone.value.trim();
        var phoneOk = phoneVal === "" || (/^[0-9+()\-.\s]+$/.test(phoneVal) && phoneVal.replace(/\D/g, "").length >= 7);
        setFieldError(phone, !phoneOk);
        if (!phoneOk) valid = false;
      }
      if (!valid) {
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }

      var submitBtn = form.querySelector('button[type="submit"]');
      var okStatus = form.querySelector(".form-status--ok");
      var errStatus = form.querySelector(".form-status--error");
      okStatus.classList.remove("is-visible");
      errStatus.classList.remove("is-visible");

      var payload = {};
      new FormData(form).forEach(function (value, key) { payload[key] = value; });
      if (payload.interest === "Website only" && payload["package"]) {
        payload.interest = "Website only: " + payload["package"];
      }
      if (!payload.interest) payload.interest = "Not sure yet";
      delete payload["package"];

      /* never report success unless the form service really accepted the message */
      if (!payload.access_key || payload.access_key === "YOUR_ACCESS_KEY_HERE") {
        errStatus.classList.add("is-visible");
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";

      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (res) { return res.json().then(function (data) { return { ok: res.ok && data.success, data: data }; }); })
        .then(function (result) {
          if (!result.ok) throw new Error("rejected");
          okStatus.classList.add("is-visible");
          form.reset();
          syncPackage();
        })
        .catch(function () {
          errStatus.classList.add("is-visible");
        })
        .then(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = "Send Message";
        });
    });

    var phoneField = form.querySelector("#phone");
    if (phoneField) {
      phoneField.addEventListener("input", function () {
        setFieldError(phoneField, false);
      });
    }

    /* Clear errors while typing, never on blur: removing an error as the Send button is
       being pressed moves the button and the click is lost. */
    form.querySelectorAll("[required]").forEach(function (field) {
      field.addEventListener("input", function () {
        if (field.getAttribute("aria-invalid") !== "true") return;
        var value = field.value.trim();
        var ok = value.length > 0 && (field.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));
        if (ok) setFieldError(field, false);
      });
    });

    /* The button ships disabled so the form can't be sent before this script is handling it. */
    form.querySelector('button[type="submit"]').disabled = false;
  }
})();
