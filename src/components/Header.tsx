"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { MenuItem } from "@/lib/types";
import {
  SOBRE_SLIDE_KEY,
  SOBRE_SLIDE_MS,
  canUseSobreSlide,
} from "@/lib/mobile-sobre-slide";

interface HeaderProps {
  menu: MenuItem[];
}

const MENU_ACCENTS: Record<string, string> = {
  "/": "color-mix(in srgb, var(--color-secondary) 55%, transparent)",
  "/sobre": "color-mix(in srgb, var(--color-accent) 60%, transparent)",
  "/noticias": "color-mix(in srgb, var(--color-primary) 55%, transparent)",
  "/agenda": "color-mix(in srgb, var(--color-secondary) 55%, transparent)",
  "/propostas": "color-mix(in srgb, var(--color-accent) 60%, transparent)",
  "/mapa-de-atuacao": "color-mix(in srgb, var(--color-primary) 55%, transparent)",
  "/grupo": "color-mix(in srgb, var(--color-secondary) 55%, transparent)",
  "/contato": "color-mix(in srgb, var(--color-accent) 60%, transparent)",
};

const MENU_INDICATOR =
  "absolute bottom-0 left-0 right-0 h-[3px] rounded-full transition-opacity duration-500 ease-in-out";

function isMenuActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Header({ menu }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const slidingRef = useRef(false);
  // Depois do primeiro trecho de rolagem o menu ganha um fundo verde sólido:
  // sobre o papel claro das páginas internas, o texto branco sumia.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const handleSobreMimClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isMenuActive(pathname, "/sobre")) return;
    if (!canUseSobreSlide()) return;

    e.preventDefault();
    if (slidingRef.current) return;
    slidingRef.current = true;

    const html = document.documentElement;
    html.classList.add("page-sliding", "page-slide-out-left");
    sessionStorage.setItem(SOBRE_SLIDE_KEY, "1");

    // Navega já — a animação corre em paralelo (sem esperar ~380ms).
    router.push("/sobre");
    window.setTimeout(() => {
      slidingRef.current = false;
    }, SOBRE_SLIDE_MS);
  };

  return (
    <header className={`site-header fixed top-[10px] left-0 right-0 z-50${scrolled ? " is-scrolled" : ""}`}>
      <nav className="container-site flex items-center justify-end pt-5 pb-3 md:py-4">
        <ul className="hidden md:flex gap-8 list-none m-0 p-0">
          {menu.map((item) => {
            const active = isMenuActive(pathname, item.href);
            const accent = MENU_ACCENTS[item.href] ?? "var(--color-primary)";

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="site-nav-link relative inline-flex flex-col items-center text-white font-medium text-[15px] hover:opacity-80 transition-opacity pb-2"
                  onClick={item.href === "/sobre" ? handleSobreMimClick : undefined}
                >
                  {item.label}
                  <span
                    className={MENU_INDICATOR}
                    style={{
                      backgroundColor: accent,
                      opacity: active ? 0.85 : 0,
                    }}
                    aria-hidden
                  />
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mobile-nav-actions md:hidden">
          {!isMenuActive(pathname, "/grupo") && (
            <Link
              href="/sobre"
              className={`about-me-btn ${isMenuActive(pathname, "/sobre") ? "is-active" : ""}`}
              onClick={handleSobreMimClick}
            >
              <span className="about-me-btn-shine" aria-hidden />
              <span className="about-me-btn-label">Sobre mim</span>
            </Link>
          )}

          <button
            type="button"
            className={`hamburger-btn ${open ? "is-active" : ""}`}
            onClick={() => setOpen(!open)}
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
          >
            <span className="hamburger-bar hamburger-bar--top" />
            <span className="hamburger-bar hamburger-bar--mid" />
            <span className="hamburger-bar hamburger-bar--bot" />
          </button>
        </div>
      </nav>

      {open && (
        <div className="md:hidden bg-[var(--color-primary)] mx-4 rounded-lg shadow-lg">
          <ul className="flex flex-col list-none m-0 p-4 gap-1">
            {menu.map((item) => {
              const active = isMenuActive(pathname, item.href);
              const accent = MENU_ACCENTS[item.href] ?? "var(--color-primary)";

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="relative inline-flex flex-col text-white font-medium py-2 pb-3"
                    onClick={(e) => {
                      setOpen(false);
                      if (item.href === "/sobre") handleSobreMimClick(e);
                    }}
                  >
                    {item.label}
                    <span
                      className={`${MENU_INDICATOR} bottom-1`}
                      style={{
                        backgroundColor: accent,
                        opacity: active ? 0.85 : 0,
                      }}
                      aria-hidden
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </header>
  );
}
