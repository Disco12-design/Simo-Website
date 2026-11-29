/* Shared header/footer injection + interactions (vanilla JS) */
(function () {
  const page = document.body.dataset.page; // home | about | work
  const L = (href, text, key, cls = "nav-link") =>
    `<a href="${href}" class="${cls}"${page === key ? ' aria-current="page"' : ""}>${text}</a>`;
  const workItems = [
    ["our-work.html#pillars", "Programme pillars"],
    ["our-work.html#who-we-serve", "Who we serve"],
    ["our-work.html#impact", "Impact targets"],
    ["our-work.html#roadmap", "Roadmap"],
    ["our-work.html#get-involved", "Partner with us"],
  ];
  const header = `
  <a class="skip" href="#main">Skip to content</a>
  <div class="wrap flex items-center justify-between h-[72px]">
    <a href="index.html" aria-label="The Nqobani Development Initiative, home"><img src="assets/images/logo.png" alt="the Nqobani Development Initiative" width="168" height="51" class="h-11 w-auto"></a>
    <nav class="hidden lg:flex items-center gap-8" aria-label="Main">
      ${L("index.html", "Home", "home")}${L("about.html", "About Us", "about")}
      <div class="relative" id="work-dd">
        <a href="our-work.html" class="nav-link" id="work-link"${page === "work" ? ' aria-current="page"' : ""}>Our Work</a>
        <button class="nav-link" aria-expanded="false" aria-controls="work-menu" aria-label="Our Work sections" id="dd-btn">&#9662;</button>
        <div class="dd" id="work-menu">${workItems.map((i) => `<a href="${i[0]}">${i[1]}</a>`).join("")}</div>
      </div>
      <a href="our-work.html#get-involved" class="btn btn-primary">Get involved</a>
    </nav>
    <button id="menu-btn" class="lg:hidden btn btn-ghost !px-4" aria-expanded="false" aria-controls="mobile-nav">Menu</button>
  </div>
  <nav id="mobile-nav" class="hidden lg:hidden border-t border-[#f1e3d8] bg-white" aria-label="Mobile">
    <div class="wrap py-4 flex flex-col">
      ${["index.html|Home", "about.html|About Us", "our-work.html|Our Work"]
        .map((s) => s.split("|"))
        .map(
          (s) =>
            `<a href="${s[0]}" class="py-3 font-display text-lg border-b border-[#f1e3d8]">${s[1]}</a>`,
        )
        .join("")}
      ${workItems.map((i) => `<a href="${i[0]}" class="py-2.5 pl-4 text-taupe">${i[1]}</a>`).join("")}
      <a href="our-work.html#get-involved" class="btn btn-primary mt-4">Get involved</a>
    </div>
  </nav>`;
  const footer = `
  <div class="wrap py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
    <div class="lg:col-span-1">
      <div class="inline-block bg-white rounded-xl p-3"><img src="assets/images/logo.png" alt="the Nqobani Development Initiative" width="168" height="51" class="h-10 w-auto"></div>
      <p class="mt-4 text-[#e6d6cc]">Creating digitally empowered communities.</p>
    </div>
    <div><h2 class="font-display text-lg mb-3">Explore</h2><ul class="space-y-2">
      <li><a class="hover:text-orange" href="index.html">Home</a></li><li><a class="hover:text-orange" href="about.html">About Us</a></li>
      <li><a class="hover:text-orange" href="our-work.html">Our Work</a></li><li><a class="hover:text-orange" href="our-work.html#get-involved">Get involved</a></li></ul></div>
    <div><h2 class="font-display text-lg mb-3">Our work</h2><ul class="space-y-2">
      ${workItems
        .slice(0, 4)
        .map(
          (i) =>
            `<li><a class="hover:text-orange" href="${i[0]}">${i[1]}</a></li>`,
        )
        .join("")}</ul></div>
    <div id="contact"><h2 class="font-display text-lg mb-3">Contact</h2>
      <p class="text-[#e6d6cc]">Email, telephone, website and physical address to be added.</p>
      <p class="mt-3 text-[#e6d6cc]">The Nqobani Development Initiative NPC<br>Registration number to be added.</p></div>
  </div>
  <div class="border-t border-white/15"><div class="wrap py-5 text-sm text-[#cdb9ae] flex flex-wrap gap-x-6 gap-y-1 justify-between">
    <span>&copy; 2026 The Nqobani Development Initiative NPC</span><a href="#main" class="hover:text-orange">Back to top</a></div></div>`;
  document.getElementById("site-header").innerHTML = header;
  document.getElementById("site-footer").innerHTML = footer;

  // header shadow
  const hd = document.getElementById("site-header");
  const sc = () => hd.classList.toggle("scrolled", scrollY > 8);
  sc();
  addEventListener("scroll", sc, { passive: true });

  // mobile menu
  const mb = document.getElementById("menu-btn"),
    mn = document.getElementById("mobile-nav");
  mb.addEventListener("click", () => {
    const o = mn.classList.toggle("hidden") === false;
    mb.setAttribute("aria-expanded", o);
    mb.textContent = o ? "Close" : "Menu";
  });
  mn.addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      mn.classList.add("hidden");
      mb.setAttribute("aria-expanded", false);
      mb.textContent = "Menu";
    }
  });

  // desktop dropdown
  const db = document.getElementById("dd-btn"),
    dm = document.getElementById("work-menu"),
    dw = document.getElementById("work-dd");
  const set = (o) => {
    dm.classList.toggle("open", o);
    db.setAttribute("aria-expanded", o);
  };
  db.addEventListener("click", () => set(!dm.classList.contains("open")));
  dw.addEventListener("mouseenter", () => set(true));
  dw.addEventListener("mouseleave", () => set(false));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      set(false);
    }
  });
  document.addEventListener("click", (e) => {
    if (!dw.contains(e.target)) set(false);
  });

  // accordion
  document.querySelectorAll(".acc-btn").forEach((b) =>
    b.addEventListener("click", () => {
      const p = document.getElementById(b.getAttribute("aria-controls")),
        o = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", o);
      p.classList.toggle("open", o);
    }),
  );

  // count-up for impact targets (once, when scrolled into view)
  const nums = document.querySelectorAll("[data-count]");
  if (
    nums.length &&
    "IntersectionObserver" in window &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((en) => {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          const el = en.target,
            end = +el.dataset.count,
            t0 = performance.now();
          const step = (t) => {
            const k = Math.min((t - t0) / 1200, 1);
            el.textContent = Math.round(
              end * (1 - Math.pow(1 - k, 3)),
            ).toLocaleString("en-US");
            if (k < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }),
      { threshold: 0.5 },
    );
    nums.forEach((n) => {
      n.textContent = "0";
      io.observe(n);
    });
  }
})();
