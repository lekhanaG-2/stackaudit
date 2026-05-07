"use client";

import Link from "next/link";
import { GitCommit, Globe2, Link as LinkIcon } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-gradient-to-t from-black/80 to-black/40 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        {/* Four Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Column 1: Mission */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Our Mission</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Help startups and teams reduce unnecessary AI spending through transparent, deterministic recommendations and infrastructure optimization.
            </p>
          </div>

          {/* Column 2: Product */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Product</h3>
            <ul className="space-y-3">
              <li>
                <Link href="#features" className="text-sm text-zinc-400 hover:text-white transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link href="#pricing-logic" className="text-sm text-zinc-400 hover:text-white transition-colors">
                  Pricing Sources
                </Link>
              </li>
              <li>
                <Link href="#audit-logic" className="text-sm text-zinc-400 hover:text-white transition-colors">
                  Audit Logic
                </Link>
              </li>
              <li>
                <Link href="#share" className="text-sm text-zinc-400 hover:text-white transition-colors">
                  Share Reports
                </Link>
              </li>
              <li>
                <Link href="#roadmap" className="text-sm text-zinc-400 hover:text-white transition-colors">
                  Roadmap
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal & Trust */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Trust & Legal</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/privacy" className="text-sm text-zinc-400 hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-sm text-zinc-400 hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/security" className="text-sm text-zinc-400 hover:text-white transition-colors">
                  Security
                </Link>
              </li>
              <li>
                <a href="#pricing-verification" className="text-sm text-zinc-400 hover:text-white transition-colors">
                  Pricing Verification
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Social & Community */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Community</h3>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-400 hover:text-white hover:bg-white/10 p-2 rounded-lg transition-all"
              >
                <GitCommit size={20} />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-400 hover:text-white hover:bg-white/10 p-2 rounded-lg transition-all"
              >
                <LinkIcon size={20} />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-400 hover:text-white hover:bg-white/10 p-2 rounded-lg transition-all"
              >
                <Globe2 size={20} />
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-white/5" />

        {/* Bottom: Attribution and Copyright */}
        <div className="mt-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <p className="text-xs text-zinc-500">
            © {currentYear} StackAudit. Pricing data sourced from official vendor pricing pages and verified regularly.
          </p>
          <p className="text-xs text-zinc-500">
            Built with transparency and financial rigor for startups optimizing their AI infrastructure.
          </p>
        </div>
      </div>
    </footer>
  );
}
