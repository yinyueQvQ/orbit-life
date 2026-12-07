import { beijingDay } from "../shared/domain.mjs";
import ModuleArt, { type ModuleKind } from "./module-art";

const titles: Record<ModuleKind, string> = {
  habits: "近七天打卡",
  ledger: "本月收支分布",
  journal: "近七天手记",
  notes: "待办完成情况",
  focus: "近七天专注",
};

export function isModuleKind(page: string): page is ModuleKind {
  return Object.hasOwn(titles, page);
}

type Dated = { date: string };
type OverviewData = {
  checks?: Dated[];
  transactions?: (Dated & { amount: number; kind: string })[];
  journal?: Dated[];
  notes?: { done: boolean }[];
  focusSessions?: (Dated & { minutes: number; durationSeconds?: number })[];
};

function chartValues(kind: ModuleKind, data: OverviewData) {
  const today = beijingDay();
  if (kind === "ledger") {
    const month = today.slice(0, 7);
    const transactions = (data.transactions ?? []).filter(item => item.date.startsWith(month));
    return ["收入", "支出"].map((label, index) => ({
      label,
      value: transactions.reduce((sum, item) => sum + (item.kind === (index === 0 ? "income" : "expense") ? item.amount : 0), 0) / 100,
    }));
  }
  if (kind === "notes") {
    const notes = data.notes ?? [];
    const done = notes.filter(item => item.done).length;
    return [{ label: "待完成", value: notes.length - done }, { label: "已完成", value: done }];
  }

  const activity = new Map<string, number>();
  if (kind === "focus") {
    for (const item of data.focusSessions ?? []) {
      activity.set(item.date, (activity.get(item.date) ?? 0) + (item.durationSeconds ?? item.minutes * 60) / 60);
    }
  } else {
    for (const item of (kind === "habits" ? data.checks : data.journal) ?? []) {
      activity.set(item.date, (activity.get(item.date) ?? 0) + 1);
    }
  }
  const end = Date.parse(today + "T00:00:00Z");
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(end - (6 - index) * 86400000).toISOString().slice(0, 10);
    return { label: date.slice(5).replace("-", "/"), value: activity.get(date) ?? 0 };
  });
}

export function ModuleOverview({ kind, data, featured = false }: {
  kind: ModuleKind;
  data: OverviewData;
  featured?: boolean;
}) {
  const values = chartValues(kind, data);
  const max = Math.max(1, ...values.map(item => item.value));
  const unit = { habits: "次", ledger: "元", journal: "篇", notes: "项", focus: "分钟" }[kind];
  const format = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 });
  return (
    <section className={"module-overview" + (featured ? " module-overview--featured" : "")}
      aria-label={titles[kind]}>
      <ModuleArt kind={kind} />
      <div className="module-chart">
        <h3>{titles[kind]} <small>（{unit}）</small></h3>
        <ul className={values.length === 2 ? "module-chart-pair" : "module-chart-week"}>
          {values.map(({ label, value }) => (
            <li key={label}>
              <span className="module-chart-value">{format.format(value)}</span>
              <span className="module-chart-track" aria-hidden="true">
                <i style={{ "--module-ratio": value / max } as React.CSSProperties} />
              </span>
              <span className="module-chart-label">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
