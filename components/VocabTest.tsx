"use client";
import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { ALL_IDIOMS, IDIOMS_BY_CATEGORY } from "@/lib/data";
import type { Idiom, IdiomCategory } from "@/lib/types";
import type { BaseQuestion } from "@/components/PracticeRunner";
import PracticeRunner from "@/components/PracticeRunner";

type Mode = "meaning2idiom" | "idiom2meaning" | "spell" | "fill";

function buildMeaningToIdiom(pool: Idiom[]): BaseQuestion[] {
  return pool.map((it) => {
    const distractors: Idiom[] = [];
    const arr = ALL_IDIOMS.filter((x) => x.id !== it.id);
    while (distractors.length < 3) {
      const i = Math.floor(Math.random() * arr.length);
      if (!distractors.find((d) => d.id === arr[i].id)) distractors.push(arr[i]);
    }
    const opts = [it, ...distractors].map((x) => x.idiom);
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    const correct = opts.indexOf(it.idiom);
    return {
      id: it.id,
      sentence: "下列哪个成语对应释义：" + it.meaning,
      options: opts,
      correct_index: correct,
      difficulty: it.frequency,
      module: "成语填空" as const,
      explanation: "答案：" + it.idiom + "。" + (it.trap || "释义贴合即为正解。"),
      source: it.category,
    };
  });
}

function buildIdiomToMeaning(pool: Idiom[]): BaseQuestion[] {
  return pool.map((it) => {
    const distractors: Idiom[] = [];
    const arr = ALL_IDIOMS.filter((x) => x.id !== it.id);
    while (distractors.length < 3) {
      const i = Math.floor(Math.random() * arr.length);
      if (!distractors.find((d) => d.id === arr[i].id)) distractors.push(arr[i]);
    }
    const opts = [it, ...distractors].map((x) => x.meaning);
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    const correct = opts.indexOf(it.meaning);
    return {
      id: it.id,
      sentence: "成语「" + it.idiom + "」的含义是：",
      options: opts,
      correct_index: correct,
      difficulty: it.frequency,
      module: "成语填空" as const,
      explanation: "正确释义：" + it.meaning,
      source: it.category,
    };
  });
}

function buildSpell(pool: Idiom[]): BaseQuestion[] {
  return pool.map((it) => ({
    id: it.id,
    sentence: "请根据拼音写出成语：「" + it.pinyin + "」",
    options: [it.idiom, "（输入模式不可选，请用输入框）", " ", "  "],
    correct_index: 0,
    difficulty: it.frequency,
    module: "成语填空" as const,
    explanation: "正确答案：" + it.idiom + "。" + (it.trap || ""),
    source: it.category,
  }));
}

const CATS: IdiomCategory[] = ["高频必考", "易混辨析", "褒贬误用", "固定搭配", "常考近义", "生僻但出现过"];

export default function VocabTest() {
  const [mode, setMode] = useState<Mode>("meaning2idiom");
  const [cat, setCat] = useState<IdiomCategory>("高频必考");
  const [count, setCount] = useState(10);

  const pool = useMemo(() => {
    const arr = IDIOMS_BY_CATEGORY[cat] || ALL_IDIOMS;
    const copy = [...arr];
    const out: Idiom[] = [];
    while (out.length < Math.min(count, copy.length)) {
      const i = Math.floor(Math.random() * copy.length);
      const [it] = copy.splice(i, 1);
      out.push(it);
    }
    return out;
  }, [cat, count]);

  const questions = useMemo(() => {
    if (mode === "meaning2idiom") return buildMeaningToIdiom(pool);
    if (mode === "idiom2meaning") return buildIdiomToMeaning(pool);
    if (mode === "spell") return buildSpell(pool);
    return buildMeaningToIdiom(pool);
  }, [mode, pool]);

  if (mode === "spell") {
    return <SpellRunner pool={pool} cat={cat} setCat={setCat} count={count} setCount={setCount} setMode={setMode} />;
  }

  return (
    <div>
      <div className="px-4 md:px-8 py-4 max-w-3xl mx-auto">
        <div className="flex flex-wrap gap-2 mb-3">
          {([
            ["meaning2idiom", "看释义选成语"],
            ["idiom2meaning", "看成语选释义"],
            ["spell", "看拼音写成语"],
          ] as [Mode, string][]).map(([m, lab]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={"px-3 py-1.5 rounded text-xs font-kai border transition-all " +
                (mode === m ? "bg-seal text-paper-card border-seal" : "bg-paper-50 text-ink-soft border-ink-line hover:border-seal")}
            >
              {lab}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mb-3">
          {CATS.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={"px-3 py-1 rounded-full text-xs font-kai border " +
                (cat === c ? "bg-ink text-paper-card border-ink" : "bg-paper-50 text-ink-soft border-ink-line hover:border-ink")}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-xs font-kai text-ink-faint">
          <span>题量</span>
          {[5, 10, 20].map((n) => (
            <button
              key={n}
              onClick={() => setCount(n)}
              className={"px-3 py-1 rounded border " +
                (count === n ? "border-seal text-seal" : "border-ink-line text-ink-soft hover:border-seal")}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <PracticeRunner
        title={"词库测试 · " + (mode === "meaning2idiom" ? "看释义选成语" : "看成语选释义")}
        moduleName="成语填空"
        questions={questions}
        perRound={questions.length}
      />
    </div>
  );
}

function SpellRunner({ pool, cat, setCat, count, setCount, setMode }: {
  pool: Idiom[];
  cat: IdiomCategory;
  setCat: (c: IdiomCategory) => void;
  count: number;
  setCount: (n: number) => void;
  setMode: (m: Mode) => void;
}) {
  const addError = useApp((s) => s.addError);
  const updateVocab = useApp((s) => s.updateVocab);
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<"none" | "ok" | "bad">("none");
  const CATS: IdiomCategory[] = ["高频必考", "易混辨析", "褒贬误用", "固定搭配", "常考近义", "生僻但出现过"];
  const cur = pool[idx];
  if (!cur) return null;

  function submit() {
    const ok = input.trim() === cur.idiom;
    setResult(ok ? "ok" : "bad");
    updateVocab(cur.id, ok);
    if (!ok) {
      addError({
        question_type: "idiom",
        question_id: cur.id,
        question_text: "拼音：" + cur.pinyin,
        options: [cur.idiom],
        correct_index: 0,
        user_index: -1,
        explanation: "正确答案：" + cur.idiom + "。" + (cur.trap || ""),
      });
    }
  }

  function next() {
    setInput("");
    setResult("none");
    setIdx((i) => (i + 1 >= pool.length ? 0 : i + 1));
  }

  return (
    <div className="px-4 md:px-8 py-6 max-w-3xl mx-auto">
      <div className="flex flex-wrap gap-2 mb-3">
        {([
          ["meaning2idiom", "看释义选成语"],
          ["idiom2meaning", "看成语选释义"],
          ["spell", "看拼音写成语"],
        ] as [Mode, string][]).map(([m, lab]) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={"px-3 py-1.5 rounded text-xs font-kai border " +
              ("spell" === m ? "bg-seal text-paper-card border-seal" : "bg-paper-50 text-ink-soft border-ink-line hover:border-seal")}
          >
            {lab}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 mb-5">
        {CATS.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={"px-3 py-1 rounded-full text-xs font-kai border " +
              (cat === c ? "bg-ink text-paper-card border-ink" : "bg-paper-50 text-ink-soft border-ink-line hover:border-ink")}
          >
            {c}
          </button>
        ))}
        <span className="ml-3 font-kai text-xs text-ink-faint self-center">题量</span>
        {[5, 10, 20].map((n) => (
          <button key={n} onClick={() => setCount(n)} className={"px-3 py-1 rounded border text-xs font-kai " + (count === n ? "border-seal text-seal" : "border-ink-line text-ink-soft hover:border-seal")}>
            {n}
          </button>
        ))}
      </div>

      <div className="paper-card p-8">
        <div className="font-kai text-xs text-ink-faint">第 {idx + 1} / {pool.length} 题</div>
        <div className="font-kai text-3xl text-ink text-center my-6 tracking-title">{cur.pinyin}</div>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={result !== "none"}
          placeholder="输入四个字的成语"
          className="input-paper text-center text-2xl font-kai tracking-title"
          onKeyDown={(e) => { if (e.key === "Enter") result === "none" ? submit() : next(); }}
        />
        {result !== "none" && (
          <div className={"feedback-panel mt-5 " + (result === "ok" ? "ok" : "bad")}>
            {result === "ok" ? "✓ 正确" : "✗ 错误，正确答案：" + cur.idiom}
            {cur.trap && <p className="text-sm text-ink-soft mt-2">{cur.trap}</p>}
          </div>
        )}
        <div className="flex justify-end gap-2 mt-6">
          {result === "none" ? (
            <button className="btn-primary" onClick={submit} disabled={input.length !== 4}>提交</button>
          ) : (
            <button className="btn-primary" onClick={next}>下一题 →</button>
          )}
        </div>
      </div>
    </div>
  );
}
