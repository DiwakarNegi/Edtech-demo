"use client";

import { Icon } from "@/components/ui/Icon";

export function ThemeToggle() {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // localStorage unavailable; theme still toggles for this visit
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      className="grid size-8 place-items-center rounded-lg border border-hairline text-ink2 hover:bg-surface"
    >
      <span className="dark:hidden">
        <Icon name="moon" size={15} />
      </span>
      <span className="hidden dark:inline">
        <Icon name="sun" size={15} />
      </span>
    </button>
  );
}
