"use client";

interface Props {
  data: number[];            // 7 个数值（按日期顺序）
  height?: number;
  labels?: string[];
}

// 山形图：水墨晕开的面积图，交叉线标记
export default function MountainChart({ data, height = 180, labels }: Props) {
  const w = 480;
  const h = height;
  const pad = { l: 28, r: 16, t: 16, b: 28 };
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = Math.max(max - min, 1);
  const stepX = (w - pad.l - pad.r) / Math.max(data.length - 1, 1);

  const pts = data.map((v, i) => {
    const x = pad.l + i * stepX;
    const y = h - pad.b - ((v - min) / range) * (h - pad.t - pad.b);
    return [x, y] as const;
  });

  // 平滑路径
  const path = pts.reduce((acc, [x, y], i, arr) => {
    if (i === 0) return `M ${x} ${y}`;
    const [px, py] = arr[i - 1];
    const cx = (px + x) / 2;
    return `${acc} Q ${cx} ${py} ${x} ${y}`;
  }, "");

  const fillPath = `${path} L ${pts[pts.length - 1][0]} ${h - pad.b} L ${pts[0][0]} ${h - pad.b} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="mountainGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a0794c" stopOpacity="0.5" />
          <stop offset="60%" stopColor="#a0794c" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#a0794c" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 网格（淡） */}
      {[0.25, 0.5, 0.75].map((p) => (
        <line
          key={p}
          x1={pad.l}
          x2={w - pad.r}
          y1={pad.t + (h - pad.t - pad.b) * p}
          y2={pad.t + (h - pad.t - pad.b) * p}
          stroke="#e6ddd0"
          strokeWidth={0.5}
          strokeDasharray="2 4"
        />
      ))}

      <path d={fillPath} className="mountain-fill" />
      <path d={path} fill="none" stroke="#a0794c" strokeWidth={1.6} strokeLinecap="round" />

      {/* 极细交叉线标记 */}
      {pts.map(([x, y], i) => (
        <g key={i} stroke="#2c3e3b" strokeWidth={0.8} opacity={0.55}>
          <line x1={x - 4} x2={x + 4} y1={y} y2={y} />
          <line x1={x} x2={x} y1={y - 4} y2={y + 4} />
        </g>
      ))}

      {/* x 轴标签 */}
      {labels && labels.map((lab, i) => (
        <text
          key={i}
          x={pad.l + i * stepX}
          y={h - 8}
          fontSize="10"
          fill="#8b7f72"
          textAnchor="middle"
          fontFamily="KaiTi, serif"
        >
          {lab}
        </text>
      ))}
    </svg>
  );
}
