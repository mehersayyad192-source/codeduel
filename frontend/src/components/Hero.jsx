// Original pixel-style hero drawn with SVG. Boy: red hoodie. Girl: purple dress and ponytail.
export default function Hero({ gender = "boy", jumping = false, size = 150 }) {
  const isGirl = gender === "girl";
  const shirt = isGirl ? "#7c5cff" : "#d7263d";
  const pants = isGirl ? "#7c5cff" : "#1f2a44";
  const hair = isGirl ? "#2a1b3d" : "#3b2314";

  return (
    <svg
      className={`hero ${jumping ? "hero-jump" : ""}`}
      viewBox="0 0 60 90"
      width={size}
      height={size * 1.5}
      aria-hidden="true"
    >
      {/* ponytail (girl only) */}
      {isGirl && <path d="M40 16 Q52 22 48 40 Q44 30 38 26Z" fill={hair} />}

      {/* head */}
      <circle cx="30" cy="22" r="11" fill="#f2c9a0" />
      {/* hair */}
      {isGirl ? (
        <path d="M18 22 Q18 6 30 6 Q42 6 42 22 L42 30 Q36 20 30 18 Q24 20 18 30Z" fill={hair} />
      ) : (
        <path d="M18 20 Q30 2 42 20 Q36 12 30 13 Q24 12 18 20Z" fill={hair} />
      )}
      {/* eyes */}
      <circle cx="26" cy="23" r="1.4" fill="#222" />
      <circle cx="34" cy="23" r="1.4" fill="#222" />
      {/* smile */}
      <path d="M26 27 Q30 30 34 27" stroke="#222" strokeWidth="1" fill="none" strokeLinecap="round" />

      {/* arms (raised when jumping) */}
      <line className="arm arm-l" x1="21" y1="40" x2="12" y2="56" stroke={shirt} strokeWidth="6" strokeLinecap="round" />
      <line className="arm arm-r" x1="39" y1="40" x2="48" y2="56" stroke={shirt} strokeWidth="6" strokeLinecap="round" />

      {/* body */}
      {isGirl ? (
        <path d="M22 36 L38 36 L44 70 L16 70Z" fill={shirt} />
      ) : (
        <rect x="20" y="35" width="20" height="26" rx="6" fill={shirt} />
      )}
      {/* hoodie strings / details */}
      {!isGirl && <line x1="27" y1="40" x2="27" y2="50" stroke="#fff" strokeWidth="1" />}

      {/* legs */}
      <line x1="26" y1="60" x2="22" y2="82" stroke={pants} strokeWidth="7" strokeLinecap="round" />
      <line x1="34" y1="60" x2="38" y2="82" stroke={pants} strokeWidth="7" strokeLinecap="round" />
      {/* shoes */}
      <rect x="16" y="82" width="10" height="5" rx="2" fill="#111" />
      <rect x="34" y="82" width="10" height="5" rx="2" fill="#111" />
    </svg>
  );
}