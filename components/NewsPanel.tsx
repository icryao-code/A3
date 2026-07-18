"use client";
import { useState } from "react";
import { useApp } from "@/lib/store";
import type { MaterialTopic } from "@/lib/types";
import Link from "next/link";

const SOURCES = [
  { id: "people", label: "人民时评", url: "http://opinion.people.com.cn" },
  { id: "banyuetan", label: "半月谈", url: "http://www.banyuetan.org" },
  { id: "xuexi", label: "学习强国", url: "https://www.xuexi.cn" },
];

const TOPICS: MaterialTopic[] = [
  "基层治理", "科技创新", "乡村振兴", "营商环境", "民生保障", "生态文明",
  "文化自信", "人才培养", "对外开放", "数字经济", "区域协调", "应急管理",
];

export default function NewsPage() {
  const addMaterial = useApp((s) => s.addMaterial);
  const [src, setSrc] = useState(SOURCES[0]);
  const [topic, setTopic] = useState<MaterialTopic>("基层治理");
  const [title, setTitle] = useState("");
  const [problem, setProblem] = useState("");
  const [reason, setReason] = useState("");
  const [solution, setSolution] = useState("");
  const [caseStudy, setCaseStudy] = useState("");
  const [expressions, setExpressions] = useState("");
  const [usePos, setUsePos] = useState<("对策题" | "应用文" | "作文")[]>([]);
  const [saved, setSaved] = useState(false);

  function save() {
    if (!problem && !title) return;
    addMaterial({
      topic, title, problem, reason, solution, case_study: caseStudy, expressions,
      use_position: usePos.length ? usePos : ["对策题"],
    });
    setSaved(true);
    setTitle(""); setProblem(""); setReason(""); setSolution("");
    setCaseStudy(""); setExpressions(""); setUsePos([]);
    setTimeout(() => setSaved(false), 1800);
  }

  return (
    <div className="px-4 md:px-8 py-6 max-w-6xl mx-auto">
      <div className="title-bar mb-4">
        <h1 className="font-kai text-2xl text-ink tracking-title">时政 · 阅读</h1>
        <p className="text-xs text-ink-faint font-kai mt-1">读一篇，记一条。读懂才能写好申论。</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 paper-card overflow-hidden">
          <div className="flex border-b border-ink-line">
            {SOURCES.map((s) => (
              <button
                key={s.id}
                onClick={() => setSrc(s)}
                className={"px-4 py-3 font-kai text-sm border-r border-ink-line transition-all " +
                  (src.id === s.id ? "bg-paper-50 text-ink" : "text-ink-faint hover:bg-paper-50")}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="relative">
            <iframe
              key={src.id}
              src={src.url}
              className="w-full"
              style={{ height: "560px", border: 0, background: "#faf8f5" }}
              sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
              title={src.label}
            />
            <div className="absolute top-2 right-2 text-[10px] font-kai text-ink-faint bg-paper-50/80 px-2 py-0.5 rounded border border-ink-line">
              外链 · {src.label}
            </div>
          </div>
        </div>

        <div className="paper-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-kai text-lg text-ink tracking-wider title-bar">📝 记一条素材</h2>
            <Link href="/materials" className="text-xs text-seal font-kai">素材库 →</Link>
          </div>

          <div className="space-y-3">
            <Row label="主题">
              <select className="input-paper text-sm" value={topic} onChange={(e) => setTopic(e.target.value as MaterialTopic)}>
                {TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Row>
            <Row label="标题">
              <input className="input-paper text-sm" placeholder="一句话总结这篇文章" value={title} onChange={(e) => setTitle(e.target.value)} />
            </Row>
            <Row label="主要问题">
              <textarea className="input-paper text-sm" rows={2} placeholder="文章反映的核心问题" value={problem} onChange={(e) => setProblem(e.target.value)} />
            </Row>
            <Row label="原因">
              <textarea className="input-paper text-sm" rows={2} placeholder="问题的成因" value={reason} onChange={(e) => setReason(e.target.value)} />
            </Row>
            <Row label="对策">
              <textarea className="input-paper text-sm" rows={3} placeholder="解决思路或具体措施" value={solution} onChange={(e) => setSolution(e.target.value)} />
            </Row>
            <Row label="案例">
              <textarea className="input-paper text-sm" rows={2} placeholder="典型案例或数据" value={caseStudy} onChange={(e) => setCaseStudy(e.target.value)} />
            </Row>
            <Row label="可用表达">
              <textarea className="input-paper text-sm" rows={2} placeholder="可复用的金句 / 词汇" value={expressions} onChange={(e) => setExpressions(e.target.value)} />
            </Row>
            <Row label="使用位置">
              <div className="flex gap-2 flex-wrap pt-1">
                {(["对策题", "应用文", "作文"] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setUsePos((u) => u.includes(p) ? u.filter((x) => x !== p) : [...u, p])}
                    className={"px-3 py-1 rounded border text-xs font-kai " +
                      (usePos.includes(p) ? "border-seal text-seal" : "border-ink-line text-ink-soft hover:border-seal")}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </Row>
          </div>

          <button className="btn-primary w-full mt-5" onClick={save}>💾 保存素材</button>
          {saved && <p className="text-center text-xs text-bamboo font-kai mt-3">✓ 已保存到素材库</p>}
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="font-kai text-xs text-ink-faint tracking-wider mb-1">{label}</div>
      {children}
    </div>
  );
}
