"use client";
import type { BadgeDef, BadgeId } from "@/lib/types";
import { useApp } from "@/lib/store";

// 徽章清单
export const BADGES: BadgeDef[] = [
  { id: "first_checkin", title: "初学乍练", desc: "完成第一次打卡", icon: "印", condition: (s) => s.total_checkin_days >= 1 },
  { id: "week_streak", title: "一周坚持", desc: "连续打卡 7 天", icon: "志", condition: (s) => s.streak_days >= 7 },
  { id: "three_weeks", title: "三周磨墨", desc: "连续打卡 21 天", icon: "墨", condition: (s) => s.streak_days >= 21 },
  { id: "hundred_days", title: "百日功成", desc: "累计学习 100 天", icon: "百", condition: (s) => s.total_checkin_days >= 100 },
  { id: "idiom_hundred", title: "成语百通", desc: "掌握 100 个成语", icon: "通", condition: (s) => s.mastered_idioms >= 100 },
  { id: "practice_3000", title: "刷题三千", desc: "累计刷题 3000 道", icon: "题", condition: (s) => s.total_practice >= 3000 },
  { id: "error_redo_100", title: "错题回头", desc: "完成 100 道错题复刷", icon: "复", condition: (s) => s.errors_reviewed >= 100 },
  { id: "materials_20", title: "素材满卷", desc: "积累 20 张素材卡", icon: "卷", condition: (s) => s.materials_count >= 20 },
];

// 印章样式 SVG：朱文 / 白文
export default function BadgeStamp({ badge, owned, size = 88 }: { badge: BadgeDef; owned: boolean; size?: number }) {
  return (
    <div className={`relative ${owned ? "" : "opacity-40"}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size}>
        <defs>
          <pattern id={`hatch-${badge.id}`} patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="3" stroke="#c4704a" strokeWidth="0.8" opacity={owned ? 0.55 : 0.2} />
          </pattern>
        </defs>
        {/* 外框 */}
        <rect
          x="6" y="6" width="88" height="88" rx="3"
          fill={owned ? `url(#hatch-${badge.id})` : "transparent"}
          stroke={owned ? "#c4704a" : "#a89a8a"}
          strokeWidth={owned ? 3 : 1.4}
        />
        {/* 内部双框 */}
        <rect
          x="14" y="14" width="72" height="72" rx="1"
          fill="none"
          stroke={owned ? "#c4704a" : "#a89a8a"}
          strokeWidth={owned ? 1.4 : 0.8}
          opacity={owned ? 0.85 : 0.6}
        />
        {/* 中心字符 */}
        <text
          x="50" y="58"
          textAnchor="middle"
          fontFamily="KaiTi, STKaiti, serif"
          fontSize={owned ? 38 : 32}
          fill={owned ? "#a9331a" : "#a89a8a"}
          style={{ fontWeight: 700 }}
        >
          {badge.icon}
        </text>
        {/* 不规则的印章边角破损效果 */}
        {owned && (
          <>
            <circle cx="14" cy="14" r="1.2" fill="#f7f3ee" />
            <circle cx="86" cy="86" r="1" fill="#f7f3ee" />
            <circle cx="80" cy="22" r="0.8" fill="#f7f3ee" />
          </>
        )}
      </svg>
    </div>
  );
}

export function BadgesGrid() {
  const stats = useApp((s) => s.getStats());
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
      {BADGES.map((b) => {
        const owned = b.condition(stats);
        return (
          <div key={b.id} className="paper-card p-4 flex flex-col items-center text-center">
            <BadgeStamp badge={b} owned={owned} />
            <h3 className="font-kai text-base mt-3 text-ink">{b.title}</h3>
            <p className="text-xs text-ink-faint mt-1 font-kai">{b.desc}</p>
            <div className="mt-2">
              <span className={`seal-stamp text-[10px] ${owned ? "" : "grayscale"}`}>
                {owned ? "已得" : "未得"}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function isBadgeOwned(id: BadgeId, stats: ReturnType<ReturnType<typeof useApp.getState>["getStats"]>): boolean {
  return BADGES.find((b) => b.id === id)?.condition(stats) ?? false;
}
