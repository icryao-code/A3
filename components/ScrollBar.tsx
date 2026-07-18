"use client";

// 卷轴条：每周一条，宽度代表刷题量
interface Props {
  label: string;       // 周次
  count: number;
  total: number;       // 周目标
  highlight?: boolean;
}

export default function ScrollBar({ label, count, total, highlight }: Props) {
  const pct = Math.min(count / Math.max(total, 1), 1);
  return (
    <div className="scroll-bar">
      <span className="font-kai text-xs text-ink-faint w-16 shrink-0">{label}</span>
      <div className="body">
        <div className="fill" style={{ right: `${(1 - pct) * 100}%` }} />
      </div>
      <span className={`font-kai text-xs data-num w-16 text-right ${highlight ? "text-seal" : "text-ink-soft"}`}>
        {count} / {total}
      </span>
    </div>
  );
}
