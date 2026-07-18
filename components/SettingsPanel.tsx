"use client";
import { useApp } from "@/lib/store";
import { hasSupabase } from "@/lib/supabase";
import { useState } from "react";

export default function SettingsPanel() {
  const sync = useApp((s) => s.syncCode);
  const login = useApp((s) => s.login);
  const logout = useApp((s) => s.logout);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function doLogin() {
    if (!code.trim()) return;
    setBusy(true);
    setMsg("登录中…");
    await login(code.trim());
    setBusy(false);
    setMsg("✓ 已同步");
    setTimeout(() => setMsg(""), 1500);
  }

  function exportData() {
    const data = {
      checkins: useApp.getState().checkins,
      practices: useApp.getState().practices,
      errors: useApp.getState().errors,
      materials: useApp.getState().materials,
      vocab: useApp.getState().vocab,
      exported_at: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `guokao-2028-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importData(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result as string);
        useApp.setState({
          checkins: data.checkins || [],
          practices: data.practices || [],
          errors: data.errors || [],
          materials: data.materials || [],
          vocab: data.vocab || {},
        });
        setMsg("✓ 导入成功");
        setTimeout(() => setMsg(""), 1500);
      } catch {
        setMsg("✗ 文件格式错误");
      }
    };
    r.readAsText(file);
  }

  function clearAll() {
    if (!confirm("确定要清空所有本地数据吗？此操作不可恢复（已同步到云端的不影响）。")) return;
    useApp.setState({
      checkins: [], practices: [], errors: [], materials: [], vocab: {}, badges: [],
    });
    setMsg("✓ 已清空");
    setTimeout(() => setMsg(""), 1500);
  }

  return (
    <div className="px-4 md:px-8 py-6 max-w-3xl mx-auto">
      <div className="title-bar mb-5">
        <h1 className="font-kai text-2xl text-ink tracking-title">同步 · 设置</h1>
        <p className="text-xs text-ink-faint font-kai mt-1">所有数据保存在本地浏览器，云端同步可选</p>
      </div>

      <div className="paper-card p-5 mb-5">
        <h2 className="font-kai text-lg text-ink tracking-wider mb-3">同步码登录</h2>
        <p className="font-kai text-sm text-ink-soft mb-3 leading-relaxed">
          设置一个 8 位以上字母数字组合作为同步码。同一同步码在不同设备登录即可同步数据。
        </p>
        <div className="flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="输入同步码"
            className="input-paper flex-1"
          />
          <button className="btn-primary" disabled={busy || !code} onClick={doLogin}>
            {busy ? "登录中…" : "登录"}
          </button>
        </div>
        {sync && (
          <div className="mt-4 flex items-center gap-3">
            <span className="seal-stamp text-[10px]">已登录</span>
            <code className="text-sm tracking-wider font-mono">{sync}</code>
            <button className="text-xs text-seal-vermilion font-kai ml-auto" onClick={logout}>退出</button>
          </div>
        )}
        <p className="mt-3 text-xs text-ink-faint font-kai">
          {hasSupabase ? "✓ 已检测到 Supabase 配置，云端同步可用" : "○ 未配置 Supabase，当前仅本地保存"}
        </p>
      </div>

      <div className="paper-card p-5 mb-5">
        <h2 className="font-kai text-lg text-ink tracking-wider mb-3">数据备份</h2>
        <p className="font-kai text-sm text-ink-soft mb-3 leading-relaxed">
          建议每周导出一次 JSON 备份，保存在网盘或邮箱中。
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={exportData}>导出 JSON</button>
          <label className="btn-ghost cursor-pointer">
            导入 JSON
            <input type="file" accept=".json" className="hidden" onChange={importData} />
          </label>
          <button className="btn-ghost text-seal-vermilion" onClick={clearAll}>清空本地</button>
        </div>
        {msg && <p className="mt-3 text-sm font-kai text-ink-soft">{msg}</p>}
      </div>

      <div className="paper-card p-5">
        <h2 className="font-kai text-lg text-ink tracking-wider mb-3">关于</h2>
        <ul className="font-kai text-sm text-ink-soft space-y-2 leading-loose">
          <li>· 数据本地存储在浏览器 localStorage，即使不登录也能使用</li>
          <li>· 配置 Supabase 后可启用云端同步</li>
          <li>· 题库 / 词库已经预置 500+ 高频成语与 100+ 真题</li>
          <li>· 间隔重复算法自动安排复习，1d / 3d / 7d / 30d</li>
        </ul>
      </div>
    </div>
  );
}
