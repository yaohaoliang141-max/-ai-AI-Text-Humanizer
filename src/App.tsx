import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Clipboard, 
  Check, 
  RefreshCw, 
  Trash2, 
  Settings, 
  HelpCircle, 
  History, 
  BookOpen, 
  ChevronRight,
  ArrowRight
} from "lucide-react";
import { ATTEMPT_PRESETS, TestPreset } from "./data";
import { HumanizeSettings, HumanizeResponse, HistoryItem } from "./types";
import ScoreGauge from "./components/ScoreGauge";
import PromptTips from "./components/PromptTips";

export default function App() {
  // Input section state
  const [inputText, setInputText] = useState("");
  const [settings, setSettings] = useState<HumanizeSettings>({
    intensity: "medium",
    writingStyle: "standard",
    customGuideline: ""
  });
  
  // App states
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [copied, setCopied] = useState(false);
  
  // Result states
  const [result, setResult] = useState<HumanizeResponse | null>(null);
  
  // History list state
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  // Initialize with some content from Preset if empty
  useEffect(() => {
    if (ATTEMPT_PRESETS.length > 0) {
      setInputText(ATTEMPT_PRESETS[0].text);
    }
  }, []);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("scribe_history");
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load history", e);
    }
  }, []);

  // Save history helper
  const saveToHistory = (newItem: HistoryItem) => {
    const updated = [newItem, ...history].slice(0, 20); // Keep max 20 items
    setHistory(updated);
    try {
      localStorage.setItem("scribe_history", JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save history", e);
    }
  };

  // Humanize API Call
  const handleHumanize = async () => {
    if (!inputText.trim()) {
      setErrorMessage("请先在左侧输入需要改良的 AI 文本手稿。");
      return;
    }
    
    setIsLoading(true);
    setErrorMessage("");
    setCopied(false);

    try {
      const response = await fetch("/api/humanize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: inputText,
          intensity: settings.intensity,
          writingStyle: settings.writingStyle,
          customGuideline: settings.customGuideline
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "服务器处理请求失败。");
      }

      const data: HumanizeResponse = await response.json();
      setResult(data);

      // Create history item
      const historyItem: HistoryItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        originalText: inputText,
        humanizedText: data.humanizedText,
        clichesRemoved: data.clichesRemoved || [],
        adjustmentsReason: data.adjustmentsReason || "微调节奏落差，还原主观表达",
        estimatedHumanScore: data.estimatedHumanScore || 95,
        writingStyle: settings.writingStyle,
        intensity: settings.intensity
      };
      
      saveToHistory(historyItem);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "连接写作大模型时遇到意外中断，请重试。");
    } finally {
      setIsLoading(false);
    }
  };

  // Copy output to clipboard
  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.humanizedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Clear draft
  const handleClear = () => {
    setInputText("");
    setErrorMessage("");
  };

  // Load preset text helper
  const loadPreset = (preset: TestPreset) => {
    setInputText(preset.text);
    setErrorMessage("");
  };

  // Clean all history
  const clearAllHistory = () => {
    setHistory([]);
    localStorage.removeItem("scribe_history");
  };

  // Re-load item from history
  const loadHistoryItem = (item: HistoryItem) => {
    setInputText(item.originalText);
    setResult({
      humanizedText: item.humanizedText,
      clichesRemoved: item.clichesRemoved,
      adjustmentsReason: item.adjustmentsReason,
      estimatedHumanScore: item.estimatedHumanScore
    });
    setSettings({
      intensity: item.intensity as any,
      writingStyle: item.writingStyle as any,
      customGuideline: ""
    });
    setShowHistoryModal(false);
    setErrorMessage("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFAF7] text-[#1C1C1C] font-serif selection:bg-[#C5A059] selection:text-[#FCFAF7]">
      
      {/* Header element consistent with Scribe's Ghost brand */}
      <header className="h-20 shrink-0 px-6 sm:px-10 flex items-center justify-between border-b border-[#E6E1D9] bg-[#FCFAF7] z-10">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-[#1C1C1C] flex items-center justify-center shadow-md">
            <span className="text-[#FCFAF7] font-bold text-xl font-serif">W</span>
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-medium tracking-tight italic flex items-center gap-2">
              The Scribe's Ghost
              <span className="text-xs font-sans not-italic font-bold tracking-widest text-[#C5A059] px-2 py-0.5 border border-[#C5A059]/30 rounded bg-[#C5A059]/5 select-none">
                笔墨之灵 V2.2
              </span>
            </h1>
            <p className="text-[10px] font-sans uppercase tracking-[0.15em] text-[#8C857D] hidden sm:block">
              Intellectual AI Text Humanizing Workshop
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-4 sm:gap-7 text-xs uppercase tracking-[0.1em] sm:tracking-[0.2em] font-sans font-semibold text-[#8C857D]">
          <button 
            id="history_trigger_btn"
            onClick={() => setShowHistoryModal(true)}
            className="flex items-center gap-1.5 text-[#8C857D] hover:text-[#1C1C1C] transition-colors"
          >
            <History className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>调校历史 ({history.length})</span>
          </button>
          
          <span className="text-[#1C1C1C] border-b-2 border-[#1C1C1C] pb-1 hidden md:block">
            Preset: 100% Humanized
          </span>
        </nav>
      </header>

      {/* Main Content Workspace Grid (Split-pane layout matching design) */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Side: Raw Screen input */}
        <section className="w-full md:w-1/2 flex flex-col p-6 sm:p-10 border-r border-[#E6E1D9] bg-[#FCFAF7] overflow-y-auto min-h-[400px]">
          
          <div className="mb-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-sans font-bold text-[#C5A059] block mb-1">
                Draft Content
              </span>
              <h2 className="text-2xl sm:text-3xl font-light italic leading-none text-[#1C1C1C]">
                Raw Machine Logic
              </h2>
            </div>
            
            {/* Quick Presets Select Buttons */}
            <div className="flex flex-wrap gap-2 pt-1 font-sans">
              <span className="text-[10px] uppercase text-[#8C857D] self-center">快速预设:</span>
              {ATTEMPT_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  id={`preset_btn_${idx}`}
                  type="button"
                  onClick={() => loadPreset(p)}
                  className="text-[11px] px-2.5 py-1 border border-[#E6E1D9] bg-white hover:bg-[#F5F2ED] hover:border-[#C5A059] transition-colors text-[#5C5751] hover:text-[#1C1C1C] select-none"
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>

          {/* Text Area */}
          <div className="flex-1 flex flex-col min-h-[220px] relative mb-6">
            <textarea
              id="raw_text_input"
              className="w-full flex-1 p-4 bg-white/50 border border-[#E6E1D9] outline-none text-[#5C5751] placeholder-[#CEC8C0] font-sans text-base leading-relaxed resize-none focus:border-[#C5A059] focus:bg-white transition-all shadow-inner"
              placeholder="请在此粘贴需要处理的 AI 机械感文本稿件..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            {inputText && (
              <div className="absolute top-3 right-3 flex gap-2">
                <button
                  id="clear_draft_btn"
                  title="清空文本"
                  onClick={handleClear}
                  className="p-1 px-1.5 text-xs font-sans text-[#8C857D] hover:text-red-600 bg-[#FCFAF7] border border-[#E6E1D9] flex items-center gap-1 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>清空</span>
                </button>
              </div>
            )}
            
            {/* Length info */}
            <div className="absolute bottom-3 right-3 text-[10px] font-sans font-bold text-[#8C857D] uppercase tracking-tighter bg-[#FCFAF7] px-2 py-0.5 border border-[#E6E1D9]">
              <span>字数：{inputText.length} 字</span>
            </div>
          </div>

          {/* Configuration Settings Box */}
          <div className="p-5 border border-[#E6E1D9] bg-[#F5F2ED]/60 mb-6 font-sans">
            <h3 className="text-xs uppercase tracking-wider font-bold text-[#1C1C1C] flex items-center gap-1.5 mb-3.5">
              <Settings className="w-3.5 h-3.5 text-[#C5A059]" />
              修辞调校手札 (Adjustment Configurations)
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              {/* Intensity select */}
              <div>
                <label className="block text-[11px] font-bold text-[#8C857D] uppercase tracking-wider mb-1.5">
                  去机械化强度 (Transformation Intensity)
                </label>
                <div className="grid grid-cols-3 gap-1 bg-white p-0.5 border border-[#E6E1D9]">
                  {(["low", "medium", "extreme"] as const).map((lvl) => (
                    <button
                      key={lvl}
                      id={`intensity_${lvl}`}
                      onClick={() => setSettings({ ...settings, intensity: lvl })}
                      className={`text-xs py-1.5 font-medium transition-all ${
                        settings.intensity === lvl
                          ? "bg-[#1C1C1C] text-[#FCFAF7]"
                          : "text-[#5C5751] hover:bg-[#F5F2ED]"
                      }`}
                    >
                      {lvl === "low" ? "微温重组" : lvl === "medium" ? "深度洗练" : "极致重设"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Style select */}
              <div>
                <label className="block text-[11px] font-bold text-[#8C857D] uppercase tracking-wider mb-1.5">
                  文风偏向 (The Scribe's Voice)
                </label>
                <select
                  id="writing_style_select"
                  className="w-full text-xs p-1.5 bg-white border border-[#E6E1D9] outline-none text-[#1C1C1C] h-[30px] font-medium focus:border-[#C5A059]"
                  value={settings.writingStyle}
                  onChange={(e) => setSettings({ ...settings, writingStyle: e.target.value as any })}
                >
                  <option value="standard">大巧不工 (老辣文笔)</option>
                  <option value="literary">优雅散文 (文学笔触)</option>
                  <option value="colloquial">街头清谈 (地道口癖)</option>
                  <option value="commentary">辛辣时事 (满带张力)</option>
                  <option value="academic_friendly">学术无噪 (冷门案例)</option>
                </select>
              </div>
            </div>

            {/* Custom guideline */}
            <div>
              <label className="block text-[11px] font-bold text-[#8C857D] uppercase tracking-wider mb-1.5">
                独立指令追加 (Custom Tone Directives)
              </label>
              <input
                id="custom_directive_input"
                type="text"
                value={settings.customGuideline}
                onChange={(e) => setSettings({ ...settings, customGuideline: e.target.value })}
                placeholder="例如: '多用倒装句'、'加入讽刺色彩'、'仿鲁迅笔意'..."
                className="w-full text-xs p-2.5 bg-white border border-[#E6E1D9] text-[#1C1C1C] outline-none placeholder-[#CEC8C0] focus:border-[#C5A059]"
              />
            </div>
          </div>

          {/* Errors, if any */}
          {errorMessage && (
            <div className="mb-6 p-4 border border-red-200 bg-red-50 text-xs text-red-800 font-sans">
              <p className="font-bold mb-1">重构故障：</p>
              <p>{errorMessage}</p>
            </div>
          )}

          {/* Trigger button */}
          <button
            id="start_humanize_btn"
            onClick={handleHumanize}
            disabled={isLoading}
            className={`w-full py-4 text-xs font-sans uppercase font-bold tracking-widest transition-all duration-300 flex items-center justify-center gap-3 border shadow-md ${
              isLoading 
                ? "bg-white text-[#8C857D] border-[#E6E1D9] cursor-not-allowed" 
                : "bg-[#1C1C1C] text-[#FCFAF7] border-[#1C1C1C] hover:bg-[#3D3D3D] hover:-translate-y-0.5 active:translate-y-0 active:shadow-sm"
            }`}
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-[#C5A059]" />
                <span>文思重构中，墨汁正渗透纸骨...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#C5A059]" />
                <span>重构人声 · 滤除机械感手稿</span>
                <ArrowRight className="w-4 h-4 text-[#C5A059]" />
              </>
            )}
          </button>
          
          {/* Rules expandable under the main controls to educate user */}
          <div className="mt-8">
            <PromptTips />
          </div>
        </section>

        {/* Right Side: The Scribe's Breath refined manuscript */}
        <section className="w-full md:w-1/2 flex flex-col p-6 sm:p-10 bg-[#F5F2ED] overflow-y-auto border-t md:border-t-0 border-[#E6E1D9]">
          
          <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-sans font-bold text-[#C5A059] block mb-1">
                Refined Output
              </span>
              <h2 className="text-2xl sm:text-3xl font-light italic leading-none text-[#1C1C1C]">
                The Writer's Breath
              </h2>
            </div>

            {result && (
              <button
                id="copy_output_btn"
                onClick={handleCopy}
                className="self-start sm:self-auto px-4 py-2 bg-[#1C1C1C] text-[#FCFAF7] font-sans text-xs uppercase tracking-widest hover:bg-[#3D3D3D] transition-all flex items-center gap-2 shadow-sm font-medium"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>已复制手稿</span>
                  </>
                ) : (
                  <>
                    <Clipboard className="w-3.5 h-3.5" />
                    <span>一键复制手稿</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Results Area */}
          <div className="flex-1 flex flex-col min-h-[300px]">
            {isLoading ? (
              // Loading Skeleton with poetic prompts
              <div className="flex-1 flex flex-col p-6 border-2 border-dashed border-[#E6E1D9] bg-[#FCFAF7]/40 justify-center items-center text-center">
                <div className="relative mb-5 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full border-t border-[#C5A059] animate-spin"></div>
                  <Sparkles className="w-5 h-5 text-[#C5A059] absolute animate-pulse" />
                </div>
                <h4 className="text-base font-serif italic text-[#1C1C1C] mb-2 font-medium">羽毛笔正沾满饱满的墨水</h4>
                <p className="text-xs text-[#8C857D] font-sans max-w-sm leading-relaxed">
                  大国手笔耕不辍，正在剔除干瘪的套话词句，为文章植入情绪起伏的「节奏落差」与主观温度。
                </p>
                <div className="w-48 h-1 bg-[#E6E1D9] mt-6 overflow-hidden rounded-full">
                  <div className="h-full bg-[#C5A059] animate-infinite-loading"></div>
                </div>
              </div>
            ) : result ? (
              // Beautiful Editorial Prose Output Display
              <div className="flex-1 flex flex-col justify-between">
                
                <div className="bg-white border border-[#E6E1D9] p-6 sm:p-8 shadow-sm flex-1 mb-6">
                  <div className="prose prose-neutral max-w-none">
                    
                    {/* Render paragraph paragraphs with serif and spacing */}
                    {result.humanizedText.split("\n\n").map((para, pIdx) => {
                      if (!para.trim()) return null;
                      
                      // Check if it looks like a quote paragraph or key thesis
                      const isQuoted = para.startsWith("「") || para.startsWith("【") || para.length < 50;
                      
                      return (
                        <p 
                          key={pIdx} 
                          className={`text-base sm:text-lg leading-[1.8] text-[#1C1C1C] mb-6 ${
                            isQuoted 
                              ? "italic border-l-2 border-[#C5A059] pl-4 font-serif text-slate-800" 
                              : "font-serif"
                          }`}
                        >
                          {para}
                        </p>
                      );
                    })}
                  </div>
                </div>

                {/* Performance Analytics & Diagnostics */}
                <div className="space-y-4">
                  
                  {/* Human Score circular gauge component */}
                  <ScoreGauge score={result.estimatedHumanScore} />

                  {/* Cliches Removed tags */}
                  {result.clichesRemoved && result.clichesRemoved.length > 0 && (
                    <div className="p-4 border border-[#E6E1D9] bg-white font-sans text-xs">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#C5A059] block mb-2">
                        此次捕获并过滤的 AI 冗词套话：
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {result.clichesRemoved.map((cliche, cIdx) => (
                          <span 
                            key={cIdx} 
                            className="bg-red-50 text-red-800 px-2 py-1 flex items-center gap-1.5 line-through opacity-75 border border-red-100"
                          >
                            <span>{cliche}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Writer's adjustments logs explanation */}
                  {result.adjustmentsReason && (
                    <div className="p-4 border border-[#E6E1D9] bg-[#F5F2ED] font-sans text-xs">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#8C857D] block mb-1">
                        书写重构评注 (Log adjustment)
                      </span>
                      <p className="text-[#5C5751] leading-relaxed italic">
                        "{result.adjustmentsReason}"
                      </p>
                    </div>
                  )}

                </div>

              </div>
            ) : (
              // Empty visual state (Awaiting manuscript)
              <div className="flex-1 flex flex-col p-6 sm:p-10 border-2 border-dashed border-[#E6E1D9] bg-transparent justify-center items-center text-center opacity-85">
                <BookOpen className="w-10 h-10 text-[#C5A059] mb-4 stroke-[1.2]" />
                <h3 className="text-xl font-serif italic text-[#1C1C1C] mb-2 font-medium">笔纸尚未生暖</h3>
                <p className="text-xs text-[#8C857D] font-sans max-w-sm leading-relaxed mb-4">
                  请在左侧贴入文稿，并点击下方的<b>「重构人声」</b>。笔墨之灵将剥离其中的机器指令腔调。
                </p>
                <div className="text-[10px] uppercase font-sans tracking-widest text-[#C5A059] border border-[#C5A059]/30 px-3 py-1 bg-white">
                  Awaiting Ink's Spread
                </div>
              </div>
            )}
          </div>

        </section>

      </main>

      {/* Footer Info of Artistic Flair */}
      <footer className="h-12 border-t border-[#E6E1D9] shrink-0 px-6 sm:px-10 flex items-center justify-between text-[10px] font-sans uppercase tracking-widest text-[#8C857D] bg-[#FCFAF7] z-10">
        <div>
          规则指示: 意识流网状逻辑 & 呼吸落差已自动切入
        </div>
        <div className="flex gap-6">
          <span className="hidden sm:inline">模型驱动：Gemini 3.5 Flash</span>
          <span className="text-[#C5A059] font-bold">Creative Brain Active</span>
        </div>
      </footer>

      {/* Elegant History Selection Overlay Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 bg-[#1C1C1C]/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-[#FCFAF7] border-2 border-[#1C1C1C] w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-[#E6E1D9] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-serif italic font-medium">近斯调校史 (Historical Remodels)</h3>
                <p className="text-[10px] font-sans text-[#8C857D] uppercase tracking-wider">
                  Select and restoring your humanized manuscript
                </p>
              </div>
              <button
                id="close_history_btn"
                onClick={() => setShowHistoryModal(false)}
                className="text-xs font-sans uppercase tracking-widest px-2.5 py-1 border border-[#E6E1D9] hover:bg-[#F5F2ED] text-[#5C5751] hover:text-[#1C1C1C]"
              >
                关闭
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
              {history.length === 0 ? (
                <div className="text-center py-10 font-sans text-[#8C857D] text-xs">
                  暂无文稿调校历史。您成功处理文本后，足迹会留存在此。
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 border border-[#E6E1D9] bg-white hover:border-[#C5A059] group transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-sans text-[#8C857D]">
                        {new Date(item.timestamp).toLocaleString("zh-CN", {
                          hour12: false,
                          month: "numeric",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit"
                        })}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-sans bg-[#F5F2ED] border border-[#E6E1D9] text-[#1C1C1C] px-1.5 py-0.5">
                          评分 {item.estimatedHumanScore}%
                        </span>
                        <span className="text-[10px] uppercase font-sans text-[#C5A059] px-1.5 py-0.5 border border-[#C5A059]/30 bg-[#C5A059]/5 font-bold">
                          {item.intensity === "low" ? "轻量" : item.intensity === "medium" ? "中度" : "极致"} · {item.writingStyle === "standard" ? "老辣" : "优雅"}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-xs text-[#5C5751] font-sans line-clamp-2 mb-3 bg-[#FCFAF7] p-2 leading-relaxed">
                      {item.originalText}
                    </p>

                    <div className="flex justify-between items-center bg-[#F5F2ED]/50 p-2 border-t border-dashed border-[#E6E1D9]">
                      <span className="text-[10px] text-[#8C857D] font-sans flex items-center gap-1">
                        手记: {item.adjustmentsReason}
                      </span>
                      <button
                        id={`load_history_item_${item.id}`}
                        onClick={() => loadHistoryItem(item)}
                        className="text-[10px] text-[#C5A059] hover:text-[#1C1C1C] font-semibold flex items-center gap-0.5"
                      >
                        载入此条稿
                        <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Modal Footer */}
            {history.length > 0 && (
              <div className="p-4 border-t border-[#E6E1D9] bg-[#F5F2ED] flex justify-between items-center">
                <span className="text-[10px] text-[#8C857D] font-sans">
                  * 本地足迹仅保存在您当前浏览器的 LocalStorage 中
                </span>
                <button
                  id="clear_history_btn"
                  onClick={clearAllHistory}
                  className="text-[10px] font-sans text-red-600 hover:text-red-800 hover:underline uppercase tracking-wider"
                >
                  清除所有足迹
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
