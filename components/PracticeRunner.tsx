"use client";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/store";
import type { QuestionModule } from "@/lib/types";

export interface BaseQuestion {
  id: number;
  sentence: string;
  options: string[];
  correct_index: number;
  difficulty: number;
  module: QuestionModule;
  explanation: string;
  source?: string;
}

interface Props {
  title: string;
  moduleName: QuestionModule;
  questions: BaseQuestion[];
  perRound?: number;
  timed?: boolean;
  timedSeconds?: number;
}

type Answer = { qid: number; chosen: number; correct: boolean; timeMs: number };

export default function PracticeRunner({
  title, moduleName, questions, perRound = 10, timed = false, timedSeconds = 20,
}: Props) {
  const addPractice = useApp((s) => s.addPractice);
  const addError = useApp((s) => s.addError);
  const [round, setRound] = useState<BaseQuestion[]>(() => pickN(questions, perRound));
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(timed ? timedSeconds : 0);
  const qStartRef = useRef<number>(Date.now());

  const current = round[idx];

  useEffect(() => {
    if (!timed || finished || chosen !== null) return;
    if (timeLeft <= 0) { submit(-1); return; }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, timed, finished, chosen]);

  useEffect(() => {
    qStartRef.current = Date.now();
    setTimeLeft(timedSeconds);
  }, [idx, timedSeconds]);

  function submit(chosenIdx: number) {
    if (!current) return;
    const timeMs = Date.now() - qStartRef.current;
    const correct = chosenIdx === current.correct_index;
    const ans: Answer = { qid: current.id, chosen: chosenIdx, correct, timeMs };
    setAnswers((a) => [...a, ans]);
    setChosen(chosenIdx);

    if (!correct) {
      addError({
        question_type: moduleName === "成语填空" ? "idiom" : moduleName === "阅读理解" ? "reading" : "fill_blank",
        question_id: current.id,
        question_text: current.sentence,
        options: current.options,
        correct_index: current.correct_index,
        user_index: chosenIdx,
        explanation: current.explanation,
      });
    }
  }

  function next() {
    if (idx + 1 >= round.length) {
      const correct = answers.filter((a) => a.correct).length + (chosen === current!.correct_index ? 1 : 0);
      const total = round.length;
      const totalMs = answers.reduce((a, b) => a + b.timeMs, 0) + (Date.now() - qStartRef.current);
      addPractice({
        date: new Date().toISOString().slice(0, 10),
        module: moduleName,
        count: total,
        correct,
        time_sec: Math.round(totalMs / 1000),
      });
      setFinished(true);
      return;
    }
    setChosen(null);
    setIdx((i) => i + 1);
  }

  function restart() {
    setRound(pickN(questions, perRound));
    setIdx(0);
    setChosen(null);
    setAnswers([]);
    setFinished(false);
  }

  if (finished) {
    return <ResultPanel moduleName={moduleName} answers={answers} onRestart={restart} />;
  }

  if (!current) {
    return <div className="p-8 text-center font-kai text-ink-faint">题库为空，请先在 Supabase 导入题库。</div>;
  }

  const pct = Math.round((answers.length / round.length) * 100);

  return (
    <div className="px-4 md:px-8 py-6 max-w-3xl mx-auto">
      <div className="flex items-end justify-between mb-4">
        <div>
          <div className="title-bar">
            <h1 className="font-kai text-2xl text-ink tracking-title">{title}</h1>
            <p className="text-xs text-ink-faint font-kai mt-1">
              第 {idx + 1} / {round.length} 题
              {current.source ? " · " + current.source : ""}
            </p>
          </div>
        </div>
        {timed && (
          <div className={"font-kai text-base data-num " + (timeLeft <= 5 ? "text-seal-vermilion animate-breathe" : "text-ink")}>
            ⏱ {timeLeft}s
          </div>
        )}
      </div>

      <div className="h-[2px] bg-ink-line relative mb-6 overflow-hidden">
        <div className="absolute inset-y-0 left-0 bg-seal" style={{ width: pct + "%", transition: "width 240ms ease" }} />
      </div>

      <div className="paper-card p-6 mb-4">
        <div className="font-kai text-lg text-ink leading-loose tracking-wider whitespace-pre-line">
          {renderSentence(current.sentence, chosen)}
        </div>
        {chosen !== null && (
          <div className={"feedback-panel mt-5 " + (chosen === current.correct_index ? "ok" : "bad")}>
            {chosen === current.correct_index ? (
              <div>
                <span className="font-kai text-base">✓ 正确</span>
                <span className="text-sm text-ink-soft ml-2">
                  用时 {Math.round((answers[answers.length - 1]?.timeMs ?? 0) / 1000)}s
                </span>
              </div>
            ) : (
              <div>
                <span className="font-kai text-base">✗ 错误</span>
                {chosen === -1 && <span className="text-xs text-ink-faint ml-2">（超时未答）</span>}
              </div>
            )}
            <p className="text-sm text-ink-soft mt-2 leading-relaxed font-kai">{current.explanation}</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {current.options.map((opt, i) => {
          const isChosen = chosen === i;
          const isCorrect = i === current.correct_index;
          let cls = "choice";
          if (chosen !== null) {
            if (isCorrect) cls += " correct";
            else if (isChosen) cls += " wrong";
            else cls += " disabled";
          }
          return (
            <button key={i} disabled={chosen !== null} className={cls} onClick={() => submit(i)}>
              <span className="label">{String.fromCharCode(65 + i)}</span>
              <span className="flex-1">{opt}</span>
            </button>
          );
        })}
      </div>

      <div className="flex justify-end mt-6">
        <button className="btn-primary" disabled={chosen === null} onClick={next}>
          {idx + 1 >= round.length ? "查看本轮结果" : "下一题 →"}
        </button>
      </div>
    </div>
  );
}

function renderSentence(s: string, chosen: number | null) {
  if (chosen === null) {
    return s.split("____").reduce<JSX.Element[]>((acc, part, i, arr) => {
      acc.push(<span key={"p" + i}>{part}</span>);
      if (i < arr.length - 1) {
        acc.push(<span key={"b" + i} className="inline-block w-20 border-b-2 border-seal/50 mx-1 align-middle" />);
      }
      return acc;
    }, []);
  }
  return s;
}

function pickN<T>(arr: T[], n: number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  const take = Math.min(n, copy.length);
  while (out.length < take) {
    const i = Math.floor(Math.random() * copy.length);
    const [item] = copy.splice(i, 1);
    out.push(item);
  }
  return out;
}

function ResultPanel({
  moduleName, answers, onRestart,
}: {
  moduleName: QuestionModule;
  answers: Answer[];
  onRestart: () => void;
}) {
  const correct = answers.filter((a) => a.correct).length;
  const total = answers.length;
  const accuracy = total === 0 ? 0 : Math.round((correct / total) * 100);
  const avgTime = total === 0 ? 0 : Math.round(answers.reduce((a, b) => a + b.timeMs, 0) / total / 1000);
  let streak = 0, maxStreak = 0;
  answers.forEach((a) => {
    if (a.correct) { streak++; if (streak > maxStreak) maxStreak = streak; } else streak = 0;
  });

  const wrongs = answers.filter((a) => !a.correct);

  return (
    <div className="px-4 md:px-8 py-6 max-w-3xl mx-auto">
      <div className="paper-card p-6">
        <div className="title-bar mb-5">
          <h1 className="font-kai text-2xl text-ink tracking-title">本轮结果</h1>
          <p className="text-xs text-ink-faint font-kai mt-1">{moduleName}</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Metric label="正确率" value={accuracy + "%"} sub={correct + " / " + total} />
          <Metric label="平均用时" value={avgTime + "s"} sub="/题" />
          <Metric label="连对峰值" value={String(maxStreak)} sub="题" />
          <Metric label="正确/总数" value={correct + "/" + total} sub="本轮" />
        </div>

        <div className="mt-8">
          <h2 className="font-kai text-lg text-ink tracking-wider mb-3">错题回顾</h2>
          {wrongs.length === 0 ? (
            <p className="font-kai text-sm text-ink-faint">本轮全部正确 ✦</p>
          ) : (
            <div className="space-y-2">
              {wrongs.map((w, i) => (
                <div key={i} className="border border-ink-line rounded px-3 py-2 text-sm font-kai text-ink-soft">
                  第 {i + 1} 题 · 选择 {w.chosen === -1 ? "未答" : String.fromCharCode(65 + w.chosen)} · 用时 {Math.round(w.timeMs / 1000)}s
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3 mt-8">
          <button className="btn-primary" onClick={onRestart}>再来一轮</button>
          <a className="btn-ghost" href="/progress">查看进度</a>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="border border-ink-line rounded p-3 bg-paper-50">
      <div className="font-kai text-xs text-ink-faint">{label}</div>
      <div className="font-kai text-2xl text-ink data-num mt-1">{value}</div>
      <div className="font-kai text-xs text-ink-faint">{sub}</div>
    </div>
  );
}
