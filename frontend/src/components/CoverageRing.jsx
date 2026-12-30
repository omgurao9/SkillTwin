import React from "react";

export default function CoverageRing({ value = 0, size = 128, stroke = 10 }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const tone =
    clamped >= 70
      ? { stroke: "#059669", text: "text-emerald-700", label: "Strong coverage" }
      : clamped >= 40
      ? { stroke: "#d97706", text: "text-amber-700", label: "Partial coverage" }
      : { stroke: "#be123c", text: "text-rose-700", label: "Sparse evidence" };

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="-rotate-90" width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={tone.stroke}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
            {clamped}%
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
            Coverage
          </span>
        </div>
      </div>
      <span className={`mt-2 text-xs font-semibold ${tone.text}`}>
        {tone.label}
      </span>
    </div>
  );
}
