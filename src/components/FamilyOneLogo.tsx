interface FamilyOneLogoProps {
  className?: string;
}

/**
 * Custom FamilyOne Gold Crest Emblem — matches ChurchOne's luxury shield style
 * with intertwined family roots, branching generations, and crown ancestor node.
 */
export function FamilyOneLogo({ className = 'h-9 w-9' }: FamilyOneLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      fill="none"
      className={className}
      aria-label="FamilyOne Logo"
    >
      <defs>
        <linearGradient id="fo-logo-gold" x1="20" y1="12" x2="108" y2="116" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fce9ad" />
          <stop offset="45%" stopColor="#e5b454" />
          <stop offset="100%" stopColor="#b27d20" />
        </linearGradient>
      </defs>

      <path
        d="M64 10 L106 25 V60 C106 87 86 105 64 117 C42 105 22 87 22 60 V25 Z"
        fill="#0b0f17"
        stroke="url(#fo-logo-gold)"
        strokeWidth="4.2"
        strokeLinejoin="round"
      />
      <path
        d="M64 18 L98 30 V59 C98 81 81 96.5 64 107.5 C47 96.5 30 81 30 59 V30 Z"
        stroke="url(#fo-logo-gold)"
        strokeOpacity="0.32"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle
        cx="64"
        cy="56"
        r="22"
        stroke="url(#fo-logo-gold)"
        strokeOpacity="0.28"
        strokeWidth="1.6"
      />
      <path
        d="M64 42 V84"
        stroke="url(#fo-logo-gold)"
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <path
        d="M64 78 C57 81 51 85 47 90 M64 78 C71 81 77 85 81 90 M54 90 H74"
        stroke="url(#fo-logo-gold)"
        strokeWidth="2.9"
        strokeLinecap="round"
      />
      <path
        d="M64 66 C56 64 50 58 47 51 M64 66 C72 64 78 58 81 51"
        stroke="url(#fo-logo-gold)"
        strokeWidth="3.3"
        strokeLinecap="round"
      />
      <path
        d="M64 56 C59 53 56 49 54 44 M64 56 C69 53 72 49 74 44"
        stroke="url(#fo-logo-gold)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="64" cy="36" r="6.4" fill="url(#fo-logo-gold)" />
      <circle cx="46.5" cy="49" r="4.8" fill="url(#fo-logo-gold)" />
      <circle cx="81.5" cy="49" r="4.8" fill="url(#fo-logo-gold)" />
      <circle cx="53.5" cy="41.5" r="3.4" fill="#fce9ad" />
      <circle cx="74.5" cy="41.5" r="3.4" fill="#fce9ad" />
      <circle cx="64" cy="97" r="2.4" fill="url(#fo-logo-gold)" fillOpacity="0.85" />
    </svg>
  );
}
