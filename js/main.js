/* =========================================================
   SUN LIFE SKILLS — main.js
   ========================================================= */

/* ---- EDIT THESE: contact settings used across the site ---- */
const SUNLIFE = {
  whatsapp: "91XXXXXXXXXX",          // country code + number, no + or spaces (e.g. 919876543210)
  phone: "+91 XXXXX XXXXX",
  email: "info@sunlifeskill.in",
  hours: "Mon – Sat · 9:30 AM – 6:30 PM"
};

(function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* fill contact placeholders */
  $$("[data-fill]").forEach(el => {
    const k = el.dataset.fill;
    if (SUNLIFE[k]) el.textContent = SUNLIFE[k];
  });
  $$("[data-tel]").forEach(a => a.href = "tel:" + SUNLIFE.phone.replace(/\s/g, ""));
  $$("[data-mail]").forEach(a => a.href = "mailto:" + SUNLIFE.email);
  $$("[data-wa]").forEach(a => a.href = "https://wa.me/" + SUNLIFE.whatsapp + "?text=" + encodeURIComponent("Hello Sun Life Skills, I would like to know more about your training & placement programmes."));

  /* header */
  const header = $(".header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 20);
  onScroll(); window.addEventListener("scroll", onScroll, { passive: true });

  /* mobile nav */
  const burger = $(".burger"), nav = $(".nav");
  if (burger && nav) {
    const close = () => { nav.classList.remove("open"); burger.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; };
    burger.addEventListener("click", () => {
      const o = nav.classList.toggle("open");
      burger.classList.toggle("open", o);
      burger.setAttribute("aria-expanded", o);
      document.body.style.overflow = o ? "hidden" : "";
    });
    $$("a", nav).forEach(a => a.addEventListener("click", close));
    window.addEventListener("keydown", e => e.key === "Escape" && close());
  }

  /* reveal on scroll — alternate left / right entrance */
  const revs = $$(".reveal");
  revs.forEach(el => {
    if (el.closest(".hero-full") && !el.classList.contains("chip")) { el.classList.add("from-l"); return; }
    if (el.classList.contains("chip")) { el.classList.add("from-r"); return; }
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains("reveal"));
    const idx = sibs.indexOf(el);
    const dir = el.matches(".sec-head, .sec-head *, .page-hero *") ? "from-l" : (idx % 2 === 0 ? "from-l" : "from-r");
    el.classList.add(dir);
  });
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: "0px 0px -40px 0px" }) : null;
  $$(".reveal, .plan").forEach(el => io ? io.observe(el) : el.classList.add("in"));

  /* hero parallax on scroll */
  const hc = $(".hero-copy"), hch = $(".hero-chips");
  if (hc && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.addEventListener("scroll", () => {
      const y = Math.min(window.scrollY, 700);
      hc.style.transform = `translateY(${y * .12}px)`;
      if (hch) hch.style.transform = `translateY(${y * -.1}px)`;
    }, { passive: true });
  }

  /* count-up */
  const cio = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.count, t0 = performance.now();
    const tick = t => {
      const p = Math.min((t - t0) / 1400, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick); cio.unobserve(el);
  }), { threshold: .6 }) : null;
  $$("[data-count]").forEach(el => cio ? cio.observe(el) : (el.textContent = el.dataset.count));

  /* generic tabs: course tabs */
  const setupTabs = (tabSel, panelSel, attr) => {
    const tabs = $$(tabSel), panels = $$(panelSel);
    if (!tabs.length) return;
    const show = id => {
      tabs.forEach(t => t.classList.toggle("active", t.dataset[attr] === id));
      panels.forEach(p => p.classList.toggle("active", p.id === id));
    };
    tabs.forEach(t => t.addEventListener("click", () => { show(t.dataset[attr]); history.replaceState(null, "", "#" + t.dataset[attr]); }));
    const h = location.hash.slice(1);
    if (h && panels.some(p => p.id === h)) show(h);
  };
  setupTabs(".tab", ".course-panel", "tab");
  setupTabs(".ftab", ".fpanel", "form");

  /* job filters */
  const fi = $("#f-industry"), fl = $("#f-level");
  if (fi && fl) {
    const jobs = $$(".job"), empty = $(".empty");
    const run = () => {
      let n = 0;
      jobs.forEach(j => {
        const ok = (fi.value === "all" || j.dataset.industry === fi.value) && (fl.value === "all" || j.dataset.level === fl.value);
        j.classList.toggle("hide", !ok); if (ok) n++;
      });
      empty.style.display = n ? "none" : "block";
    };
    fi.addEventListener("change", run); fl.addEventListener("change", run);
  }

  /* forms -> WhatsApp */
  $$("form[data-form]").forEach(form => {
    const msg = $(".form-msg", form);
    form.addEventListener("submit", e => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (/X/i.test(SUNLIFE.whatsapp)) {
        msg.className = "form-msg err";
        msg.textContent = "Set the institute WhatsApp number in js/main.js (SUNLIFE.whatsapp) to enable submissions.";
        return;
      }
      const lines = [`*${form.dataset.form}* — Sun Life Skills website`];
      $$("input,select,textarea", form).forEach(f => {
        if (f.type === "checkbox" || f.type === "submit" || !f.name) return;
        if (f.value) lines.push(`${f.name}: ${f.value}`);
      });
      window.open("https://wa.me/" + SUNLIFE.whatsapp + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
      msg.className = "form-msg ok";
      msg.textContent = "Thank you! WhatsApp has opened with your details — just press send and our team will get back to you.";
      form.reset();
    });
  });

  /* hero slider */
  const sl = $("#heroSlider");
  if (sl) {
    const slides = $$(".slide", sl), dots = $$(".dots i", sl);
    let i = 0, t;
    const go = n => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle("active", k === i));
      dots.forEach((d, k) => d.classList.toggle("on", k === i));
    };
    const play = () => { clearInterval(t); t = setInterval(() => go(i + 1), 4500); };
    $$(".sl-btn", sl).forEach(b => b.addEventListener("click", () => { go(i + +b.dataset.dir); play(); }));
    dots.forEach((d, k) => d.addEventListener("click", () => { go(k); play(); }));
    let x0 = null;
    sl.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true });
    sl.addEventListener("touchend", e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); play(); } x0 = null; });
    play();
  }

  /* year */
  $$(".yr").forEach(y => y.textContent = new Date().getFullYear());
})();
