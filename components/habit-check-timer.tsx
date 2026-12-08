"use client";

import { useEffect, useRef, useState } from "react";
import DialogLayer from "./dialog-layer";
import { Check, Timer, X } from "lucide-react";
import { api } from "../client/api.mjs";
import { formatHabitTime, habitTimerChoices, habitTimerProgress, maxHabitTimerMinutes, readHabitTimer } from "../client/habit-timer.mjs";
import { beijingDay } from "../shared/domain.mjs";

type Habit = { id: string; name: string; archived?: boolean };
type Session = { habitId: string; date: string; target: number; startedAt: number; pausedAt?: number; endedAt?: number; requestId?: string; timerSessionId?: string };

export default function HabitCheckTimer({ accountKey, habits, selected, onSelect, onChange }: {
  accountKey: string;
  habits: Habit[];
  selected: Habit | null;
  onSelect: (habit: Habit | null) => void;
  onChange: () => Promise<void>;
}) {
  const storageKey = "orbit.habit-timer." + accountKey;
  const [session, setSession] = useState<Session | null>(() => readHabitTimer(storageKey));
  const [choice, setChoice] = useState<number | "custom">(0);
  const [minutes, setMinutes] = useState("");
  const [now, setNow] = useState(Date.now);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const writing = useRef(false);
  const closeButton = useRef<HTMLButtonElement>(null);
  const activeHabit = habits.find(habit => habit.id === session?.habitId && !habit.archived);
  const progress = session ? habitTimerProgress(session, now) : null;
  const running = Boolean(session && session.pausedAt === undefined && session.endedAt === undefined);

  useEffect(() => {
    if (!selected) return;
    const previous = document.activeElement;
    closeButton.current?.focus({ preventScroll: true });
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !writing.current) onSelect(null);
    }
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("keydown", escape);
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    };
  }, [selected, onSelect]);

  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    const clock = window.setInterval(tick, 250);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(clock);
      window.removeEventListener("focus", tick);
    };
  }, [running]);

  function persist(next: Session | null) {
    setSession(next);
    try {
      if (next) localStorage.setItem(storageKey, JSON.stringify(next));
      else localStorage.removeItem(storageKey);
    } catch {}
  }

  function begin() {
    if (!selected || session) return;
    const customMinutes = Number(minutes);
    if (choice === "custom" && (!Number.isInteger(customMinutes) || customMinutes < 1 || customMinutes > maxHabitTimerMinutes)) {
      setError("请输入 1 到 " + maxHabitTimerMinutes + " 分钟的整数。");
      return;
    }
    const startedAt = Date.now();
    setNow(startedAt);
    setError("");
    setStatus("");
    persist({ habitId: selected.id, date: beijingDay(), target: choice === "custom" ? customMinutes * 60 : choice, startedAt });
  }

  function togglePause() {
    if (!session || session.endedAt !== undefined || writing.current) return;
    const at = Date.now();
    setNow(at);
    if (session.pausedAt === undefined) {
      persist({ ...session, pausedAt: at });
    } else {
      const { pausedAt, ...paused } = session;
      persist({ ...paused, startedAt: paused.startedAt + Math.max(0, at - pausedAt) });
    }
  }

  async function finish() {
    if (!session || !activeHabit || writing.current) return;
    const endedAt = session.endedAt ?? Date.now();
    const { ready, elapsed } = habitTimerProgress(session, endedAt);
    if (!ready) return;
    writing.current = true;
    setSaving(true);
    setError("");
    try {
      const requestId = session.requestId ?? crypto.randomUUID();
      const timerSessionId = session.timerSessionId ?? (session.requestId ? undefined : requestId);
      const stopped = { ...session, endedAt, requestId, timerSessionId };
      persist(stopped);
      await api("/api/life", {
        action: "check", id: stopped.habitId, date: stopped.date, done: true,
        durationSeconds: elapsed, timerSessionId: stopped.timerSessionId, _requestId: stopped.requestId,
      });
      persist(null);
      setStatus(activeHabit.name + "已打卡，计时 " + formatHabitTime(elapsed));
      await onChange();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "打卡未保存，请重试。");
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }

  return <>
    {!selected && session && activeHabit && (
      <button type="button" className="alm-btn habit-timer-resume" onClick={() => onSelect(activeHabit)}>
        <Timer size={17} /> {activeHabit.name} · {session.endedAt ? "待保存" : (session.pausedAt === undefined ? "" : "已暂停 · ") + formatHabitTime(progress!.display)}
      </button>
    )}
    {!selected && <span className="habit-timer-status" role="status">{status}</span>}
    {selected && (
      <DialogLayer className="habit-timer-overlay" onClick={() => !saving && onSelect(null)}>
        <section className="v2-dialog habit-timer" role="dialog" aria-modal="true" aria-labelledby="habit-timer-title" onClick={event => event.stopPropagation()}>
          <button ref={closeButton} type="button" className="v2-icon dialog-close" disabled={saving} aria-label="关闭计时面板" onClick={() => onSelect(null)}><X size={20} /></button>
          <div className="habit-timer-body">
            <h2 id="habit-timer-title">{activeHabit?.name ?? selected.name}</h2>
            {session && progress ? <>
                <p className="v2-muted">{!activeHabit ? "该习惯已不可用。" : session.endedAt ? "计时已结束，可以重新保存打卡。" : session.pausedAt !== undefined ? "计时已暂停" : session.target ? (progress.ready ? "倒计时已结束，点下方按钮完成打卡。" : "倒计时结束后，可以手动完成打卡。") : "正计时进行中"}</p>
                <div className="habit-timer-clock" role="timer" aria-label={session.target ? "剩余时间" : "已用时间"}>{formatHabitTime(progress.display)}</div>
                {session.date !== beijingDay() && <p className="v2-muted">本次将记入 {session.date}。</p>}
            </> : <form id="habit-timer-form" className="v2-form" onSubmit={event => { event.preventDefault(); begin(); }}>
                <div className="habit-timer-choices" role="group" aria-label="计时方式">
                  {habitTimerChoices.map(item => <button type="button" key={item.seconds} className="v2-secondary" aria-pressed={choice === item.seconds} onClick={() => { setChoice(item.seconds); setError(""); }}>{item.label}</button>)}
                  <button type="button" className="v2-secondary" aria-pressed={choice === "custom"} onClick={() => { setChoice("custom"); setError(""); }}>自定义</button>
                </div>
                {choice === "custom" && (
                  <label>倒计时（分钟）<input type="number" inputMode="numeric" min={1} max={maxHabitTimerMinutes} step={1} required value={minutes} onChange={event => setMinutes(event.target.value)} /></label>
                )}
            </form>}
            {status && <p className="habit-timer-status" role="status">{status}</p>}
            {error && <p className="v2-error" role="alert">{error}</p>}
          </div>
          <div className="dialog-buttons habit-timer-actions">
            {session && progress ? <>
              {!session.endedAt && activeHabit && (!session.target || !progress.ready) && (
                <button type="button" className="v2-secondary" disabled={saving} onClick={togglePause}>
                  {session.pausedAt === undefined ? "暂停计时" : "继续计时"}
                </button>
              )}
              <button type="button" className="v2-secondary" disabled={saving} onClick={() => { persist(null); setError(""); onSelect(null); }}>取消本次计时</button>
              <button type="button" className="v2-primary" disabled={saving || !progress.ready || !activeHabit} onClick={() => void finish()}>
                <Check size={17} /> {saving ? "正在保存…" : session.endedAt ? "重试打卡" : "结束并打卡"}
              </button>
            </> : <button type="submit" form="habit-timer-form" className="v2-primary full"><Timer size={17} /> {status ? "再计一轮" : "开始计时"}</button>}
          </div>
        </section>
      </DialogLayer>
    )}
  </>;
}
