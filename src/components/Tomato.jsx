export default function Tomato({ size = 220 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 220 220"
      aria-hidden="true"
      className="tomato-svg"
    >
      <defs>
        <radialGradient id="tomShade" cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#EC5E55" />
          <stop offset="55%" stopColor="#D63F3F" />
          <stop offset="100%" stopColor="#A8322E" />
        </radialGradient>
        <radialGradient id="leafShade" cx="50%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#6FA146" />
          <stop offset="100%" stopColor="#3F6A2B" />
        </radialGradient>
      </defs>

      {/* Tomato body */}
      <ellipse cx="110" cy="130" rx="82" ry="78" fill="url(#tomShade)" />
      {/* Subtle body outline */}
      <ellipse cx="110" cy="130" rx="82" ry="78" fill="none" stroke="#7F2521" strokeWidth="2" opacity="0.25" />
      {/* Highlight */}
      <ellipse cx="78" cy="100" rx="18" ry="26" fill="#F6857E" opacity="0.55" />
      <ellipse cx="72" cy="92" rx="6" ry="10" fill="#FBD0CA" opacity="0.7" />

      {/* Stem */}
      <path
        d="M110 62 C108 46 112 38 116 30"
        stroke="#4F7F34"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      {/* Leaves / calyx */}
      <path
        d="M110 68
           C80 50 55 55 42 72
           C62 80 80 76 96 70
           C82 82 68 88 56 96
           C78 98 95 90 108 78
           C102 96 98 108 92 118
           C108 108 118 96 120 80
           C126 96 140 104 158 106
           C150 94 138 84 124 78
           C144 80 160 74 176 64
           C160 58 142 60 126 68
           C140 56 150 42 152 28
           C136 36 122 50 114 68 Z"
        fill="url(#leafShade)"
        stroke="#345922"
        strokeWidth="1.2"
      />
      {/* Small leaf highlights */}
      <path
        d="M92 70 C80 72 70 78 66 86"
        stroke="#8FB865"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        opacity="0.6"
      />
      <path
        d="M132 72 C142 72 152 76 158 82"
        stroke="#8FB865"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        opacity="0.6"
      />
    </svg>
  );
}
