/* ==========================================================================
   STACKROOM — Weflash.studio Inspired Multi-Page Motion & Interaction Engine
   Fullscreen Diagonal Menu · GSAP Reveals · 3D Metallic Emblem · Showreel FX
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initPageTransitions();
  initHeaderAndMenu();
  initSectionColorMorph();
  initScrollTransitions();
  initReelMotionCanvas();
  init3DMetallicEmblem();
  initLiquidSilverText();
  initPaperStorm();
  initQuoteSwitcher();
  initQuoteSmokeReveal();
  initScrollDots();
  initContactFunnel();
});

/* --------------------------------------------------------------------------
   0. Weflash-Style #f1f0eb Page Transition Curtain
   -------------------------------------------------------------------------- */
function initPageTransitions() {
  const curtain = document.getElementById("page-transition");
  if (curtain) {
    requestAnimationFrame(() => {
      curtain.classList.add("is-ready");
    });

    document.querySelectorAll('a[href$=".html"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (!href || link.target === "_blank") return;
        e.preventDefault();
        curtain.classList.remove("is-ready");
        curtain.classList.add("is-leaving");
        setTimeout(() => {
          window.location.href = href;
        }, 420);
      });
    });
  }
}

/* --------------------------------------------------------------------------
   1. Fixed Header Scroll State & Fullscreen #f1f0eb Diagonal Menu
   -------------------------------------------------------------------------- */
function initHeaderAndMenu() {
  const header = document.getElementById("wf-header");
  const overlay = document.getElementById("wf-menu-overlay");
  const openBtn = document.getElementById("wf-open-menu");
  const closeBtn = document.getElementById("wf-close-menu");

  if (header) {
    window.addEventListener("scroll", () => {
      header.classList.toggle("is-scrolled", window.scrollY > 36);
    });
  }

  if (!overlay) return;

  const open = () => {
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const close = () => {
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  if (openBtn) openBtn.addEventListener("click", open);
  if (closeBtn) closeBtn.addEventListener("click", close);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
}

/* --------------------------------------------------------------------------
   1.5 Global Seamless Surface Color Morphing Across Sections (Zero Hard Lines)
   -------------------------------------------------------------------------- */
function initSectionColorMorph() {
  const sections = document.querySelectorAll("[data-bg]");
  const header = document.getElementById("wf-header");
  if (!sections.length) return;

  function updateActiveTheme() {
    const mid = window.innerHeight * 0.45;
    let active = sections[0];

    sections.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= mid && rect.bottom >= mid) {
        active = sec;
      }
    });

    const bg = active.getAttribute("data-bg");
    const fg = active.getAttribute("data-fg");
    const muted = active.getAttribute("data-muted");
    const isDark = bg === "#000000";

    if (bg) {
      document.documentElement.style.backgroundColor = bg;
      document.body.style.backgroundColor = bg;
      document.documentElement.style.setProperty("--active-bg", bg);
    }
    if (fg) document.body.style.color = fg;
    if (muted) document.documentElement.style.setProperty("--ink-muted", muted);

    document.body.classList.toggle("theme-dark", isDark);

    const whatWeDo = document.getElementById("services-smoke-section");
    const passedWhatWeDo = whatWeDo
      ? whatWeDo.getBoundingClientRect().bottom <= window.innerHeight * 0.92
      : active.classList.contains("wf-footer");
    document.body.classList.toggle("hide-bg-svg", passedWhatWeDo);

    if (header) {
      header.classList.toggle("is-dark", isDark);
      header.style.color = fg || "#000000";
      const logo = header.querySelector(".wf-logo-svg");
      if (logo) logo.style.filter = isDark ? "none" : "invert(1)";
      const menuPill = header.querySelector(".wf-menu-pill");
      if (menuPill) {
        menuPill.style.borderColor = isDark ? "#FFFFFF" : "#000000";
        menuPill.style.backgroundColor = "transparent";
        menuPill.style.color = isDark ? "#FFFFFF" : "#000000";
      }
    }
  }

  window.addEventListener("scroll", updateActiveTheme, { passive: true });
  updateActiveTheme();
}

/* --------------------------------------------------------------------------
   2. Smooth 60fps Scroll-Scrubbed Transitions + Lenis + GSAP Entrance
   -------------------------------------------------------------------------- */
function initScrollTransitions() {
  if (typeof Lenis !== "undefined") {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    function rafLenis(time) {
      lenis.raf(time);
      requestAnimationFrame(rafLenis);
    }
    requestAnimationFrame(rafLenis);
  }

  if (typeof gsap !== "undefined") {
    gsap.from(".gs-reveal", {
      y: 44,
      opacity: 0,
      duration: 0.9,
      stagger: 0.12,
      ease: "power4.out"
    });
  }

  // Helper: normalized 0..1 progress of an element crossing the viewport
  const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function getProgress(el, startRatio = 1.0, endRatio = 0.0) {
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    const startY = vh * startRatio;
    const endY = -rect.height * (1 - endRatio);
    return clamp((startY - rect.top) / (startY - endY));
  }

  const heroSec = document.querySelector(".section-hero");
  const heroLefts = document.querySelectorAll(".scrub-hero-left");
  const heroRights = document.querySelectorAll(".scrub-hero-right");
  const heroMainCard = document.getElementById("hero-main-card");
  const hc2 = document.querySelector(".hc-2");
  const hc3 = document.querySelector(".hc-3");
  const hc4 = document.querySelector(".hc-4");

  const reelSec = document.querySelector(".section-reel");
  const reelFrame = document.getElementById("reel-frame");

  const hWorkSec = document.getElementById("h-work-section");
  const hTrack = document.getElementById("h-work-track");
  const hViewport = document.querySelector(".h-track-viewport");

  let smoothScroll = window.scrollY;

  function tick() {
    smoothScroll += (window.scrollY - smoothScroll) * 0.14;

    // 1. Hero horizontal scrub + 4-card fan out & main card expansion into Section 2
    if (heroSec) {
      const p = clamp(smoothScroll / (heroSec.offsetHeight || 800));
      heroLefts.forEach((el) => (el.style.transform = `translate3d(${lerp(0, -14, p)}%, 0, 0)`));
      heroRights.forEach((el) => (el.style.transform = `translate3d(${lerp(0, 18, p)}%, 0, 0)`));

      if (hc4) hc4.style.transform = `translate3d(${lerp(-44, -140, p)}px, ${lerp(-28, -90, p)}px, 0) rotate(${lerp(-11, -22, p)}deg) scale(${lerp(0.88, 0.78, p)})`;
      if (hc3) hc3.style.transform = `translate3d(${lerp(34, 130, p)}px, ${lerp(-20, -75, p)}px, 0) rotate(${lerp(9, 20, p)}deg) scale(${lerp(0.92, 0.82, p)})`;
      if (hc2) hc2.style.transform = `translate3d(${lerp(-26, -110, p)}px, ${lerp(24, 95, p)}px, 0) rotate(${lerp(-6, -15, p)}deg) scale(${lerp(0.95, 0.85, p)})`;

      if (heroMainCard) {
        heroMainCard.style.transform = `translate3d(${lerp(0, -14, p)}%, ${lerp(0, 12, p)}%, 0) rotate(${lerp(-2, 0, p)}deg) scale(${lerp(1, 1.48, p)})`;
      }
    }

    // 2. Showreel frame scale-in
    if (reelSec && reelFrame) {
      const p = getProgress(reelSec, 0.95, 0.45);
      reelFrame.style.transform = `scale(${lerp(0.92, 1.0, p)})`;
    }

    // 3. Sticky "Already shipped." 4-Project Horizontal Track (pinned 100vh, scrolls all the way across!)
    const hProgressBar = document.getElementById("h-progress-bar");
    if (hWorkSec && hTrack && hViewport) {
      const rect = hWorkSec.getBoundingClientRect();
      const maxScroll = Math.max(1, hWorkSec.offsetHeight - window.innerHeight);
      const p = clamp(-rect.top / maxScroll);
      const maxX = Math.max(0, hTrack.scrollWidth - hViewport.clientWidth);
      hTrack.style.transform = `translate3d(${-p * maxX}px, 0, 0)`;
      if (hProgressBar) hProgressBar.style.width = `${(p * 100).toFixed(1)}%`;
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

/* --------------------------------------------------------------------------
   3. Ambient Showreel Motion Canvas (#reel-motion-canvas)
   -------------------------------------------------------------------------- */
function initReelMotionCanvas() {
  const canvas = document.getElementById("reel-motion-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let w = (canvas.width = canvas.clientWidth);
  let h = (canvas.height = canvas.clientHeight);
  let t = 0;

  window.addEventListener("resize", () => {
    if (!canvas.clientWidth) return;
    w = canvas.width = canvas.clientWidth;
    h = canvas.height = canvas.clientHeight;
  });

  function draw() {
    t += 0.015;
    ctx.clearRect(0, 0, w, h);

    // Subtle animated Stackroom blue wave lines across the showreel
    ctx.strokeStyle = "rgba(255, 0, 0, 0.35)";
    ctx.lineWidth = 1.2;
    for (let row = 0; row < 4; row++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const y = h * (0.28 + row * 0.16) + Math.sin(x * 0.008 + t + row) * 18;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    requestAnimationFrame(draw);
  }

  draw();
}

/* --------------------------------------------------------------------------
   4. Rotating 3D Metallic Studio Emblem (#emblem-3d-canvas)
   -------------------------------------------------------------------------- */
function init3DMetallicEmblem() {
  const canvas = document.getElementById("emblem-3d-canvas");
  if (!canvas || typeof THREE === "undefined") return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, canvas.clientWidth / (canvas.clientHeight || 1), 0.1, 100);
  camera.position.z = 4.6;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

  scene.add(new THREE.AmbientLight(0xffffff, 0.7));
  const blueLight = new THREE.PointLight(0x2f7cf6, 5, 16);
  blueLight.position.set(3, 3, 4);
  scene.add(blueLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 2.4);
  rimLight.position.set(-3, -2, 3);
  scene.add(rimLight);

  const geo = new THREE.OctahedronGeometry(1.15, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x004aad,
    metalness: 0.85,
    roughness: 0.18
  });
  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  const ringGeo = new THREE.TorusGeometry(1.55, 0.03, 16, 80);
  const ringMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.15 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = 1.1;
  scene.add(ring);

  window.addEventListener("resize", () => {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  });

  function animate() {
    mesh.rotation.y += 0.012;
    mesh.rotation.x += 0.005;
    ring.rotation.z -= 0.01;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
}

/* --------------------------------------------------------------------------
   5. Multi-Step Contact Funnel (contact.html)
   -------------------------------------------------------------------------- */
function initContactFunnel() {
  const form = document.getElementById("wf-contact-form");
  const pills = document.querySelectorAll("#funnel-service-list .radio-pill");
  const bar = document.getElementById("funnel-progress-bar");
  const submitBtn = document.getElementById("c-submit-btn");

  if (!form || !pills.length) return;

  let selectedService = "Website Development";

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      selectedService = pill.getAttribute("data-svc") || "Website Development";
      if (bar) bar.style.width = "75%";
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("c-name")?.value || "";
    const email = document.getElementById("c-email")?.value || "";
    const msg = document.getElementById("c-msg")?.value || "";

    if (bar) bar.style.width = "100%";
    if (submitBtn) submitBtn.textContent = "Opening Email Client ✓";

    const subject = encodeURIComponent(`Stackroom Inquiry: ${selectedService} — ${name}`);
    const body = encodeURIComponent(`Service: ${selectedService}\nName/Company: ${name}\nEmail: ${email}\n\nDetails:\n${msg}`);
    window.location.href = `mailto:hello@stackroom.dev?subject=${subject}&body=${body}`;
  });
}

/* --------------------------------------------------------------------------
   6. Client Testimonial Switcher (00:10 -> 00:12 in video)
   -------------------------------------------------------------------------- */
function initQuoteSwitcher() {
  const quotes = [
    {
      text: '"At Stackroom, we don\'t just ship websites—we engineer brand identities, growth marketing, and business strategies under one roof."',
      name: "Stackroom Studio Standard",
      role: "01 / Web · Brand · Marketing · Strategy",
      url: "about.html"
    },
    {
      text: '"Every pixel, motion curve, and line of code is crafted from scratch to make your business look unmistakable."',
      name: "Stackroom Engineering",
      role: "02 / Custom Code & Interactive Motion",
      url: "services.html#web"
    },
    {
      text: '"A strong logo and clear positioning turn casual visitors into loyal customers before you even pitch."',
      name: "Stackroom Brand Lab",
      role: "03 / Logo Design & Visual Systems",
      url: "services.html#logo"
    },
    {
      text: '"Design without distribution is invisible. We pair every launch with SEO, performance marketing, and growth funnels."',
      name: "Stackroom Growth Desk",
      role: "04 / Digital Marketing & Business Strategy",
      url: "services.html#marketing"
    }
  ];

  const sectionEl = document.querySelector(".section-quote");
  const ghostEl = document.getElementById("q-ghost-index");
  const textEl = document.getElementById("q-text");
  const nameEl = document.getElementById("q-name");
  const roleEl = document.getElementById("q-role");
  const linkEl = document.getElementById("q-link");
  const prevBtn = document.getElementById("q-prev");
  const nextBtn = document.getElementById("q-next");

  if (!textEl || !prevBtn || !nextBtn) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let idx = 0;
  let typeTimer = null;
  let idleTimer = null;
  let isInView = false;
  let hasTypedInitial = false;

  function typeText(fullText) {
    if (typeTimer) clearInterval(typeTimer);

    if (prefersReducedMotion) {
      textEl.classList.remove("is-typing");
      textEl.textContent = fullText;
      return;
    }

    let charIdx = 0;
    textEl.textContent = "";
    textEl.classList.add("is-typing");

    typeTimer = setInterval(() => {
      charIdx += 1;
      textEl.textContent = fullText.slice(0, charIdx);
      if (charIdx >= fullText.length) {
        clearInterval(typeTimer);
        typeTimer = null;
        textEl.classList.remove("is-typing");
      }
    }, 18);
  }

  function scheduleIdleAdvance() {
    if (idleTimer) clearTimeout(idleTimer);
    if (!isInView) return;
    idleTimer = setTimeout(() => {
      render(idx + 1, true);
      scheduleIdleAdvance();
    }, 5000);
  }

  function render(i, animate = true) {
    idx = (i + quotes.length) % quotes.length;
    const q = quotes[idx];
    if (animate) {
      typeText(q.text);
    } else {
      textEl.textContent = q.text;
    }
    if (nameEl) nameEl.textContent = q.name;
    if (roleEl) roleEl.textContent = q.role;
    if (ghostEl) ghostEl.textContent = String(idx + 1).padStart(2, "0");
    if (linkEl) {
      linkEl.href = q.url;
      linkEl.removeAttribute("target");
      linkEl.removeAttribute("rel");
    }
  }

  prevBtn.addEventListener("click", () => {
    render(idx - 1, true);
    scheduleIdleAdvance();
  });
  nextBtn.addEventListener("click", () => {
    render(idx + 1, true);
    scheduleIdleAdvance();
  });

  // Reset 5s idle timer whenever user interacts with the screen
  ["pointerdown", "keydown", "wheel", "touchstart", "mousemove"].forEach((evt) => {
    window.addEventListener(evt, () => {
      if (isInView) scheduleIdleAdvance();
    }, { passive: true });
  });

  // Trigger typewriter on scroll when .section-quote enters view
  if (sectionEl && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isInView = entry.isIntersecting;
          if (isInView) {
            if (!hasTypedInitial) {
              hasTypedInitial = true;
              render(idx, true);
            }
            scheduleIdleAdvance();
          } else if (idleTimer) {
            clearTimeout(idleTimer);
            idleTimer = null;
          }
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(sectionEl);
  }
}

/* --------------------------------------------------------------------------
   7. Full-Section Cloud & Smoke Entrance Reveal (#services-smoke-section)
   -------------------------------------------------------------------------- */
function initLiquidSilverText() {
  const section = document.getElementById("services-smoke-section");
  const canvas = document.getElementById("section-smoke-canvas");
  const inner = document.getElementById("hub-inner");
  if (!section || !canvas || !inner) return;

  const ctx = canvas.getContext("2d");
  let w = (canvas.width = section.clientWidth || 1200);
  let h = (canvas.height = section.clientHeight || 700);

  window.addEventListener("resize", () => {
    w = canvas.width = section.clientWidth || 1200;
    h = canvas.height = section.clientHeight || 700;
  });

  // Layered cloud/smoke banks across the entire section
  const clouds = Array.from({ length: 34 }, (_, i) => ({
    baseX: (i / 34) * w,
    baseY: h * (0.12 + (i % 5) * 0.18 + Math.random() * 0.1),
    r: 130 + Math.random() * 140,
    drift: (Math.random() - 0.5) * 0.6,
    side: i % 2 === 0 ? -1 : 1,
    hue: i % 4 === 0 ? "255, 0, 0" : "255, 255, 255",
    phase: Math.random() * Math.PI * 2
  }));

  let smoothP = 0;

  function renderSmoke() {
    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    // 0 when section top enters bottom of viewport -> 1 when section is cleanly in view
    const raw = Math.max(0, Math.min(1, (vh * 0.92 - rect.top) / (vh * 0.52)));
    smoothP += (raw - smoothP) * 0.08;

    // 1. Reveal content crisply without blur
    const contentReveal = Math.max(0, Math.min(1, (smoothP - 0.25) / 0.65));
    inner.style.opacity = contentReveal.toFixed(2);
    inner.style.transform = `translate3d(0, ${((1 - contentReveal) * 28).toFixed(1)}px, 0)`;

    // 2. Smoke density: thick cloud when entering (0..0.45), then parts to the sides & fades
    const density = smoothP < 0.4
      ? Math.min(0.55, 0.2 + smoothP * 0.9)
      : Math.max(0, 0.55 - (smoothP - 0.4) * 0.95);

    ctx.clearRect(0, 0, w, h);
    if (density > 0.01) {
      clouds.forEach((c) => {
        c.phase += 0.01;
        c.baseX += c.drift;
        const partOffset = Math.max(0, smoothP - 0.35) * 320 * c.side;
        const x = c.baseX + partOffset + Math.sin(c.phase) * 18;
        const y = c.baseY + Math.cos(c.phase * 0.8) * 12;

        const grad = ctx.createRadialGradient(x, y, 0, x, y, c.r);
        grad.addColorStop(0, `rgba(${c.hue}, ${density})`);
        grad.addColorStop(0.5, `rgba(${c.hue}, ${density * 0.45})`);
        grad.addColorStop(1, `rgba(${c.hue}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, c.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    requestAnimationFrame(renderSmoke);
  }

  renderSmoke();
}

/* --------------------------------------------------------------------------
   8. Continuous Scroll 3D Glass Frame + Cloth-Like Paper Storm (Zero Pause)
   -------------------------------------------------------------------------- */
function initPaperStorm() {
  const section = document.getElementById("services-smoke-section");
  const openBtn = document.getElementById("i-want-to-know-btn");
  const stage = document.getElementById("storm-glass-overlay");
  const canvas = document.getElementById("paper-storm-canvas");
  const grid = document.getElementById("stuck-papers-grid");

  if (!section || !stage || !canvas) return;

  const ctx = canvas.getContext("2d");
  let stormPapers = [];

  function spawnStorm() {
    canvas.width = stage.clientWidth || window.innerWidth;
    canvas.height = stage.clientHeight || window.innerHeight;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    stormPapers = Array.from({ length: 58 }, (_, i) => ({
      angle: Math.random() * Math.PI * 2,
      radius: 30 + Math.random() * Math.max(cx, cy),
      angularSpeed: 0.018 + Math.random() * 0.028,
      radialSpeed: 0.7 + Math.random() * 1.1,
      w: 44 + Math.random() * 62,
      h: 58 + Math.random() * 76,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.06,
      tiltPhase: Math.random() * Math.PI * 2,
      tiltSpeed: 0.04 + Math.random() * 0.05,
      wavePhase: Math.random() * Math.PI * 2,
      waveAmp: 8 + Math.random() * 12,
      alpha: 0.65 + Math.random() * 0.35,
      isAccent: i % 5 === 0
    }));
  }

  function drawClothPaper(p, intensity) {
    const foldScale = Math.cos(p.tiltPhase);
    const wave = Math.sin(p.wavePhase) * p.waveAmp;
    const wave2 = Math.cos(p.wavePhase * 0.85) * p.waveAmp;

    const hw = p.w / 2;
    const hh = (p.h / 2) * (0.35 + Math.abs(foldScale) * 0.65);

    ctx.save();
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha * intensity;

    const grad = ctx.createLinearGradient(-hw, -hh, hw, hh);
    if (p.isAccent) {
      grad.addColorStop(0, foldScale > 0 ? "#68c790" : "#3a8f5e");
      grad.addColorStop(1, "#2a6e47");
    } else {
      grad.addColorStop(0, foldScale > 0 ? "#ffffff" : "#d6d4cb");
      grad.addColorStop(0.55, "#f1f0eb");
      grad.addColorStop(1, "#c8c5ba");
    }

    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = p.isAccent ? "#FF0000" : "#FFFFFF";

    ctx.beginPath();
    ctx.moveTo(-hw, -hh);
    ctx.lineTo(hw, -hh);
    ctx.lineTo(hw, hh);
    ctx.lineTo(-hw, hh);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2;
    ctx.stroke();

    if (Math.abs(foldScale) > 0.35 && !p.isAccent) {
      ctx.strokeStyle = "rgba(0, 0, 0, 0.25)";
      ctx.lineWidth = 1.5;
      for (let line = -1; line <= 1; line++) {
        ctx.beginPath();
        ctx.moveTo(-hw * 0.6, line * hh * 0.35);
        ctx.lineTo(hw * (line === 1 ? 0.35 : 0.6), line * hh * 0.35);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  spawnStorm();
  window.addEventListener("resize", spawnStorm);

  function renderStormLoop() {
    const rect = section.getBoundingClientRect();
    const maxScroll = Math.max(1, section.offsetHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, -rect.top / maxScroll));

    // Trigger storm & stuck papers smoothly once user scrolls 26% into section
    const isStuck = progress >= 0.26;
    stage.classList.toggle("papers-stuck", isStuck);

    const stormIntensity = isStuck ? 0.85 : Math.max(0, (progress - 0.08) * 3);

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;

    ctx.clearRect(0, 0, w, h);
    if (stormIntensity > 0.02 && rect.bottom > 0 && rect.top < window.innerHeight) {
      stormPapers.forEach((p) => {
        p.angle += p.angularSpeed;
        p.rot += p.rotSpeed;
        p.tiltPhase += p.tiltSpeed;
        p.wavePhase += 0.08;
        p.radius += p.radialSpeed;

        if (p.radius > Math.max(w, h) * 0.9) {
          p.radius = 20 + Math.random() * 70;
        }

        const x = cx + Math.cos(p.angle) * p.radius;
        const y = cy + Math.sin(p.angle) * (p.radius * 0.62);

        ctx.save();
        ctx.translate(x, y);
        drawClothPaper(p, stormIntensity);
        ctx.restore();
      });
    }

    requestAnimationFrame(renderStormLoop);
  }

  renderStormLoop();

  // Clicking "I want to know ↓" smoothly scrolls into the storm phase without locking
  if (openBtn) {
    openBtn.addEventListener("click", () => {
      const targetY = section.offsetTop + (section.offsetHeight - window.innerHeight) * 0.55;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    });
  }

  // Subtle 3D tilt on the glass grid with mouse movement
  if (grid && !window.matchMedia("(pointer: coarse)").matches) {
    stage.addEventListener("mousemove", (e) => {
      const rx = ((e.clientY / window.innerHeight) - 0.5) * -8;
      const ry = ((e.clientX / window.innerWidth) - 0.5) * 8;
      grid.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    });
  }
}

/* --------------------------------------------------------------------------
   9. Quote Section Smoke Reveal (Transparent Until Mid-Screen)
   -------------------------------------------------------------------------- */
function initQuoteSmokeReveal() {
  const section = document.querySelector(".section-quote");
  const canvas = document.getElementById("quote-smoke-canvas");
  if (!section || !canvas) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    section.style.setProperty("--q-reveal", "1");
    return;
  }

  const ctx = canvas.getContext("2d");
  let w = (canvas.width = section.clientWidth || 1200);
  let h = (canvas.height = section.clientHeight || 500);

  window.addEventListener("resize", () => {
    w = canvas.width = section.clientWidth || 1200;
    h = canvas.height = section.clientHeight || 500;
  });

  const puffs = Array.from({ length: 24 }, (_, i) => ({
    baseX: (i / 24) * w,
    baseY: h * (0.15 + (i % 4) * 0.22 + Math.random() * 0.08),
    r: 110 + Math.random() * 130,
    drift: (Math.random() - 0.5) * 0.45,
    side: i % 2 === 0 ? -1 : 1,
    phase: Math.random() * Math.PI * 2
  }));

  let smoothReveal = 0;

  function renderQuoteSmoke() {
    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    // Stay transparent (0) until top of section reaches 58% of viewport, then reveal to 1 at 35%
    const raw = Math.max(0, Math.min(1, (vh * 0.58 - rect.top) / (vh * 0.24)));
    smoothReveal += (raw - smoothReveal) * 0.1;

    section.style.setProperty("--q-reveal", smoothReveal.toFixed(3));

    // Smoke density peaks as section approaches mid-screen, then parts to the sides
    const approach = Math.max(0, Math.min(1, (vh * 0.95 - rect.top) / (vh * 0.45)));
    const smokeAlpha = smoothReveal < 0.85
      ? Math.min(0.45, approach * 0.45) * (1 - smoothReveal * 0.65)
      : Math.max(0, 0.16 * (1 - (smoothReveal - 0.85) / 0.15));

    ctx.clearRect(0, 0, w, h);
    if (smokeAlpha > 0.01 && rect.bottom > 0 && rect.top < vh) {
      puffs.forEach((p) => {
        p.phase += 0.012;
        p.baseX += p.drift;
        const partX = smoothReveal * 260 * p.side;
        const x = p.baseX + partX + Math.sin(p.phase) * 16;
        const y = p.baseY + Math.cos(p.phase * 0.8) * 10;

        const grad = ctx.createRadialGradient(x, y, 0, x, y, p.r);
        grad.addColorStop(0, `rgba(229, 231, 235, ${smokeAlpha})`);
        grad.addColorStop(0.55, `rgba(209, 213, 219, ${smokeAlpha * 0.45})`);
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    requestAnimationFrame(renderQuoteSmoke);
  }

  renderQuoteSmoke();
}

/* --------------------------------------------------------------------------
   10. Tactile Google-Color Scroll & Touch Dots (#4285F4, #EA4335, #FBBC05, #34A853)
   -------------------------------------------------------------------------- */
function initScrollDots() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.id = "scroll-dots-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  const colors = ["#4285F4", "#EA4335", "#FBBC05", "#34A853"];
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  const dots = [];
  let lastScrollY = window.scrollY;
  let pointerX = w * 0.5;
  let pointerY = h * 0.5;
  let colorIdx = 0;

  function spawnDot(x, y, vyImpulse = 0) {
    if (dots.length > 90) dots.shift();
    const color = colors[colorIdx % colors.length];
    colorIdx += 1;
    dots.push({
      x: x + (Math.random() - 0.5) * 36,
      y: y + (Math.random() - 0.5) * 36,
      vx: (Math.random() - 0.5) * 1.4,
      vy: vyImpulse + (Math.random() - 0.5) * 1.2,
      r: 4 + Math.random() * 6,
      life: 1,
      decay: 0.018 + Math.random() * 0.012,
      color
    });
  }

  window.addEventListener("pointermove", (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    if (e.touches && e.touches[0]) {
      pointerX = e.touches[0].clientX;
      pointerY = e.touches[0].clientY;
      spawnDot(pointerX, pointerY, -0.6);
    }
  }, { passive: true });

  window.addEventListener("scroll", () => {
    const dy = window.scrollY - lastScrollY;
    lastScrollY = window.scrollY;
    const speed = Math.min(24, Math.abs(dy));
    if (speed < 1) return;

    const count = speed > 10 ? 3 : 1;
    const vyImpulse = Math.max(-4, Math.min(4, -dy * 0.12));
    for (let i = 0; i < count; i++) {
      // Spawn near active pointer/finger and subtly along edges for tactile feedback
      const usePointer = i === 0 || Math.random() < 0.65;
      const sx = usePointer ? pointerX : Math.random() * w;
      const sy = usePointer ? pointerY : Math.random() * h;
      spawnDot(sx, sy, vyImpulse);
    }
  }, { passive: true });

  function renderDots() {
    ctx.clearRect(0, 0, w, h);

    for (let i = dots.length - 1; i >= 0; i--) {
      const d = dots[i];
      d.x += d.vx;
      d.y += d.vy;
      d.vy *= 0.96;
      d.vx *= 0.96;
      d.life -= d.decay;

      if (d.life <= 0) {
        dots.splice(i, 1);
        continue;
      }

      const scale = d.life > 0.8 ? 1 + (1 - d.life) * 1.2 : d.life / 0.8;
      ctx.globalAlpha = Math.max(0, d.life * 0.88);
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(d.x, d.y, Math.max(0.5, d.r * scale), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(renderDots);
  }

  renderDots();
}
