export function BrandMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="8"
        y="8"
        width="20"
        height="20"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.6"
        className="text-[#0E4D3E]"
      />
      <rect
        x="8"
        y="8"
        width="20"
        height="20"
        rx="1.5"
        transform="rotate(45 18 18)"
        stroke="currentColor"
        strokeWidth="1.6"
        className="text-[#B3893B]"
      />
      <circle cx="18" cy="18" r="3" fill="currentColor" className="text-[#0E4D3E]" />
    </svg>
  );
}
