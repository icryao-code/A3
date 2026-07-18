"use client";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/lib/store";
import {
  Home, BookOpen, PenTool, Newspaper, FileText, Trophy,
  CalendarCheck, Settings, BarChart3,
} from "lucide-react";

const NAV = [
  { href: "/", label: "首页 · 备考台", icon: Home },
  { href: "/practice/idiom", label: "刷题 · 成语填空", icon: PenTool },
  { href: "/practice/logic", label: "刷题 · 逻辑填空", icon: PenTool },
  { href: "/practice/timed", label: "限时训练", icon: PenTool },
  { href: "/vocab", label: "词库 · 学习", icon: BookOpen },
  { href: "/vocab/test", label: "词库 · 测试", icon: BookOpen },
  { href: "/news", label: "时政 · 阅读", icon: Newspaper },
  { href: "/materials", label: "素材库", icon: FileText },
  { href: "/progress", label: "进度 · 图表", icon: BarChart3 },
  { href: "/achievements", label: "成就 · 徽章", icon: Trophy },
  { href: "/checkin", label: "每日打卡", icon: CalendarCheck },
  { href: "/settings", label: "同步 · 设置", icon: Settings },
];

export default function Sidebar() {
  const path = usePathname();
  const sync = useApp((s) => s.syncCode);
  const router = useRouter();

  return (
    <aside className="w-60 shrink-0 h-screen sticky top-0 px-4 py-6 border-r border-ink-line bg-paper-50 hidden md:flex md:flex-col">
      <div className="mb-7">
        <h1 className="font-kai text-2xl text-ink tracking-title">备考台</h1>
        <p className="font-kai text-sm text-ink-faint mt-1 tracking-wider">2028 · 国考</p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto">
        {NAV.map((n) => {
          const Icon = n.icon;
          const active = path === n.href;
          return (
            <Link key={n.href} href={n.href} className={`nav-link ${active ? "active" : ""}`}>
              <Icon size={16} strokeWidth={1.6} />
              <span>{n.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 pt-4 border-t border-ink-line text-xs text-ink-faint">
        <div className="font-kai mb-2">同步状态</div>
        {sync ? (
          <div className="flex items-center gap-2">
            <span className="seal-stamp text-[10px]">已登录</span>
            <code className="text-[11px] tracking-wider">{sync.slice(0, 8)}</code>
          </div>
        ) : (
          <button
            className="btn-ghost text-xs py-1 px-3"
            onClick={() => router.push("/settings")}
          >
            设置同步码
          </button>
        )}
      </div>
    </aside>
  );
}
