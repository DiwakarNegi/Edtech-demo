import type { IconName } from "@/components/ui/Icon";

export const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Overview", icon: "grid" },
  { href: "/students", label: "Students", icon: "users" },
  { href: "/lessons", label: "Lessons", icon: "book" },
  { href: "/tutor", label: "AI Tutor", icon: "sparkles" },
  { href: "/reports", label: "Reports", icon: "bars" },
];

export const COMING_SOON: { label: string; icon: IconName }[] = [
  { label: "Messages", icon: "message" },
];
