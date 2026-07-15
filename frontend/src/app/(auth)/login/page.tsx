"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, LoginInput } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNotificationStore } from "@/stores/notification-store";
import { useAuthStore } from "@/stores/auth-store";
import { authApi } from "@/lib/api-services";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema)
  });
  const addNotification = useNotificationStore((state) => state.addNotification);
  const setAuth = useAuthStore((state) => state.setAuth);
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    try {
      const response = await authApi.login({
        email: data.email,
        password: data.password,
      });

      const { user, tokens } = response.data.data;
      setAuth(tokens.access_token, tokens.refresh_token, user);

      addNotification({
        type: "success",
        title: "Login Successful",
        message: `Welcome back, ${user.first_name}!`
      });

      window.location.href = "/dashboard";
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message || "Invalid credentials. Please try again.";
      addNotification({
        type: "danger",
        title: "Authentication Failed",
        message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 select-none">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-text-primary">Welcome Back</h2>
        <p className="text-xs text-text-tertiary">Sign in to your Recruiter workspace</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-text-secondary">Email Address</label>
          <Input type="email" placeholder="name@company.com" error={!!errors.email} {...register("email")} />
          {errors.email && <p className="text-[10px] text-danger">{errors.email.message}</p>}
        </div>

        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-text-secondary">Password</label>
            <Link href="/forgot-password" className="text-[10px] text-brand-400 hover:text-brand-300">Forgot Password?</Link>
          </div>
          <Input type="password" placeholder="••••••••" error={!!errors.password} {...register("password")} />
          {errors.password && <p className="text-[10px] text-danger">{errors.password.message}</p>}
        </div>

        <Button type="submit" variant="brand" className="w-full mt-2" disabled={isLoading}>
          {isLoading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Authenticating...
            </span>
          ) : (
            "Sign In"
          )}
        </Button>
      </form>

      <div className="text-center text-xs text-text-tertiary">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="text-brand-400 hover:text-brand-300 font-semibold">Sign Up</Link>
      </div>
    </div>
  );
}
