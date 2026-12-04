export default function ProjeAzadLogo({ size = 32 }: { size?: number }) {
  // علامت «پ» — کانسپت D نهایی (LOGO-SPEC.md §9–§10): کاسه نیم‌دایره‌ای،
  // نیمه چپ آبی نفتی (کارفرما) + نیمه راست فیروزه‌ای (فریلنسر)، شکاف S دست‌دادن، سه نقطه زیر کاسه.
  const height = Math.round((size * 145) / 200);
  return (
    <span className="inline-flex items-center gap-2">
      <svg
        width={size}
        height={height}
        viewBox="0 0 200 145"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          fill="#0F4C5C"
          d="M0 0H88C74 16 60 30 68 46C74 58 94 54 106 66C118 78 124 88 128 96A100 100 0 0 1 0 0Z"
        />
        <path
          fill="#14B8A6"
          d="M200 0H88C74 16 60 30 68 46C74 58 94 54 106 66C118 78 124 88 128 96A100 100 0 0 0 200 0Z"
        />
        <path
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="8"
          d="M88 0C74 16 60 30 68 46C74 58 94 54 106 66C118 78 124 88 128 96"
        />
        <circle fill="#0F4C5C" cx="58" cy="130" r="11" />
        <circle fill="#14B8A6" cx="100" cy="130" r="11" />
        <circle fill="#0F4C5C" cx="142" cy="130" r="11" />
      </svg>
      <span className="font-extrabold text-xl text-[#0F4C5C]">پروژه‌آزاد</span>
    </span>
  );
}
