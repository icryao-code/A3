"use client";
import { useApp } from "@/lib/store";
import InkRing from "./InkRing";

// 仿古罗盘式四维指标
export default function CompassDashboard() {
  const stats = useApp((s) => s.getStats());
  const streak = useApp((s) => s.getStreak());
  const checkins = useApp((s) => s.checkins);
  const isCheckedInToday = useApp((s) => s.isCheckedIn(new Date().toISOString().slice(0, 10)));

  const weekPct = Math.min(stats.week_completion, 1);
  const idiomPct = Math.min(stats.mastered_idioms / 100, 1);
  const todayPct = Math.min(stats.today_tasks_done / Math.max(stats.today_tasks_total, 1), 1);

  return (
    <div className="relative paper-card p-8 overflow-hidden">
      {/* 装饰：四角云纹 */}
      <svg className="absolute top-3 left-3 opacity-30" width="50" height="50" viewBox="0 0 50 50">
        <path d="M 10 25 Q 10 10 25 10 M 25 10 L 20 15 M 25 10 L 20 5" stroke="#a0794c" fill="none" strokeWidth="1" />
      </svg>
      <svg className="absolute top-3 right-3 opacity-30" width="50" height="50" viewBox="0 0 50 50" style={{ transform: "scaleX(-1)" }}>
        <path d="M 10 25 Q 10 10 25 10 M 25 10 L 20 15 M 25 10 L 20 5" stroke="#a0794c" fill="none" strokeWidth="1" />
      </svg>
      <svg className="absolute bottom-3 left-3 opacity-30" width="50" height="50" viewBox="0 0 50 50" style={{ transform: "scaleY(-1)" }}>
        <path d="M 10 25 Q 10 10 25 10 M 25 10 L 20 15 M 25 10 L 20 5" stroke="#a0794c" fill="none" strokeWidth="1" />
      </svg>
      <svg className="absolute bottom-3 right-3 opacity-30" width="50" height="50" viewBox="0 0 50 50" style={{ transform: "scale(-1)" }}>
        <path d="M 10 25 Q 10 10 25 10 M 25 10 L 20 15 M 25 10 L 20 5" stroke="#a0794c" fill="none" strokeWidth="1" />
      </svg>

      <div className="text-center mb-8">
        <h1 className="font-kai text-3xl text-ink tracking-title">备考台</h1>
        <p className="text-sm text-ink-faint font-kai mt-1">2028 · 国考 · 一日不可懈</p>
      </div>

      <div className="relative max-w-3xl mx-auto grid grid-cols-3 gap-6 items-center">
        {/* 左侧两环 */}
        <div className="col-span-1 flex flex-col items-center gap-7">
          <CornerCell label="总学习天数" value={`${stats.total_checkin_days}`} unit="天" />
          <CornerCell label="成语掌握" value={`${stats.mastered_idioms}`} unit="/ 100" ringValue={idiomPct} />
        </div>

        {/* 中心罗盘 */}
        <div className="col-span-1 flex justify-center">
          <div className="relative">
            {/* 罗盘底纹 */}
            <svg width="240" height="240" viewBox="0 0 240 240" className="absolute inset-0">
              <circle cx="120" cy="120" r="115" fill="none" stroke="#e6ddd0" strokeWidth="1" />
              <circle cx="120" cy="120" r="95" fill="none" stroke="#e6ddd0" strokeWidth="0.6" strokeDasharray="2 3" />
              <circle cx="120" cy="120" r="75" fill="none" stroke="#e6ddd0" strokeWidth="0.6" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                const r1 = 95, r2 = 115;
                const x1 = 120 + r1 * Math.cos((deg * Math.PI) / 180);
                const y1 = 120 + r1 * Math.sin((deg * Math.PI) / 180);
                const x2 = 120 + r2 * Math.cos((deg * Math.PI) / 180);
                const y2 = 120 + r2 * Math.sin((deg * Math.PI) / 180);
                return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#a0794c" strokeWidth="0.8" opacity="0.4" />;
              })}
              <text x="120" y="22" textAnchor="middle" fontSize="10" fill="#8b7f72" fontFamily="KaiTi, serif">北</text>
              <text x="220" y="124" textAnchor="middle" fontSize="10" fill="#8b7f72" fontFamily="KaiTi, serif">东</text>
              <text x="120" y="226" textAnchor="middle" fontSize="10" fill="#8b7f72" fontFamily="KaiTi, serif">南</text>
              <text x="20" y="124" textAnchor="middle" fontSize="10" fill="#8b7f72" fontFamily="KaiTi, serif">西</text>
            </svg>
            {/* 中心打卡印章 */}
            <button
              className="relative w-44 h-44 rounded-full flex flex-col items-center justify-center transition-transform active:scale-95"
              style={{ background: "radial-gradient(circle at 30% 30%, #faf8f5, #efe7da)" }}
              onClick={() => {
                const t = new Date().toISOString().slice(0, 10);
                useApp.getState().toggleCheckin(t);
              }}
            >
              <div className="absolute inset-2 rounded-full border border-seal/30" />
              <div className="font-kai text-sm text-ink-faint">今日打卡</div>
              <div className={`mt-2 seal-stamp text-lg ${isCheckedInToday ? "" : "grayscale"}`}>
                {isCheckedInToday ? "已印" : "未印"}
              </div>
              <div className="font-kai text-xs text-ink-faint mt-2">点击切换</div>
            </button>
          </div>
        </div>

        {/* 右侧两环 */}
        <div className="col-span-1 flex flex-col items-center gap-7">
          <CornerCell label="连续打卡" value={`${streak}`} unit="天" />
          <CornerCell label="今日任务" value={`${stats.today_tasks_done}/${stats.today_tasks_total}`} unit="题" ringValue={todayPct} />
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-6 text-xs text-ink-faint font-kai">
        <span>本周完成率 <strong className="text-seal">{(weekPct * 100).toFixed(0)}%</strong></span>
        <span>累计刷题 <strong className="text-ink">{stats.total_practice}</strong></span>
        <span>累计正确 <strong className="text-ink">{stats.total_correct}</strong></span>
        <span>素材卡 <strong className="text-ink">{stats.materials_count}</strong></span>
      </div>
    </div>
  );
}

function CornerCell({ label, value, unit, ringValue }: { label: string; value: string; unit: string; ringValue?: number }) {
  return (
    <div className="flex flex-col items-center">
      {ringValue !== undefined ? (
        <InkRing value={ringValue} size={104} thickness={10} label={value} sub={unit} />
      ) : (
        <div className="w-[104px] h-[104px] flex flex-col items-center justify-center rounded-full border border-ink-line bg-paper-card">
          <div className="font-kai text-data-num text-3xl text-ink">{value}</div>
          <div className="font-kai text-xs text-ink-faint mt-1">{unit}</div>
        </div>
      )}
      <div className="font-kai text-sm text-ink-soft mt-2 tracking-wider">{label}</div>
    </div>
  );
}
