"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { ThemeToggle } from "./ThemeToggle";
import { NAV } from "./nav";

export function Topbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-page/90 backdrop-blur">
      <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
        <span className="flex items-center gap-2 lg:hidden">
          <span className="grid size-7 place-items-center rounded-lg bg-accent text-white">
            <Icon name="cap" size={15} />
          </span>
          <span className="text-sm font-semibold tracking-tight">
            VidyaDesk
          </span>
        </span>

        <span className="hidden items-center gap-2 text-[13px] text-ink2 lg:flex">
          Sunrise Public School
          <span className="text-soft">· Indore</span>
        </span>

        <span className="flex-1" />

        <span className="hidden rounded-full border border-hairline px-2.5 py-1 text-[11px] text-ink2 md:inline">
          AY 2026-27
        </span>

        <ThemeToggle />

        <span className="hidden h-6 w-px bg-hairline sm:block" />

        <span className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-full bg-[color-mix(in_srgb,var(--accent)_13%,transparent)] text-[11px] font-semibold text-accent">
            KR
          </span>
          <span className="hidden sm:block">
            <span className="block text-xs font-medium leading-tight">
              Kavita Rao
            </span>
            <span className="block text-[10px] leading-tight text-soft">
              Academic coordinator
            </span>
          </span>
        </span>
      </div>

      <nav className="flex gap-1 overflow-x-auto border-t border-hairline px-3 py-2 lg:hidden">
        {NAV.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs whitespace-nowrap ${
                active
                  ? "bg-[color-mix(in_srgb,var(--accent)_11%,transparent)] font-semibold text-ink"
                  : "font-medium text-ink2"
              }`}
            >
              <Icon name={item.icon} size={14} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
