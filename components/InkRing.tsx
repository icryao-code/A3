"use client";

// 水墨圆环：两个半透明同心圆弧叠加，端点小圆点拖尾
interface Props {
  value: number;           // 0-1
  size?: number;
  thickness?: number;
  color?: string;
  label?: string;
  sub?: string;
}

export default function InkRing({
  value, size = 160, thickness = 14, color = "#a0794c",
  label, sub,
}: Props) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - thickness;
  const c = 2 * Math.PI * r;
  const dash = c * value;
  return (
    <div className="relative inline-flex flex-col items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="ink-ring">
        <defs>
          <linearGradient id={`ring-${color.replace("#", "")}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.95" />
            <stop offset="100%" stopColor={color} stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <circle cx={cx} cy={cy} r={r} stroke="#e6ddd0" strokeWidth={thickness} fill="none" />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          stroke={`url(#ring-${color.replace("#", "")})`}
          strokeWidth={thickness}
          fill="none"
          strokeDasharray={`${dash} ${c}`}
          strokeDashoffset={c * 0.25}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        {/* 拖尾笔触端点 */}
        {value > 0 && (
          <circle
            cx={cx + r * Math.cos(value * Math.PI * 2 - Math.PI / 2)}
            cy={cy + r * Math.sin(value * Math.PI * 2 - Math.PI / 2)}
            r={thickness * 0.6}
            fill={color}
            opacity={0.85}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {label && (
          <div className="font-kai text-data-num text-2xl text-ink" style={{ letterSpacing: "0.08em" }}>
            {label}
          </div>
        )}
        {sub && <div className="text-xs text-ink-faint font-kai mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}
