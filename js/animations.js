/* Shared scroll-reveal and count-up observer (vanilla JS) */
(() => {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // Reveal content as it enters the viewport.
  const revealTargets = document.querySelectorAll(
    "main section:not(.rings) .h2, main section:not(.rings) .card, " +
    "main section:not(.rings) .offset, " +
    "main section:not(.rings) .acc-btn, " +
    "main section:not(.rings) .tl, " +
    "main section:not(.rings) .rounded-2xl, " +
    "main section:not(.rings) article[id^='pillar']"
  );

  revealTargets.forEach((element, index) => {
    element.classList.add("motion-reveal");

    if (
      element.classList.contains("card") ||
      element.classList.contains("rounded-2xl") ||
      element.classList.contains("tl")
    ) {
      element.style.setProperty(
        "--reveal-delay",
        `${(index % 4) * 90}ms`
      );
    }
  });

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach(element =>
      element.classList.add("is-visible")
    );
  } else {
    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            currentObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -35px 0px" }
    );

    revealTargets.forEach(element => observer.observe(element));
  }

  // Animate the impact figures.
  const stats = document.querySelectorAll(".stat[data-count]");

  const countUp = element => {
    const target = Number(element.dataset.count);

    if (!Number.isFinite(target)) return;

    if (reduceMotion) {
      element.textContent = target.toLocaleString("en-ZA");
      return;
    }

    const duration = 1400;
    const startTime = performance.now();

    const animate = now => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      element.textContent = Math.round(
        target * eased
      ).toLocaleString("en-ZA");

      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  };

  if ("IntersectionObserver" in window && !reduceMotion) {
    const statsObserver = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            countUp(entry.target);
            currentObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    stats.forEach(stat => statsObserver.observe(stat));
  } else {
    stats.forEach(countUp);
  }
})();
