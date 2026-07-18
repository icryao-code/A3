"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Home, PenTool, BookOpen, Newspaper, FileText, BarChart3 } from "lucide-react";

const ITEMS = [
  { href: "/", label: "首页", icon: Home },
  { href: "/practice/idiom", label: "刷题", icon: PenTool },
  { href: "/vocab", label: "词库", icon: BookOpen },
  { href: "/news", label: "时政", icon: Newspaper },
  { href: "/progress", label: "进度", icon: BarChart3 },
];

export default function MobileNav() {
  const path = usePathname();
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-paper-50 border-t border-ink-line flex justify-around py-2 px-2 shadow-paper">
      {ITEMS.map((it) => {
        const Icon = it.icon;
        const active = path === it.href;
        return (
          <Link
            key={it.href}
            href={it.href}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded text-[11px] ${
              active ? "text-ink" : "text-ink-faint"
            }`}
          >
            <Icon size={18} strokeWidth={1.6} />
            <span className="font-kai">{it.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
