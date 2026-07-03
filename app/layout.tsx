import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/shell/Sidebar";
import { Topbar } from "@/components/shell/Topbar";

export const metadata: Metadata = {
  title: "VidyaDesk · NCERT progress dashboard",
  description:
    "Prototype teacher dashboard for tracking student progress across NCERT lessons, Classes 6-10.",
};

const themeInit = `(function(){try{var m=location.search.match(/[?&]theme=(dark|light)/);var t=m?m[1]:localStorage.getItem("theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(d)document.documentElement.classList.add("dark");}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <body className="min-h-full">
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <Sidebar />
        <div className="lg:pl-60">
          <Topbar />
          <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
