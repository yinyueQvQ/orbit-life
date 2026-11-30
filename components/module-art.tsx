export type ModuleKind = "habits" | "ledger" | "journal" | "notes" | "focus";

export default function ModuleArt({ kind }: { kind: ModuleKind }) {
  return <div className={"alm-module__art art--" + kind} aria-hidden="true">
    <img src={`/orbit-art/${kind}.webp`} alt="" loading="lazy" decoding="async" />
  </div>;
}
