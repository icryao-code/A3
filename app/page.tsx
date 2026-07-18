"use client";
import CompassDashboard from "@/components/CompassDashboard";
import CheckinCalendar from "@/components/CheckinCalendar";
import ScrollBar from "@/components/ScrollBar";
import MountainChart from "@/components/MountainChart";
import Link from "next/link";
import { useApp } from "@/lib/store";

export default function HomePage() {
  return (
    <div className="px-4 md:px-8 py-6 max-w-6xl mx-auto">
      <CompassDashboard />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2">
          <CheckinCalendar />
        </div>
        <div className="space-y-6">
          <QuickLinks />
          <WeeklyScrolls />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <TrendPanel />
        <RecentMaterials />
      </div>
    </div>
  );
}

function QuickLinks() {
  const links = [
    { href: "/practice/idiom", title: "成语填空", desc: "选字成句" },
    { href: "/practice/logic", title: "逻辑填空", desc: "三空成文" },
    { href: "/practice/timed", title: "限时训练", desc: "速度为王" },
    { href: "/vocab", title: "词库学习", desc: "左右滑动" },
    { href: "/vocab/test", title: "词库测试", desc: "四种题型" },
    { href: "/news", title: "时政阅读", desc: "素材积累" },
  ];
  return (
    <div className="paper-card p-5">
      <div className="title-bar mb-3">
        <h2 className="font-kai text-lg text-ink tracking-wider">快捷入口</h2>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="px-3 py-3 rounded border border-ink-line bg-paper-50 hover:bg-[#fbf6ee] hover:border-seal transition-all"
          >
            <div className="font-kai text-base text-ink">{l.title}</div>
            <div className="text-xs text-ink-faint font-kai mt-0.5">{l.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function WeeklyScrolls() {
  const practices = useApp((s) => s.practices);
  const weeks = [-3, -2, -1, 0].map((offset) => {
    const start = new Date();
    start.setDate(start.getDate() - start.getDay() + 1 + offset * 7);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    const label = `${start.getMonth() + 1}.${start.getDate()}`;
    const count = practices
      .filter((p) => {
        const d = new Date(p.date);
        return d >= start && d <= end;
      })
      .reduce((a, b) => a + b.count, 0);
    return { label, count };
  });
  return (
    <div className="paper-card p-5">
      <div className="title-bar mb-3">
        <h2 className="font-kai text-lg text-ink tracking-wider">近四周刷题量</h2>
        <p className="text-xs text-ink-faint font-kai mt-0.5">每周目标 250 题</p>
      </div>
      <div className="space-y-2">
        {weeks.map((w, i) => (
          <ScrollBar key={i} label={w.label} count={w.count} total={250} highlight={i === weeks.length - 1} />
        ))}
      </div>
    </div>
  );
}

function TrendPanel() {
  const practices = useApp((s) => s.practices);
  // 过去 7 天每日做题量
  const data: number[] = [];
  const labels: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const count = practices.filter((p) => p.date === key).reduce((a, b) => a + b.count, 0);
    data.push(count);
    labels.push(`${d.getMonth() + 1}.${d.getDate()}`);
  }
  // 如果数据全为 0，给一组示例数据
  const dataToShow = data.every((x) => x === 0) ? [12, 18, 24, 30, 22, 36, 28] : data;
  const labelsToShow = data.every((x) => x === 0) ? ["周二","周三","周四","周五","周六","周日","周一"] : labels;

  return (
    <div className="paper-card p-5">
      <div className="title-bar mb-3">
        <h2 className="font-kai text-lg text-ink tracking-wider">近七日正确率走势</h2>
        <p className="text-xs text-ink-faint font-kai mt-0.5">山形图 · 水墨晕染</p>
      </div>
      <MountainChart data={dataToShow} labels={labelsToShow} height={200} />
    </div>
  );
}

function RecentMaterials() {
  const materials = useApp((s) => s.materials);
  const list = materials.slice(0, 4);
  return (
    <div className="paper-card p-5">
      <div className="title-bar mb-3 flex items-center justify-between">
        <h2 className="font-kai text-lg text-ink tracking-wider">最近素材</h2>
        <Link href="/materials" className="text-xs text-seal font-kai">查看全部 →</Link>
      </div>
      {list.length === 0 ? (
        <div className="text-center py-10">
          <div className="font-kai text-ink-faint text-sm">尚无素材</div>
          <Link href="/news" className="btn-primary inline-block mt-4 text-sm">前往时政</Link>
        </div>
      ) : (
        <div className="space-y-2">
          {list.map((m) => (
            <div key={m.id} className="border border-ink-line rounded px-3 py-2">
              <div className="flex items-center justify-between">
                <span className="font-kai text-sm text-ink">{m.title || "（无标题）"}</span>
                <span className="text-xs text-ink-faint">{m.topic}</span>
              </div>
              <div className="text-xs text-ink-faint line-clamp-1 mt-1 font-kai">{m.problem}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

