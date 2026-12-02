export default function KarAzadLogo({ size = 32 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="10" fill="#F8FAFC" stroke="#E2E8F0" />
        <path
          d="M27 10L16 18.5L26 27"
          stroke="#0F4C5C"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M13 13V28C13 29.6569 14.3431 31 16 31H27"
          stroke="#14B8A6"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-extrabold text-xl text-[#0F4C5C]">کارآزاد</span>
    </span>
  );
}
