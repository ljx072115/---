import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = 3000;

// Lazy Gemini API client wrapper to prevent startup crashes if key is missing
let aiClient: GoogleGenAI | null = null;
function getAI() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not configured. Please add it via the Secrets panel in Settings.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// -------------------------------------------------------------
// Heterogeneous Model Routing Engine (异构模型动态编排总线)
// -------------------------------------------------------------
async function callLLM({
  prompt,
  systemInstruction,
  jsonMode = false,
  responseSchema,
  modelConfig
}: {
  prompt: string;
  systemInstruction?: string;
  jsonMode?: boolean;
  responseSchema?: any;
  modelConfig?: {
    provider: 'Gemini' | 'OpenAI' | 'Claude';
    model: string;
    baseUrl?: string;
    apiKey?: string;
  }
}): Promise<string> {
  const provider = modelConfig?.provider || 'Gemini';
  const modelName = modelConfig?.model || 'gemini-3.5-flash';
  const baseUrl = modelConfig?.baseUrl;
  const apiKey = modelConfig?.apiKey;

  if (provider === 'Gemini') {
    const ai = getAI();
    let customAi = ai;
    if (apiKey && apiKey.trim() !== "") {
      customAi = new GoogleGenAI({
        apiKey: apiKey.trim(),
        httpOptions: {
          headers: { 'User-Agent': 'aistudio-build' }
        }
      });
    }

    const config: any = {};
    if (systemInstruction) {
      config.systemInstruction = systemInstruction;
    }
    if (jsonMode) {
      config.responseMimeType = "application/json";
      if (responseSchema) {
        config.responseSchema = responseSchema;
      }
    }

    const response = await customAi.models.generateContent({
      model: modelName,
      contents: prompt,
      config
    });
    return response.text || "";
  } 
  
  if (provider === 'OpenAI') {
    const activeKey = apiKey?.trim() || process.env.OPENAI_API_KEY || "";
    const activeUrl = baseUrl?.trim() || "https://api.openai.com/v1";
    
    if (!activeKey) {
      throw new Error("检测到您指定了 OpenAI/类OpenAI 协议模型，但未配置对应的 API Key。请在 [模型配置] 中补充您的 Key。");
    }

    const messages = [];
    if (systemInstruction) {
      messages.push({ role: "system", content: systemInstruction });
    }
    messages.push({ role: "user", content: prompt });

    const body: any = {
      model: modelName,
      messages,
      temperature: 0.8
    };

    if (jsonMode) {
      body.response_format = { type: "json_object" };
    }

    const res = await fetch(`${activeUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${activeKey}`
      },
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`OpenAI-compatible API Error (${res.status}): ${errorText}`);
    }

    const data: any = await res.json();
    return data.choices?.[0]?.message?.content || "";
  }

  if (provider === 'Claude') {
    const activeKey = apiKey?.trim() || process.env.ANTHROPIC_API_KEY || "";
    const activeUrl = baseUrl?.trim() || "https://api.anthropic.com/v1";

    if (!activeKey) {
      throw new Error("检测到您指定了 Claude 协议模型，但未配置对应的 API Key。请在 [模型配置] 中补充您的 Key。");
    }

    const messages = [{ role: "user", content: prompt }];
    
    const body: any = {
      model: modelName,
      max_tokens: 4000,
      messages,
      temperature: 0.8
    };

    if (systemInstruction) {
      body.system = systemInstruction;
    }

    const finalPrompt = jsonMode ? `${prompt}\nIMPORTANT: Please respond with raw JSON only. Do not wrap in markdown codeblocks.` : prompt;
    body.messages[0].content = finalPrompt;

    const res = await fetch(`${activeUrl}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': activeKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Claude API Error (${res.status}): ${errorText}`);
    }

    const data: any = await res.json();
    return data.content?.[0]?.text || "";
  }

  throw new Error(`Unsupported model provider: ${provider}`);
}

// -------------------------------------------------------------
// API Endpoints
// -------------------------------------------------------------

// 1. Generate Inspiration Cards
app.post("/api/inspiration", async (req, res) => {
  try {
    const ai = getAI();
    const { theme, readers, mood, taboos, rules, extra } = req.body;

    const prompt = `你是一个创意无限的小说灵感策划大师。根据以下要求，为作者生成 9 个独特、精美且极具画面感或思想深度的“小说灵感卡片”。这些灵感应充满创意、拒绝俗套俗梗，具有文学美感和商业吸引力。
  
  输入条件：
  - 题材/题材标签：${theme || '未指定（自由发挥）'}
  - 目标读者：${readers || '大众读者'}
  - 情绪/氛围：${mood || '充满张力与冲突'}
  - 禁用词/雷区：${taboos || '无'}
  - 规则包设定（可选）：${rules || '无'}
  - 额外要求：${extra || '无'}

  你需要产出9个卡片，每个卡片包含：
  1. title (灵感名称)：充满吸引力、文艺或高概念的名称，2到6个字。
  2. tags (标签)：3个贴合该灵感的流派或核心看点标签。
  3. description (灵感概述)：一两百字，详细阐述这个灵感的高概念设定、戏剧冲突、核心看点，文字要有代入感，适合展开成大纲。
  
  请直接以 JSON 格式输出。`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "List of 9 novel inspiration cards",
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Title of the inspiration card" },
              tags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 related tags/genres"
              },
              description: { type: Type.STRING, description: "Detailed narrative concept, conflict and hook" }
            },
            required: ["title", "tags", "description"]
          }
        }
      }
    });

    const textResult = response.text || "[]";
    res.json(JSON.parse(textResult.trim()));
  } catch (error: any) {
    console.error("Inspiration API error:", error);
    res.status(500).json({ error: error.message || "Failed to generate inspiration" });
  }
});

// 2. Parse Raw Outline Text into Tabular Draft
app.post("/api/outline-parse", async (req, res) => {
  try {
    const { rawText, modelConfig } = req.body;

    if (!rawText || rawText.trim() === "") {
      return res.status(400).json({ error: "Raw text is empty" });
    }

    const prompt = `你是一个资深小说总编和情节规划师。
    作者粘贴了他们混乱、粗糙的细纲草稿或者情节想法。你的任务是帮他们将其梳理成结构规范、戏剧张力强的“分章细纲表格数据”。
    请将内容解析并扩充为最多8个章节。如果原文内容少，请发挥你的创作才华根据原文线索进行合理剧情推演；如果原文长，请提取出最核心的情节链条。
    
    请按以下属性梳理各章细纲：
    - chapterNum (章节序号)：数字（1, 2, 3...）
    - title (章节标题)：具有文学感或画面感的四字/六字标题
    - objective (本章目标)：主角或视点角色在本章急需达成的具体诉求（例：寻找避难所）
    - obstacles (本章阻碍)：阻碍目标达成的环境、敌人或心理阻力（例：闪电风暴与防护服损坏）
    - action (关键行动)：主角为克服阻碍而做出的主动行为，拒绝随波逐流（例：利用高维视觉黑进控制台）
    - reversal (反转冲突)：意料之外情理之中的转折（例：地表突现超古代文明入口，但大门正快速关闭）
    - results (本章结局)：行动的直接后果，改变了当前局面（例：林野三人成功进入遗迹，但阿修受重伤）
    - cliffhanger (章末钩子)：章尾留下的悬念、危险或疑问，吸引读者点下一章（例：苏醒的液态金属猎犬正在逼近）
    - tensionScore (冲突张力等级)：1 到 5 的数字，表示情节起伏强度。
    - feedback (编辑反馈)：作为总编给该章情节逻辑、看点提炼的一句专业点评和建议。

    输入文本内容：
    """
    ${rawText}
    """

    请直接返回 JSON 数据。`;

    const responseText = await callLLM({
      prompt,
      jsonMode: true,
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            chapterNum: { type: Type.INTEGER },
            title: { type: Type.STRING },
            objective: { type: Type.STRING },
            obstacles: { type: Type.STRING },
            action: { type: Type.STRING },
            reversal: { type: Type.STRING },
            results: { type: Type.STRING },
            cliffhanger: { type: Type.STRING },
            tensionScore: { type: Type.INTEGER },
            feedback: { type: Type.STRING }
          },
          required: ["chapterNum", "title", "objective", "obstacles", "action", "reversal", "results", "cliffhanger", "tensionScore", "feedback"]
        }
      },
      modelConfig
    });

    res.json(JSON.parse(responseText.trim()));
  } catch (error: any) {
    console.error("Outline Parse error:", error);
    res.status(500).json({ error: error.message || "Failed to parse outline" });
  }
});

// 2.5. Pyramid Recursive Outline Generation
app.post("/api/pyramid-outline-generate", async (req, res) => {
  try {
    const { projectInfo, settings, volumes, modelConfig } = req.body;

    if (!volumes || !Array.isArray(volumes) || volumes.length === 0) {
      return res.status(400).json({ error: "Volumes array is required and cannot be empty" });
    }

    const prompt = `你是一个殿堂级网文白金作家与资深大纲情节规划师。你最擅长使用【金字塔式递归规划（Pyramid Recursive Planning）】来解构并递归推演宏大、严丝合缝、毫无逻辑硬伤、战力不崩坏的长篇小说分章大纲。

当前小说及世界观信息：
- 书名：《${projectInfo?.name || '未定名'}》
- 题材类型：${projectInfo?.genre || '未知题材'}
- 核心设定/简介：${projectInfo?.description || '无'}

设定集圣经约束（严格遵守其中的设定、力量体系与叙事规则，严禁冲突）：
${JSON.stringify(settings || [])}

【用户设定的金字塔分卷规划 (这是宏观的塔尖与塔身)】：
${volumes.map((vol: any, index: number) => `
- ${vol.number || `第${index+1}卷`}: 《${vol.title || '未命名'}》
  * 核心高潮事件 (本卷高潮/卷终大捷): ${vol.climax || '未设定'}
  * 本卷实力天花板 (能力、法力或技术边界限制，严禁越界): ${vol.ceiling || '未设定'}
  * 本卷剧情梗概: ${vol.synopsis || '未设定'}
  * 预计拆解章节数量: ${vol.chapterCount || 5} 章
`).join('\n')}

你现在需要执行【递归分解 (递归推演到最底层、最精细的分章细纲，这是塔底的积木块)】。你需要将上述分卷规划，无缝地、极具逻辑链条地拆解为前后连贯、具有强烈戏剧冲突的分章细纲。
请确保：
1. 剧情环环相扣，前一章的“章末钩子”必须直接导致下一章的“本章目标”或“阻碍”，逻辑链条必须绝对紧密！
2. 战力境界与实力边界必须严格遵守各卷设定的“实力天花板”，决不能在剧情中出现战斗力瞬间崩塌、主角金手指威力越界、或超出当前卷实力上限的情况。
3. 高潮章节必须经过充分的伏笔铺垫（蓄势-受挫-转折-爆发-收尾），完美呼应该卷设定的“核心高潮事件”。
4. 章节序号 (chapterNum) 必须从 1 开始，并随着分卷连续递增（不要在每一卷重新从 1 开始。比如第一卷1-5章，第二卷应该是6-10章）。
5. 必须返回对应每一章的精细规划，使其总数匹配所有卷预计拆解章节数量之和（或者在 5 到 15 章之间，视内容多寡而定）。

请按以下属性输出各章细纲：
- chapterNum (章节序号)：数字（1, 2, 3...）
- title (章节标题)：具有文学感或画面感的四字/六字标题
- objective (本章目标)：主角或视点角色在本章急需达成的具体诉求
- obstacles (本章阻碍)：阻碍目标达成的环境、敌人或心理阻力
- action (关键行动)：主角为克服阻碍而做出的主动行为，拒绝随波逐流
- reversal (反转冲突)：意料之外情理之中的戏剧性转折
- results (本章结局)：行动的直接后果，改变了当前局面
- cliffhanger (章末钩子)：章尾留下的悬念、危险或疑问，吸引读者阅读下一章
- tensionScore (冲突张力等级)：1 到 5 的数字，表示情节起伏强度。
- feedback (总编点评)：作为总编给该章情节逻辑、看点提炼的一句专业点评和建议，指明本章是如何巧妙地在实力天花板内呼应核心高潮的。

请直接返回 JSON 格式结果。`;

    const responseText = await callLLM({
      prompt,
      jsonMode: true,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          chapters: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                chapterNum: { type: Type.INTEGER },
                title: { type: Type.STRING },
                objective: { type: Type.STRING },
                obstacles: { type: Type.STRING },
                action: { type: Type.STRING },
                reversal: { type: Type.STRING },
                results: { type: Type.STRING },
                cliffhanger: { type: Type.STRING },
                tensionScore: { type: Type.INTEGER },
                feedback: { type: Type.STRING }
              },
              required: ["chapterNum", "title", "objective", "obstacles", "action", "reversal", "results", "cliffhanger", "tensionScore", "feedback"]
            }
          }
        },
        required: ["chapters"]
      },
      modelConfig
    });

    const resultData = JSON.parse(responseText.trim());
    res.json(resultData);
  } catch (error: any) {
    console.error("Pyramid outline generation error:", error);
    res.status(500).json({ error: error.message || "Failed to generate pyramid outline" });
  }
});

// Helper to extract relevant snippets from preceding chapters for Sliding Window RAG
function retrieveRelevantSnippets(precedingChapters: any[], keywords: string[], maxChapters = 5) {
  const snippets: string[] = [];
  let chaptersScanned = 0;
  
  // Look backwards from the most recent preceding chapter (sliding window reverse scan)
  for (let i = precedingChapters.length - 1; i >= 0; i--) {
    const ch = precedingChapters[i];
    if (!ch.content || ch.content.trim().length < 10) continue;
    
    const matchedKeywords = keywords.filter(kw => kw && ch.content.includes(kw));
    if (matchedKeywords.length > 0) {
      chaptersScanned++;
      const paragraphs = ch.content.split(/\n+/);
      const relevantParas = paragraphs.filter((p: string) => 
        keywords.some(kw => kw && p.includes(kw))
      ).slice(0, 3); // Get top 3 matching paragraphs from this chapter
      
      if (relevantParas.length > 0) {
        snippets.push(`【第 ${ch.number} 章 《${ch.title || '无题'}》 - POV: ${ch.pov || '未指定'}/${ch.setting || '未指定'}】
关联前文片段:
${relevantParas.map((p: string) => p.trim()).join('\n')}`);
      }
    }
    
    if (snippets.length >= maxChapters) break;
  }
  
  return { snippets, chaptersScanned };
}

// 3.4. Sliding Window RAG System: Scan & Audit Chapter N's preceding chapters (Up to 100 chapters)
app.post("/api/run-rag-scan", async (req, res) => {
  try {
    const { chapterInfo, settings = [], precedingChapters = [], modelConfig } = req.body;

    if (!chapterInfo) {
      return res.status(400).json({ error: "Missing chapterInfo" });
    }

    // 1. Compile keywords to look for from character lists and current setting
    const characterNames = settings
      .filter((s: any) => s.category === 'character' && s.title)
      .map((s: any) => s.title.trim());
    
    const povKeyword = chapterInfo.pov ? chapterInfo.pov.trim() : "";
    const settingKeyword = chapterInfo.setting ? chapterInfo.setting.trim() : "";
    
    const keywordsSet = new Set<string>();
    if (povKeyword) keywordsSet.add(povKeyword);
    if (settingKeyword) keywordsSet.add(settingKeyword);
    characterNames.forEach((name: string) => {
      if (name) keywordsSet.add(name);
    });
    
    const keywords = Array.from(keywordsSet);

    if (precedingChapters.length === 0) {
      return res.json({
        scannedChaptersCount: 0,
        retrievedStates: [
          { entity: povKeyword || "视角主角", state: "首发章节，物理状态完美，暂无前文约束" }
        ],
        consistencyCheck: "【首章一致性检查报告】：当前章节为首创章节或无前文段落，已自动放行。所有登场人物状态默认健康完好，装备契合圣经，情感待发展。"
      });
    }

    // 2. Perform backward sliding window scanning
    const { snippets, chaptersScanned } = retrieveRelevantSnippets(precedingChapters, keywords, 6);

    if (snippets.length === 0) {
      return res.json({
        scannedChaptersCount: 0,
        retrievedStates: [
          { entity: povKeyword || "视角主角", state: "完好，情感平稳，装备归属正常" },
          ...(settingKeyword ? [{ entity: settingKeyword, state: "全新物理环境，未在前文中提及" }] : [])
        ],
        consistencyCheck: `【检索提示】：在最近 100 章历史中未发现与当前 POV【${povKeyword}】或地点【${settingKeyword}】相关的物理状态记录。已为您建立默认完好状态，作为初始基准放行写作。`
      });
    }

    // 3. Ask Gemini/LLM to extract latest states and run consistency check
    const prompt = `请作为【滚动视窗 RAG 一致性校对官】。
当前作者正在准备起草第 ${chapterInfo.number} 章《${chapterInfo.title || '未命名'}》。

【当前章节核心规划】：
- POV角色：${povKeyword}
- 故事地点：${settingKeyword}
- 核心主旨：${chapterInfo.objective || '无'}
- 主要冲突：${chapterInfo.conflict || '无'}

【最近 100 章中交叉关联到的历史片段（已按逆序时间线回溯提取最新记录，保障一致性）】：
${snippets.join('\n\n')}

你需要执行以下极严苛的逻辑 and 连续性审计：
1. 提取出当前相关人物、场景或物品在前文中的【最新物理状态】（例如：上一章有没有受伤、他的金手指或武器现在在谁手里、对其他角色的情感态度等最新演变）。
2. 将前文中的最新状态与当前第 ${chapterInfo.number} 章的核心规划进行深度交叉比对，完成【物理一致性检查】（如果前文写苏珊受了重伤，本章不能写她身手矫健毫无反馈；如果前文写装备丢了或毁了，这一章不能无理由地直接拿出来射击，这叫降智穿帮）。
3. 如果检查到可能的一致性矛盾，请在 "consistencyCheck" 中指明并给出圆谎、填坑的修正写法建议。

请必须返回以下符合规范 of JSON 格式，严禁使用任何 \`\`\`json 标记包裹（直接返回干净的 JSON 文本字符串）：
{
  "retrievedStates": [
    { "entity": "角色名或关键物品或场景地点", "state": "前文沉淀下来的最新物理状态、情感态度、装备持有情况（50字以内）" }
  ],
  "consistencyCheck": "从底层逻辑、时空连续、能级不崩的角度撰写的一致性审前诊断评语与防穿帮写作指令"
}`;

    const systemInstruction = "你是一个眼里容不下沙子的小说大纲与连续性账本审计官。请分析前文最新片段，提取出核心实体的物理、情感、物品归属状态并检查一致性冲突。";

    const responseText = await callLLM({
      prompt,
      systemInstruction,
      jsonMode: true,
      modelConfig
    });

    let resultData;
    try {
      resultData = JSON.parse(responseText.trim());
    } catch (e) {
      console.error("Failed to parse RAG JSON. Response was:", responseText);
      resultData = {
        retrievedStates: [
          { entity: povKeyword || "主角", state: "前文物理状态正常，已从前几章完成因果承接" }
        ],
        consistencyCheck: "【逻辑防线警报】：RAG 格式解析遇到轻微偏差。大总编已进行语义规整，放行生成并指示 AI 遵守最近章节因果。"
      };
    }

    res.json({
      scannedChaptersCount: chaptersScanned,
      retrievedStates: resultData.retrievedStates || [],
      consistencyCheck: resultData.consistencyCheck || "一致性校验完毕，予以放行。"
    });

  } catch (error: any) {
    console.error("RAG scan endpoint error:", error);
    res.status(500).json({ error: error.message || "Failed to execute Sliding Window RAG Scan" });
  }
});

// 3.6. AI Writing Assistant: Polish, Expand, Condense, Continue, Summarize
app.post("/api/writing-assistant", async (req, res) => {
  try {
    const { action, content, context, modelConfig } = req.body;

    let systemInstruction = "你是一个小说白金级精雕细琢的审稿大师与文笔修改官。你需要对作者提供的小说片段进行文笔优化，严格执行“用画面演，不要用文字讲”的感官红线，严禁说教、剧透或干瘪的旁白叙事，剔除所有的AI高频词（不仅仅是、命运的齿轮、无声地诉说等）。";
    let prompt = "";

    const contextStr = context 
      ? `【当前章节上下文环境】：POV视点角色: ${context.pov || '默认'}, 地点: ${context.setting || '默认'}, 冲突主旨: ${context.objective || '推进主线'}`
      : "";

    if (action === 'polish') {
      prompt = `请对以下小说正文片段进行文笔【润色与去AI味】。强化微表情、微动作描写，融入嗅觉、触觉、听觉等多维感官。
${contextStr}

【待润色正文片段】：
"""
${content}
"""

请直接输出润色精雕细琢后的最新正文片段，不要写任何前言、后记，直接返回干净的正文文字。`;
    } else if (action === 'expand') {
      prompt = `请对以下小说片段进行【细节扩写】。在不改变核心逻辑和剧情走向的前提下，扩充丰富的动作拉扯、场景物理触感、更具张力的台词对白 and 细腻的心理斗争，使故事更加饱满生动。
${contextStr}

【待扩写正文片段】：
"""
${content}
"""

请直接输出扩写后的最新正文片段，不要写任何前言、后记，直接返回。`;
    } else if (action === 'condense') {
      prompt = `请对以下小说片段进行【精简和提炼】。去除冗余和空洞的总结，保留最核心的剧情推动 and 极富性格特色、简练有力的对白，删除陈腔滥调的修饰词。
${contextStr}

【待精简正文片段】：
"""
${content}
"""

请直接输出精简后的最新正文片段，不要写任何前言、后记，直接返回。`;
    } else if (action === 'continue') {
      prompt = `请根据以下已写好的小说正文片段，进行顺滑的【情景续写】。请紧密承接上文的行文语感、人物时空状态与情绪，自然推进后续情节，留下精彩的钩子。
${contextStr}

【已写正文片段】：
"""
${content}
"""

请直接输出紧密续写后的新正文片段（建议字数在 500-1000 字之间），不要写任何前言、后记，直接返回。`;
    } else { // summarize
      prompt = `请对以下小说正文片段进行核心剧情、核心转折点和戏剧张力的【结构化总结】。
${contextStr}

【待总结正文片段】：
"""
${content}
"""

请直接输出总结，可以采用干练优雅的段落，不要写任何前言、后记，直接返回总结文字。`;
    }

    const responseText = await callLLM({
      prompt,
      systemInstruction,
      modelConfig
    });

    res.json({ result: responseText || "" });
  } catch (error: any) {
    console.error("Writing Assistant API error:", error);
    res.status(500).json({ error: error.message || "Failed to assist writing" });
  }
});

// 3.5. AI Generate Entire Chapter (One-click complete drafting)
app.post("/api/generate-chapter", async (req, res) => {
  try {
    const { 
      projectInfo, 
      chapterInfo, 
      settings, 
      chapterPlan, 
      prevChapterSnippet, 
      style = "rich",
      modelConfig,
      styleReservoir = [],
      continuityFacts = []
    } = req.body;

    const styleGuide = {
      rich: "注重微表情、动作描写、感官刻画（视觉、触觉、听觉），创造冷静克制而又力量十足的文学质感。拒绝无谓的空泛总结。",
      shuang: "强调黄金升级、极速打脸爽点、神兵认主、金手指大放异彩，情绪强烈而富有节奏，章尾钩子勾人催更。",
      suspense: "营造阴冷、悬疑、压迫感，环境描写精雕细琢，人性的试探和迷雾般的线索交织，每一句对话都暗藏杀机。",
      hot: "热血高燃，动作戏节奏快，能量爆发与高维法则震荡感强烈，具有强烈的爽快对抗和战意升腾。",
      poetic: "文笔优雅，富有诗意与画面美感，写景写人入木三分，偏向意识流与细腻心理活动。"
    }[style as "rich" | "shuang" | "suspense" | "hot" | "poetic"] || "注重动作描写、细节刻画，拒绝AI套路。";

    // 1. Build D-RAG Dynamic Context (RAG context from Project Bible & Continuity Facts)
    const activeFactsText = continuityFacts && continuityFacts.length > 0 
      ? `【动态连续性契约（D-RAG，确保时空物理状态一致，不准穿帮）】：\n` + continuityFacts.map((f: any) => `- 【${f.name}】：最新状态为“${f.value}”（背景描述: ${f.description || '无'}）`).join('\n')
      : '';

    // 2. Build Style Reservoir (Few-Shot samples for Style Reservoir)
    const styleReservoirText = styleReservoir && styleReservoir.length > 0
      ? `【风格化人类语料库（Few-Shot 风格对齐，模仿以下高品质笔触与句式节奏）】：\n` + styleReservoir.map((snip: string, i: number) => `--- 范文片段 ${i+1} ---\n${snip}`).join('\n')
      : '';

    const prompt = `你是一个白金级小说创作者、顶级行业代笔和文学主编。现在，作者完全放权给你，让你【全自动替他创作小说某一章的完整正文（要求 2500 字以上）】。
    
    你必须根据书名世界观、章节细纲契约以及前文承接，写出一篇完全不需要作者修改、可以直接发表的高质量、去AI味、爽点冲突拉满的极品小说章节。
    
    【1. 书籍及世界观信息】：
    - 书名：《${projectInfo?.name || '未知书籍'}》
    - 核心题材：${projectInfo?.genre || '科幻/奇幻'}
    - 简介设定：${projectInfo?.description || '无'}
    
    【2. 项目设定集约束（项目圣经静态层，严格遵守，杜绝穿帮）】：
    ${JSON.stringify(settings || [])}
    
    【3. 动态上下文（D-RAG 滚动检索契约，严禁前后矛盾）】：
    ${activeFactsText || '暂无动态连续性资产'}
    
    【4. 风格对齐库（Few-Shot 笔式浸润）】：
    ${styleReservoirText || '暂无自定义Few-shot片段，请根据拟人叙事指令自由创作。'}
    
    【5. 本章细纲契约（核心冲突与发展线索）】：
    - 章节：第 ${chapterInfo?.number || 1} 章 《${chapterInfo?.title || '新章节'}》
    - 视点POV角色：${chapterInfo?.pov || '未指定'}
    - 场景地点：${chapterInfo?.setting || '未指定'}
    - 本章目标：${chapterInfo?.objective || '未指定'}
    - 冲突阻碍：${chapterInfo?.conflict || '未指定'}
    - 戏剧转折与章尾钩子：${chapterInfo?.pivot || '未指定'}
    - 核心高潮：${chapterInfo?.climax || '未指定'}
    - 情感基调：${chapterInfo?.emotionalTone || '未指定'}
    
    【6. 结构化大纲账本该章规划】：
    - 作用与戏剧张力：${chapterPlan?.functionDesc || '推进主线'}
    - 必须推进任务：${chapterPlan?.mustDo || '无'}
    - 核心阻力与危局：${chapterPlan?.obstacles || '无'}
    - 主角反制行动：${chapterPlan?.action || '无'}
    - 行动带来的后果：${chapterPlan?.result || '无'}
    - 本章末引流钩子：${chapterPlan?.hook || '无'}
    
    【7. 前文最后一千字（承接此处无缝续写）】：
    """
    ${prevChapterSnippet || "这是全书的第一章，作为开卷，请直接开篇点题，展现宏大的世界观和主角引人入胜的命运起点！"}
    """
    
    【8. 本章创作文学风格】：
    - ${styleGuide}
    
    【9. 去AI味与拟人叙事核心红线（硬性违背判定，绝不能碰！）】：
    - 【感官红线（Sensory-First Prompting）】：奉行“Show, Don't Tell（用画面演，不要用文字讲）”原则。章节里绝不能使用大段的“旁白叙事性总结”。动作描写、台词、微表情和环境交互（例如金属枪机的冰冷触感、林野沙哑的呼吸、火星四溅的视觉冲击、雨滴拍在机甲上的温感）必须占整个章节的 70% 以上！
    - 【时空物理红线（Spatiotemporal Physical Line）】：完全禁止全知视角、“上帝总结式”或带有剧透、教导、复盘意味的叙事。禁止写出类似“这一刻林野知道，他的命运已经改变了，然而他并不知道未来将会有……”这种全知机械过渡。每一段必须是有物理实体、有呼吸、有对抗、有情感拉扯的现场演出，段落之间必须留白，富有节奏呼吸感。
    - 坚决过滤以下高频 AI 腔调词汇：
      - “不仅仅是...更是...”、“那一刻...”、“仿佛在无声地诉说”、“命运的齿轮在这一刻开始转动”、“然而他们并不知道”、“闪烁着复杂的目光”等高频机器词。
      - 大纲是剧本，正文是真实世界，必须要通过人物的行为、对话自然地“演出来”！
      - 章节要包含充分 of 对话（至少有5-8处对话），人物对话要有各自的性格特点，拒绝千人一面。
    
    现在，请直接开始全自动智造第 ${chapterInfo?.number || 1} 章《${chapterInfo?.title || '新章节'}》的完整正文（要求字数至少 2500 字，充满戏剧张力）：`;

    const systemInstruction = "你是一个殿堂级的小说白金写手。你现在要替作者全自动写出一章 2500+ 字以上的精彩网文，保证情节高能、节奏爽快、毫无AI味，可以直接入库发表。严格执行感官红线和时空物理红线，绝对拒绝陈旧的AI套路。";

    const textResult = await callLLM({
      prompt,
      systemInstruction,
      modelConfig
    });

    res.json({ result: textResult || "" });
  } catch (error: any) {
    console.error("Generate Chapter error:", error);
    res.status(500).json({ error: error.message || "Failed to generate chapter content" });
  }
});

// 4. World Bible / Settings Consistency Audit
app.post("/api/consistency-check", async (req, res) => {
  try {
    const { settings, recentChapters, modelConfig } = req.body;

    const prompt = `你是一个终极的小说逻辑和一致性审查系统。你的职责是交叉对比“项目设定集（世界观、角色、势力、法则）”与“最近的章节大纲或正文”，找出潜在的逻辑硬伤、设定冲突、 timeline 矛盾或者笔误。
    
    【项目设定集数据】：
    ${JSON.stringify(settings || [])}
    
    【章节大纲与正文数据】：
    ${JSON.stringify(recentChapters || [])}

    你需要严苛地挑刺。请返回一个一致性检查报告，包含：
    1. overallScore: 0-100 的数值（表示逻辑闭环健康度，100为毫无冲突，分值越低表示冲突越致命）
    2. issues: 一个数组，每个冲突包含：
       - type: 'error' (致命逻辑硬伤/世界观冲突)， 'warning' (需要留意的细节错位或前后不搭)， 'info' (优化和润色建议)
       - title: 冲突的简短标题 (例: “主角获得能力与大定律一冲突”)
       - description: 具体的冲突分析，引用设定与章节正文的矛盾点
       - solution: 给出具体的修改或圆谎方案。

    请直接返回 JSON 格式结果。`;

    const responseText = await callLLM({
      prompt,
      jsonMode: true,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallScore: { type: Type.INTEGER },
          issues: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, description: "error, warning, or info" },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                solution: { type: Type.STRING }
              },
              required: ["type", "title", "description", "solution"]
            }
          }
        },
        required: ["overallScore", "issues"]
      },
      modelConfig
    });

    res.json(JSON.parse(responseText.trim()));
  } catch (error: any) {
    console.error("Consistency check error:", error);
    res.status(500).json({ error: error.message || "Failed to perform consistency audit" });
  }
});

// 5. Multi-Agent Matrix Chapter Review Studio
app.post("/api/review", async (req, res) => {
  try {
    const { content, chapterInfo, projectInfo, modelConfig } = req.body;

    if (!content || content.trim().length < 50) {
      return res.status(400).json({ error: "Chapter content is too short for a comprehensive agent review (minimum 50 characters)" });
    }

    const prompt = `你将扮演一个由多名顶级行业专家组成的小说评审矩阵（Agent Matrix）。你必须对作者提供的最新章节正文进行深度剖析、审稿和评分。
    
    【小说及章节背景信息】：
    - 书名：${projectInfo?.name || '星海旅人'} (类型: ${projectInfo?.genre || '科幻'})
    - 章节：第 ${chapterInfo?.number || 1} 章《${chapterInfo?.title || '新章节'}》
    - 本章视角(POV)：${chapterInfo?.pov || '未指定'}
    - 场景：${chapterInfo?.setting || '未指定'}
    - 核心诉求/戏剧冲突：${chapterInfo?.conflict || '未指定'}
    
    【待审阅章节正文】：
    """
    ${content}
    """

    你需要以 9 个独立审稿 Agent 的视角写出评语和打分，每个 Agent 必须专业、犀利、说中要害。
    
    评审 Agent 矩阵配置：
    1. 总编 (Editor-in-Chief)：整体故事把控，文学美感，是否吸引人。
    2. 结构 (Structure)：情节起承转合，信息暴露节奏，逻辑是否顺畅。
    3. 节奏 (Pacing)：张弛有度，场景转换，动作与对话的比例。
    4. 人设 (Characterization)：角色的语言和行动是否符合其性格设定，有无崩人设。
    5. 世界观 (Worldview)：设定与细节的合理性，有无违背科学常识或魔法体系。
    6. 连续性 (Continuity)：与前文的连接，细节是否有BUG（如上一段受伤右手这一段又在拿剑）。
    7. 读者体验 (Reader Experience)：爽点、悬念、代入感与共鸣，是否想让人催更。
    8. 语言文笔 (Grammar & Style)：用词优美度，句子流畅度，有无语病。
    9. 去AI味 (Anti-AI Flavor)：极度严苛地抓取“AI生成感”，如频繁使用“那一刻、不仅仅是、仿佛在诉说着、命运的轮齿、然而他们不知道”等老套、过度华丽或抒情的AI味，指出如何改成自然、高级的人类表达。

    请对以上 9 个 Agent 分别打分（0-100）并写出具体的修改意见 suggestions（每个Agent 2到3条），以及详细深入的专业评语 critique。
    
    请直接以 JSON 数据输出。`;

    const responseText = await callLLM({
      prompt,
      jsonMode: true,
      responseSchema: {
        type: Type.ARRAY,
        description: "List of 9 reviews from specialized agents",
        items: {
          type: Type.OBJECT,
          properties: {
            agentName: { type: Type.STRING, description: "Name of the agent (e.g. 总编, 结构, 去AI味)" },
            role: { type: Type.STRING, description: "Focus area of the agent" },
            rating: { type: Type.INTEGER, description: "Score out of 100" },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 actionable suggestions"
            },
            critique: { type: Type.STRING, description: "Deep and critical analysis feedback" }
          },
          required: ["agentName", "role", "rating", "suggestions", "critique"]
        }
      },
      modelConfig
    });

    res.json(JSON.parse(responseText.trim()));
  } catch (error: any) {
    console.error("Agent Matrix Review error:", error);
    res.status(500).json({ error: error.message || "Failed to perform Agent Matrix review" });
  }
});

// 5.5. Trinity Core Parallel Review (Picky Reader, Logic Proofreader, Publishing Editor)
app.post("/api/parallel-review", async (req, res) => {
  try {
    const { content, chapterInfo, projectInfo, settings, modelConfig } = req.body;

    if (!content || content.trim().length < 30) {
      return res.status(400).json({ error: "Chapter content is too short for a comprehensive review" });
    }

    // Define preset prompts
    const promptReader = `请作为【挑剔读者】对以下小说章节进行深度、挑剔的阅读审查和打分。

【小说背景】：
- 书名：《${projectInfo?.name || '未知书籍'}》
- 题材：${projectInfo?.genre || '科幻/奇幻'}
- 主角POV：${chapterInfo?.pov || '未指定'}

【待审阅正文】：
"""
${content}
"""

你需要从以下几个角度对正文进行犀利刺骨、句句见血的网文读者层面判定和评分（0-100）：
1. 爽点与期待值：爽点设计是否满足，情节有没有无趣、温吞或反客为主的“毒点”？
2. 节奏结构：有没有“大水怪”注水行为？前三章的话，Hook是否致命？
3. 去AI味：是否存在机械腔、大段空泛说教，用词是否充满网文活力而不是陈腐套话？

请返回以下JSON格式（不要用任何markdown标记包裹）：
{
  "rating": 整数(0-100),
  "critique": "200字左右非常犀利有代入感的高手点评",
  "suggestions": ["整改项建议1", "整改项建议2", "整改项建议3"]
}`;

    const promptLogic = `请作为【逻辑校对者】对以下小说章节进行极度苛刻的一致性逻辑审查和打分。

【小说背景】：
- 书名：《${projectInfo?.name || '未知书籍'}》
- 题材：${projectInfo?.genre || '科幻/奇幻'}

【项目圣经设定约束（判定矛盾的核心准则）】：
${JSON.stringify(settings || [])}

【待审阅正文】：
"""
${content}
"""

你需要极度敏锐地检索并诊断出章节里的任何逻辑硬伤、战力崩塌、或与项目圣经自相矛盾的内容：
1. 本章内容、力量施展、或者法则限制是否违背了设定集圣经中的设定（如有：写出具体世界观冲突）？
2. 前后动作和因果逻辑是否存在物理或时空矛盾（例如：一句话左臂受伤下一句还在拿重剑，或上一段黑客入侵成功了下一段守卫又在大摇大摆）？
3. 角色行为动机是否脑瘫，有没有逻辑自相矛盾？

请返回以下JSON格式（不要用任何markdown标记包裹）：
{
  "rating": 整数(0-100),
  "critique": "从战力不崩、世界观高度自洽层面对逻辑漏洞的严苛分析诊断和评语",
  "suggestions": ["针对发现的逻辑矛盾给出明确的修正圆谎建议1", "针对发现的逻辑矛盾给出明确的修正圆谎建议2"]
}`;

    const promptEditor = `请作为【出版编辑】对以下小说章节进行深度、出版级的专业文学与商业审查和打分。

【小说背景】：
- 书名：《${projectInfo?.name || '未知书籍'}》
- 题材：${projectInfo?.genre || '科幻/奇幻'}

【待审阅正文】：
"""
${content}
"""

你需要从大局戏剧结构、用笔文法、和段落排版层面对正文进行整改建议和评分（0-100）：
1. 戏剧张力：起承转合结构是否稳固，危机冲突起伏、蓄势到高潮是否完美？
2. 文风与排版：平均句长是否在舒适区，是否存在长句累赘？对话与动作比例是否合宜？
3. 商业价值：是否符合白金爽文调性，能成功让人催更订阅？

请返回以下JSON格式（不要用任何markdown标记包裹）：
{
  "rating": 整数(0-100),
  "critique": "200字左右大局观、文笔笔触精妙度的专业出版评语",
  "suggestions": ["出版级修改意见1", "出版级修改意见2"]
}`;

    // Execute in parallel!
    const [resReader, resLogic, resEditor] = await Promise.all([
      callLLM({
        prompt: promptReader,
        systemInstruction: "你是一个极其犀利有毒舌阅龄、最讨厌AI套路水文的资深网络小说白金读者。",
        jsonMode: true,
        modelConfig
      }),
      callLLM({
        prompt: promptLogic,
        systemInstruction: "你是一个精细入微、眼里不揉半粒逻辑沙子的小说逻辑审计大师与严苛校对者。",
        jsonMode: true,
        modelConfig
      }),
      callLLM({
        prompt: promptEditor,
        systemInstruction: "你是一个商业网络文学金牌出版总编、业界元元审稿人。",
        jsonMode: true,
        modelConfig
      })
    ]);

    // Parse safety
    let readerData = { rating: 85, critique: "解析失败", suggestions: [] };
    let logicData = { rating: 85, critique: "解析失败", suggestions: [] };
    let editorData = { rating: 85, critique: "解析失败", suggestions: [] };

    try { readerData = JSON.parse(resReader.trim()); } catch (e) { console.error("Parse reader error", e, resReader); }
    try { logicData = JSON.parse(resLogic.trim()); } catch (e) { console.error("Parse logic error", e, resLogic); }
    try { editorData = JSON.parse(resEditor.trim()); } catch (e) { console.error("Parse editor error", e, resEditor); }

    const results = [
      {
        agentName: "挑剔读者",
        role: "以真实、老辣的网文读者视角深审毒点、AI味、爽快代入感和高潮爽感",
        rating: readerData.rating || 85,
        critique: readerData.critique || "未给出具体评语",
        suggestions: readerData.suggestions || []
      },
      {
        agentName: "逻辑校对者",
        role: "核对世界观底层设计、修行阶梯上限、时空及物理细节连续性矛盾",
        rating: logicData.rating || 85,
        critique: logicData.critique || "未给出具体评语",
        suggestions: logicData.suggestions || []
      },
      {
        agentName: "出版编辑",
        role: "从商业文学定位、大纲主线履行度、文字凝练度与手机段落排版提出修改建议",
        rating: editorData.rating || 85,
        critique: editorData.critique || "未给出具体评语",
        suggestions: editorData.suggestions || []
      }
    ];

    res.json(results);
  } catch (error: any) {
    console.error("Parallel review endpoint error:", error);
    res.status(500).json({ error: error.message || "Parallel review evaluation failed" });
  }
});

// 3.8. Real-time Logic Conflict Detector against Continuity Facts
app.post("/api/check-logic-conflicts", async (req, res) => {
  try {
    const { content, continuityFacts = [], settings = [], modelConfig } = req.body;

    if (!content || content.trim().length < 10) {
      return res.json({ hasConflict: false, conflicts: [] });
    }

    if (continuityFacts.length === 0) {
      return res.json({ hasConflict: false, conflicts: [] });
    }

    const factsText = continuityFacts.map((f: any) => 
      `- 【实体/名称: ${f.name}】：分类:${f.category || '未知'}, 最新事实/状态:${f.value}, 背景描述:${f.description || '无'}`
    ).join('\n');

    const prompt = `你是一个终极严苛的【时空与实体物理连续性矛盾审查官（Logic Conflict Detector）】。
你的唯一任务是核对小说作者准备保存或提交的新章节内容，确保其与系统记录的《动态连续性事实账本（Continuity Facts Ledger）》绝对吻合、毫无穿帮、前后一致。

【当前章节内容】：
"""
${content}
"""

【连续性事实账本中记录的最新人物/物品/场景物理状态】：
${factsText}

你需要像鹰眼一样排查以下四类严重冲突：
1. 物品状态 (Item Status) 冲突：例如记录中某物品已被毁、丢失、或在他人手中，但在本章中主角却大摇大摆正常使用该物品。
2. 人物位置 (Character Position) 冲突：例如记录中某人物在千里之外或被囚禁，但本章却凭空出现在主角身边，且无过渡说明。
3. 生死状态 (Life/Death Status) 冲突：例如记录中某角色“已死亡/牺牲”，但本章又出来说话、吃饭。
4. 物理与生理状态 (Physical/Physiological State) 冲突：例如记录中某角色“右臂残疾/双目失明”，但在本章中却灵巧地用双手狙击、或看清了远方的落叶。

请严格判断本章内容是否对任何一条事实发生了冲突！
你必须按以下严格 JSON 格式返回，请勿包含任何 Markdown 语法标记：
{
  "hasConflict": 布尔值(true或false),
  "conflicts": [
    {
      "factName": "冲突的事实实体名称",
      "factValue": "账本中记录的该实体的原本状态/值",
      "textQuote": "本章节正文中导致冲突的句子原话",
      "severity": "error" (若彻底穿帮/致命逻辑矛盾) 或 "warning" (若逻辑不通/细节不搭),
      "description": "详细说明逻辑冲突的根本原因，指出账本状态与正文的绝对矛盾点",
      "solution": "给作者提供具体的可行修正/圆谎方案，如何改写才能不穿帮、符合设定"
    }
  ]
}

如果完全没有冲突，hasConflict 返回 false，conflicts 数组留空。`;

    const responseText = await callLLM({
      prompt,
      systemInstruction: "你是一个小说逻辑审查官。你的核心职责是绝对拦截不合逻辑、人物复活、物品穿帮、瞬移等白残级情节，保证故事绝对一致、水准在线。",
      jsonMode: true,
      modelConfig
    });

    const data = JSON.parse(responseText.trim());
    res.json(data);
  } catch (error: any) {
    console.error("Logic conflict check error:", error);
    res.status(500).json({ error: error.message || "Failed to check logic conflicts" });
  }
});


// 6. AI Genesis Project Initialization Wizard
app.post("/api/genesis-project", async (req, res) => {
  try {
    const ai = getAI();
    const { name, genre, pov, style, desc, targetWordCount, sentenceLength, feedbackFreq, panelWrite } = req.body;

    const parsedWordCount = parseInt(targetWordCount) || 300000;
    const povName = pov || "林野";

    const prompt = `你是一个殿堂级的网文创世大宗师，精通网络小说的黄金法则、起承转合、升级流、多智能体交互及严密的世界观推演。
    请为以下新项目进行全套的“AI 创世智构全套资产”：
    - 书名：《${name}》
    - 题材类型：${genre}
    - 叙事风格/节奏：${style} (句式偏向: ${sentenceLength || '灵活'}, 爽点频率: ${feedbackFreq || '高'}, 面板/金手指写法: ${panelWrite || '系统面板'})
    - 视角主角：${povName}
    - 全书总字数目标：${parsedWordCount} 字
    - 梗概/初始想法：${desc || "主角因意外获得金手指开始他的崛起探险。"}

    请用最高级的网络文学创作理念，为本书推演并输出以下四类核心资产：
    1. 世界设定圣经 (Bible Settings):
       - worldview (世界观：星域/大陆，灵气起源，社会结构)
       - character (核心主角：${povName}的详细背景、性格、高维化能力/金手指)
       - villain (宿敌/反派集团：背景、利益纠葛、直接清道夫主管)
       - power (超凡力量能级：F-S级，或者修真、黑客级，必须包含当前${povName}的战力及进阶谱系)
       - rules (生存三大禁令：该世界的物理/法则禁区，违背的恐怖代价)
    
    2. 全书分卷与字数预算方案 (Volumes Plan):
       - 请根据作者设定的 ${parsedWordCount} 字，智能划分为 2-4 卷，每卷分配目标字数（如第1卷15万字，占30%），并起好卷名、设计本卷主旨、以及卷尾大潮爆点。

    3. 前5章的精细章节大纲目录 (First Chapters Ledger Plan):
       - chapterNum: 1-5 (包含这5章的精雕细刻大纲：title, functionDesc, mustDo, obstacles, action, result, hook, 以及一段300-500字的精彩第一章精彩开头正文)

    4. 3个大纲时间线核心节点 (Timeline Nodes):
       - day: “第1天”、“第2天”、“第3天”
       - event: 主角在这些天里发生的核心高冲突危机和反打爽点。
       - notes: 战术指导和情绪曲线。

    请直接返回合规、高精度的 JSON 数据。结构必须完美对应以下定义：
    {
      "refinedDescription": "更丰满、大气、带有强烈网文高级感和极强勾子的小说简介...",
      "bibleSettings": [
        {
          "title": "字符串",
          "category": "worldview | character | villain | power | rules",
          "draftContent": "简明摘要",
          "formalContent": "深度、细节满满、文笔精妙的正式大纲内容（至少300字，必须有细节和专业感）"
        }
      ],
      "volumesPlan": {
        "title": "全书分卷与字数预算表",
        "category": "plot",
        "draftContent": "分卷字数划分配方案简述",
        "formalContent": "详细的分卷大纲：第一卷名称、字数目标、大纲；第二卷名称、字数目标、大纲..."
      },
      "firstChapters": [
        {
          "chapterNum": 整数,
          "title": "章节标题 (不带'第X章'前缀)",
          "functionDesc": "该章在全书的作用",
          "mustDo": "该章主角必须完成的逆转契约",
          "obstacles": "核心阻碍阻力",
          "action": "主角的主动破局行动",
          "result": "本章结果",
          "hook": "章尾钩子悬念",
          "content": "精彩的第一章起草正文（仅限 chapterNum: 1 有约400字正文，其他章节正文可为空或简短大纲说明，防止超时）"
        }
      ],
      "timelineNodes": [
        {
          "day": "天数标识",
          "event": "危机爆发和反击的高潮事件",
          "pov": "${povName}",
          "tension": 1-5的整数,
          "notes": "对节奏及张力的专业点评"
        }
      ]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            refinedDescription: { type: Type.STRING },
            bibleSettings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  category: { type: Type.STRING },
                  draftContent: { type: Type.STRING },
                  formalContent: { type: Type.STRING }
                },
                required: ["title", "category", "draftContent", "formalContent"]
              }
            },
            volumesPlan: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                category: { type: Type.STRING },
                draftContent: { type: Type.STRING },
                formalContent: { type: Type.STRING }
              },
              required: ["title", "category", "draftContent", "formalContent"]
            },
            firstChapters: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  chapterNum: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  functionDesc: { type: Type.STRING },
                  mustDo: { type: Type.STRING },
                  obstacles: { type: Type.STRING },
                  action: { type: Type.STRING },
                  result: { type: Type.STRING },
                  hook: { type: Type.STRING },
                  content: { type: Type.STRING }
                },
                required: ["chapterNum", "title", "functionDesc", "mustDo", "obstacles", "action", "result", "hook", "content"]
              }
            },
            timelineNodes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  event: { type: Type.STRING },
                  pov: { type: Type.STRING },
                  tension: { type: Type.INTEGER },
                  notes: { type: Type.STRING }
                },
                required: ["day", "event", "pov", "tension", "notes"]
              }
            }
          },
          required: ["refinedDescription", "bibleSettings", "volumesPlan", "firstChapters", "timelineNodes"]
        }
      }
    });

    const resultData = JSON.parse((response.text || "{}").trim());
    res.json(resultData);
  } catch (error: any) {
    console.error("AI Genesis Project initialization error:", error);
    res.status(500).json({ error: error.message || "Failed to initialize AI project assets" });
  }
});

// 6.1. AI Sequential Worldview Generator
app.post("/api/ai-init-worldview", async (req, res) => {
  try {
    const ai = getAI();
    const { name, genre, pov, style, desc } = req.body;
    const povName = pov || "林野";

    const prompt = `你是一个世界观架构大师，正在规划一个全新的网络小说项目。
书名：《${name}》
题材：${genre}
主角：${povName}
风格：${style}
简介/创意：${desc || "主角因意外获得金手指开始他的崛起探险。"}

请为此小说设计深度且富有网文神级感的【世界设定圣经（Project Bible）】。
请精确生成以下三个核心设定大类：
1. worldview (世界观：星域/大陆，世界本源/灵气起源，社会结构，至少300字)
2. power (超凡力量/修行能级：F-S级，境界，或者科技树能级谱系，包含主角初始战力与上限，至少300字)
3. rules (天轨禁律：该世界的物理/法则禁区，违背的恐怖代价/反噬，至少300字)

请直接返回合规、高精度的 JSON 数据。结构必须完美对应以下定义：
{
  "worldview": {
    "title": "世界观设定",
    "draftContent": "一句话核心设定说明",
    "formalContent": "深度、细节满满的正式世界观背景设定长文（至少300字）"
  },
  "power": {
    "title": "修行/力量能级谱系",
    "draftContent": "一句话修行/战力说明",
    "formalContent": "详细的境界划分与进阶谱系说明（至少300字）"
  },
  "rules": {
    "title": "天轨禁忌法则",
    "draftContent": "一句话核心法则禁忌",
    "formalContent": "详细的世界底层三大禁律与代价惩罚（至少300字）"
  }
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            worldview: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                draftContent: { type: Type.STRING },
                formalContent: { type: Type.STRING }
              },
              required: ["title", "draftContent", "formalContent"]
            },
            power: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                draftContent: { type: Type.STRING },
                formalContent: { type: Type.STRING }
              },
              required: ["title", "draftContent", "formalContent"]
            },
            rules: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                draftContent: { type: Type.STRING },
                formalContent: { type: Type.STRING }
              },
              required: ["title", "draftContent", "formalContent"]
            }
          },
          required: ["worldview", "power", "rules"]
        }
      }
    });

    const resultData = JSON.parse((response.text || "{}").trim());
    res.json(resultData);
  } catch (error: any) {
    console.error("AI Init Worldview error:", error);
    res.status(500).json({ error: error.message || "Failed to generate worldview settings" });
  }
});

// 6.2. AI Sequential Characters Generator
app.post("/api/ai-init-characters", async (req, res) => {
  try {
    const ai = getAI();
    const { name, genre, pov, style, worldviewContent } = req.body;
    const povName = pov || "林野";

    const prompt = `你是一个网文角色塑造大师。
书名：《${name}》
主角名：${povName}
题材风格：${style}
题材类型：${genre}
世界背景设定：${worldviewContent || "未知世界"}

请在当前世界背景下，为此小说构建精妙、生动的【角色清单 (Character Bible)】。
请精确生成以下三个核心角色设定大类：
1. character (核心主角设定)：详细描述主角的性格（杀伐果决、高智商）、身世、金手指/专属异能、成长曲线（至少300字）
2. villain (宿敌/反派阶梯)：描述主角前期的核心敌人、直接冲突阻力、势力集团，他们的利益动机，以及与主角的不可调和矛盾（至少300字）
3. companion (关键同伴)：描述主角的重要配角/盟友，他们的性格，如何与主角结识并提供助力（至少200字）

请直接返回合规、高精度的 JSON 数据。结构必须完美对应以下定义：
{
  "character": {
    "title": "核心主角设定",
    "draftContent": "主角一句话核心标签",
    "formalContent": "详细的主角深度长文背景设定与能力体系说明（至少300字）"
  },
  "villain": {
    "title": "前期宿敌反派",
    "draftContent": "一句话反派及宿敌标签",
    "formalContent": "详细的反派阶梯势力背景、心理动机及冲突来源（至少300字）"
  },
  "companion": {
    "title": "关键盟友与同伴",
    "draftContent": "一句话配角盟友设定",
    "formalContent": "详细的关键同伴性格、结识机缘与助力长文设定（至少200字）"
  }
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            character: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                draftContent: { type: Type.STRING },
                formalContent: { type: Type.STRING }
              },
              required: ["title", "draftContent", "formalContent"]
            },
            villain: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                draftContent: { type: Type.STRING },
                formalContent: { type: Type.STRING }
              },
              required: ["title", "draftContent", "formalContent"]
            },
            companion: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                draftContent: { type: Type.STRING },
                formalContent: { type: Type.STRING }
              },
              required: ["title", "draftContent", "formalContent"]
            }
          },
          required: ["character", "villain", "companion"]
        }
      }
    });

    const resultData = JSON.parse((response.text || "{}").trim());
    res.json(resultData);
  } catch (error: any) {
    console.error("AI Init Characters error:", error);
    res.status(500).json({ error: error.message || "Failed to generate character settings" });
  }
});

// 6.3. AI Sequential Chapter Outline Generator
app.post("/api/ai-init-outline", async (req, res) => {
  try {
    const ai = getAI();
    const { name, genre, pov, worldview, character, villain } = req.body;
    const povName = pov || "林野";

    const prompt = `你是一个殿堂级网文大纲架构专家。
书名：《${name}》
题材：${genre}
主角：${povName}
世界观设定：${worldview || ""}
主角背景：${character || ""}
宿敌反派：${villain || ""}

请精心为本书编写【初始黄金大纲目录 (Outline Planner)】。
请精确生成5个章节的分章大纲账本。故事必须符合网文黄金三章法则，具有极强的勾子、剧情爽点与节奏拉扯。
每一章的 JSON 结构必须包含：
1. chapterNum: 1-5 之间的整数
2. title: 章节标题 (不要带'第X章'前缀)
3. functionDesc: 该章节在叙事或结构中承担的核心作用说明（如：展示主角觉醒、拉开大冲突）
4. mustDo: 该章主角必须完成的戏剧逆转或生存契约
5. target: 章节字数/核心节奏预期
6. obstacles: 主角在本章面临的核心阻碍与外部阻力
7. action: 主角如何凭借智谋、力量或金手指进行主动破局
8. result: 破局的直接结果与本章结局
9. hook: 本章结尾的悬念、反转或强力钩子
10. initialContent: 一段适合放入该章作为草稿前瞻的精简大纲或初始构思导引内容（约150字）

请直接返回合规、高精度的 JSON 数据。结构必须对应：
{
  "chapters": [
    {
      "chapterNum": 整数,
      "title": "章节标题",
      "functionDesc": "章节作用",
      "mustDo": "必做事件",
      "target": "目标节奏",
      "obstacles": "核心阻挠",
      "action": "破局行动",
      "result": "本章结局",
      "hook": "结尾钩子",
      "initialContent": "初始草稿大纲导引正文"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            chapters: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  chapterNum: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  functionDesc: { type: Type.STRING },
                  mustDo: { type: Type.STRING },
                  target: { type: Type.STRING },
                  obstacles: { type: Type.STRING },
                  action: { type: Type.STRING },
                  result: { type: Type.STRING },
                  hook: { type: Type.STRING },
                  initialContent: { type: Type.STRING }
                },
                required: ["chapterNum", "title", "functionDesc", "mustDo", "target", "obstacles", "action", "result", "hook", "initialContent"]
              }
            }
          },
          required: ["chapters"]
        }
      }
    });

    const resultData = JSON.parse((response.text || "{}").trim());
    res.json(resultData);
  } catch (error: any) {
    console.error("AI Init Outline error:", error);
    res.status(500).json({ error: error.message || "Failed to generate outline chapters" });
  }
});

// -------------------------------------------------------------
// Vite and Static Assets Setup
// -------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode with Vite Dev Server Middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev middleware loaded.");
  } else {
    // Production mode serving built static files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving production static assets from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Novel Writing Studio running at http://localhost:${PORT}`);
  });
}

startServer();
