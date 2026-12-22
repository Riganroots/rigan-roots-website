/* Rigan Roots & Routes — shared runtime bindings.
   Pages can keep their existing markup while global contact/social/booking values
   are sourced from site-config.js. */
(function () {
  function initNavigation() {
    const nav = document.querySelector(".rigan-navigation");
    if (!nav) return;

    const toggle = nav.querySelector(".rigan-menu-toggle");
    const links = nav.querySelector(".rigan-nav-links");
    if (!toggle || !links) return;
    const compact = window.matchMedia("(max-width: 1199px)");
    const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

    const labels = {
      en: ["Open navigation menu", "Close navigation menu", "Menu"],
      de: ["Navigationsmenü öffnen", "Navigationsmenü schließen", "Menü"],
      ja: ["ナビゲーションメニューを開く", "ナビゲーションメニューを閉じる", "メニュー"]
    };
    function updateLabel() {
      const lang = (document.documentElement.lang || "en").split("-")[0];
      const copy = labels[lang] || labels.en;
      toggle.setAttribute("aria-label", copy[isOpen() ? 1 : 0]);
      const visibleLabel = toggle.querySelector("span:last-child");
      if (visibleLabel) visibleLabel.textContent = copy[2];
    }
    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open && compact.matches));
      updateLabel();
    }
    updateLabel();
    document.addEventListener("rigan:languagechange", updateLabel);

    toggle.addEventListener("click", () => setOpen(!isOpen()));
    links.addEventListener("click", event => {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("click", event => {
      if (isOpen() && !nav.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });
    nav.addEventListener("focusout", event => {
      if (isOpen() && event.relatedTarget && !nav.contains(event.relatedTarget)) setOpen(false);
    });
    compact.addEventListener("change", () => {
      const focusWasInLinks = links.contains(document.activeElement);
      setOpen(false);
      if (compact.matches && focusWasInLinks) toggle.focus();
    });
  }

  function initRiganSiteRuntime() {
    initNavigation();
    const c = window.riganSiteConfig;
    if (!c) return;

    const digits = String(c.phoneInternational || "").replace(/\D/g, "");
    const tel = "+" + digits;
    const waBase = "https://wa.me/" + digits;

    document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
      a.href = "mailto:" + c.email;
      if (a.textContent.trim().includes("@")) a.textContent = c.email;
    });

    document.querySelectorAll('a[href^="tel:"]').forEach(a => {
      a.href = "tel:" + tel;
      if (/\+?\d[\d\s-]+/.test(a.textContent.trim())) a.textContent = c.phoneDisplay;
    });

    document.querySelectorAll('a[href*="wa.me/"]').forEach(a => {
      try {
        const old = new URL(a.href);
        a.href = waBase + (old.search || "");
      } catch (_) {}
    });

    const socialMap = {
      facebook: c.socials && c.socials.facebook,
      instagram: c.socials && c.socials.instagram,
      tiktok: c.socials && c.socials.tiktok
    };
    Object.entries(socialMap).forEach(([name, href]) => {
      if (!href) return;
      document.querySelectorAll('a[href*="' + name + '.com"]').forEach(a => a.href = href);
    });

    document.querySelectorAll("[data-rigan-email]").forEach(el => {
      el.textContent = c.email;
      if (el.tagName === "A") el.href = "mailto:" + c.email;
    });
    document.querySelectorAll("[data-rigan-phone]").forEach(el => {
      el.textContent = c.phoneDisplay;
      if (el.tagName === "A") el.href = "tel:" + tel;
    });
    document.querySelectorAll("[data-rigan-location]").forEach(el => el.textContent = c.location);
    document.querySelectorAll("[data-rigan-brand]").forEach(el => el.textContent = c.brand);
    document.querySelectorAll("[data-rigan-tagline]").forEach(el => el.textContent = c.tagline);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRiganSiteRuntime);
  } else {
    initRiganSiteRuntime();
  }
})();
