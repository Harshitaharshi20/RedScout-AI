"use client";

import React from "react";
import Sidebar from "@/components/layout/sidebar";
import Topbar from "@/components/layout/topbar";
import { useSidebarStore } from "@/stores/sidebar-store";
import { motion, AnimatePresence } from "framer-motion";
import { pageTransition } from "@/lib/motion";
import { usePathname } from "next/navigation";
import { FloatingDemoRail } from "@/components/layout/FloatingDemoRail";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const isCollapsed = useSidebarStore((state) => state.isCollapsed);
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-transparent overflow-hidden">
      {/* Left Navigation Sidebar */}
      <Sidebar />

      {/* Main Content Workspace wrapper */}
      <div className="flex flex-col flex-grow min-w-0 transition-all duration-200">
        {/* Dynamic spacer mapping sidebar width transitions */}
        <motion.div
          animate={{ paddingLeft: isCollapsed ? 72 : 260 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="flex flex-col flex-grow min-w-0"
        >
          {/* Header Topbar */}
          <Topbar />

          {/* Page content root */}
          <main className="flex-grow p-6 md:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={pathname}
                variants={pageTransition}
                initial="initial"
                animate="animate"
                exit="exit"
                className="h-full w-full"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
          
          <FloatingDemoRail />
        </motion.div>
      </div>
    </div>
  );
}
