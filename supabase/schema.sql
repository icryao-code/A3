-- 2028 国考备考助手 - Supabase Schema
-- 在 Supabase 控制台 SQL Editor 中运行

-- 启用扩展
create extension if not exists "uuid-ossp";

-- 1. 用户表（同步码）
create table if not exists users (
  code text primary key,
  created_at timestamptz default now()
);

-- 2. 打卡记录
create table if not exists checkins (
  id bigserial primary key,
  sync_code text not null,
  date date not null,
  note text,
  created_at timestamptz default now(),
  unique(sync_code, date)
);
create index if not exists idx_checkins_sync on checkins(sync_code, date desc);

-- 3. 刷题记录
create table if not exists practices (
  id bigserial primary key,
  sync_code text not null,
  date date not null,
  module text not null,
  count int not null,
  correct int not null,
  time int,
  created_at timestamptz default now()
);
create index if not exists idx_practices_sync on practices(sync_code, date desc);

-- 4. 错题库（用 jsonb 存完整对象）
create table if not exists errors (
  id bigserial primary key,
  sync_code text not null,
  payload jsonb not null,
  created_at timestamptz default now()
);
create index if not exists idx_errors_sync on errors(sync_code, created_at desc);
create index if not exists idx_errors_payload on errors using gin (payload);

-- 5. 申论素材卡
create table if not exists essay_materials (
  id bigserial primary key,
  sync_code text not null,
  payload jsonb not null,
  created_at timestamptz default now()
);
create index if not exists idx_materials_sync on essay_materials(sync_code, created_at desc);

-- 6. 词库进度
create table if not exists vocab_progress (
  id bigserial primary key,
  sync_code text not null,
  idiom_id int not null,
  status text not null,
  next_review date,
  interval_days int,
  correct_streak int,
  ease real,
  updated_at timestamptz default now(),
  unique(sync_code, idiom_id)
);
create index if not exists idx_vocab_sync on vocab_progress(sync_code);

-- 7. 错题复刷记录
create table if not exists error_reviews (
  id bigserial primary key,
  sync_code text not null,
  error_id text not null,
  correct boolean not null,
  reviewed_at timestamptz default now()
);
create index if not exists idx_error_reviews_sync on error_reviews(sync_code);

-- 8. （可选）成语题库表（如果想把题库放到云端）
create table if not exists idioms (
  id serial primary key,
  idiom text not null,
  pinyin text not null,
  meaning text not null,
  example text,
  trap text,
  frequency int default 1,
  category text,
  options jsonb
);

-- 9. （可选）填空题题库
create table if not exists fill_blank_questions (
  id serial primary key,
  sentence text not null,
  options jsonb not null,
  correct_index int not null,
  difficulty int default 1,
  module text not null,
  explanation text,
  source text
);

-- 10. （可选）阅读题题库
create table if not exists reading_questions (
  id serial primary key,
  passage text not null,
  question text not null,
  options jsonb not null,
  correct_index int not null,
  difficulty int default 1,
  explanation text,
  source text
);

-- RLS 策略：开启行级安全，但允许通过 service role 绕过
alter table users enable row level security;
alter table checkins enable row level security;
alter table practices enable row level security;
alter table errors enable row level security;
alter table essay_materials enable row level security;
alter table vocab_progress enable row level security;
alter table error_reviews enable row level security;

-- 注意：如果你使用 anon key 访问，建议关闭 RLS 或配置自定义策略。
-- 本应用使用 service role 写入（绕过 RLS），用户端用 anon key 只读自己的 sync_code 行。
-- 最简方案：直接 disable RLS：
alter table users disable row level security;
alter table checkins disable row level security;
alter table practices disable row level security;
alter table errors disable row level security;
alter table essay_materials disable row level security;
alter table vocab_progress disable row level security;
alter table error_reviews disable row level security;
alter table idioms disable row level security;
alter table fill_blank_questions disable row level security;
alter table reading_questions disable row level security;
