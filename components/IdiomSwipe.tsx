"use client";
import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { ALL_IDIOMS, IDIOMS_BY_CATEGORY } from "@/lib/data";
import type { Idiom, IdiomCategory } from "@/lib/types";
import InkRing from "./InkRing";

const CATEGORIES: (IdiomCategory | "全部" | "今日复习")[] = [
  "全部", "今日复习", "高频必考", "易混辨析", "褒贬误用", "固定搭配", "常考近义", "生僻但出现过",
];

function today() { return new Date().toISOString().slice(0, 10); }

export default function IdiomSwipe() {
  const vocab = useApp((s) => s.vocab);
  const updateVocab = useApp((s) => s.updateVocab);
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>("全部");
  const [idx, setIdx] = useState(0);
  const [streak, setStreak] = useState({ right: 0, total: 0 });

  const queue = useMemo(() => {
    let pool: Idiom[];
    if (cat === "全部") pool = ALL_IDIOMS;
    else if (cat === "今日复习") {
      pool = ALL_IDIOMS.filter((x) => {
        const p = vocab[x.id];
        return p && p.next_review <= today() && p.status !== "mastered";
      });
      if (pool.length === 0) pool = ALL_IDIOMS;
    } else pool = IDIOMS_BY_CATEGORY[cat] || [];
    // 优先安排未学习 / 学习中
    const ordered = [...pool].sort((a, b) => {
      const pa = vocab[a.id]; const pb = vocab[b.id];
      const ra = pa ? (pa.status === "mastered" ? 3 : pa.status === "review" ? 2 : 1) : 0;
      const rb = pb ? (pb.status === "mastered" ? 3 : pb.status === "review" ? 2 : 1) : 0;
      return ra - rb;
    });
    return ordered;
  }, [cat, vocab]);

  const total = queue.length;
  const done = Math.min(idx, total);
  const mastered = useMemo(() => Object.values(vocab).filter((v) => v.status === "mastered").length, [vocab]);
  const pct = Math.min(mastered / 100, 1);

  function slide(direction: "left" | "right") {
    const cur = queue[idx];
    if (cur) {
      updateVocab(cur.id, direction === "right");
      setStreak((s) => ({
        right: s.right + (direction === "right" ? 1 : 0),
        total: s.total + 1,
      }));
    }
    setIdx((i) => (i + 1 >= total ? 0 : i + 1));
  }

  const cur = queue[idx];
  const masteredIds = new Set(Object.entries(vocab).filter(([, v]) => v.status === "mastered").map(([k]) => Number(k)));

  if (!cur) {
    return <div className="p-8 text-center font-kai text-ink-faint">暂无成语</div>;
  }

  return (
    <div className="px-4 md:px-8 py-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div className="title-bar">
          <h1 className="font-kai text-2xl text-ink tracking-title">词库 · 学习</h1>
          <p className="text-xs text-ink-faint font-kai mt-1">左滑"不会"，右滑"会了"，按间隔重复自动安排复习</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-center">
            <InkRing value={pct} size={88} thickness={9} label={String(mastered)} sub="/ 100" />
          </div>
          <div className="font-kai text-xs text-ink-faint">
            <div>本轮：{done} / {total}</div>
            <div>命中：{streak.right} / {streak.total}</div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => { setCat(c); setIdx(0); }}
            className={"px-3 py-1 rounded-full text-xs font-kai border transition-all " +
              (cat === c ? "bg-seal text-paper-card border-seal" : "bg-paper-50 text-ink-soft border-ink-line hover:border-seal")}
          >
            {c}
          </button>
        ))}
      </div>

      <SwipeCard
        idiom={cur}
        mastered={masteredIds.has(cur.id)}
        onSwipe={slide}
      />

      <div className="grid grid-cols-2 gap-3 mt-6 max-w-md mx-auto">
        <button onClick={() => slide("left")} className="btn-ghost py-3">← 不会</button>
        <button onClick={() => slide("right")} className="btn-primary py-3">会了 →</button>
      </div>
    </div>
  );
}

function SwipeCard({ idiom, mastered, onSwipe }: { idiom: Idiom; mastered: boolean; onSwipe: (d: "left" | "right") => void }) {
  const [drag, setDrag] = useState(0);
  const [touching, setTouching] = useState(false);
  const startX = useState<number | null>(0 as any);
  const [sx, setSx] = useState<number | null>(null);

  return (
    <div
      className="paper-card mx-auto max-w-xl p-8 select-none transition-transform"
      style={{
        transform: `translateX(${drag}px) rotate(${drag * 0.02}deg)`,
        opacity: touching ? 0.95 : 1,
      }}
      onMouseDown={(e) => setSx(e.clientX)}
      onMouseMove={(e) => {
        if (sx == null) return;
        setDrag(e.clientX - sx);
        if (Math.abs(drag) > 4) setTouching(true);
      }}
      onMouseUp={() => {
        if (drag > 100) onSwipe("right");
        else if (drag < -100) onSwipe("left");
        setSx(null);
        setDrag(0);
        setTouching(false);
      }}
      onMouseLeave={() => { setSx(null); setDrag(0); setTouching(false); }}
      onTouchStart={(e) => setSx(e.touches[0].clientX)}
      onTouchMove={(e) => {
        if (sx == null) return;
        setDrag(e.touches[0].clientX - sx);
        setTouching(true);
      }}
      onTouchEnd={() => {
        if (drag > 100) onSwipe("right");
        else if (drag < -100) onSwipe("left");
        setSx(null);
        setDrag(0);
        setTouching(false);
      }}
    >
      <div className="text-center">
        <div className="font-kai text-xs text-ink-faint tracking-title">{idiom.category}</div>
        <h2 className="font-kai text-5xl text-ink my-3 tracking-title">～ {idiom.idiom} ～</h2>
        <div className="font-kai text-base text-ink-faint tracking-widest mb-6">{idiom.pinyin}</div>
        {mastered && <span className="seal-stamp text-[10px] mb-3 inline-block">已掌握</span>}
      </div>

      <div className="space-y-4 mt-2">
        <Field label="释义" body={idiom.meaning} />
        {idiom.example && <Field label="例句" body={idiom.example} />}
        {idiom.trap && <Field label="易错" body={idiom.trap} emphasis />}
      </div>

      <div className="mt-6 text-center text-xs text-ink-faint font-kai">
        ← 左滑"不会"　·　右滑"会了" →
      </div>
    </div>
  );
}

function Field({ label, body, emphasis }: { label: string; body: string; emphasis?: boolean }) {
  return (
    <div className="border-l-2 border-seal/40 pl-3">
      <div className="font-kai text-xs text-ink-faint tracking-wider">{label}</div>
      <div className={"font-kai text-base mt-1 leading-relaxed " + (emphasis ? "text-seal-vermilion" : "text-ink-soft")}>
        {body}
      </div>
    </div>
  );
}
