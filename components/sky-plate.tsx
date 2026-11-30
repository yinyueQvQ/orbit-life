const NODES = [
  { id: "today", label: "今日", x: 48, y: 48 },
  { id: "habits", label: "习惯", x: 23, y: 25 },
  { id: "ledger", label: "收支", x: 72, y: 21 },
  { id: "journal", label: "随心记", x: 78, y: 64 },
  { id: "notes", label: "待办", x: 29, y: 74 },
];

export default function SkyPlate({ onNav }: { onNav: (page: string) => void }) {
  return (
    <figure className="alm-plate sky-plate" aria-label="今日星图">
      <div className="sky-plate-map">
        <img src="/orbit-art/sky.webp" alt="" fetchPriority="high" />
        {NODES.map(node => (
          <button type="button" className="sky-map-node" key={node.id}
            style={{ left: node.x + "%", top: node.y + "%" }}
            onClick={() => onNav(node.id)}>
            {node.label}
          </button>
        ))}
      </div>
      <figcaption>今日星图 · 点选栏目</figcaption>
    </figure>
  );
}
