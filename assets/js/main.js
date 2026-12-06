/* =====================================================
   MUMBI DIGITAL SOLUTIONS — main.js
   1. Mobile navigation
   2. Header shadow on scroll
   3. Active nav link fallback
   4. FAQ accordion (one open at a time)
   5. Contact form
===================================================== */

(function () {
  "use strict";

  /* ---------- CONFIG ---------- */
  // Optional: paste a Formspree (or similar) endpoint here, e.g.
  // "https://formspree.io/f/xxxxxxxx". When set, the form is sent there.
  // When empty, the inquiry opens in WhatsApp instead.
  var FORM_ENDPOINT = "";
  var WHATSAPP_NUMBER = "254755570096";
  var THANK_YOU_PAGE = "thankyou.html";

  /* ---------- 1. MOBILE NAVIGATION ---------- */
  var toggle = document.getElementById("menu-toggle");
  var navbar = document.getElementById("navbar");

  function setMenu(open) {
    if (!toggle || !navbar) return;
    navbar.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    var icon = toggle.querySelector("i");
    if (icon) {
      icon.classList.toggle("fa-bars", !open);
      icon.classList.toggle("fa-xmark", open);
    }
  }

  if (toggle && navbar) {
    toggle.addEventListener("click", function () {
      setMenu(!navbar.classList.contains("open"));
    });

    // The home page uses a div[role=button], so support keyboard activation
    toggle.addEventListener("keydown", function (e) {
      if (toggle.tagName !== "BUTTON" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        setMenu(!navbar.classList.contains("open"));
      }
    });

    navbar.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });

    document.addEventListener("click", function (e) {
      if (!navbar.classList.contains("open")) return;
      if (!navbar.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navbar.classList.contains("open")) {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) setMenu(false);
    });
  }

  /* ---------- 2. HEADER SHADOW ON SCROLL ---------- */
  var header = document.querySelector(".header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 10);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- 3. ACTIVE NAV LINK FALLBACK ---------- */
  if (navbar && !navbar.querySelector("a.active")) {
    var page = location.pathname.split("/").pop() || "index.html";
    navbar.querySelectorAll("a:not(.nav-btn)").forEach(function (link) {
      if (link.getAttribute("href") === page) link.classList.add("active");
    });
  }

  /* ---------- 4. FAQ ACCORDION ---------- */
  var faqItems = document.querySelectorAll(".home-faq-item");
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- 5. CONTACT FORM ---------- */
  var form = document.getElementById("contactForm");

  if (form) {
    var submitBtn = form.querySelector('button[type="submit"]');
    var submitHTML = submitBtn ? submitBtn.innerHTML : "";

    var status = document.createElement("p");
    status.className = "form-status";
    status.setAttribute("role", "alert");
    status.hidden = true;
    form.insertBefore(status, submitBtn);

    function showError(msg) {
      status.textContent = msg;
      status.hidden = false;
    }

    function resetButton() {
      if (!submitBtn) return;
      submitBtn.disabled = false;
      submitBtn.innerHTML = submitHTML;
    }

    function clean(value) {
      return (value || "").trim();
    }

    function buildMessage(data) {
      var lines = [
        "Hello Mumbi Digital Solutions, I would like to discuss a project.",
        "",
        "Name: " + data.name,
        "Email: " + data.email
      ];
      if (data.phone) lines.push("Phone: " + data.phone);
      lines.push("Service: " + data.service);
      if (data.budget) lines.push("Budget: " + data.budget);
      lines.push("", "Project details:", data.message);
      return lines.join("\n");
    }

    // Clear red border as soon as a field is corrected
    form.addEventListener("input", function (e) {
      if (e.target.classList) e.target.classList.remove("invalid");
      status.hidden = true;
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.hidden = true;

      // Validate required fields
      var firstInvalid = null;
      form.querySelectorAll("input, select, textarea").forEach(function (field) {
        var bad = !field.checkValidity() || (field.required && !clean(field.value));
        field.classList.toggle("invalid", bad);
        if (bad && !firstInvalid) firstInvalid = field;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        showError("Please complete the highlighted fields before sending.");
        return;
      }
      var fields = form.elements;

var data = {
    name: clean(fields.namedItem("name").value),
    email: clean(fields.namedItem("email").value),
    phone: clean(fields.namedItem("phone").value),
    service: clean(fields.namedItem("service").value),
    budget: clean(fields.namedItem("budget").value),
    message: clean(fields.namedItem("message").value)
};



      submitBtn.disabled = true;
      submitBtn.innerHTML = "Sending…";

      // Option A: send to a form endpoint
      if (FORM_ENDPOINT) {
        fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(data)
        })
          .then(function (res) {
            if (!res.ok) throw new Error("Request failed");
            window.location.href = THANK_YOU_PAGE;
          })
          .catch(function () {
            resetButton();
            showError("We could not send your inquiry. Please try again or message us on WhatsApp.");
          });
        return;
      }

      // Option B: no endpoint set, so hand the inquiry to WhatsApp
      var url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(buildMessage(data));
      var win = window.open(url, "_blank", "noopener");
      if (!win) {
        // Pop-up blocked: continue in this tab instead
        window.location.href = url;
        return;
      }
      setTimeout(function () {
        window.location.href = THANK_YOU_PAGE;
      }, 500);
    });
  }
})();