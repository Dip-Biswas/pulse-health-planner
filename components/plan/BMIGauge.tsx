"use client";

import { motion } from "framer-motion";
import type { BMIResult } from "@/lib/bmi";

interface BMIGaugeProps {
  result: BMIResult;
}

// Half-circle BMI gauge: 12 → 40 mapped to a 180° arc.
export function BMIGauge({ result }: BMIGaugeProps) {
  const size = 220;
  const cx = size / 2;
  const cy = size / 2 + 20;
  const r = size / 2 - 12;

  // Half-circle arc length.
  const circumference = Math.PI * r;
  const offset = circumference * (1 - result.gaugeFraction);

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="h-44 w-44 sm:h-52 sm:w-52"
      >
        {/* Background half-circle */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="14"
          strokeLinecap="round"
        />
        {/* Active arc */}
        <motion.path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={result.color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />
        {/* Number */}
        <text
          x={cx}
          y={cy - 18}
          textAnchor="middle"
          className="fill-white font-display"
          style={{ fontSize: 38, fontWeight: 700 }}
        >
          {result.value}
        </text>
        <text
          x={cx}
          y={cy + 6}
          textAnchor="middle"
          className="fill-white/55"
          style={{ fontSize: 12, letterSpacing: 2, textTransform: "uppercase" }}
        >
          BMI
        </text>
      </svg>
      <span
        className="-mt-6 inline-block rounded-full border px-3 py-1 text-xs font-medium"
        style={{
          color: result.color,
          backgroundColor: `${result.color}1a`,
          borderColor: `${result.color}55`,
        }}
      >
        {result.category}
      </span>
    </div>
  );
}
