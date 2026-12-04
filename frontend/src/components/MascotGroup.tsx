const colors = ["#ff8a00", "#8b21ff", "#171c2a", "#f20b50", "#087dff", "#ff8a00", "#08bda7", "#9aa9c9"];
export function MascotGroup() {
  return (
    <div className="mascot-row" aria-label="Cyber Diaries mascot characters">
      {colors.map((color, i) => (
        <svg className={`mascot mascot-${i}`} key={i} viewBox="0 0 90 150" role="img" aria-label={`Mascot ${i + 1}`}>
          <defs><linearGradient id={`g${i}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={color}/><stop offset="1" stopColor="#080d25"/></linearGradient></defs>
          <ellipse cx="45" cy="143" rx="27" ry="5" fill="#020617" opacity=".7"/>
          <rect x="22" y="67" width="46" height="65" rx="22" fill={`url(#g${i})`} stroke={color} strokeOpacity=".65"/>
          <circle cx="45" cy="48" r="29" fill={`url(#g${i})`} stroke={color} strokeOpacity=".8"/>
          <ellipse cx="34" cy="46" rx="3.5" ry="5" fill="#e9f7ff"/>
          <ellipse cx="56" cy="46" rx="3.5" ry="5" fill="#e9f7ff"/>
          <path d="M24 83 L12 112 M66 83 L78 112" stroke={color} strokeWidth="10" strokeLinecap="round"/>
          <path d="M34 127 L31 143 M56 127 L59 143" stroke={color} strokeWidth="12" strokeLinecap="round"/>
        </svg>
      ))}
    </div>
  );
}
