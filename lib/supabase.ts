import { createClient } from "@supabase/supabase-js";

// 客户端默认读取 NEXT_PUBLIC_SUPABASE_*，缺失时返回 null 以便走本地 localStorage 模式
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const hasSupabase = Boolean(url && anon);

export const supabase = hasSupabase ? createClient(url, anon) : null;

// 服务器端操作（service role key），仅在 API 路由使用
export function serverClient() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}
