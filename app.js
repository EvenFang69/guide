(function () {
  "use strict";

  // 1. One-click copy with fallback for mobile webviews
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    ta.style.top = "0";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function showCopiedState(btn) {
    var labelEl = btn.querySelector(".copy-label") || btn;
    var orig = btn.dataset.origLabel || labelEl.textContent;
    btn.dataset.origLabel = orig;
    labelEl.textContent = "已复制";
    btn.classList.add("is-copied");
    clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(function () {
      labelEl.textContent = orig;
      btn.classList.remove("is-copied");
    }, 1800);
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-copy]");
    if (!btn) return;
    var text = btn.getAttribute("data-copy");
    if (!text) return;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          showCopiedState(btn);
        },
        function () {
          if (fallbackCopy(text)) showCopiedState(btn);
        }
      );
    } else if (fallbackCopy(text)) {
      showCopiedState(btn);
    }
  });

  // 2. Click-to-zoom image lightbox
  var lightbox = document.getElementById("lightbox");
  var lbSlot = document.getElementById("lightbox-slot");
  var lbCap = document.getElementById("lightbox-cap");
  var lbClose = document.getElementById("lightbox-close");
  var lastFocused = null;

  function openLightbox(src, alt, caption) {
    if (!lightbox || !lbSlot) return;
    lastFocused = document.activeElement;
    lbSlot.innerHTML = "";
    var img = document.createElement("img");
    img.className = "lightbox-img";
    img.src = src;
    img.alt = alt || caption || "";
    lbSlot.appendChild(img);
    if (lbCap) lbCap.textContent = caption || alt || "";
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    if (lbSlot) lbSlot.innerHTML = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  document.addEventListener("click", function (e) {
    var figBtn = e.target.closest(".figure-btn, .shop-poster-btn");
    if (figBtn) {
      var img = figBtn.querySelector("img");
      var fig = figBtn.closest("figure");
      var capEl = fig && fig.querySelector(".cap-text");
      var customCap = figBtn.getAttribute("data-caption");
      if (img) {
        openLightbox(
          img.currentSrc || img.src,
          img.alt,
          customCap || (capEl ? capEl.textContent : img.alt)
        );
      }
      return;
    }

    if (lightbox && lightbox.classList.contains("is-open")) {
      if (e.target === lightbox || e.target.closest("#lightbox-close")) {
        closeLightbox();
      }
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeLightbox();
    }
  });

  // 3. Active TOC scrollspy
  var sections = Array.prototype.slice.call(document.querySelectorAll(".doc-section[id]"));
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".toc-link, .mobile-pill"));
  if (sections.length && tocLinks.length && "IntersectionObserver" in window) {
    var linkById = {};
    tocLinks.forEach(function (a) {
      var href = a.getAttribute("href") || "";
      if (href.charAt(0) === "#") {
        var id = href.slice(1);
        if (!linkById[id]) linkById[id] = [];
        linkById[id].push(a);
      }
    });

    function setActive(id) {
      tocLinks.forEach(function (a) {
        a.classList.remove("is-active");
      });
      (linkById[id] || []).forEach(function (a) {
        a.classList.add("is-active");
      });
    }

    setActive(sections[0].id);
    var obs = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            setActive(entries[i].target.id);
            break;
          }
        }
      },
      { rootMargin: "-90px 0px -65% 0px", threshold: 0 }
    );
    sections.forEach(function (sec) {
      obs.observe(sec);
    });
  }
})();
