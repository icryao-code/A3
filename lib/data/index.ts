import type { Idiom } from "../types";
import { IDIOMS as P1 } from "./idioms-part1";
import { IDIOMS_PART2 as P2 } from "./idioms-part2";
import { IDIOMS_PART3 as P3 } from "./idioms-part3";
import { IDIOMS_PART4 as P4 } from "./idioms-part4";
import { IDIOMS_PART5 as P5 } from "./idioms-part5";
import { IDIOMS_PART6 as P6 } from "./idioms-part6";

export const ALL_IDIOMS: Idiom[] = [...P1, ...P2, ...P3, ...P4, ...P5, ...P6];

export const IDIOMS_BY_CATEGORY: Record<string, Idiom[]> = ALL_IDIOMS.reduce(
  (acc, x) => {
    (acc[x.category] = acc[x.category] || []).push(x);
    return acc;
  },
  {} as Record<string, Idiom[]>,
);

export function getIdiom(id: number) {
  return ALL_IDIOMS.find((x) => x.id === id);
}

// 工具：抽取指定数量、含可选的分类筛选
export function pickIdioms(n: number, categories?: string[]): Idiom[] {
  const pool = categories && categories.length ? ALL_IDIOMS.filter((x) => categories.includes(x.category)) : ALL_IDIOMS;
  const out: Idiom[] = [];
  const used = new Set<number>();
  const take = Math.min(n, pool.length);
  while (out.length < take) {
    const i = Math.floor(Math.random() * pool.length);
    if (used.has(pool[i].id)) continue;
    used.add(pool[i].id);
    out.push(pool[i]);
  }
  return out;
}

// 工具：从候选池里为某道题目生成 4 个选项（正确项 + 3 干扰）
export function buildOptions(correct: Idiom): string[] {
  const distractors: Idiom[] = [];
  const pool = ALL_IDIOMS.filter((x) => x.id !== correct.id);
  while (distractors.length < 3) {
    const i = Math.floor(Math.random() * pool.length);
    if (!distractors.find((d) => d.id === pool[i].id)) distractors.push(pool[i]);
  }
  const opts = [correct.idiom, ...distractors.map((d) => d.idiom)];
  // 洗牌
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  return opts;
}
