"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { T, LocaleLink, useLocale } from "./Locale";
import { translate } from "../lib/preview-locales.mjs";

const live = "https://riganrootsroutes.com";
const links = [
  ["Home", "/"], ["Experiences", "/experiences/"], ["Regions", "/regions/"],
  ["Work with us", "/work-with-us/"], ["Our story", "/about/"],
  ["Plan your trip", "/plan/"], ["Contact", "/contact/"],
];

export default function Header() {
  const locale = useLocale();
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const nav = useRef(null);
  const button = useRef(null);

  useEffect(() => {
    const compact = window.matchMedia("(max-width: 1199px)");
    function onResize() { setOpen(false); }
    function onClick(event) { if (!nav.current?.contains(event.target)) setOpen(false); }
    function onKey(event) {
      if (event.key === "Escape" && open) {
        setOpen(false);
        button.current?.focus();
      }
    }
    compact.addEventListener("change", onResize);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      compact.removeEventListener("change", onResize);
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="rigan-header">
      <nav className="rigan-navigation" aria-label={translate(locale,"Main navigation")} ref={nav}
        onBlur={(event) => {
          if (event.relatedTarget && !nav.current?.contains(event.relatedTarget)) setOpen(false);
        }}>
        <LocaleLink className="rigan-brand" href="/" aria-label="Rigan Roots & Routes home">
          <img src="/assets/images/brand/logo-nav-9db394534.webp" width={42} height={43} alt="" />
          <span>Rigan Roots <span>&amp; Routes</span></span>
        </LocaleLink>
        <button className="rigan-menu-toggle" id="menuBtn" ref={button} type="button"
          aria-controls="navLinks" aria-expanded={open}
          aria-label={translate(locale,open ? "Close navigation menu" : "Open navigation menu")}
          onClick={() => setOpen(!open)}>
          <span className="rigan-menu-icon" aria-hidden="true" />
          <span aria-hidden="true"><T>Menu</T></span>
        </button>
        <div className="rigan-nav-links" id="navLinks">
          {links.map(([label, path]) => (
            <LocaleLink key={path} href={path === "/" ? "/" : live + path}
              aria-current={(path === "/" ? pathname === "/" : pathname.startsWith(path)) ? "page" : undefined}
              className={path === "/plan/" ? "rigan-nav-trip" : undefined}
              onClick={() => setOpen(false)}>{translate(locale,label)}</LocaleLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
