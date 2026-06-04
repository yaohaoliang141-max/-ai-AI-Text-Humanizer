import React, { useState } from "react";
import { Sparkles, HelpCircle, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function PromptTips() {
  const [expanded, setExpanded] = useState(false);

  const rules = [
    {
      num: "01",
      title: "制造强烈的节奏落差 (Burstiness)",
      desc: "彻底抛放平整对称、长短均匀的AI配重句。在字里行间疯狂交替短哨一般的断句与层层咬合的复句，营造活人喘息的手感。"
    },
    {
      num: "02",
      title: "注入具象物性动名词，清刷假大空学术腔 (Perplexity)",
      desc: "绝不容忍诸如「毋庸置疑、至关重要、显而易见、画卷」等AI滥词。用粗粝、带有画面质感的真实日常动词去还原表达的重量。"
    },
    {
      num: "03",
      title: "揉捏进人类的主观温差与意见偏见",
      desc: "冷冰冰的技术是无私的，写作则是出于私心。通过不著痕迹的「确实」「话说回来」「不免叹怨」与叹息发问，树立极为主观的骨气。"
    },
    {
      num: "04",
      title: "编织网状逻辑过渡，解构层级列表树",
      desc: "扔掉如同使用说明书一般的「首先、其次、综上所述」！使用暗喻或上句话的尾音，在无形中引入段落，顺流而下，顺理成章。"
    },
    {
      num: "05",
      title: "向下钻孔扩写细节，坚守客观字数篇幅",
      desc: "绝不靠同义车轱辘话凑数。取一个细微逻辑切面进行解构、拉扯，把逻辑颗粒度剖析到最底端，以此维持长篇幅。有细节才是真笔力。"
    }
  ];

  return (
    <div className="border border-[#E6E1D9] bg-[#FCFAF7] rounded-none overflow-hidden shadow-sm">
      <button
        id="toggle_rules_btn"
        onClick={() => setExpanded(!expanded)}
        className="w-full px-5 py-4 flex items-center justify-between text-[#5C5751] hover:text-[#1C1C1C] transition-colors duration-150 text-left bg-[#F5F2ED]"
      >
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-none bg-[#C5A059]/10 border border-[#C5A059]/30 text-[#C5A059]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#1C1C1C] font-serif italic">
              降AI噪·资深作家五项底层重构规则
            </h4>
            <p className="text-[11px] text-[#8C857D] font-sans mt-0.5 uppercase tracking-wide">
              The Five Scribe Laws to Bypass AI Detection Systems
            </p>
          </div>
        </div>
        <div className="text-[#8C857D]">
          {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="p-5 border-t border-[#E6E1D9] grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#FCFAF7]">
              {rules.map((rule, idx) => (
                <div
                  key={idx}
                  className="flex gap-4 p-4 rounded-none border border-[#E6E1D9] bg-[#F5F2ED]/40 hover:bg-[#F5F2ED]/60 transition-colors"
                >
                  <span className="font-serif text-lg font-bold italic text-[#C5A059] leading-none">
                    {rule.num}
                  </span>
                  <div className="space-y-11">
                    <h5 className="text-xs font-semibold text-[#1C1C1C]">
                      {rule.title}
                    </h5>
                    <p className="text-xs text-[#5C5751] leading-relaxed">
                      {rule.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="px-5 py-3 border-t border-[#E6E1D9] flex flex-col sm:flex-row sm:items-center justify-between bg-[#F5F2ED] gap-2 text-[10px] text-[#8C857D] font-sans">
              <span className="flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" />
                去噪原理：AI系统习惯计算高词语相关性，打碎词链并植入逻辑噪声是降AI率的秘诀。
              </span>
              <span className="font-mono text-[#C5A059] uppercase tracking-wider text-[9px]">
                Preset Recipe Active
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
