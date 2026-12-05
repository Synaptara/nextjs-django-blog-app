import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "InfiBlog — Full Stack Blog Application",
  description:
    "A full-stack blog application built with Next.js App Router and Django REST Framework.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <AuthProvider>
          <Suspense
            fallback={
              <div className="h-14 border-b border-slate-200 bg-white" />
            }
          >
            <Navbar />
          </Suspense>
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
            <Suspense
              fallback={
                <div className="py-12 text-center text-sm text-slate-500">
                  Loading...
                </div>
              }
            >
              {children}
            </Suspense>
          </main>
          <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
            InfiBlog — Built with Next.js &amp; Django REST Framework
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
