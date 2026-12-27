(() => {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
    }));
  }

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("visible"));
  }

  const canvas = document.getElementById("core-canvas");
  if (!canvas) return;
  const context = canvas.getContext("2d");
  if (!context) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0, height = 0, particles = [], frame = 0;
  const particleCount = window.innerWidth < 640 ? 520 : 900;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < particleCount; i++) {
      const y = 1 - (i / (particleCount - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      particles.push({
        x: Math.cos(theta) * radius,
        y,
        z: Math.sin(theta) * radius,
        size: .45 + Math.random() * 1.05,
        alpha: .25 + Math.random() * .65
      });
    }
  }

  function draw() {
    frame += reducedMotion ? 0 : 0.003;
    context.clearRect(0, 0, width, height);
    const radius = Math.min(width, height) * .34;
    const centerX = width * .5;
    const centerY = height * .48;
    const rotation = frame;
    const cos = Math.cos(rotation), sin = Math.sin(rotation);
    const projected = [];

    particles.forEach((particle) => {
      const x = particle.x * cos - particle.z * sin;
      const z = particle.x * sin + particle.z * cos;
      const perspective = 2.8 / (2.8 + z * .45);
      projected.push({
        x: centerX + x * radius * perspective,
        y: centerY + particle.y * radius * perspective,
        z,
        size: particle.size * perspective,
        alpha: particle.alpha * (.45 + (z + 1) * .27)
      });
    });

    projected.sort((a, b) => a.z - b.z);
    projected.forEach((p) => {
      context.beginPath();
      context.fillStyle = "rgba(224, 183, 105, " + Math.min(p.alpha, .9) + ")";
      context.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      context.fill();
    });

    const glow = context.createRadialGradient(centerX, centerY, radius * .05, centerX, centerY, radius * 1.25);
    glow.addColorStop(0, "rgba(195, 143, 58, .08)");
    glow.addColorStop(1, "rgba(195, 143, 58, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);

    if (!reducedMotion) requestAnimationFrame(draw);
  }

  resize();
  draw();
  window.addEventListener("resize", resize, { passive: true });
  if (!reducedMotion) window.addEventListener("orientationchange", () => setTimeout(resize, 150), { passive: true });
})();