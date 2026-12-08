"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Check" },
  { href: "/networks", label: "My networks" },
  { href: "/history", label: "History" },
  { href: "/learn", label: "Learn" },
];

export function ShieldMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        d="M24 3 6 9v13c0 11 7.6 19.4 18 23C34.4 41.4 42 33 42 22V9L24 3z"
        fill="#0e7c61"
      />
      <path
        d="M16.5 24.5 22 30 32 18.5"
        fill="none"
        stroke="#faf7f2"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Nav() {
  const pathname = usePathname();
  return (
    <header className="border-b-2 border-ink/10 bg-paper">
      <div className="mx-auto flex w-full max-w-2xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <ShieldMark />
          <span className="text-lg font-extrabold tracking-tight">
            TruthLens <span className="text-guard">Wi-Fi Guard</span>
          </span>
        </Link>
        <nav className="ml-auto flex flex-wrap gap-1" aria-label="Main">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                  active
                    ? "bg-guard text-white"
                    : "text-ink/70 hover:bg-guard/10 hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
