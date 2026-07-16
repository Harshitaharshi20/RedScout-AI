"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Settings,
  User,
  Building,
  Sliders,
  Shield,
  Bell,
  Mail,
  Lock,
  Globe,
  Save,
  CheckCircle,
  HelpCircle
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNotificationStore } from "@/stores/notification-store";
import { fadeUp, staggerContainer } from "@/lib/motion";

export default function SettingsPage() {
  const addNotification = useNotificationStore((state) => state.addNotification);
  
  const [activeSection, setActiveSection] = useState<"profile" | "organization" | "preferences" | "security">("profile");
  const [saving, setSaving] = useState(false);

  // Form states
  const [profileForm, setProfileForm] = useState({
    name: "Alex Mercer",
    email: "alex@redscout.ai",
    role: "Lead Talent Acquisition Partner"
  });

  const [orgForm, setOrgForm] = useState({
    name: "RedScout AI Inc.",
    domain: "redscout.ai",
    apiLimit: "1,000 requests/month"
  });

  const [notifForm, setNotifForm] = useState({
    emailAlerts: true,
    weeklyDigest: false,
    aiMatchingAlerts: true
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    addNotification({
      type: "success",
      title: "Settings Saved",
      message: "Your profile and configuration settings have been updated."
    });
    setSaving(false);
  };

  return (
    <motion.div
      variants={staggerContainer()}
      initial="initial"
      animate="animate"
      className="space-y-8 max-w-6xl mx-auto pb-16"
    >
      {/* Page Title Header */}
      <div className="space-y-1.5">
        <h1 className="font-display text-3xl font-black text-text-main tracking-tight flex items-center gap-3">
          <Settings size={28} className="text-[#111111]" />
          Platform Settings
        </h1>
        <p className="text-sm text-muted font-medium">
          Configure platform options, user preferences, security rules, and workspace parameters.
        </p>
      </div>

      {/* Main Grid: Left navigation sidebar, Right settings panels */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Left Side Navigation */}
        <div className="space-y-2 md:col-span-1">
          {[
            { id: "profile", label: "My Profile", icon: User },
            { id: "organization", label: "Organization Profile", icon: Building },
            { id: "preferences", label: "Workspace Preferences", icon: Sliders },
            { id: "security", label: "Security & API Keys", icon: Shield }
          ].map((sec) => {
            const isActive = activeSection === sec.id;
            const Icon = sec.icon;
            return (
              <button
                key={sec.id}
                onClick={() => setActiveSection(sec.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#111111] text-white shadow-sm"
                    : "text-muted hover:text-text-main hover:bg-black/[0.04]"
                }`}
              >
                <Icon size={16} />
                {sec.label}
              </button>
            );
          })}
        </div>

        {/* Right Side Panels */}
        <div className="md:col-span-3">
          <form onSubmit={handleSave}>
            {activeSection === "profile" && (
              <Card glass>
                <CardHeader>
                  <CardTitle className="text-base font-bold text-text-main tracking-tight">My Profile Settings</CardTitle>
                  <CardDescription className="text-xs text-muted">Update your account name, email address, and job title.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-xs uppercase font-mono font-bold tracking-wider text-muted">Full Name</label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-border-glass bg-gray-50/50 hover:bg-gray-50 text-sm focus:outline-none focus:ring-1 focus:ring-[#111111] transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs uppercase font-mono font-bold tracking-wider text-muted">Email Address</label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-border-glass bg-gray-50/50 hover:bg-gray-50 text-sm focus:outline-none focus:ring-1 focus:ring-[#111111] transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs uppercase font-mono font-bold tracking-wider text-muted">Job Title / Role</label>
                    <input
                      type="text"
                      value={profileForm.role}
                      onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-border-glass bg-gray-50/50 hover:bg-gray-50 text-sm focus:outline-none focus:ring-1 focus:ring-[#111111] transition-all"
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {activeSection === "organization" && (
              <Card glass>
                <CardHeader>
                  <CardTitle className="text-base font-bold text-text-main tracking-tight">Organization Profile</CardTitle>
                  <CardDescription className="text-xs text-muted">Workspace and company configuration details.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-xs uppercase font-mono font-bold tracking-wider text-muted">Company Name</label>
                    <input
                      type="text"
                      value={orgForm.name}
                      onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-border-glass bg-gray-50/50 hover:bg-gray-50 text-sm focus:outline-none focus:ring-1 focus:ring-[#111111] transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs uppercase font-mono font-bold tracking-wider text-muted">Corporate Domain</label>
                    <input
                      type="text"
                      value={orgForm.domain}
                      onChange={(e) => setOrgForm({ ...orgForm, domain: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-border-glass bg-gray-50/50 hover:bg-gray-50 text-sm focus:outline-none focus:ring-1 focus:ring-[#111111] transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs uppercase font-mono font-bold tracking-wider text-muted">Current Subscription Limit</label>
                    <input
                      type="text"
                      disabled
                      value={orgForm.apiLimit}
                      className="w-full px-4 py-2.5 rounded-xl border border-border-glass bg-gray-50/50 text-sm focus:outline-none opacity-60 cursor-not-allowed"
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {activeSection === "preferences" && (
              <Card glass>
                <CardHeader>
                  <CardTitle className="text-base font-bold text-text-main tracking-tight">Workspace Preferences</CardTitle>
                  <CardDescription className="text-xs text-muted">Configure notifications and system alert triggers.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="flex items-center justify-between py-2 border-b border-border-glass">
                    <div>
                      <h4 className="text-sm font-semibold text-text-main">Real-time Email Alerts</h4>
                      <p className="text-xs text-muted">Send email notification as soon as a new resume is processed.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={notifForm.emailAlerts}
                      onChange={(e) => setNotifForm({ ...notifForm, emailAlerts: e.target.checked })}
                      className="w-4 h-4 text-[#111111] border-gray-300 rounded focus:ring-[#111111]"
                    />
                  </div>

                  <div className="flex items-center justify-between py-2 border-b border-border-glass">
                    <div>
                      <h4 className="text-sm font-semibold text-text-main">Weekly digest</h4>
                      <p className="text-xs text-muted">Weekly digest summarizing candidate matches and index metrics.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={notifForm.weeklyDigest}
                      onChange={(e) => setNotifForm({ ...notifForm, weeklyDigest: e.target.checked })}
                      className="w-4 h-4 text-[#111111] border-gray-300 rounded focus:ring-[#111111]"
                    />
                  </div>

                  <div className="flex items-center justify-between py-2">
                    <div>
                      <h4 className="text-sm font-semibold text-text-main">AI Match Score Threshold Updates</h4>
                      <p className="text-xs text-muted">Notify if AI identifies a matched candidate score above 90% index.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={notifForm.aiMatchingAlerts}
                      onChange={(e) => setNotifForm({ ...notifForm, aiMatchingAlerts: e.target.checked })}
                      className="w-4 h-4 text-[#111111] border-gray-300 rounded focus:ring-[#111111]"
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {activeSection === "security" && (
              <Card glass>
                <CardHeader>
                  <CardTitle className="text-base font-bold text-text-main tracking-tight">Security & Credentials</CardTitle>
                  <CardDescription className="text-xs text-muted">Manage API keys, environment credentials, and passwords.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-xs uppercase font-mono font-bold tracking-wider text-muted">Current Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 rounded-xl border border-border-glass bg-gray-50/50 hover:bg-gray-50 text-sm focus:outline-none focus:ring-1 focus:ring-[#111111] transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs uppercase font-mono font-bold tracking-wider text-muted">New Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 rounded-xl border border-border-glass bg-gray-50/50 hover:bg-gray-50 text-sm focus:outline-none focus:ring-1 focus:ring-[#111111] transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs uppercase font-mono font-bold tracking-wider text-muted">Gemini API Key</label>
                    <input
                      type="password"
                      value="************************************"
                      disabled
                      className="w-full px-4 py-2.5 rounded-xl border border-border-glass bg-gray-50/50 text-sm focus:outline-none opacity-60 cursor-not-allowed"
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Save Button Row */}
            <div className="mt-6 flex justify-end">
              <Button
                type="submit"
                disabled={saving}
                className="py-3 px-6 rounded-xl font-bold transition-all bg-[#111111] text-white hover:bg-[#2F2F2F] disabled:opacity-50 cursor-pointer shadow-md flex items-center gap-2"
              >
                <Save size={16} />
                {saving ? "Saving changes..." : "Save Configuration"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
