"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "border-b border-white/10 bg-black/40 backdrop-blur-md shadow-lg shadow-blue-500/5"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Left: Logo and Brand */}
          <Link href="/" className="flex items-center gap-1 group">
            <div className="relative">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm group-hover:shadow-lg group-hover:shadow-blue-500/50 transition-shadow">
                ◆
              </div>
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-bold text-white group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-blue-400 group-hover:to-purple-400 group-hover:bg-clip-text transition-all">
                StackAudit
              </span>
              <span className="text-xs text-zinc-500 group-hover:text-zinc-400 transition-colors">
                by Credex
              </span>
            </div>
          </Link>

          {/* Center: Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="#features" className="text-sm text-zinc-300 hover:text-white transition-colors hover:underline underline-offset-4">
              Features
            </Link>
            <Link href="#how-it-works" className="text-sm text-zinc-300 hover:text-white transition-colors hover:underline underline-offset-4">
              How It Works
            </Link>
            <Link href="#faq" className="text-sm text-zinc-300 hover:text-white transition-colors hover:underline underline-offset-4">
              FAQ
            </Link>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-sm text-zinc-300 hover:text-white transition-colors hover:underline underline-offset-4">
              GitHub
            </a>
          </nav>

          {/* Right: CTA Button */}
          <Link href="/audit">
            <Button className="gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 transition-all">
              Start Audit
              <ArrowRight size={16} />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
