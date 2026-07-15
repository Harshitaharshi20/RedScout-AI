import type { Metadata } from "next";
import "./globals.css";
import QueryProvider from "@/providers/query-provider";
import ThemeProvider from "@/providers/theme-provider";
import { AuthProvider } from "@/providers/auth-provider";
import ToastContainer from "@/components/shared/toast-container";

export const metadata: Metadata = {
  title: "RedScout AI - Intelligent Candidate Discovery",
  description: "Transform unstructured resumes into highly structured candidate insights with Explainable AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-bg-base text-foreground font-sans selection:bg-brand-500/30 selection:text-white">
        <QueryProvider>
          <ThemeProvider>
            <AuthProvider>
              {children}
              <ToastContainer />
            </AuthProvider>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
