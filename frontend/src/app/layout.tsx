import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import QueryProvider from "@/providers/query-provider";
import ThemeProvider from "@/providers/theme-provider";
import { AuthProvider } from "@/providers/auth-provider";
import ToastContainer from "@/components/shared/toast-container";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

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
      className={`${inter.variable} ${jakarta.variable} ${jetbrains.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans">
        {/* Animated Aurora Background */}
        <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none aurora">
          <span className="absolute rounded-full blur-[100px] opacity-40 will-change-transform w-[600px] h-[600px] bg-[radial-gradient(circle_at_35%_35%,var(--purple),transparent_70%)] -top-[180px] -left-[140px] animate-[d1_24s_ease-in-out_infinite]" />
          <span className="absolute rounded-full blur-[100px] opacity-40 will-change-transform w-[640px] h-[640px] bg-[radial-gradient(circle_at_60%_40%,var(--cyan),transparent_70%)] top-[60px] -right-[260px] animate-[d2_30s_ease-in-out_infinite]" />
          <span className="absolute rounded-full blur-[100px] opacity-40 will-change-transform w-[520px] h-[520px] bg-[radial-gradient(circle_at_50%_50%,var(--blue),transparent_70%)] -bottom-[200px] left-[30%] animate-[d3_28s_ease-in-out_infinite]" />
        </div>
        
        {/* Main Content Providers Layer */}
        <div className="relative z-10 flex flex-col min-h-screen">
          <QueryProvider>
            <ThemeProvider>
              <AuthProvider>
                {children}
                <ToastContainer />
              </AuthProvider>
            </ThemeProvider>
          </QueryProvider>
        </div>
      </body>
    </html>
  );
}
