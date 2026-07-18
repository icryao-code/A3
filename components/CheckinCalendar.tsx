'use client';
import { useState } from 'react';
import { useApp } from '@/lib/store';

type Cell = { date: string } | null;

export default function CheckinCalendar() {
  const checkins = useApp((s) => s.checkins);
  const toggle = useApp((s) => s.toggleCheckin);
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });

  const daysInMonth = new Date(month.y, month.m + 1, 0).getDate();
  const firstWeekday = new Date(month.y, month.m, 1).getDay();
  const set = new Set(checkins.map((c) => c.date));

  const cells = [] as Cell[];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(month.m + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    cells.push({ date: month.y + '-' + mm + '-' + dd });
  }

  const monthLabel = month.y + '年' + (month.m + 1) + '月';

  return (
    <div className="paper-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="title-bar">
          <h2 className="font-kai text-xl text-ink tracking-wider">打卡日历</h2>
          <p className="text-xs text-ink-faint font-kai mt-1">{monthLabel}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost text-xs py-1 px-3" onClick={() => setMonth({ y: month.y, m: month.m - 1 })}>上月</button>
          <button className="btn-ghost text-xs py-1 px-3" onClick={() => setMonth({ y: month.y, m: month.m + 1 })}>下月</button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-2 text-center text-xs text-ink-faint font-kai mb-1">
        {['日','一','二','三','四','五','六'].map((d) => <div key={d}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {cells.map((c, i) => {
          if (!c) return <div key={i} />;
          const done = set.has(c.date);
          const isToday = c.date === new Date().toISOString().slice(0, 10);
          return (
            <button
              key={i}
              onClick={() => toggle(c.date)}
              className={'relative h-10 rounded border transition-all ' + (done ? 'border-seal-vermilion/40 bg-[rgba(196,112,74,0.06)]' : 'border-ink-line bg-paper-card hover:bg-[#fbf6ee]') + ' ' + (isToday ? 'ring-1 ring-seal' : '')}
            >
              <span className={'text-sm ' + (done ? 'text-seal-vermilion' : 'text-ink-soft')}>
                {Number(c.date.slice(-2))}
              </span>
              {done && (
                <span className="absolute -top-1 -right-1 seal-stamp text-[8px]">印</span>
              )}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-ink-faint font-kai mt-3">每日打卡，会在右上角盖上一枚朱红小方章。</p>
    </div>
  );
}
