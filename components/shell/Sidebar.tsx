"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { COMING_SOON, NAV } from "./nav";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-hairline bg-surface lg:flex">
      <div className="flex items-center gap-2.5 px-5 pt-5 pb-4">
        <span className="grid size-8 place-items-center rounded-lg bg-accent text-white">
          <Icon name="cap" size={17} />
        </span>
        <span>
          <span className="block text-sm font-semibold tracking-tight">
            VidyaDesk
          </span>
          <span className="block text-[11px] leading-tight text-soft">
            NCERT learning companion
          </span>
        </span>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 py-3">
        {NAV.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] ${
                active
                  ? "bg-[color-mix(in_srgb,var(--accent)_11%,transparent)] font-semibold text-ink"
                  : "font-medium text-ink2 hover:bg-page"
              }`}
            >
              <span className={active ? "text-accent" : "text-soft"}>
                <Icon name={item.icon} size={17} />
              </span>
              {item.label}
            </Link>
          );
        })}

        <p className="px-3 pt-6 pb-1 text-[10px] font-semibold tracking-[0.08em] text-soft uppercase">
          Coming soon
        </p>
        {COMING_SOON.map((item) => (
          <span
            key={item.label}
            className="flex cursor-default items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-soft"
          >
            <Icon name={item.icon} size={17} />
            {item.label}
            <span className="ml-auto rounded-full border border-hairline px-1.5 py-px text-[10px] text-soft">
              Soon
            </span>
          </span>
        ))}
      </nav>

      <div className="border-t border-hairline px-5 py-4">
        <p className="text-[11px] leading-relaxed text-soft">
          Prototype · mock data
          <br />
          Sunrise Public School · AY 2026-27
        </p>
      </div>
    </aside>
  );
}
