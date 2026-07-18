"use client";
import { useMemo } from "react";
import { useApp } from "@/lib/store";
import MountainChart from "@/components/MountainChart";
import ScrollBar from "@/components/ScrollBar";
import InkRing from "@/components/InkRing";

export default function ProgressPage() {
  const practices = useApp((s) => s.practices);
  const checkins = useApp((s) => s.checkins);
  const errors = useApp((s) => s.errors);
  const vocab = useApp((s) => s.vocab);
  const streak = useApp((s) => s.getStreak());

  // 最近 7 天正确率
  const accData = useMemo(() => {
    const out: number[] = [];
    const labels: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const dayRec = practices.filter((p) => p.date === key);
      const total = dayRec.reduce((a, b) => a + b.count, 0);
      const correct = dayRec.reduce((a, b) => a + b.correct, 0);
      out.push(total > 0 ? Math.round((correct / total) * 100) : 0);
      labels.push(`${d.getMonth() + 1}.${d.getDate()}`);
    }
    return { out, labels };
  }, [practices]);

  // 模块累计
  const moduleStats = useMemo(() => {
    const map = new Map<string, { count: number; correct: number }>();
    practices.forEach((p) => {
      const cur = map.get(p.module) || { count: 0, correct: 0 };
      cur.count += p.count;
      cur.correct += p.correct;
      map.set(p.module, cur);
    });
    return Array.from(map.entries()).map(([m, v]) => ({
      module: m,
      count: v.count,
      correct: v.correct,
      acc: v.count > 0 ? Math.round((v.correct / v.count) * 100) : 0,
    }));
  }, [practices]);

  // 近 4 周
  const weeks = useMemo(() => {
    return [-3, -2, -1, 0].map((offset) => {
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
  }, [practices]);

  const total = moduleStats.reduce((a, b) => a + b.count, 0);
  const correct = moduleStats.reduce((a, b) => a + b.correct, 0);
  const overallAcc = total > 0 ? Math.round((correct / total) * 100) : 0;
  const mastered = Object.values(vocab).filter((v) => v.status === "mastered").length;
  const idiomPct = Math.min(mastered / 100, 1);
  const errPct = Math.min(errors.length / 50, 1);

  return (
    <div className="px-4 md:px-8 py-6 max-w-6xl mx-auto">
      <div className="title-bar mb-5">
        <h1 className="font-kai text-2xl text-ink tracking-title">进度 · 图表</h1>
        <p className="text-xs text-ink-faint font-kai mt-1">数据是用毛笔写在纸上的痕迹</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <KPI label="累计刷题" value={String(total)} unit="题" />
        <KPI label="累计正确" value={String(correct)} unit="题" />
        <KPI label="总体正确率" value={overallAcc + "%"} unit="" />
        <KPI label="连续打卡" value={String(streak)} unit="天" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="paper-card p-5">
          <div className="title-bar mb-3">
            <h2 className="font-kai text-lg text-ink tracking-wider">近 7 日正确率</h2>
            <p className="text-xs text-ink-faint font-kai mt-0.5">山形图 · 水墨晕染</p>
          </div>
          <MountainChart data={accData.out} labels={accData.labels} height={210} />
        </div>

        <div className="paper-card p-5">
          <div className="title-bar mb-3">
            <h2 className="font-kai text-lg text-ink tracking-wider">近四周刷题量</h2>
            <p className="text-xs text-ink-faint font-kai mt-0.5">卷轴条 · 每周目标 250 题</p>
          </div>
          <div className="space-y-2">
            {weeks.map((w, i) => (
              <ScrollBar key={i} label={w.label} count={w.count} total={250} highlight={i === weeks.length - 1} />
            ))}
          </div>
        </div>

        <div className="paper-card p-5">
          <div className="title-bar mb-3">
            <h2 className="font-kai text-lg text-ink tracking-wider">各模块累计正确率</h2>
          </div>
          {moduleStats.length === 0 ? (
            <p className="font-kai text-sm text-ink-faint">尚未开始刷题</p>
          ) : (
            <div className="space-y-2">
              {moduleStats.map((m) => (
                <div key={m.module} className="border border-ink-line rounded p-3">
                  <div className="flex items-center justify-between text-sm font-kai">
                    <span className="text-ink">{m.module}</span>
                    <span className="data-num text-seal">{m.acc}%</span>
                  </div>
                  <div className="text-xs text-ink-faint font-kai mt-1">{m.correct} / {m.count} 题</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="paper-card p-5">
          <div className="title-bar mb-3">
            <h2 className="font-kai text-lg text-ink tracking-wider">学习进度</h2>
          </div>
          <div className="flex justify-around items-center py-4">
            <div className="flex flex-col items-center">
              <InkRing value={idiomPct} size={120} thickness={11} label={String(mastered)} sub="/ 100" />
              <div className="font-kai text-sm text-ink-soft mt-2 tracking-wider">成语掌握</div>
            </div>
            <div className="flex flex-col items-center">
              <InkRing value={errPct} size={120} thickness={11} color="#c4704a" label={String(errors.length)} sub="待复刷" />
              <div className="font-kai text-sm text-ink-soft mt-2 tracking-wider">错题库</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function KPI({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="paper-card p-4">
      <div className="font-kai text-xs text-ink-faint">{label}</div>
      <div className="flex items-baseline gap-1 mt-1">
        <span className="font-kai text-2xl text-ink data-num">{value}</span>
        <span className="font-kai text-xs text-ink-faint">{unit}</span>
      </div>
    </div>
  );
}
