export const habitTimerChoices = [
 { seconds: 0, label: '正计时' },
 { seconds: 1800, label: '30 分钟' },
 { seconds: 3600, label: '1 小时' },
];
export const maxHabitTimerMinutes = 24 * 60;

export function readHabitTimer(key) {
 try {
  const timer = JSON.parse(localStorage.getItem(key) || 'null');
  if (timer && typeof timer.habitId === 'string' && typeof timer.date === 'string' &&
      Number.isFinite(timer.startedAt) && Number.isInteger(timer.target) &&
      timer.target >= 0 && timer.target <= maxHabitTimerMinutes * 60 && timer.target % 60 === 0) {
   return timer;
  }
 } catch {}
 return null;
}

export function habitTimerProgress(timer, now) {
 const elapsed = Math.floor(Math.max(0, (timer.pausedAt ?? timer.endedAt ?? now) - timer.startedAt) / 1000);
 return {
  elapsed: timer.target ? Math.min(elapsed, timer.target) : elapsed,
  display: timer.target ? Math.max(0, timer.target - elapsed) : elapsed,
  ready: elapsed >= (timer.target || 1),
 };
}

export function formatHabitTime(seconds) {
 const hours = Math.floor(seconds / 3600);
 const minutes = String(Math.floor(seconds / 60) % 60).padStart(2, '0');
 const rest = String(seconds % 60).padStart(2, '0');
 return hours ? `${String(hours).padStart(2, '0')}:${minutes}:${rest}` : `${minutes}:${rest}`;
}
