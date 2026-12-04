// ============================================================================
// MISS GLADS — PLAIN VANILLA JAVASCRIPT
// Handles navigation menu, fun fact cards, photo carousel, rules tabs, and copy.
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Navigation Menu Toggle
  const menuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      const isHidden = mobileMenu.hasAttribute("hidden");
      if (isHidden) {
        mobileMenu.removeAttribute("hidden");
        menuBtn.setAttribute("aria-expanded", "true");
      } else {
        mobileMenu.setAttribute("hidden", "");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });

    // Close mobile menu after clicking a link
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.setAttribute("hidden", "");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Highlight Active Navigation Link While Scrolling
  const navLinks = document.querySelectorAll(".nav-link");
  const mobileLinks = document.querySelectorAll(".mobile-link");
  const sections = ["home", "meet-your-teacher", "classroom-rules", "course", "what-to-bring", "reach-me"];

  function updateActiveNav() {
    const scrollPosition = window.scrollY + 140;
    let currentSection = "home";

    for (const id of sections) {
      const el = document.getElementById(id);
      if (el && !el.hasAttribute("hidden") && el.offsetTop <= scrollPosition) {
        currentSection = id;
      }
    }

    [...navLinks, ...mobileLinks].forEach((link) => {
      const target = link.getAttribute("href")?.replace("#", "");
      link.classList.toggle("active", target === currentSection);
    });
  }

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();

  // 3. Interactive Fun Facts Cards (Click to Reveal / Hide)
  document.querySelectorAll(".fact-card").forEach((card) => {
    card.addEventListener("click", () => {
      const prompt = card.querySelector(".fact-prompt");
      const answer = card.querySelector(".fact-answer");
      const hint = card.querySelector(".fact-hint");
      const isExpanded = card.getAttribute("aria-expanded") === "true";

      if (isExpanded) {
        card.setAttribute("aria-expanded", "false");
        if (answer) answer.setAttribute("hidden", "");
        if (prompt) prompt.removeAttribute("hidden");
        if (hint) hint.textContent = "Tap to reveal";
      } else {
        card.setAttribute("aria-expanded", "true");
        if (answer) answer.removeAttribute("hidden");
        if (prompt) prompt.setAttribute("hidden", "");
        if (hint) hint.textContent = "Tap to hide";
      }
    });
  });

  // 4. Photo Carousel (Auto-Play + Filtering + Next/Prev + Dots + Fullscreen Lightbox)
  const track = document.getElementById("carousel-track");
  const allCards = Array.from(document.querySelectorAll(".carousel-card"));
  const filterButtons = document.querySelectorAll(".filter-btn");
  const dotsContainer = document.getElementById("carousel-dots");
  const counterEl = document.getElementById("carousel-counter");
  const prevBtn = document.getElementById("carousel-prev");
  const nextBtn = document.getElementById("carousel-next");

  let visibleCards = [...allCards];
  let currentIndex = 0;
  let autoplayTimer = null;
  let isPaused = false;
  const AUTOPLAY_DELAY = 4000;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function renderDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = "";

    visibleCards.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = idx === currentIndex ? "dot-btn active" : "dot-btn";
      dot.setAttribute("aria-label", `Go to photo ${idx + 1}`);
      dot.addEventListener("click", () => {
        goToCard(idx);
        restartAutoplay();
      });
      dotsContainer.appendChild(dot);
    });
  }

  function updateCarouselUI() {
    allCards.forEach((card) => card.classList.remove("active"));
    if (visibleCards[currentIndex]) {
      visibleCards[currentIndex].classList.add("active");
    }
    if (counterEl) {
      counterEl.textContent = `${visibleCards.length ? currentIndex + 1 : 0} / ${visibleCards.length}`;
    }
    renderDots();
  }

  function goToCard(index) {
    if (visibleCards.length === 0) return;
    currentIndex = (index + visibleCards.length) % visibleCards.length;
    updateCarouselUI();

    const targetCard = visibleCards[currentIndex];
    if (track && targetCard) {
      const cardOffset = targetCard.offsetLeft - track.offsetLeft;
      const targetLeft = cardOffset - (track.clientWidth - targetCard.clientWidth) / 2;
      track.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
    }
  }

  function stopAutoplay() {
    if (autoplayTimer !== null) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  }

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxMeta = document.getElementById("lightbox-meta");
  const lightboxClose = document.getElementById("lightbox-close");

  function startAutoplay() {
    stopAutoplay();
    const lightboxOpen = lightbox && !lightbox.hasAttribute("hidden");
    if (prefersReducedMotion || isPaused || lightboxOpen || visibleCards.length <= 1 || document.hidden) {
      return;
    }
    autoplayTimer = window.setInterval(() => {
      goToCard(currentIndex + 1);
    }, AUTOPLAY_DELAY);
  }

  function restartAutoplay() {
    if (!isPaused) {
      startAutoplay();
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-filter") || "all";

      filterButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      visibleCards = [];
      allCards.forEach((card) => {
        const matches = selected === "all" || card.getAttribute("data-category") === selected;
        if (matches) {
          card.removeAttribute("hidden");
          visibleCards.push(card);
        } else {
          card.setAttribute("hidden", "");
        }
      });

      currentIndex = 0;
      if (track) track.scrollTo({ left: 0, behavior: "smooth" });
      updateCarouselUI();
      restartAutoplay();
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      goToCard(currentIndex - 1);
      restartAutoplay();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      goToCard(currentIndex + 1);
      restartAutoplay();
    });
  }

  // Pause autoplay while hovering or focusing the carousel or its controls
  [track, prevBtn, nextBtn, dotsContainer].forEach((el) => {
    if (!el) return;
    el.addEventListener("mouseenter", () => {
      isPaused = true;
      stopAutoplay();
    });
    el.addEventListener("mouseleave", () => {
      isPaused = false;
      startAutoplay();
    });
    el.addEventListener("focusin", () => {
      isPaused = true;
      stopAutoplay();
    });
    el.addEventListener("focusout", () => {
      isPaused = false;
      startAutoplay();
    });
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAutoplay();
    } else {
      startAutoplay();
    }
  });

  updateCarouselUI();
  startAutoplay();

  // Lightbox Modal (elements queried above for autoplay guard)
  document.querySelectorAll(".carousel-img-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!lightbox || !lightboxImg || !lightboxTitle || !lightboxMeta) return;
      lightboxImg.setAttribute("src", btn.getAttribute("data-src") || "");
      lightboxImg.setAttribute("alt", btn.getAttribute("data-title") || "");
      lightboxTitle.textContent = btn.getAttribute("data-title") || "";
      lightboxMeta.textContent = btn.getAttribute("data-meta") || "";
      lightbox.removeAttribute("hidden");
      stopAutoplay();
    });
  });

  function closeLightbox() {
    if (!lightbox || lightbox.hasAttribute("hidden")) return;
    lightbox.setAttribute("hidden", "");
    isPaused = false;
    startAutoplay();
  }

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  // 5. Classroom & Laboratory Orientation Filter Tabs
  const orientationTabs = document.querySelectorAll(".orientation-tab");
  const orientationGroups = document.querySelectorAll(".orientation-group");

  function setOrientationTab(targetTab) {
    orientationTabs.forEach((t) => {
      const isMatch = t.getAttribute("data-tab") === targetTab;
      t.classList.toggle("active", isMatch);
      t.setAttribute("aria-selected", isMatch ? "true" : "false");
    });

    orientationGroups.forEach((group) => {
      const groupName = group.getAttribute("data-group");
      if (targetTab === "all" || groupName === targetTab) {
        group.removeAttribute("hidden");
      } else {
        group.setAttribute("hidden", "");
      }
    });
    updateActiveNav();
  }

  orientationTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setOrientationTab(tab.getAttribute("data-tab") || "all");
    });
  });

  // Ensure clicking the Course nav link reveals the Course section if filtered out
  document.querySelectorAll('a[href="#course"]').forEach((link) => {
    link.addEventListener("click", () => {
      const courseGroup = document.getElementById("course");
      if (courseGroup && courseGroup.hasAttribute("hidden")) {
        setOrientationTab("course");
      }
    });
  });

  // 6. Copy Facebook Profile Link Button
  const copyFbBtn = document.getElementById("copy-fb-btn");
  if (copyFbBtn) {
    copyFbBtn.addEventListener("click", async () => {
      const url = copyFbBtn.getAttribute("data-url") || "";
      try {
        await navigator.clipboard.writeText(url);
        copyFbBtn.textContent = "Link Copied!";
        setTimeout(() => {
          copyFbBtn.textContent = "Copy Link";
        }, 2000);
      } catch {
        copyFbBtn.textContent = "Copy Link";
      }
    });
  }

  // 7. Back to Top Button
  const backToTopBtn = document.getElementById("back-to-top");
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
});
