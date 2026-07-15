"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNotificationStore } from "@/stores/notification-store";
import { X, CheckCircle2, AlertTriangle, AlertCircle, Info, Sparkles } from "lucide-react";
import { slideInRight } from "@/lib/motion";

export default function ToastContainer() {
  const { notifications, removeNotification } = useNotificationStore();

  const getIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle2 className="w-5 h-5 text-success" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-warning" />;
      case "danger":
        return <AlertCircle className="w-5 h-5 text-danger" />;
      case "ai":
        return <Sparkles className="w-5 h-5 text-accent-cyan" />;
      default:
        return <Info className="w-5 h-5 text-info" />;
    }
  };

  const getBorderColor = (type: string) => {
    switch (type) {
      case "success":
        return "border-success/30";
      case "warning":
        return "border-warning/30";
      case "danger":
        return "border-danger/30";
      case "ai":
        return "border-accent-cyan/30 shadow-[0_0_15px_rgba(34,211,238,0.15)]";
      default:
        return "border-info/30";
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 w-full max-w-sm pointer-events-none">
      <AnimatePresence>
        {notifications.map((notif) => (
          <motion.div
            key={notif.id}
            variants={slideInRight}
            initial="initial"
            animate="animate"
            exit="exit"
            layout
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-lg border glass-panel bg-bg-surface/90 ${getBorderColor(
              notif.type
            )}`}
          >
            <div className="flex-shrink-0 mt-0.5">{getIcon(notif.type)}</div>
            <div className="flex-grow">
              <h4 className="text-sm font-semibold text-text-primary">{notif.title}</h4>
              <p className="text-xs text-text-secondary mt-1 leading-relaxed">{notif.message}</p>
            </div>
            <button
              onClick={() => removeNotification(notif.id)}
              className="flex-shrink-0 text-text-tertiary hover:text-text-primary transition-colors p-0.5 rounded hover:bg-bg-elevated"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
