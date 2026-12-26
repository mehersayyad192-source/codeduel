 // Original stylised hero (SVG). Neon-glow, dark theme, with a jacket for the boy and
// a long jacket and ponytail for the girl. Not copied from any reel or game.
export default function Hero({ gender = "boy", jumping = false, size = 170 }) {
  const isGirl = gender === "girl";

  const skin = "#f1c7a3";
  const hair = isGirl ? "#2b1842" : "#1d1a2e";
  const jacket = isGirl ? "#8b5cf6" : "#22d3ee";
  const jacketDark = isGirl ? "#5b3bb5" : "#0e8aa0";
  const pants = "#1b2233";
  const accent = isGirl ? "#f472b6" : "#38bdf8";

  return (
    <svg
      className={`hero ${jumping ? "hero-jump" : ""}`}
      viewBox="0 0 80 120"
      width={size}
      height={size * 1.5}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`glow-${gender}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* glow under the character */}
      <ellipse cx="40" cy="112" rx="26" ry="5" fill={`url(#glow-${gender})`} />

      {/* ponytail (girl) */}
      {isGirl && (
        <path d="M52 22 Q68 26 64 52 Q60 40 54 38 Z" fill={hair} />
      )}

      {/* head */}
      <ellipse cx="40" cy="26" rx="13" ry="14" fill={skin} />

      {/* hair */}
      {isGirl ? (
        <path d="M26 24 Q26 8 40 8 Q54 8 54 24 L54 34 Q48 26 40 24 Q32 26 26 34Z" fill={hair} />
      ) : (
        <path d="M26 22 Q28 8 40 8 Q52 8 54 22 Q48 16 40 16 Q32 16 26 22Z" fill={hair} />
      )}

      {/* eyes with a little highlight */}
      <circle cx="35" cy="27" r="1.8" fill="#111" />
      <circle cx="45" cy="27" r="1.8" fill="#111" />
      <circle cx="35.6" cy="26.4" r="0.5" fill="#fff" />
      <circle cx="45.6" cy="26.4" r="0.5" fill="#fff" />
      <path d="M36 33 Q40 36 44 33" stroke="#111" strokeWidth="1.2" fill="none" strokeLinecap="round" />

      {/* arms (raised when jumping) */}
      <line className="arm-l" x1="28" y1="52" x2="18" y2="70" stroke={jacketDark} strokeWidth="7" strokeLinecap="round" />
      <line className="arm-r" x1="52" y1="52" x2="62" y2="70" stroke={jacketDark} strokeWidth="7" strokeLinecap="round" />

      {/* torso: jacket for boy, long jacket for girl */}
      {isGirl ? (
        <path d="M29 42 L51 42 L56 84 L24 84Z" fill={jacket} />
      ) : (
        <path d="M28 42 L52 42 L54 80 L26 80Z" fill={jacket} />
      )}
      {/* zip and accent line */}
      <line x1="40" y1="44" x2="40" y2={isGirl ? 82 : 78} stroke={accent} strokeWidth="1.2" />
      <rect x="34" y="60" width="12" height="2" rx="1" fill={accent} opacity="0.9" />

      {/* legs */}
      <line x1="34" y1="82" x2="31" y2="106" stroke={pants} strokeWidth="8" strokeLinecap="round" />
      <line x1="46" y1="82" x2="49" y2="106" stroke={pants} strokeWidth="8" strokeLinecap="round" />

      {/* shoes with neon sole */}
      <rect x="25" y="106" width="13" height="6" rx="2.5" fill="#111" />
      <rect x="42" y="106" width="13" height="6" rx="2.5" fill="#111" />
      <rect x="25" y="111" width="13" height="1.4" rx="0.7" fill={accent} />
      <rect x="42" y="111" width="13" height="1.4" rx="0.7" fill={accent} />
    </svg>
  );
}