import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

interface ScoreGaugeProps {
  score: number;
}

export default function ScoreGauge({ score }: ScoreGaugeProps) {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1400;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const easeProgress = 1 - Math.pow(1 - progress, 4);
      const currentVal = Math.round(easeProgress * score);
      
      setDisplayScore(currentVal);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [score]);

  const radius = 50;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  
  const angleGap = 80; // Elegant gap at the bottom
  const usablePercentage = (360 - angleGap) / 360;
  const activeCircumference = circumference * usablePercentage;
  
  const strokeDashoffset = activeCircumference - (displayScore / 100) * activeCircumference;
  
  const getScoreTheme = () => {
    if (displayScore >= 95) {
      return {
        text: "text-[#1C1C1C]",
        bg: "bg-[#F5F2ED]",
        border: "border-[#C5A059]",
        stroke: "#C5A059", // Gold
        label: "资深人作魂 (Absolute Scribe)",
        desc: "结构彻底网状碎化，极具情感落差，已无任何AI套话痕迹。"
      };
    } else if (displayScore >= 80) {
      return {
        text: "text-[#1C1C1C]",
        bg: "bg-[#F5F2ED]",
        border: "border-[#E6E1D9]",
        stroke: "#8C857D", // Warm Gray
        label: "高度自然 (Highly Humanized)",
        desc: "字词呼吸感良好，打碎了机械排比句，通过人味检测。"
      };
    } else {
      return {
        text: "text-[#8C857D]",
        bg: "bg-[#FCFAF7]",
        border: "border-dotted border-[#E6E1D9]",
        stroke: "#CEC8C0", // Dull gray
        label: "初步去机械 (Light Touch)",
        desc: "仅剔除基础AI口癖，逻辑仍可进一步下沉破局。"
      };
    }
  };

  const theme = getScoreTheme();

  return (
    <div className={`flex items-center gap-6 p-5 rounded-none border-l-4 ${theme.border} ${theme.bg} shadow-sm transition-all duration-300`}>
      <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
        <svg className="w-full h-full -rotate-220" viewBox="0 0 120 120">
          {/* Base Track */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="#E6E1D9"
            strokeWidth={strokeWidth}
            strokeDasharray={`${activeCircumference} ${circumference}`}
            strokeLinecap="round"
          />
          {/* Dynamic Fill Path */}
          <motion.circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={theme.stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={`${activeCircumference} ${circumference}`}
            initial={{ strokeDashoffset: activeCircumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.4, ease: "easeOut" }}
            strokeLinecap="round"
          />
        </svg>

        {/* Inner score label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
          <span className="text-3xl font-serif font-bold italic tracking-tighter text-[#1C1C1C]">
            {displayScore}%
          </span>
          <span className="text-[9px] uppercase font-sans tracking-widest text-[#8C857D]">
            Human Index
          </span>
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-[10px] uppercase tracking-wider font-sans font-bold text-[#C5A059]">
            {theme.label}
          </span>
          <span className="text-[10px] text-[#8C857D] font-mono">
            微观波段测算
          </span>
        </div>
        <h4 className="text-sm font-semibold text-[#1C1C1C] font-serif italic mb-1">
          {displayScore >= 95 ? "「呼吸重构」评测完成" : "文学颗粒度初具规模"}
        </h4>
        <p className="text-xs text-[#5C5751] leading-relaxed">
          {theme.desc}
        </p>
      </div>
    </div>
  );
}
