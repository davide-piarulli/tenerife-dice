"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const ENDPOINT = "https://n8n.manistudio.es/webhook/td-visita";

/**
 * Cookieless visit counter: sends only the page path and the referrer's URL (the server keeps just its domain).
 * No cookies, no storage, no identifiers, so it needs no consent and counts every visitor.
 * A page is counted only once someone can see it: in-app browsers (Facebook, Instagram) preload linked
 * pages in the background, and those preloads used to show up as bursts of fake visits.
 */
export function Contador() {
  const pathname = usePathname();
  useEffect(() => {
    if (!/(^|\.)tenerifedice\.com$/.test(window.location.hostname)) return;
    const datos = JSON.stringify({ r: pathname, o: document.referrer });
    const enviar = () => {
      try {
        if (!navigator.sendBeacon?.(ENDPOINT, datos)) {
          fetch(ENDPOINT, { method: "POST", body: datos, keepalive: true, mode: "no-cors" }).catch(() => {});
        }
      } catch {
        // never break the page for analytics
      }
    };
    const prerender = (document as Document & { prerendering?: boolean }).prerendering === true;
    if (!prerender && document.visibilityState === "visible") {
      enviar();
      return;
    }
    const alVerse = () => {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", alVerse);
      document.removeEventListener("prerenderingchange", alVerse);
      enviar();
    };
    document.addEventListener("visibilitychange", alVerse);
    document.addEventListener("prerenderingchange", alVerse);
    return () => {
      document.removeEventListener("visibilitychange", alVerse);
      document.removeEventListener("prerenderingchange", alVerse);
    };
  }, [pathname]);
  return null;
}
