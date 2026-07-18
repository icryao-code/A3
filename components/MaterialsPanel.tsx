"use client";
import { useState, useMemo } from "react";
import { useApp } from "@/lib/store";
import type { MaterialTopic } from "@/lib/types";

const TOPICS: MaterialTopic[] = [
  "基层治理", "科技创新", "乡村振兴", "营商环境", "民生保障", "生态文明",
  "文化自信", "人才培养", "对外开放", "数字经济", "区域协调", "应急管理",
];

export default function MaterialsPage() {
  const materials = useApp((s) => s.materials);
  const del = useApp((s) => s.deleteMaterial);
  const [topic, setTopic] = useState<MaterialTopic | "全部">("全部");
  const [openId, setOpenId] = useState<string | null>(null);

  const list = useMemo(() => {
    return materials
      .filter((m) => topic === "全部" || m.topic === topic)
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  }, [materials, topic]);

  return (
    <div className="px-4 md:px-8 py-6 max-w-6xl mx-auto">
      <div className="flex items-end justify-between mb-5">
        <div className="title-bar">
          <h1 className="font-kai text-2xl text-ink tracking-title">素材库</h1>
          <p className="text-xs text-ink-faint font-kai mt-1">共 {materials.length} 张素材卡</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        <button
          onClick={() => setTopic("全部")}
          className={"px-3 py-1 rounded-full text-xs font-kai border " +
            (topic === "全部" ? "bg-ink text-paper-card border-ink" : "bg-paper-50 text-ink-soft border-ink-line hover:border-ink")}
        >
          全部 · {materials.length}
        </button>
        {TOPICS.map((t) => {
          const n = materials.filter((m) => m.topic === t).length;
          if (n === 0) return null;
          return (
            <button
              key={t}
              onClick={() => setTopic(t)}
              className={"px-3 py-1 rounded-full text-xs font-kai border " +
                (topic === t ? "bg-ink text-paper-card border-ink" : "bg-paper-50 text-ink-soft border-ink-line hover:border-ink")}
            >
              {t} · {n}
            </button>
          );
        })}
      </div>

      {list.length === 0 ? (
        <div className="paper-card p-12 text-center">
          <p className="font-kai text-ink-faint">尚无素材 · 去时政阅读页面读一篇记一条</p>
          <a className="btn-primary inline-block mt-4" href="/news">前往时政</a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list.map((m) => {
            const open = openId === m.id;
            return (
              <div key={m.id} className="paper-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-kai text-xs text-seal">{m.topic}</span>
                      <span className="text-xs text-ink-faint">· {m.created_at.slice(0, 10)}</span>
                    </div>
                    <h3 className="font-kai text-base text-ink mt-1 leading-relaxed">{m.title || "（无标题）"}</h3>
                    <p className="text-sm text-ink-soft mt-2 line-clamp-2 font-kai">{m.problem}</p>
                  </div>
                  <button className="text-xs text-ink-faint font-kai hover:text-seal" onClick={() => del(m.id)}>删除</button>
                </div>
                <div className="flex flex-wrap gap-1 mt-3">
                  {m.use_position.map((p) => (
                    <span key={p} className="text-[10px] font-kai px-2 py-0.5 rounded border border-ink-line text-ink-faint">{p}</span>
                  ))}
                </div>
                <button onClick={() => setOpenId(open ? null : m.id)} className="text-xs text-seal font-kai mt-3">
                  {open ? "收起" : "展开"} →
                </button>
                {open && (
                  <div className="mt-4 pt-4 border-t border-ink-line space-y-3">
                    {m.reason && <Field label="原因" body={m.reason} />}
                    {m.solution && <Field label="对策" body={m.solution} emphasis />}
                    {m.case_study && <Field label="案例" body={m.case_study} />}
                    {m.expressions && <Field label="可用表达" body={m.expressions} />}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Field({ label, body, emphasis }: { label: string; body: string; emphasis?: boolean }) {
  return (
    <div>
      <div className="font-kai text-xs text-ink-faint tracking-wider">{label}</div>
      <div className={"font-kai text-sm mt-1 leading-relaxed whitespace-pre-line " + (emphasis ? "text-seal" : "text-ink-soft")}>
        {body}
      </div>
    </div>
  );
}
