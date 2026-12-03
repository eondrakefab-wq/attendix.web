/* ===== Attendix — site scripts ===== */
document.addEventListener("DOMContentLoaded", () => {
  /* Mobile menu */
  const menuBtn = document.querySelector(".menu-btn");
  const navLinks = document.querySelector(".nav-links");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuBtn.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", open);
    });
  }

  /* Active nav link */
  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a:not(.btn)").forEach((a) => {
    if (a.getAttribute("href") === here) a.classList.add("active");
  });

  /* Footer year */
  document.querySelectorAll(".year").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* Scroll reveal */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
      }),
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  /* Animated counters */
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = +el.dataset.count;
    const suffix = el.dataset.suffix || "";
    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      obs.disconnect();
      const start = performance.now();
      const dur = 1400;
      const tick = (now) => {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    obs.observe(el);
  });

  /* Fake QR code generator (decorative) */
  document.querySelectorAll(".qr[data-qr]").forEach((qr) => {
    const N = 21;
    const finder = (r, c) => {
      const spots = [[0, 0], [0, N - 7], [N - 7, 0]];
      return spots.some(([sr, sc]) => r >= sr && r < sr + 7 && c >= sc && c < sc + 7);
    };
    const finderOn = (r, c) => {
      const spots = [[0, 0], [0, N - 7], [N - 7, 0]];
      for (const [sr, sc] of spots) {
        if (r >= sr && r < sr + 7 && c >= sc && c < sc + 7) {
          const rr = r - sr, cc = c - sc;
          return rr === 0 || rr === 6 || cc === 0 || cc === 6 || (rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4);
        }
      }
      return false;
    };
    let seed = +qr.dataset.qr || 7;
    const rand = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    let html = "";
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (finder(r, c)) html += `<i class="${finderOn(r, c) ? "fp" : ""}"></i>`;
      else html += `<i class="${rand() > 0.52 ? "on" : ""}"></i>`;
    }
    qr.insertAdjacentHTML("afterbegin", html);
  });

  /* Interactive scan demo */
  const demo = document.getElementById("demo");
  if (demo) {
    const names = ["Maria Santos", "Juan Dela Cruz", "Angela Reyes", "Mark Villanueva", "Sofia Garcia", "Paolo Mendoza", "Kyla Ramos", "Carlo Bautista", "Bianca Flores", "Ethan Aquino"];
    const log = document.getElementById("log");
    const count = document.getElementById("count");
    const btn = document.getElementById("scanBtn");
    const reset = document.getElementById("resetBtn");
    const status = document.getElementById("scanStatus");
    let used = [];
    const render = () => {
      if (!used.length) { log.innerHTML = '<li class="empty">No one has scanned yet. Try it!</li>'; }
      count.textContent = `${used.length} / ${names.length} present`;
    };
    render();
    btn.addEventListener("click", () => {
      if (used.length >= names.length) { status.textContent = "Everyone is already marked present 🎉"; return; }
      btn.disabled = true;
      status.textContent = "Scanning…";
      setTimeout(() => {
        const pool = names.filter((n) => !used.includes(n));
        const pick = pool[Math.floor(Math.random() * pool.length)];
        used.push(pick);
        if (used.length === 1) log.innerHTML = "";
        const t = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        log.insertAdjacentHTML("afterbegin", `<li><span>✓ ${pick}</span><time>${t}</time></li>`);
        status.textContent = `${pick} checked in!`;
        render();
        btn.disabled = false;
      }, 900);
    });
    reset.addEventListener("click", () => { used = []; status.textContent = "Ready to scan"; render(); });
  }

  /* FAQ accordion */
  document.querySelectorAll(".faq-item").forEach((item) => {
    const q = item.querySelector(".faq-q");
    const a = item.querySelector(".faq-a");
    q.addEventListener("click", () => {
      const open = item.classList.toggle("open");
      a.style.maxHeight = open ? a.scrollHeight + "px" : 0;
      q.setAttribute("aria-expanded", open);
    });
  });

  /* Pricing toggle */
  const toggle = document.querySelector(".toggle");
  if (toggle) {
    const buttons = toggle.querySelectorAll("button");
    buttons.forEach((b) => b.addEventListener("click", () => {
      buttons.forEach((x) => x.classList.remove("on"));
      b.classList.add("on");
      const yearly = b.dataset.plan === "yearly";
      document.querySelectorAll("[data-monthly]").forEach((el) => {
        const m = +el.dataset.monthly;
        el.querySelector(".amt").textContent = m === 0 ? "0" : yearly ? Math.round(m * 12 * 0.8) : m;
        el.querySelector(".per").textContent = m === 0 ? "forever" : yearly ? "/ year" : "/ month";
      });
    }));
  }

  /* Contact form validation */
  const form = document.getElementById("contactForm");
  if (form) {
    const ok = document.getElementById("formSuccess");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;
      form.querySelectorAll(".field").forEach((f) => {
        const input = f.querySelector("input, textarea, select");
        let good = input.value.trim() !== "";
        if (good && input.type === "email") good = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
        f.classList.toggle("error", !good);
        if (!good) valid = false;
      });
      if (valid) {
        form.reset();
        ok.classList.add("show");
        setTimeout(() => ok.classList.remove("show"), 6000);
      }
    });
  }
});
