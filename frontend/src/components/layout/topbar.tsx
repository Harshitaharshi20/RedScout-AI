"use client";

import React from "react";
import { Menu, Search, Moon, Sun, Bell } from "lucide-react";
import { useSidebarStore } from "@/stores/sidebar-store";
import { useThemeStore } from "@/stores/theme-store";
import { usePathname } from "next/navigation";
import Link from "next/link";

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
    <header className="sticky top-0 z-30 h-16 w-full border-b border-border-subtle bg-bg-base/60 backdrop-blur-md px-6 flex items-center justify-between shadow-sm">
      {/* Left items: Breadcrumbs & mobile toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleMobile}
          className="p-2 rounded-md hover:bg-bg-elevated text-text-tertiary hover:text-text-primary md:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Dynamic breadcrumb path display */}
        <nav className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-text-tertiary">
          {getBreadcrumbs().map((b, idx, arr) => {
            const isLast = idx === arr.length - 1;
            return (
              <React.Fragment key={b.href}>
                {idx > 0 && <span className="text-text-disabled">/</span>}
                {isLast ? (
                  <span className="text-text-primary font-semibold">{b.label}</span>
                ) : (
                  <Link href={b.href} className="hover:text-text-secondary transition-colors">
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
        <button className="flex items-center gap-2 px-3 py-1.5 text-xs text-text-tertiary bg-bg-surface hover:bg-bg-elevated border border-border-subtle rounded-lg w-40 sm:w-56 text-left transition-colors">
          <Search className="w-3.5 h-3.5" />
          <span>Search or type ⌘K...</span>
        </button>

        {/* Theme Switcher Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-bg-elevated text-text-secondary hover:text-text-primary transition-all duration-150"
        >
          {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>

        {/* Alerts / Notification bell */}
        <button className="p-2 rounded-lg hover:bg-bg-elevated text-text-secondary hover:text-text-primary relative transition-all duration-150">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-brand-500 ring-2 ring-bg-base" />
        </button>
      </div>
    </header>
  );
}
