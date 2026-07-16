"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNotificationStore } from "@/stores/notification-store";

export default function ForgotPasswordPage() {
  const addNotification = useNotificationStore((state) => state.addNotification);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addNotification({
      type: "info",
      title: "Recovery Sent",
      message: "If an account exists, recovery validation has been forwarded."
    });
  };

  return (
    <div className="space-y-6 select-none">
      <div className="space-y-1">
        <h2 className="text-xl font-display font-black text-text-main tracking-tight">Recover Password</h2>
        <p className="text-xs text-muted">Enter your credentials to receive a recovery link</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-muted">Email Address</label>
          <Input type="email" placeholder="name@company.com" required />
        </div>

        <Button type="submit" variant="brand" className="w-full mt-2">Send Recovery Link</Button>
      </form>

      <div className="text-center text-xs text-muted">
        Remembered password?{" "}
        <Link href="/login" className="text-[#2F2F2F] hover:text-[#2F2F2F]/80 font-semibold">Sign In</Link>
      </div>
    </div>
  );
}
