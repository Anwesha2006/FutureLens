"use client";
import { useSyncExternalStore } from "react";
import { Sun, Moon } from "lucide-react";
import { L } from "../lib/copy";
import type { Lang } from "../lib/engine";

const key = "futurelens-theme";
function subscribe(update: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  function sync(event: StorageEvent) {
    if (event.key === key || event.key === null) {
      document.documentElement.dataset.theme = event.newValue ?? "";
      update();
    }
  }
  media.addEventListener("change", update);
  window.addEventListener("storage", sync);
  window.addEventListener("futurelens-theme", update);
  return () => {
    media.removeEventListener("change", update);
    window.removeEventListener("storage", sync);
    window.removeEventListener("futurelens-theme", update);
  };
}
function snapshot() {
  const explicit = document.documentElement.dataset.theme;
  return (
    explicit === "dark" ||
    (explicit !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches)
  );
}
export function useDark() {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}
export function ThemeSwitch({ lang }: { lang: Lang }) {
  const t = L(lang),
    dark = useDark();
  const label = dark
    ? t("Switch to light mode", "हल्का मोड चुनें", "Light mode chunein")
    : t("Switch to dark mode", "गहरा मोड चुनें", "Dark mode chunein");
  function toggle() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(key, theme);
    } catch {
      /* Session-only if storage is blocked. */
    }
    window.dispatchEvent(new Event("futurelens-theme"));
  }
  return (
    <button className="theme-switch" aria-label={label} title={label} onClick={toggle}>
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}
