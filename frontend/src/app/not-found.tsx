import React from "react";
import Link from "next/link";
import { EyeOff, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-bg-base text-center p-6">
      <div className="w-16 h-16 rounded-full bg-warning/10 border border-warning/20 flex items-center justify-center mb-6">
        <EyeOff className="w-8 h-8 text-warning" />
      </div>
      <h1 className="text-4xl font-extrabold text-text-primary tracking-tight">404</h1>
      <h2 className="text-lg font-semibold text-text-secondary mt-2">Resource Not Found</h2>
      <p className="text-sm text-text-tertiary max-w-sm mt-2 leading-relaxed">
        The workspace path you attempted to resolve does not exist or has been relocated.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-brand-500 hover:bg-brand-400 text-white shadow-glow transition-all"
      >
        <Home className="w-3.5 h-3.5" />
        <span>Return Dashboard</span>
      </Link>
    </div>
  );
}
