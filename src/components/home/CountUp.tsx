"use client";

import { useEffect, useRef } from "react";

/**
 * Contador que sobe uma vez ao entrar na tela, em formato pt-BR (10.500).
 * Mesmo contrato do data-sc-count do scroll-craft: ease-out cúbico, ~1,4 s,
 * dispara com metade visível, valor final direto com movimento reduzido.
 */
export default function CountUp({ value, ms = 1400 }: { value: number; ms?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fmt = (n: number) => Math.round(n).toLocaleString("pt-BR");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = fmt(value);
      return;
    }
    el.textContent = fmt(0);
    let frame = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / ms);
          el.textContent = fmt(value * (1 - Math.pow(1 - t, 3)));
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, ms]);

  return (
    <span ref={ref} className="mc-nums">
      {value.toLocaleString("pt-BR")}
    </span>
  );
}
