"use client";
import CheckinCalendar from "@/components/CheckinCalendar";
import { useApp } from "@/lib/store";

export default function CheckinPage() {
  const stats = useApp((s) => s.getStats());
  const isToday = useApp((s) => s.isCheckedIn(new Date().toISOString().slice(0, 10)));

  return (
    <div className="px-4 md:px-8 py-6 max-w-5xl mx-auto">
      <div className="title-bar mb-5">
        <h1 className="font-kai text-2xl text-ink tracking-title">每日打卡</h1>
        <p className="text-xs text-ink-faint font-kai mt-1">坚持是一支蘸了墨的笔</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Stat label="今日" value={isToday ? "已印" : "未印"} />
        <Stat label="连续" value={String(stats.streak_days)} unit="天" />
        <Stat label="累计" value={String(stats.total_checkin_days)} unit="天" />
        <Stat label="累计刷题" value={String(stats.total_practice)} unit="题" />
      </div>

      <CheckinCalendar />

      <div className="paper-card p-5 mt-6">
        <div className="title-bar mb-3">
          <h2 className="font-kai text-lg text-ink tracking-wider">打卡说明</h2>
        </div>
        <ul className="font-kai text-sm text-ink-soft space-y-1.5 leading-loose">
          <li>· 每个日期格点击即打卡 / 取消打卡</li>
          <li>· 打卡成功会在右上角盖上一枚朱红小方章</li>
          <li>· 连续 7 天解锁「一周坚持」徽章</li>
          <li>· 连续 21 天解锁「三周磨墨」徽章</li>
          <li>· 累计 100 天解锁「百日功成」徽章</li>
        </ul>
      </div>
    </div>
  );
}

function Stat({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="paper-card p-4 text-center">
      <div className="font-kai text-xs text-ink-faint">{label}</div>
      <div className="font-kai text-2xl text-ink data-num mt-1">
        {value}
        {unit && <span className="text-xs text-ink-faint ml-1">{unit}</span>}
      </div>
    </div>
  );
}
