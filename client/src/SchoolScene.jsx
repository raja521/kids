// Animated school illustration (pure SVG + CSS, no image downloads — light on slow internet).
function Kid({ x, shirt, bag, skin = '#8D5524', hair = '#2B1B0E', girl, delay }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <g className="kid-bounce" style={{ animationDelay: delay }}>
        {/* backpack */}
        <rect x="-17" y="208" width="14" height="26" rx="5" fill={bag} />
        {/* body */}
        <rect x="-12" y="204" width="24" height="34" rx="9" fill={shirt} />
        {/* legs */}
        <rect x="-9" y="236" width="7" height="20" rx="3" fill="#1E3A8A" className="leg-a" />
        <rect x="2" y="236" width="7" height="20" rx="3" fill="#1E3A8A" className="leg-b" />
        {/* arm waving */}
        <rect x="10" y="206" width="6" height="22" rx="3" fill={skin} className="wave" style={{ animationDelay: delay }} />
        {/* head */}
        <circle cx="0" cy="190" r="14" fill={skin} />
        <path d={girl ? 'M-15 188 Q-14 172 0 172 Q14 172 15 188 Q12 180 0 180 Q-12 180 -15 188 Z M-15 186 q-4 12 -2 18 M15 186 q4 12 2 18' : 'M-14 186 Q-13 173 0 173 Q13 173 14 186 Q8 179 0 179 Q-8 179 -14 186 Z'}
          fill={hair} stroke={girl ? hair : 'none'} strokeWidth="4" strokeLinecap="round" />
        <circle cx="-5" cy="191" r="1.8" fill="#1B1B1B" />
        <circle cx="5" cy="191" r="1.8" fill="#1B1B1B" />
        <path d="M-5 197 Q0 201 5 197" stroke="#1B1B1B" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
}

export default function SchoolScene() {
  return (
    <svg className="scene" viewBox="0 0 400 270" role="img" aria-label="Children walking happily to school">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7CD3FF" /><stop offset="1" stopColor="#D9F3FF" />
        </linearGradient>
      </defs>
      <rect width="400" height="270" rx="22" fill="url(#sky)" />

      {/* sun */}
      <g transform="translate(340 52)"><g className="sun">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <rect key={a} x="-3" y="-38" width="6" height="14" rx="3" fill="#FFB300" transform={`rotate(${a})`} />
        ))}
        <circle r="20" fill="#FFCA28" />
      </g></g>

      {/* clouds */}
      <g className="cloud c1"><ellipse cx="70" cy="50" rx="30" ry="13" fill="#fff" /><ellipse cx="92" cy="44" rx="20" ry="13" fill="#fff" /></g>
      <g className="cloud c2"><ellipse cx="220" cy="34" rx="26" ry="11" fill="#fff" /><ellipse cx="240" cy="29" rx="16" ry="11" fill="#fff" /></g>

      {/* flying birds */}
      <path className="bird" d="M150 70 q6 -6 12 0 q6 -6 12 0" stroke="#1E3A8A" strokeWidth="2.2" fill="none" strokeLinecap="round" />

      {/* hills */}
      <ellipse cx="90" cy="250" rx="160" ry="60" fill="#8BD17C" />
      <ellipse cx="330" cy="255" rx="170" ry="62" fill="#6CC35E" />

      {/* school */}
      <g transform="translate(196 92)">
        <rect x="0" y="40" width="150" height="96" rx="4" fill="#FF8A65" />
        <polygon points="-10,44 75,0 160,44" fill="#D84315" />
        <rect x="58" y="22" width="34" height="24" rx="3" fill="#FFF3E0" />
        <circle cx="75" cy="34" r="8" fill="#fff" stroke="#5D4037" strokeWidth="2" />
        <path d="M75 34 v-5 M75 34 h4" stroke="#5D4037" strokeWidth="2" strokeLinecap="round" />
        <rect x="14" y="58" width="26" height="22" rx="3" fill="#B3E5FC" stroke="#fff" strokeWidth="3" />
        <rect x="110" y="58" width="26" height="22" rx="3" fill="#B3E5FC" stroke="#fff" strokeWidth="3" />
        <rect x="14" y="96" width="26" height="22" rx="3" fill="#B3E5FC" stroke="#fff" strokeWidth="3" />
        <rect x="110" y="96" width="26" height="22" rx="3" fill="#B3E5FC" stroke="#fff" strokeWidth="3" />
        <rect x="58" y="88" width="34" height="48" rx="4" fill="#6D4C41" />
        <rect x="46" y="62" width="58" height="16" rx="3" fill="#1E3A8A" />
        <text x="75" y="74" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">SCHOOL</text>
        {/* flag */}
        <rect x="74" y="-34" width="2.5" height="36" fill="#5D4037" />
        <g className="flag">
          <rect x="76.5" y="-34" width="26" height="6" fill="#FF9933" />
          <rect x="76.5" y="-28" width="26" height="6" fill="#fff" />
          <rect x="76.5" y="-22" width="26" height="6" fill="#138808" />
          <circle cx="89.5" cy="-25" r="2" fill="#000080" />
        </g>
      </g>

      {/* path */}
      <path d="M0 262 Q150 238 271 228 L290 228 Q170 250 120 270 L0 270 Z" fill="#F5DEB3" />

      {/* kids walking to school */}
      <g className="kids-walk">
        <Kid x={60} shirt="#FFFFFF" bag="#E53935" delay="0s" />
        <Kid x={100} shirt="#FFF59D" bag="#1E88E5" girl delay=".25s" skin="#A0663A" />
        <Kid x={140} shirt="#FFFFFF" bag="#8E24AA" girl delay=".5s" skin="#7A4A21" />
      </g>

      {/* floating books & pencil */}
      <g className="float f1"><rect x="20" y="110" width="26" height="20" rx="3" fill="#42A5F5" /><rect x="22" y="112" width="4" height="16" fill="#1565C0" /></g>
      <g className="float f2"><rect x="150" y="120" width="8" height="34" rx="2" fill="#FFCA28" transform="rotate(30 154 137)" /><polygon points="150,152 158,152 154,162" fill="#5D4037" transform="rotate(30 154 137)" /></g>
      <g className="float f3"><text x="110" y="100" fontSize="22" fontWeight="800" fill="#E53935">అ</text><text x="60" y="88" fontSize="18" fontWeight="800" fill="#43A047">A</text><text x="170" y="96" fontSize="16" fontWeight="800" fill="#8E24AA">1</text></g>
    </svg>
  );
}
