(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  const year = document.getElementById("year");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (year) year.textContent = String(new Date().getFullYear());

  /* Sticky header shadow */
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile nav */
  if (toggle && nav) {
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    };

    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });
  }

  /* Active section in nav */
  const navLinks = [...document.querySelectorAll("[data-nav]")];
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    const sectionIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-40% 0px -45% 0px", threshold: 0 }
    );
    sections.forEach((sec) => sectionIo.observe(sec));
  }

  /* Hero photo carousel */
  const slides = [...document.querySelectorAll("[data-hero-slides] img")];
  const thumbs = [...document.querySelectorAll("[data-hero-thumb]")];
  let heroIndex = 0;
  let heroTimer;

  const showHero = (index) => {
    if (!slides.length) return;
    heroIndex = (index + slides.length) % slides.length;
    slides.forEach((img, i) => img.classList.toggle("is-active", i === heroIndex));
    thumbs.forEach((btn, i) => {
      const active = i === heroIndex;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  };

  const startHeroTimer = () => {
    if (reduceMotion || slides.length < 2) return;
    clearInterval(heroTimer);
    heroTimer = setInterval(() => showHero(heroIndex + 1), 4200);
  };

  thumbs.forEach((btn) => {
    btn.addEventListener("click", () => {
      showHero(Number(btn.dataset.heroThumb));
      startHeroTimer();
    });
  });

  showHero(0);
  startHeroTimer();

  /* Scroll reveals */
  const reveals = document.querySelectorAll("[data-reveal]");

  if (reduceMotion) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    document.querySelectorAll(".hero [data-reveal]").forEach((el, i) => {
      setTimeout(() => el.classList.add("is-visible"), 80 + i * 90);
    });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -10% 0px", threshold: 0.12 }
      );
      reveals.forEach((el) => {
        if (!el.closest(".hero")) io.observe(el);
      });
    } else {
      reveals.forEach((el) => el.classList.add("is-visible"));
    }
  }

  /* Magnetic buttons */
  if (!reduceMotion) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        el.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* Quote form → WhatsApp */
  const form = document.getElementById("quote-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const service = String(data.get("service") || "").trim();
      const details = String(data.get("details") || "").trim();

      if (!name || !service) {
        form.reportValidity();
        return;
      }

      const message = [
        `Hello Emmance, I'm ${name}.`,
        `Service: ${service}`,
        details ? `Details: ${details}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      window.open(`https://wa.me/233544183855?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    });
  }
})();
