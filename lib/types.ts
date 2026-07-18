// 全局类型定义
export type SyncCode = string;

export type IdiomCategory =
  | "高频必考"
  | "易混辨析"
  | "褒贬误用"
  | "固定搭配"
  | "常考近义"
  | "生僻但出现过";

export interface Idiom {
  id: number;
  idiom: string;
  pinyin: string;
  meaning: string;
  example?: string;
  trap?: string;       // 易错点
  frequency: number;    // 真题出现频率 1-5
  category: IdiomCategory;
  options?: string[];   // 测试用干扰项
}

export type QuestionModule = "成语填空" | "逻辑填空" | "阅读理解" | "数量关系" | "资料分析" | "判断推理" | "常识判断" | "申论";

export interface FillBlankQuestion {
  id: number;
  sentence: string;
  options: string[];
  correct_index: number;
  difficulty: number;
  module: QuestionModule;
  explanation: string;
  source?: string;
}

export interface ReadingQuestion {
  id: number;
  passage: string;
  question: string;
  options: string[];
  correct_index: number;
  difficulty: number;
  explanation: string;
  source?: string;
}

// 用户学习记录
export interface CheckinRecord {
  date: string;        // YYYY-MM-DD
  note?: string;
}

export interface PracticeRecord {
  date: string;        // YYYY-MM-DD
  module: QuestionModule;
  count: number;
  correct: number;
  time_sec: number;
}

export interface ErrorItem {
  id: string;
  created_at: string;
  question_type: "idiom" | "fill_blank" | "reading";
  question_id: number;
  question_text: string;
  options: string[];
  correct_index: number;
  user_index: number;
  explanation?: string;
  review_count: number;
  next_review: string;
  mastered: boolean;
}

export type MaterialTopic =
  | "基层治理"
  | "科技创新"
  | "乡村振兴"
  | "营商环境"
  | "民生保障"
  | "生态文明"
  | "文化自信"
  | "人才培养"
  | "对外开放"
  | "数字经济"
  | "区域协调"
  | "应急管理";

export interface MaterialCard {
  id: string;
  created_at: string;
  topic: MaterialTopic;
  title: string;
  problem: string;
  reason: string;
  solution: string;
  case_study?: string;
  expressions: string;        // 可用表达（短句）
  use_position: ("对策题" | "应用文" | "作文")[];
  source?: string;
}

export interface VocabProgress {
  idiom_id: number;
  status: "new" | "learning" | "review" | "mastered";
  next_review: string;        // YYYY-MM-DD
  interval_days: number;      // 当前间隔
  correct_streak: number;
  ease: number;               // 简易间隔重复系数
}

export type BadgeId =
  | "first_checkin"
  | "week_streak"
  | "three_weeks"
  | "hundred_days"
  | "idiom_hundred"
  | "practice_3000"
  | "error_redo_100"
  | "materials_20";

export interface BadgeDef {
  id: BadgeId;
  title: string;
  desc: string;
  icon: string;       // 单字符，用于印章
  condition: (s: UserStats) => boolean;
}

export interface UserStats {
  total_checkin_days: number;
  streak_days: number;
  week_completion: number;     // 0-1
  today_tasks_done: number;
  today_tasks_total: number;
  mastered_idioms: number;
  total_practice: number;
  total_correct: number;
  materials_count: number;
  errors_reviewed: number;
}
