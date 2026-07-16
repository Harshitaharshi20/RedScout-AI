"use client";

import React from "react";
import { Menu, Search, Moon, Sun, Bell, Sparkles, Rocket } from "lucide-react";
import { useSidebarStore } from "@/stores/sidebar-store";
import { useThemeStore } from "@/stores/theme-store";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/cn";

export default function Topbar() {
  const { toggleMobile } = useSidebarStore();
  const { theme, toggleTheme } = useThemeStore();
  const pathname = usePathname();

  // Create clean breadcrumbs dynamically
  const getBreadcrumbs = () => {
    if (!pathname) return [{ label: "Home", href: "/dashboard" }];
    const segments = pathname.split("/").filter(Boolean);
    const breadcrumbs = segments.map((seg, idx) => {
      const href = "/" + segments.slice(0, idx + 1).join("/");
      const label = seg.charAt(0).toUpperCase() + seg.slice(1);
      return { label, href };
    });
    
    // Filter out the redundant "Dashboard" breadcrumb segment since "Home" represents /dashboard
    const filteredBreadcrumbs = breadcrumbs.filter((b) => b.href !== "/dashboard");
    
    return [{ label: "Home", href: "/dashboard" }, ...filteredBreadcrumbs];
  };

  return (
    <header className="sticky top-0 z-30 h-[72px] w-full glass-panel border-b border-x-0 border-t-0 border-border-glass px-6 flex items-center justify-between shadow-sm">
      {/* Left items: Breadcrumbs & mobile toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleMobile}
          className="p-2 rounded-xl hover:bg-black/[0.04] text-muted hover:text-text-main md:hidden transition-colors border border-transparent hover:border-border-glass"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Dynamic breadcrumb path display */}
        <nav className="hidden sm:flex items-center gap-2 text-sm font-medium">
          {getBreadcrumbs().map((b, idx, arr) => {
            const isLast = idx === arr.length - 1;
            return (
              <React.Fragment key={b.href}>
                {idx > 0 && <span className="text-border-glass-strong">/</span>}
                {isLast ? (
                  <span className="text-text-main font-semibold tracking-wide">{b.label}</span>
                ) : (
                  <Link href={b.href} className="text-muted hover:text-text-main transition-colors">
                    {b.label}
                  </Link>
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* Right items: System status & theme */}
      <div className="flex items-center gap-3">
        {/* Spotlight command bar button (Mock trigger) */}
        <button className="hidden md:flex items-center gap-2 px-3.5 py-2 text-xs text-muted bg-gray-100 hover:bg-black/[0.04] border border-border-glass rounded-xl w-40 sm:w-64 text-left transition-colors shadow-inner">
          <Search className="w-4 h-4 text-faint" />
          <span className="flex-1">Search candidates...</span>
          <kbd className="hidden sm:inline-block font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/[0.04] border border-border-glass text-faint">⌘K</kbd>
        </button>

        <button className="md:hidden p-2 rounded-xl hover:bg-black/[0.04] text-muted hover:text-text-main transition-colors border border-transparent hover:border-border-glass">
           <Search className="w-5 h-5" />
        </button>

        {/* Theme Switcher Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl hover:bg-black/[0.04] text-muted hover:text-text-main transition-colors border border-transparent hover:border-border-glass"
        >
          {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </button>

        {/* Alerts / Notification bell */}
        <button className="p-2 rounded-xl hover:bg-black/[0.04] text-muted hover:text-text-main relative transition-colors border border-transparent hover:border-border-glass">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#2F2F2F] shadow-[0_0_8px_rgba(17,17,17,0.3)]" />
        </button>
      </div>
    </header>
  );
}
