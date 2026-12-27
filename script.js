import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

(() => {

  const themeButton = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("jarvis-theme");
  const initialTheme = savedTheme === "light" ? "light" : "dark";
  document.body.dataset.theme = initialTheme;
  const updateThemeButton = () => {
    const dark = document.body.dataset.theme === "dark";
    if (themeButton) {
      themeButton.querySelector(".theme-icon").textContent = dark ? "☼" : "◐";
      themeButton.querySelector(".theme-label").textContent = dark ? "LIGHT MODE" : "DARK MODE";
      themeButton.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#080808" : "#eaf4ff");
  };
  updateThemeButton();
  themeButton?.addEventListener("click", () => {
    document.body.dataset.theme = document.body.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("jarvis-theme", document.body.dataset.theme);
    updateThemeButton();
  });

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

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: window.innerWidth > 640,
      powerPreference: "low-power"
    });
  } catch (error) {
    canvas.setAttribute("aria-label", "3D rendering is not available in this browser.");
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 8.2);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;

  const core = new THREE.Group();
  scene.add(core);

  const ambient = new THREE.AmbientLight(0x9b7842, 1.4);
  scene.add(ambient);
  const keyLight = new THREE.PointLight(0xffd58a, 28, 18);
  keyLight.position.set(3.5, 2.5, 5);
  scene.add(keyLight);
  const rimLight = new THREE.PointLight(0x9a682b, 22, 16);
  rimLight.position.set(-4, -2, -3);
  scene.add(rimLight);

  const gold = new THREE.Color(0xe7bd70);
  const paleGold = new THREE.Color(0xffe3a4);
  const count = window.innerWidth < 640 ? 1500 : 2600;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;
    const jitter = 0.96 + Math.random() * 0.08;
    positions[i * 3] = Math.cos(theta) * radius * 1.62 * jitter;
    positions[i * 3 + 1] = y * 1.62 * jitter;
    positions[i * 3 + 2] = Math.sin(theta) * radius * 1.62 * jitter;
    const tint = Math.random() * 0.48;
    const color = gold.clone().lerp(paleGold, tint);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
    sizes[i] = 0.55 + Math.random() * 1.15;
  }

  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  particleGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  particleGeometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
  const particleMaterial = new THREE.PointsMaterial({
    size: 0.027,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  const particleCloud = new THREE.Points(particleGeometry, particleMaterial);
  core.add(particleCloud);

  const nucleus = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.48, 2),
    new THREE.MeshPhysicalMaterial({
      color: 0x9b6d2d,
      metalness: 0.88,
      roughness: 0.22,
      emissive: 0x5c3510,
      emissiveIntensity: 0.65,
      wireframe: true,
      transparent: true,
      opacity: 0.78
    })
  );
  core.add(nucleus);

  const innerCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xffd78b, transparent: true, opacity: 0.78 })
  );
  core.add(innerCore);

  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0xc99b4f,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide
  });
  const ringOne = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.006, 8, 180), ringMaterial);
  ringOne.rotation.set(1.08, 0.24, 0.3);
  core.add(ringOne);
  const ringTwo = new THREE.Mesh(
    new THREE.TorusGeometry(2.28, 0.004, 8, 180),
    ringMaterial.clone()
  );
  ringTwo.material.opacity = 0.22;
  ringTwo.rotation.set(0.42, 1.12, -0.35);
  core.add(ringTwo);
  const ringThree = new THREE.Mesh(
    new THREE.TorusGeometry(1.84, 0.003, 8, 180),
    ringMaterial.clone()
  );
  ringThree.material.opacity = 0.18;
  ringThree.rotation.set(1.5, -0.4, 0.9);
  core.add(ringThree);

  const starGeometry = new THREE.BufferGeometry();
  const starPositions = [];
  for (let i = 0; i < 180; i++) {
    starPositions.push((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7, -2 - Math.random() * 5);
  }
  starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({ color: 0xb88b45, size: 0.012, transparent: true, opacity: 0.5 })
  );
  scene.add(stars);

  let targetX = 0, targetY = 0, pointerDown = false, lastX = 0, lastY = 0;
  let userRotationX = 0, userRotationY = 0;
  canvas.addEventListener("pointerdown", (event) => {
    pointerDown = true;
    lastX = event.clientX;
    lastY = event.clientY;
    canvas.setPointerCapture?.(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!pointerDown) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    userRotationY += dx * 0.006;
    userRotationX += dy * 0.004;
    lastX = event.clientX;
    lastY = event.clientY;
  });
  const stopDrag = () => { pointerDown = false; };
  canvas.addEventListener("pointerup", stopDrag);
  canvas.addEventListener("pointercancel", stopDrag);
  canvas.addEventListener("pointerleave", stopDrag);

  let width = 1, height = 1;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = width < 500 ? 9.1 : 8.2;
    camera.updateProjectionMatrix();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  const clock = new THREE.Clock();
  let animationFrame = 0;
  function animate() {
    animationFrame = requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    const drift = reducedMotion ? 0 : elapsed * 0.11;
    if (!pointerDown && !reducedMotion) {
      targetY += (userRotationY - targetY) * 0.035;
      targetX += (userRotationX - targetX) * 0.035;
    } else {
      targetY = userRotationY;
      targetX = userRotationX;
    }
    core.rotation.y = drift + targetY;
    core.rotation.x = Math.sin(drift * 0.7) * 0.12 + targetX;
    particleCloud.rotation.y = -drift * 0.24;
    nucleus.rotation.x = elapsed * 0.12;
    nucleus.rotation.y = -elapsed * 0.17;
    ringOne.rotation.z += reducedMotion ? 0 : 0.0007;
    ringTwo.rotation.x += reducedMotion ? 0 : 0.00045;
    ringThree.rotation.y -= reducedMotion ? 0 : 0.00035;
    const pulse = reducedMotion ? 1 : 1 + Math.sin(elapsed * 1.4) * 0.035;
    innerCore.scale.setScalar(pulse);
    renderer.render(scene, camera);
  }
  animate();

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(animationFrame);
    } else {
      clock.start();
      animate();
    }
  });
})();
