/* Shared bidirectional alternating scroll-reveal and impact counter animations */
(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    return;
  }

  const HERO_SELECTOR = [
    ".hero-copy > h1",
    ".hero-copy > p",
    ".hero-copy > div > a",
    ".hero-image",
    ".wrap > img",
    "ul > li",
  ].join(", ");

  const SECTION_SELECTOR = [
    "h1",
    ".h2",
    "h3.font-display:not(.card h3):not(.tl h3):not(.rounded-2xl h3):not(a.block h3)",
    ".h3:not(.card .h3):not(.tl .h3):not(.rounded-2xl .h3):not(a.block .h3)",
    "p.lead",
    ".wrap > p",
    ".wrap > div > p",
    ".wrap > div > div > p",
    ".wrap > div > .btn",
    ".wrap > div > div > .btn",
    ".wrap > div.flex > .btn",
    ".wrap > img",
    ".offset",
    "article[id^='pillar'] > div",
    ".card",
    ".tl",
    ".rounded-2xl",
    "a.block",
    "#approach .text-orange",
    "#who-we-serve .grid.lg\\:grid-cols-4 > div",
    "#impact .grid > div",
    "dl > div",
    ".rounded-2xl > p.label",
    ".apply-form > div",
  ].join(", ");

  const FOOTER_SELECTOR = [
    ":scope > div:first-child > div",
    ":scope > div:nth-child(2) > div",
  ].join(", ");

  const allTargets = [];
  const containers = document.querySelectorAll("main > section, footer#site-footer");

  containers.forEach((container) => {
    let selector = SECTION_SELECTOR;
    if (container.matches("section.rings")) {
      selector = HERO_SELECTOR;
    } else if (container.matches("footer#site-footer")) {
      selector = FOOTER_SELECTOR;
    }

    const rawTargets = Array.from(container.querySelectorAll(selector)).filter(
      (el) => !(el.classList.contains("rounded-2xl") && el.querySelector("[data-count]"))
    );

    // Prevent nested double-animations: keep only the outermost target in any ancestor chain
    const sectionTargets = rawTargets.filter(
      (el) => !rawTargets.some((other) => other !== el && other.contains(el))
    );

    // Alternate direction within each section: 1st up, 2nd down, 3rd up, 4th down...
    // Keep prose paragraphs moving in one direction (reveal-up) so consecutive paragraphs never overlap.
    sectionTargets.forEach((el, index) => {
      const isProse = el.matches("p:not(.lead)") && !el.closest(".hero-copy");
      const direction = isProse || index % 2 === 0 ? "reveal-up" : "reveal-down";
      el.classList.add("motion-reveal", direction);
      if (isProse) {
        el.classList.add("reveal-prose");
      }
      allTargets.push(el);
    });
  });

  if (!allTargets.length) return;

  // Enable initial hidden/offset styles after tagging targets
  document.documentElement.classList.add("anim-ready");

  const STAGGER_STEP_MS = 115;
  const MAX_STAGGER_MS = 575;
  const REVEAL_DURATION_MS = 800;

  const revealBatch = (elements) => {
    if (!elements.length) return;

    elements.sort((a, b) =>
      a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
    );

    elements.forEach((el, batchIndex) => {
      const delay = Math.min(batchIndex * STAGGER_STEP_MS, MAX_STAGGER_MS);
      el.style.setProperty("--reveal-delay", `${delay}ms`);
      el.classList.remove("reveal-settled");
      el.classList.add("is-visible");

      clearTimeout(el._settleTimer);
      el._settleTimer = setTimeout(() => {
        if (el.classList.contains("is-visible")) {
          el.classList.add("reveal-settled");
        }
      }, delay + REVEAL_DURATION_MS + 40);
    });
  };

  const enterObserver = new IntersectionObserver(
    (entries) => {
      const entering = entries
        .filter((entry) => entry.isIntersecting && !entry.target.classList.contains("is-visible"))
        .map((entry) => entry.target);

      revealBatch(entering);
    },
    {
      threshold: 0.14,
      rootMargin: "0px 0px -12px 0px",
    }
  );

  // Reset only once completely past the viewport (+64px > 52px translate) to prevent edge flicker
  const exitObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting && entry.target.classList.contains("is-visible")) {
          clearTimeout(entry.target._settleTimer);
          entry.target.classList.remove("is-visible", "reveal-settled");
          entry.target.style.removeProperty("--reveal-delay");
        }
      });
    },
    {
      threshold: 0,
      rootMargin: "64px 0px 64px 0px",
    }
  );

  // Guarantee elements at the very top or bottom of the page always reveal at scroll extremes
  let edgeTicking = false;
  const checkScrollExtremes = () => {
    edgeTicking = false;
    const atTop = window.scrollY <= 4;
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

    if (!atTop && !atBottom) return;

    const missed = allTargets.filter((el) => {
      if (el.classList.contains("is-visible")) return false;
      const rect = el.getBoundingClientRect();
      return rect.top < window.innerHeight && rect.bottom > 0;
    });

    revealBatch(missed);
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!edgeTicking) {
        edgeTicking = true;
        requestAnimationFrame(checkScrollExtremes);
      }
    },
    { passive: true }
  );

  // Bidirectional impact counter animations
  const stats = Array.from(document.querySelectorAll(".stat[data-count]"));
  let statsEnterObserver = null;
  let statsExitObserver = null;

  if (stats.length) {
    const animateCount = (element) => {
      const target = Number(element.dataset.count);
      if (!Number.isFinite(target)) return;

      cancelAnimationFrame(element._rafId);
      const duration = 1200;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = Math.round(target * eased).toLocaleString("en-ZA");
        if (progress < 1) {
          element._rafId = requestAnimationFrame(step);
        } else {
          element._rafId = null;
        }
      };

      element._rafId = requestAnimationFrame(step);
    };

    statsEnterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !entry.target._hasAnimated) {
            entry.target._hasAnimated = true;
            animateCount(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    statsExitObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting && entry.target._hasAnimated) {
            cancelAnimationFrame(entry.target._rafId);
            entry.target._hasAnimated = false;
            entry.target.textContent = "0";
          }
        });
      },
      { threshold: 0, rootMargin: "64px 0px 64px 0px" }
    );
  }

  // Wait one paint frame so initial opacity: 0 / translate3d() renders before hero reveal triggers
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      allTargets.forEach((el) => {
        enterObserver.observe(el);
        exitObserver.observe(el);
      });

      if (stats.length) {
        stats.forEach((stat) => {
          stat.textContent = "0";
          statsEnterObserver.observe(stat);
          statsExitObserver.observe(stat);
        });
      }
    });
  });
})();
