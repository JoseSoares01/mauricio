"use client";

import { useEffect } from "react";

type ScrollCraftApi = { destroy: () => void; layout: () => void };
declare global {
  interface Window {
    ScrollCraft?: { mount: (root: Element | string, opts?: object) => ScrollCraftApi };
  }
}

const SCRIPT_SRC = "/scrollcraft/scrollcraft.js";
let loading: Promise<void> | null = null;

function loadEngine(): Promise<void> {
  if (window.ScrollCraft) return Promise.resolve();
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT_SRC;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      loading = null;
      reject(new Error("scrollcraft engine failed to load"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/**
 * Monta o motor scroll-craft (intacto, servido de /public/scrollcraft) sobre a
 * raiz da home e o desmonta na navegação do Next. O CSS do motor também mora
 * só aqui: um <link> que sai do DOM quando a página sai, para não vazar o
 * `body` do motor para as outras páginas.
 */
export default function ScrollCraftRuntime({ rootId }: { rootId: string }) {
  useEffect(() => {
    let api: ScrollCraftApi | null = null;
    let cancelled = false;

    loadEngine()
      .then(() => {
        const root = document.getElementById(rootId);
        if (cancelled || !root || !window.ScrollCraft) return;
        api = window.ScrollCraft.mount(root);
        document.documentElement.classList.add("mc-engine");
      })
      .catch(() => {
        document.documentElement.classList.add("mc-engine-failed");
      });

    return () => {
      cancelled = true;
      api?.destroy();
      const html = document.documentElement;
      html.classList.remove("mc-engine", "mc-engine-failed");
      html.style.removeProperty("--sc-canvas");
    };
  }, [rootId]);

  return <link rel="stylesheet" href="/scrollcraft/scrollcraft.css" />;
}
