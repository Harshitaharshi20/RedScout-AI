"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebarStore } from "@/stores/sidebar-store";
import { cn } from "@/lib/cn";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Brain,
  Eye,
  MessageSquare,
  Database,
  Users2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Rocket
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const { isCollapsed, toggleCollapse, isOpenMobile, toggleMobile } = useSidebarStore();

  interface MenuItem {
    label: string;
    href: string;
    icon: React.ElementType;
    badge?: string;
    description: string;
  }

  const menuItems: MenuItem[] = [
    {
      label: "Home",
      href: "/dashboard",
      icon: LayoutDashboard,
      description: "Dashboard overview",
    },
    {
      label: "Smart Match",
      href: "/dashboard/candidates/matching",
      icon: Brain,
      badge: "AI",
      description: "Semantic candidate ranking",
    },
    {
      label: "Hidden Talent",
      href: "/dashboard/hidden-talent",
      icon: Eye,
      badge: "AI",
      description: "Discover potential candidates",
    },
    {
      label: "Hiring Copilot",
      href: "/dashboard/ai-report",
      icon: MessageSquare,
      badge: "AI",
      description: "Explainable AI interview notes",
    },
    {
      label: "Synapse Memory",
      href: "/dashboard/synapse-memory",
      icon: Database,
      badge: "AI",
      description: "Persistent recruiter memory",
    },
    {
      label: "Career Twin",
      href: "/dashboard/career-twin",
      icon: Users2,
      badge: "AI",
      description: "AI career profile mirroring",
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
          "fixed top-0 bottom-0 left-0 z-40 flex flex-col glass-panel border-r-0 transition-transform md:translate-x-0 rounded-r-2xl m-2 my-2 h-[calc(100vh-16px)] overflow-hidden shadow-2xl",
          isOpenMobile ? "translate-x-0 w-[260px]" : "-translate-x-full md:w-auto"
        )}
      >
        {/* Logo Container */}
        <div className="h-20 flex items-center justify-between px-5">
          <Link href="/dashboard" className="flex items-center gap-3 font-bold text-text-main">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#111111] to-[#2F2F2F] flex items-center justify-center flex-shrink-0 text-white shadow-[0_2px_10px_rgba(0,0,0,0.15)]">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xl tracking-tight font-display bg-gradient-to-r from-[#111111] to-[#2F2F2F] bg-clip-text text-transparent font-black"
              >
                RedScout AI
              </motion.span>
            )}
          </Link>
          
          <button
            onClick={toggleCollapse}
            className="hidden md:flex p-1.5 rounded-lg hover:bg-black/[0.04] text-muted hover:text-text-main transition-colors border border-transparent hover:border-border-glass"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-grow overflow-y-auto py-4 px-3 space-y-1 scrollbar-none">
          {!isCollapsed && (
            <span className="text-[10px] uppercase font-mono font-bold tracking-[0.1em] text-faint px-3 pb-3 block">
              Core AI Features
            </span>
          )}
          {menuItems.map((item) => {
            const isActive = item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname === item.href || pathname?.startsWith(item.href + "/");
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all duration-300 relative group border",
                  isActive
                    ? "bg-gradient-to-r from-[#111111]/10 to-transparent text-text-main border-border-glass border-l-2 border-l-[#111111] font-medium shadow-[inset_0_1px_0_rgba(0,0,0,0.02)]"
                    : "text-muted border-transparent hover:bg-black/[0.04] hover:text-text-main hover:border-border-glass"
                )}
              >
                <item.icon className={cn("w-5 h-5 flex-shrink-0 transition-colors", isActive ? "text-[#111111]" : "text-faint group-hover:text-[#2F2F2F]")} />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
                
                {item.badge && !isCollapsed && (
                  <span className="ml-auto text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#2F2F2F]/10 text-[#2F2F2F] border border-[#2F2F2F]/20">
                    {item.badge}
                  </span>
                )}
                
                {/* Collapsed Tooltip fallback */}
                {isCollapsed && (
                  <div className="absolute left-16 hidden group-hover:block z-50 px-3 py-1.5 text-xs rounded-lg glass-panel text-text-main whitespace-nowrap">
                    {item.label}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Hackathon Demo Badge */}
        <div className="p-4 mt-auto mb-2 border-t border-border-glass mx-2">
          <div className={cn(
            "flex items-center gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-r from-[#111111]/8 to-transparent border border-[#111111]/15 text-[#111111]",
            isCollapsed && "justify-center px-2"
          )}>
            <Rocket className="w-4 h-4 flex-shrink-0 text-[#2F2F2F]" />
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#111111] truncate">Hackathon Demo</p>
                <p className="text-[9px] text-faint font-mono truncate">MVP Mode Active</p>
              </div>
            )}
          </div>
        </div>
      </motion.aside>
    </>
  );
}

