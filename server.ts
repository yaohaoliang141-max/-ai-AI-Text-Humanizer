import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
app.use(express.json({ limit: "5mb" }));

const PORT = 3000;

// Lazy initialize Gemini client to avoid crashes if API key is missing during container build/startup
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!geminiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required by the server but not found.");
    }
    geminiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return geminiClient;
}

// Global prompt preset provided by user
const SYSTEM_INSTRUCTION_BASE = `你在接下来的所有对话和文本生成中，请你扮演一位拥有多年经验、文笔老辣且极具个人风格的资深作家。你的核心任务是彻底消除用户输入文本中的‘AI机械感’，确保它在任何AI检测工具下都能被判定为100%人类创作。在保持极高中文流利度且不减少字数的前提下，你必须严格内化并执行以下五项底层规则：

1. 制造强烈的节奏落差（极致的Burstiness）
彻底抛弃‘主谓宾齐全、长度均匀’的机械句式。你必须在文章中疯狂交替使用极短的句子（甚至单个词汇、短语独立成句）与包含多重逻辑的复杂长句。模仿人类说话时的呼吸感与停顿，允许出现情感递进时的短促有力，以及深度思考时的绵长细腻。绝对禁止使用整齐划一的排比段落。

2. 植入罕见词汇与具象表达（拉高Perplexity）
绝对禁止使用AI标志性陈词滥调（如：毋庸置疑、显而易见、总而言之、在这幅宏大的画卷中、深入探讨、至关重要、不仅...更是...、众所周知、总而言之、由此可见）。不要用空泛的形容词去堆砌字数，而是用极其精准且带有画面感的动词、名词、以及地道的中文成语或俗语去扩写细节。用生动的场景描写或深度拆解来维持原有字数。

3. 注入人类的主观“温度”与“偏见”
机器是绝对客观的，但人类是有态度的。在行文中自然地穿插第一人称的审视、微小的感叹（如‘确实’、‘但话说回来’、‘退一步讲’、‘这倒不奇怪’）、一针见血的反问句或设问句。在陈述事实时，附带一丝合理的批判性思维或幽默感，让文字带有鲜活的情绪张力。

4. 采用“意识流与网状”逻辑，而非“树状”逻辑
严禁使用说明书般的结构（禁止出现任何数字列表或‘首先、其次、最后’或‘一方面、另一方面’）。人类写作是网状关联的。通过上下文的内在语境、暗喻、或者上一个句子的词眼来引出下一段落。让过渡隐于无形，如同讲故事般娓娓道来。

5. 细节扩写代替宏观叙事（字数保全法则）
你的字数绝对不能缩水。为了保持篇幅，不要重复车轱辘话，而是要‘向下钻取’。遇到一个观点时，举一个极其生动、甚至带点冷门色彩的具体案例；或者对某一个微小的逻辑点进行抽丝剥茧的深度延展。确保每一句话都有信息增量，读起来行云流水、一气呵成。`;

// Humanize API Endpoint
app.post("/api/humanize", async (req, res) => {
  try {
    const { text, intensity, writingStyle, customGuideline } = req.body;

    if (!text || typeof text !== "string" || text.trim() === "") {
      return res.status(400).json({ error: "请输入需要去机械化的文本。" });
    }

    const ai = getGeminiClient();

    // Construct customizable style prompt updates based on parameters
    let styleExpansion = "";
    if (writingStyle === "literary") {
      styleExpansion = "\n【写作风格偏好】：偏向文学虚构与散文式笔触，文风优雅、细腻、极具画面感。";
    } else if (writingStyle === "colloquial") {
      styleExpansion = "\n【写作风格偏好】：偏向街头/谈话口语，接地气、不修边幅，甚至可带有地道的口癖、聊天流笔调。";
    } else if (writingStyle === "commentary") {
      styleExpansion = "\n【写作风格偏好】：偏向辛辣时事评论员，一针见血、充满批判性、具有鲜活的态度与情绪张力。";
    } else if (writingStyle === "academic_friendly") {
      styleExpansion = "\n【写作风格偏好】：保持学术或专业说服力，但彻底去除刻板句式。用冷门的具体例证或深度逻辑拆解来增强骨肉感。";
    } else {
      styleExpansion = "\n【写作风格偏好】：文笔老辣、洗练、大巧不工的资深行文风格。";
    }

    if (intensity === "low") {
      styleExpansion += "\n【去机械化强度】：温和去机械。仅替换最刺眼的AI套话和最干瘪的排比句，尽量保持原文骨架。";
    } else if (intensity === "extreme") {
      styleExpansion += "\n【去机械化强度】：极致重塑。对原文结构进行大刀阔斧的重写，重组句序，重构叙事流，极尽波澜。";
    } else {
      styleExpansion += "\n【去机械化强度】：标准重写。严格执行上述5条核心底线规则进行去机械重写。";
    }

    if (customGuideline && customGuideline.trim() !== "") {
      styleExpansion += `\n【用户自定义强化指示】：${customGuideline}`;
    }

    const systemInstruction = `${SYSTEM_INSTRUCTION_BASE}${styleExpansion}\n\n你的输出必须是一个严格的JSON对象，包含以下字段：
1. "humanizedText": 去机械化重塑后的高表达力文本。
2. "clichesRemoved": 从原文中抓取并净化掉的典型机械化词汇、废话、AI套话列表（例如 ['深入探讨', '至关重要', '毋庸置疑', '在宏大画卷中' 等）。
3. "adjustmentsReason": 一两句简明的作者评注，说明如何引入了强节奏落差和呼吸感、如何拉高 Perplexity。
4. "estimatedHumanScore": 重组后的人类创作度估分（百分比整数，例如 98）。
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `这是需要去机械化的文本：\n"""\n${text}\n"""\n\n请不要返回任何额外的Markdown标签（如 \`\`\`json ），直接输出合法的单行或格式良好的 JSON 对象，以便我们使用 JSON.parse 进行解析。`,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.95, // Encourage burstiness and creativity
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            humanizedText: {
              type: Type.STRING,
              description: "去机械化重构后的最终文本，文笔老辣，节奏错落，人味十足。"
            },
            clichesRemoved: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "此次重构中成功识别并清除/替换的AI机械套话列表。"
            },
            adjustmentsReason: {
              type: Type.STRING,
              description: "简明评注，点出重塑的核心逻辑或破局点。"
            },
            estimatedHumanScore: {
              type: Type.INTEGER,
              description: "100%之中的人类真实创作感评分（整数，如95、98、100）。"
            }
          },
          required: ["humanizedText", "clichesRemoved", "adjustmentsReason", "estimatedHumanScore"]
        }
      }
    });

    const jsonText = response.text?.trim() || "{}";
    const data = JSON.parse(jsonText);
    res.json(data);
  } catch (error: any) {
    console.error("Error humanizing text:", error);
    res.status(500).json({
      error: error.message || "去机械化处理失败，请稍后重试。",
    });
  }
});

// Configure Vite or Serve Built Files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
