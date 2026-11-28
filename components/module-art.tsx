"use client";

function HabitsArt() {
  return (
    <svg viewBox="0 0 360 120" role="presentation">
      <defs>
        <radialGradient id="ha-planet" cx="34%" cy="28%" r="78%">
          <stop offset="0" stopColor="#f2fbff" />
          <stop offset=".3" stopColor="#9fd0ff" />
          <stop offset=".62" stopColor="#4e79e8" />
          <stop offset="1" stopColor="#101a45" />
        </radialGradient>
        <radialGradient id="ha-glow">
          <stop offset="0" stopColor="#6e9aff" stopOpacity=".34" />
          <stop offset="1" stopColor="#6e9aff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ha-arc" x1="0" x2="1">
          <stop offset="0" stopColor="#9d78ff" stopOpacity=".15" />
          <stop offset=".45" stopColor="#d3a46c" stopOpacity=".9" />
          <stop offset="1" stopColor="#8db4ff" stopOpacity=".2" />
        </linearGradient>
        <filter id="ha-soft"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <ellipse cx="180" cy="64" rx="150" ry="39" fill="none" stroke="#9db8ff" strokeOpacity=".22" strokeDasharray="2 7" transform="rotate(-7 180 64)" />
      <ellipse cx="180" cy="64" rx="125" ry="31" fill="none" stroke="#d3a46c" strokeOpacity=".2" transform="rotate(19 180 64)" />
      <circle cx="180" cy="64" r="72" fill="url(#ha-glow)" filter="url(#ha-soft)" />
      <path d="M32 78C88 24 142 18 192 36s88 18 136-4" fill="none" stroke="url(#ha-arc)" strokeWidth="1.2" />
      <circle cx="180" cy="64" r="20" fill="url(#ha-planet)" />
      <ellipse cx="180" cy="64" rx="37" ry="8.5" fill="none" stroke="#d3a46c" strokeOpacity=".85" transform="rotate(-16 180 64)" />
      <g className="art-spin" style={{ transformOrigin: "180px 64px" }}>
        {[
          [46, 58, 3.2, "#d3a46c"], [77, 30, 2.2, "#bcd3ff"], [118, 22, 3.6, "#d3a46c"],
          [180, 15, 2.4, "#eaf3ff"], [241, 24, 3.2, "#d3a46c"], [279, 34, 2.1, "#bcd3ff"],
          [319, 56, 3.4, "#d3a46c"],
        ].map(([x, y, r, c], i) => (
          <g key={i}>
            <circle cx={x as number} cy={y as number} r={(r as number) * 3.2} fill={c as string} opacity=".08" />
            <circle cx={x as number} cy={y as number} r={r as number} fill={c as string} />
            <circle cx={x as number} cy={y as number} r={(r as number) + 4} fill="none" stroke={c as string} strokeOpacity=".22" />
          </g>
        ))}
      </g>
      <g fill="#dfe9ff">
        <circle cx="32" cy="24" r="1.2" opacity=".7" />
        <circle cx="330" cy="82" r="1.4" opacity=".8" />
        <circle cx="93" cy="96" r="1" opacity=".5" />
        <circle cx="265" cy="102" r="1.1" opacity=".55" />
        <circle cx="346" cy="30" r=".9" opacity=".45" />
      </g>
    </svg>
  );
}

function LedgerArt() {
  return (
    <svg viewBox="0 0 360 120" role="presentation">
      <defs>
        <linearGradient id="la-tail" x1="0" x2="1">
          <stop offset="0" stopColor="#d3a46c" stopOpacity="0" />
          <stop offset=".55" stopColor="#e7b97f" stopOpacity=".45" />
          <stop offset="1" stopColor="#fff0d4" stopOpacity=".8" />
        </linearGradient>
        <radialGradient id="la-planet" cx="32%" cy="28%" r="80%">
          <stop offset="0" stopColor="#fff3d6" />
          <stop offset=".36" stopColor="#e0ad72" />
          <stop offset=".72" stopColor="#7e5e9e" />
          <stop offset="1" stopColor="#161a42" />
        </radialGradient>
        <radialGradient id="la-dot">
          <stop offset="0" stopColor="#ffe6b5" />
          <stop offset="1" stopColor="#e0a562" stopOpacity=".1" />
        </radialGradient>
        <linearGradient id="la-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d3a46c" stopOpacity=".22" />
          <stop offset="1" stopColor="#d3a46c" stopOpacity="0" />
        </linearGradient>
        <filter id="la-glow"><feGaussianBlur stdDeviation="7" /></filter>
      </defs>
      <g opacity=".25" stroke="#a9c2ff" strokeWidth=".6">
        {[30, 70, 110].map((y) => <line key={y} x1="22" x2="338" y1={y} y2={y} />)}
        {[80, 145, 210, 275].map((x) => <line key={x} x1={x} x2={x} y1="18" y2="104" />)}
      </g>
      <path d="M26 92C74 88 103 68 140 70s52 12 79-2 45-30 76-34v44c-35 2-62 22-96 26s-54-8-82-4-47 10-91 8Z" fill="url(#la-area)" />
      <path d="M26 92C74 88 103 68 140 70s52 12 79-2 45-30 76-34" fill="none" stroke="url(#la-tail)" strokeWidth="1.6" />
      <path d="M26 92C74 88 103 68 140 70s52 12 79-2 45-30 76-34" fill="none" stroke="#e7c296" strokeOpacity=".55" strokeWidth=".6" strokeDasharray="2 5" />
      <circle cx="281" cy="46" r="34" fill="#e0a562" opacity=".12" filter="url(#la-glow)" />
      <circle cx="281" cy="46" r="21" fill="url(#la-planet)" />
      <ellipse cx="281" cy="46" rx="41" ry="9" fill="none" stroke="#d3a46c" strokeOpacity=".7" transform="rotate(-14 281 46)" />
      <circle cx="330" cy="24" r="3" fill="url(#la-dot)" />
      <circle cx="91" cy="36" r="2.2" fill="#f0c996" />
      <circle cx="121" cy="29" r="1.2" fill="#cfe0ff" opacity=".7" />
      <g fill="#d3a46c">
        {[138, 177, 216, 255].map((x, i) => <rect key={x} x={x} y={82 - i * 5} width="3" height={10 + i * 5} rx="1" opacity={0.34 + i * 0.14} />)}
      </g>
      <g fill="#dfe9ff">
        <circle cx="46" cy="20" r="1.1" opacity=".55" />
        <circle cx="330" cy="92" r="1.4" opacity=".6" />
        <circle cx="205" cy="16" r=".9" opacity=".5" />
        <circle cx="316" cy="66" r=".8" opacity=".45" />
      </g>
    </svg>
  );
}

function JournalArt() {
  return (
    <svg viewBox="0 0 360 120" role="presentation">
      <defs>
        <radialGradient id="ja-petal-a" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#ffd9e6" stopOpacity=".8" />
          <stop offset=".45" stopColor="#c383d9" stopOpacity=".45" />
          <stop offset="1" stopColor="#3b2b88" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ja-petal-b" cx="50%" cy="40%" r="70%">
          <stop offset="0" stopColor="#cfe1ff" stopOpacity=".65" />
          <stop offset=".55" stopColor="#6f8fe8" stopOpacity=".3" />
          <stop offset="1" stopColor="#18235c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ja-core">
          <stop offset="0" stopColor="#fff6e8" />
          <stop offset=".4" stopColor="#f0c996" />
          <stop offset="1" stopColor="#d3a46c" stopOpacity="0" />
        </radialGradient>
        <filter id="ja-blur"><feGaussianBlur stdDeviation="8" /></filter>
      </defs>
      <g transform="translate(180 62)" filter="url(#ja-blur)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
          <ellipse key={a} cx="0" cy="-28" rx="26" ry="54" fill={i % 2 ? "url(#ja-petal-a)" : "url(#ja-petal-b)"} transform={`rotate(${a})`} opacity=".9" />
        ))}
        <ellipse cx="0" cy="0" rx="58" ry="58" fill="#7d6ad8" opacity=".1" />
      </g>
      <circle cx="180" cy="62" r="34" fill="url(#ja-core)" />
      <circle cx="180" cy="62" r="4.5" fill="#fff8ea" />
      <path d="M180 62c18-28 38-38 58-34-10 18-28 30-58 34Z" fill="none" stroke="#f5e6d0" strokeOpacity=".8" strokeWidth="1" />
      <path d="M180 62c8 4 16 12 20 22" fill="none" stroke="#d3a46c" strokeOpacity=".7" strokeWidth=".8" />
      <g className="art-twinkle" fill="#f4f7ff">
        <circle cx="66" cy="30" r="1.6" /><circle cx="300" cy="24" r="1.2" />
        <circle cx="320" cy="86" r="1.7" /><circle cx="48" cy="92" r="1.2" />
        <circle cx="258" cy="100" r="1" /><circle cx="104" cy="102" r=".9" />
      </g>
      <path d="M44 72c24-2 44 2 62 12M252 34c18 2 32 8 44 18" fill="none" stroke="#bcd3ff" strokeOpacity=".18" strokeDasharray="1 6" />
    </svg>
  );
}

function NotesArt() {
  return (
    <svg viewBox="0 0 360 120" role="presentation">
      <defs>
        <linearGradient id="na-line" x1="0" x2="1">
          <stop offset="0" stopColor="#a7c4ff" stopOpacity=".15" />
          <stop offset=".5" stopColor="#d3a46c" stopOpacity=".75" />
          <stop offset="1" stopColor="#bcd3ff" stopOpacity=".2" />
        </linearGradient>
        <radialGradient id="na-star">
          <stop offset="0" stopColor="#fff7e9" />
          <stop offset=".35" stopColor="#f0c996" />
          <stop offset="1" stopColor="#d3a46c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="na-note" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#cbd9ff" stopOpacity=".19" />
          <stop offset="1" stopColor="#7f8ec9" stopOpacity=".02" />
        </linearGradient>
        <filter id="na-soft"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      <path d="M42 82 92 42 146 66 202 28 258 55" fill="none" stroke="url(#na-line)" strokeWidth=".9" strokeDasharray="2 5" />
      <g fill="url(#na-star)">
        {[[42, 82, 6], [92, 42, 9], [146, 66, 5], [202, 28, 8], [258, 55, 4]].map(([x, y, r], i) => (
          <circle key={i} cx={x as number} cy={y as number} r={r as number} opacity=".85" />
        ))}
      </g>
      <g fill="#fff8ea">
        {[[42, 82], [92, 42], [146, 66], [202, 28], [258, 55]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.8" />
        ))}
      </g>
      <g transform="translate(214 62)">
        <rect x="0" y="0" width="104" height="44" rx="3" fill="url(#na-note)" stroke="#cbd9ff" strokeOpacity=".24" />
        <line x1="10" y1="13" x2="72" y2="13" stroke="#dce7ff" strokeOpacity=".4" />
        <line x1="10" y1="23" x2="86" y2="23" stroke="#dce7ff" strokeOpacity=".25" />
        <line x1="10" y1="33" x2="58" y2="33" stroke="#dce7ff" strokeOpacity=".2" />
        <circle cx="92" cy="10" r="3" fill="#d3a46c" opacity=".9" />
      </g>
      <path d="M286 88a19 19 0 1 1 12 14 15 15 0 0 0-12-14Z" fill="#d3a46c" opacity=".5" filter="url(#na-soft)" />
      <g fill="#dce8ff">
        <circle cx="32" cy="30" r="1" opacity=".5" /><circle cx="330" cy="34" r="1.3" opacity=".6" />
        <circle cx="318" cy="100" r="1" opacity=".4" /><circle cx="66" cy="106" r="1.2" opacity=".5" />
      </g>
    </svg>
  );
}

function FocusArt() {
  return (
    <svg viewBox="0 0 360 120" role="presentation">
      <defs>
        <radialGradient id="fa-sun" cx="36%" cy="32%" r="76%">
          <stop offset="0" stopColor="#fff9ea" />
          <stop offset=".38" stopColor="#f5d09a" />
          <stop offset=".76" stopColor="#d3a46c" />
          <stop offset="1" stopColor="#5d3b24" />
        </radialGradient>
        <radialGradient id="fa-halo">
          <stop offset="0" stopColor="#f0c996" stopOpacity=".35" />
          <stop offset="1" stopColor="#f0c996" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fa-arc" x1="0" x2="1">
          <stop offset="0" stopColor="#8fb5ff" stopOpacity=".1" />
          <stop offset=".5" stopColor="#d3a46c" stopOpacity=".65" />
          <stop offset="1" stopColor="#8fb5ff" stopOpacity=".1" />
        </linearGradient>
      </defs>
      <circle cx="188" cy="60" r="54" fill="url(#fa-halo)" />
      <g className="art-spin" style={{ transformOrigin: "188px 60px" }}>
        <circle cx="188" cy="60" r="50" fill="none" stroke="#9db8ff" strokeOpacity=".2" strokeDasharray="1 6" />
        <circle cx="188" cy="60" r="41" fill="none" stroke="#d3a46c" strokeOpacity=".26" />
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (i / 24) * Math.PI * 2;
          const outer = 52;
          const inner = i % 6 === 0 ? 44 : 48;
          return <line key={i} x1={188 + Math.cos(a) * inner} y1={60 + Math.sin(a) * inner} x2={188 + Math.cos(a) * outer} y2={60 + Math.sin(a) * outer} stroke="#d3a46c" strokeOpacity={i % 6 === 0 ? ".6" : ".25"} />;
        })}
      </g>
      <circle cx="188" cy="60" r="22" fill="url(#fa-sun)" />
      <path d="M188 60 214 38" stroke="#f7e3c2" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="214" cy="38" r="3.2" fill="#fff8ea" />
      <path d="M124 88c16-16 32-18 48-8M236 28c12 2 24 8 34 18" fill="none" stroke="url(#fa-arc)" strokeWidth="1" />
      <circle cx="98" cy="34" r="2" fill="#bcd3ff" opacity=".7" />
      <circle cx="286" cy="94" r="1.6" fill="#d3a46c" opacity=".7" />
      <g fill="#e7efff">
        <circle cx="44" cy="28" r="1.2" opacity=".55" /><circle cx="320" cy="18" r="1" opacity=".5" />
        <circle cx="330" cy="80" r="1.3" opacity=".45" /><circle cx="60" cy="100" r=".9" opacity=".4" />
      </g>
    </svg>
  );
}

export default function ModuleArt({ kind }: { kind: "habits" | "ledger" | "journal" | "notes" | "focus" }) {
  return (
    <div className={"alm-module__art art--" + kind} aria-hidden="true">
      {kind === "habits" && <HabitsArt />}
      {kind === "ledger" && <LedgerArt />}
      {kind === "journal" && <JournalArt />}
      {kind === "notes" && <NotesArt />}
      {kind === "focus" && <FocusArt />}
    </div>
  );
}
