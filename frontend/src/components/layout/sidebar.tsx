"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebarStore } from "@/stores/sidebar-store";
import { useAuthStore } from "@/stores/auth-store";
import { cn } from "@/lib/cn";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  BarChart3,
  Briefcase,
  FileText,
  Users,
  Brain,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sparkles
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const { isCollapsed, toggleCollapse, isOpenMobile, toggleMobile } = useSidebarStore();
  const { user, clearAuth } = useAuthStore();

  interface MenuItem {
    label: string;
    href: string;
    icon: any;
    badge?: string;
  }

  interface MenuGroup {
    label: string;
    items: MenuItem[];
  }

  const menuGroups: MenuGroup[] = [
    {
      label: "Overview",
      items: [
        { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
      ],
    },
    {
      label: "Recruit",
      items: [
        { label: "Jobs", href: "/dashboard/jobs", icon: Briefcase },
        { label: "Resumes", href: "/dashboard/resumes", icon: FileText },
        { label: "Candidates", href: "/dashboard/candidates", icon: Users },
      ],
    },
    {
      label: "AI Engine",
      items: [
        { label: "Smart Match", href: "/dashboard/intelligence", icon: Brain, badge: "AI" },
      ],
    },
    {
      label: "System",
      items: [
        { label: "Settings", href: "/dashboard/settings", icon: Settings },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpenMobile && (
        <div
          onClick={toggleMobile}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Sidebar Core */}
      <motion.aside
        animate={{ width: isCollapsed ? 72 : 260 }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
        className={cn(
          "fixed top-0 bottom-0 left-0 z-40 flex flex-col border-r border-border-subtle bg-bg-surface text-text-secondary transition-transform md:translate-x-0",
          isOpenMobile ? "translate-x-0 w-[260px]" : "-translate-x-full md:w-auto"
        )}
      >
        {/* Logo Container */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-border-subtle">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-text-primary">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center flex-shrink-0 text-white shadow-glow">
              <Sparkles className="w-4 h-4 text-accent-cyan animate-pulse" />
            </div>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-lg tracking-tight bg-gradient-to-r from-brand-100 to-brand-400 bg-clip-text text-transparent font-extrabold"
              >
                RedScout AI
              </motion.span>
            )}
          </Link>
          
          <button
            onClick={toggleCollapse}
            className="hidden md:flex p-1 rounded-md hover:bg-bg-elevated text-text-tertiary hover:text-text-primary transition-colors"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-grow overflow-y-auto py-6 px-3 space-y-6 scrollbar-none">
          {menuGroups.map((group, gIdx) => (
            <div key={group.label} className="space-y-1">
              {!isCollapsed && (
                <span className="text-[10px] uppercase font-bold tracking-wider text-text-tertiary px-3 block">
                  {group.label}
                </span>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname === item.href || pathname?.startsWith(item.href + "/");
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all relative group",
                        isActive
                          ? "bg-brand-500/10 text-brand-300 font-medium border-l-2 border-brand-500"
                          : "hover:bg-bg-elevated hover:text-text-primary"
                      )}
                    >
                      <item.icon className={cn("w-5 h-5 flex-shrink-0", isActive ? "text-brand-400" : "text-text-tertiary group-hover:text-text-primary")} />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                      
                      {item.badge && !isCollapsed && (
                        <span className="ml-auto text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-accent-cyan-dim/40 text-accent-cyan border border-accent-cyan/20 animate-pulse">
                          {item.badge}
                        </span>
                      )}
                      
                      {/* Collapsed Tooltip fallback */}
                      {isCollapsed && (
                        <div className="absolute left-16 hidden group-hover:block z-50 px-2 py-1 text-xs rounded bg-bg-overlay border border-border-default text-text-primary whitespace-nowrap shadow-md">
                          {item.label}
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer profile area */}
        <div className="p-4 border-t border-border-subtle flex flex-col gap-2">
          {!isCollapsed && user && (
            <div className="flex items-center gap-3 mb-2 px-1">
              <div className="w-9 h-9 rounded-full bg-brand-600/30 border border-brand-500/30 flex items-center justify-center text-brand-300 font-bold text-sm">
                {`${user.first_name || ""}${user.last_name || ""}`.slice(0, 2).toUpperCase()}
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-text-primary truncate">{`${user.first_name || ""} ${user.last_name || ""}`.trim() || "User"}</p>
                <p className="text-[10px] text-text-tertiary truncate">{user.email}</p>
              </div>
            </div>
          )}
          
          <button
            onClick={() => {
              clearAuth();
              window.location.href = "/login";
            }}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-danger hover:bg-danger/10 transition-colors w-full",
              isCollapsed && "justify-center"
            )}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </motion.aside>
    </>
  );
}
