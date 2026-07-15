"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, RegisterInput } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNotificationStore } from "@/stores/notification-store";
import { useAuthStore } from "@/stores/auth-store";
import { authApi } from "@/lib/api-services";
import { Loader2 } from "lucide-react";

export default function RegisterPage() {
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema)
  });
  const addNotification = useNotificationStore((state) => state.addNotification);
  const setAuth = useAuthStore((state) => state.setAuth);
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (data: RegisterInput) => {
    setIsLoading(true);
    try {
      // Split fullName into first_name and last_name
      const nameParts = data.fullName.trim().split(/\s+/);
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || firstName;

      const response = await authApi.register({
        organization_name: `${firstName}'s Organization`,
        email: data.email,
        password: data.password,
        first_name: firstName,
        last_name: lastName,
      });

      const { user, tokens } = response.data.data;
      setAuth(tokens.access_token, tokens.refresh_token, user);

      addNotification({
        type: "success",
        title: "Workspace Registered",
        message: "Organization account successfully provisioned.",
      });

      window.location.href = "/dashboard";
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message || "Registration failed. Please try again.";
      addNotification({
        type: "danger",
        title: "Registration Failed",
        message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 select-none">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-text-primary">Create Account</h2>
        <p className="text-xs text-text-tertiary">Register your explainable AI recruiting hub</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-text-secondary">Full Name</label>
          <Input placeholder="John Doe" error={!!errors.fullName} {...register("fullName")} />
          {errors.fullName && <p className="text-[10px] text-danger">{errors.fullName.message}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-text-secondary">Email Address</label>
          <Input type="email" placeholder="name@company.com" error={!!errors.email} {...register("email")} />
          {errors.email && <p className="text-[10px] text-danger">{errors.email.message}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-text-secondary">Password</label>
          <Input type="password" placeholder="••••••••" error={!!errors.password} {...register("password")} />
          {errors.password && <p className="text-[10px] text-danger">{errors.password.message}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-text-secondary">Confirm Password</label>
          <Input type="password" placeholder="••••••••" error={!!errors.confirmPassword} {...register("confirmPassword")} />
          {errors.confirmPassword && <p className="text-[10px] text-danger">{errors.confirmPassword.message}</p>}
        </div>

        <Button type="submit" variant="brand" className="w-full mt-2" disabled={isLoading}>
          {isLoading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Creating Account...
            </span>
          ) : (
            "Sign Up"
          )}
        </Button>
      </form>

      <div className="text-center text-xs text-text-tertiary">
        Already have an account?{" "}
        <Link href="/login" className="text-brand-400 hover:text-brand-300 font-semibold">Sign In</Link>
      </div>
    </div>
  );
}
