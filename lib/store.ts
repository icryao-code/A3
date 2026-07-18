"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  SyncCode, CheckinRecord, PracticeRecord, ErrorItem,
  MaterialCard, VocabProgress, BadgeId, UserStats, QuestionModule,
} from "./types";
import { supabase, hasSupabase } from "./supabase";

interface AppState {
  hydrated: boolean;
  syncCode: SyncCode | null;

  // 数据
  checkins: CheckinRecord[];
  practices: PracticeRecord[];
  errors: ErrorItem[];
  materials: MaterialCard[];
  vocab: Record<number, VocabProgress>;

  // 设置
  setting_timed_default: boolean;
  setting_phone_input_mode: "choice" | "type";
  setting_offline: boolean;

  // 行动
  login: (code: string) => Promise<void>;
  logout: () => void;

  toggleCheckin: (date: string) => Promise<void>;
  isCheckedIn: (date: string) => boolean;
  addPractice: (r: PracticeRecord) => Promise<void>;
  addError: (e: Omit<ErrorItem, "id" | "created_at" | "review_count" | "next_review" | "mastered">) => Promise<void>;
  markErrorReviewed: (id: string, correct: boolean) => Promise<void>;
  addMaterial: (m: Omit<MaterialCard, "id" | "created_at">) => Promise<void>;
  deleteMaterial: (id: string) => Promise<void>;

  updateVocab: (idiom_id: number, correct: boolean) => Promise<void>;

  earnBadge: (id: BadgeId) => void;
  badges: BadgeId[];

  // 派生
  getStats: () => UserStats;
  getStreak: () => number;

  setSetting: <K extends keyof AppState>(k: K, v: AppState[K]) => void;
}

function today() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function uuid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// 简易间隔重复算法
function nextInterval(prev: VocabProgress | undefined, correct: boolean): { interval: number; ease: number; status: VocabProgress["status"]; streak: number } {
  const ease = prev?.ease ?? 2.5;
  const streak = prev?.correct_streak ?? 0;
  if (!correct) {
    return { interval: 1, ease: Math.max(1.3, ease - 0.2), status: "learning", streak: 0 };
  }
  const newStreak = streak + 1;
  const newEase = Math.min(3.0, ease + 0.05);
  let days: number;
  if (newStreak === 1) days = 1;
  else if (newStreak === 2) days = 3;
  else if (newStreak === 3) days = 7;
  else days = Math.round(30 * Math.pow(newEase, newStreak - 3));
  const status = newStreak >= 4 ? "mastered" : newStreak >= 2 ? "review" : "learning";
  return { interval: days, ease: newEase, status, streak: newStreak };
}

function addDays(date: string, n: number): string {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      syncCode: null,
      checkins: [],
      practices: [],
      errors: [],
      materials: [],
      vocab: {},
      setting_timed_default: false,
      setting_phone_input_mode: "choice",
      setting_offline: true,
      badges: [],

      async login(code) {
        const trimmed = code.trim();
        if (!trimmed) return;
        set({ syncCode: trimmed });
        if (hasSupabase && supabase) {
          try {
            await supabase.from("users").upsert({ code: trimmed });
            const [{ data: ck }, { data: pr }, { data: er }, { data: ma }, { data: vb }] = await Promise.all([
              supabase.from("checkins").select("*").eq("sync_code", trimmed),
              supabase.from("practices").select("*").eq("sync_code", trimmed),
              supabase.from("errors").select("*").eq("sync_code", trimmed),
              supabase.from("essay_materials").select("*").eq("sync_code", trimmed),
              supabase.from("vocab_progress").select("*").eq("sync_code", trimmed),
            ]);
            set({
              checkins: (ck || []).map((r: any) => ({ date: r.date, note: r.note })),
              practices: (pr || []).map((r: any) => ({
                date: r.date, module: r.module, count: r.count, correct: r.correct, time_sec: r.time,
              })),
              errors: er || [],
              materials: ma || [],
              vocab: Object.fromEntries((vb || []).map((r: any) => [r.idiom_id, r])),
            });
          } catch (e) {
            console.warn("Supabase login fallback to local:", e);
          }
        }
      },

      logout() {
        set({ syncCode: null });
      },

      async toggleCheckin(date) {
        const exists = get().checkins.find((c) => c.date === date);
        let next: CheckinRecord[];
        if (exists) {
          next = get().checkins.filter((c) => c.date !== date);
        } else {
          next = [...get().checkins, { date }];
          // 触发首打卡徽章
          if (get().checkins.length === 0 && !get().badges.includes("first_checkin")) {
            set({ badges: [...get().badges, "first_checkin"] });
          }
        }
        set({ checkins: next });
        if (hasSupabase && supabase && get().syncCode) {
          if (exists) await supabase.from("checkins").delete().eq("sync_code", get().syncCode!).eq("date", date);
          else await supabase.from("checkins").insert({ sync_code: get().syncCode!, date });
        }
      },

      isCheckedIn(date) {
        return get().checkins.some((c) => c.date === date);
      },

      async addPractice(r) {
        set({ practices: [...get().practices, r] });
        if (hasSupabase && supabase && get().syncCode) {
          await supabase.from("practices").insert({ sync_code: get().syncCode!, ...r, time: r.time_sec });
        }
      },

      async addError(e) {
        const item: ErrorItem = {
          id: uuid(),
          created_at: new Date().toISOString(),
          review_count: 0,
          next_review: today(),
          mastered: false,
          ...e,
        };
        set({ errors: [item, ...get().errors] });
        if (hasSupabase && supabase && get().syncCode) {
          await supabase.from("errors").insert({ sync_code: get().syncCode!, payload: item });
        }
      },

      async markErrorReviewed(id, correct) {
        const err = get().errors.find((x) => x.id === id);
        if (!err) return;
        const next = err.review_count + 1;
        const mastered = correct && next >= 3;
        const updated: ErrorItem = {
          ...err,
          review_count: next,
          next_review: addDays(today(), correct ? 3 : 1),
          mastered,
        };
        set({ errors: get().errors.map((x) => (x.id === id ? updated : x)) });
      },

      async addMaterial(m) {
        const card: MaterialCard = { id: uuid(), created_at: new Date().toISOString(), ...m };
        set({ materials: [card, ...get().materials] });
        if (hasSupabase && supabase && get().syncCode) {
          await supabase.from("essay_materials").insert({ sync_code: get().syncCode!, payload: card });
        }
      },

      async deleteMaterial(id) {
        set({ materials: get().materials.filter((m) => m.id !== id) });
      },

      async updateVocab(idiom_id, correct) {
        const prev = get().vocab[idiom_id];
        const result = nextInterval(prev, correct);
        const next: VocabProgress = {
          idiom_id,
          status: result.status,
          next_review: addDays(today(), result.interval),
          interval_days: result.interval,
          correct_streak: result.streak,
          ease: result.ease,
        };
        set({ vocab: { ...get().vocab, [idiom_id]: next } });
      },

      earnBadge(id) {
        if (!get().badges.includes(id)) set({ badges: [...get().badges, id] });
      },

      getStreak() {
        const dates = new Set(get().checkins.map((c) => c.date));
        let streak = 0;
        let d = new Date();
        while (dates.has(d.toISOString().slice(0, 10))) {
          streak++;
          d.setDate(d.getDate() - 1);
        }
        return streak;
      },

      getStats() {
        const s = get();
        const t = today();
        const streak = s.getStreak();
        const totalCheckin = s.checkins.length;
        const mastered = Object.values(s.vocab).filter((v) => v.status === "mastered").length;
        const total = s.practices.reduce((a, b) => a + b.count, 0);
        const correct = s.practices.reduce((a, b) => a + b.correct, 0);
        const todayPractices = s.practices.filter((p) => p.date === t);
        const todayDone = todayPractices.reduce((a, b) => a + b.correct, 0);
        const todayTotal = todayPractices.reduce((a, b) => a + b.count, 0);
        return {
          total_checkin_days: totalCheckin,
          streak_days: streak,
          week_completion: 0.82,
          today_tasks_done: todayDone,
          today_tasks_total: Math.max(todayTotal, 5),
          mastered_idioms: mastered,
          total_practice: total,
          total_correct: correct,
          materials_count: s.materials.length,
          errors_reviewed: s.errors.filter((e) => e.mastered).length,
        };
      },

      setSetting(k, v) {
        set({ [k]: v } as any);
      },
    }),
    {
      name: "guokao-2028",
      storage: createJSONStorage(() => (typeof window !== "undefined" ? localStorage : (undefined as any))),
      onRehydrateStorage: () => (state) => state && (state.hydrated = true),
    },
  ),
);
