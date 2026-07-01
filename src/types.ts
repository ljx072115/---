export interface Project {
  id: string;
  name: string;
  genre: string;
  tags: string[];
  description: string;
  status: 'In Progress' | 'Completed' | 'Concept';
  wordCount: number;
  targetWordCount: number;
  progress: number;
  lastUpdated: string;
  targetDate: string;
  language: string;
  pov: string;
  tense: string;
  notes: string;
  // Style config details (项目级风格细则覆盖)
  stylePreset?: string;
  styleSentenceLength?: string; // 句式
  styleFeedbackFreq?: string; // 爽点/反馈频率
  stylePanelWrite?: string; // 面板/系统写法
  stylePacing?: string; // 节奏
  styleDialogueDensity?: string; // 对白密度
  styleDescriptionDensity?: string; // 描写密度
  stylePanelFreq?: string; // 系统面板频率
  styleHumor?: string; // 幽默程度
  styleCruelty?: string; // 残酷程度
  styleRomanceWeight?: string; // 感情线权重
  styleDetailsNote?: string; // 风格细则备忘
}

export interface Chapter {
  id: string;
  projectId: string;
  number: number;
  title: string;
  status: 'Draft' | 'Completed' | 'RevisionNeeded' | 'NeedsRewrite' | 'Reviewed' | 'Accepted' | 'Archived';
  wordCount: number;
  content: string;
  pov: string;
  setting: string;
  objective: string;
  conflict: string;
  pivot: string;
  climax: string;
  emotionalTone: string;
  tags: string[];
  
  // Advanced agent attributes
  parentHash?: string; // 父草稿哈希
  toolTracesCleaned?: boolean; // 是否一键清理了工具痕迹
  historySnapshots?: string[]; // 历史快照IDs
}

export interface Setting {
  id: string;
  projectId: string;
  title: string;
  category: 'worldview' | 'character' | 'plot' | 'gimmick' | 'power' | 'villain' | 'rules';
  draftContent: string;
  formalContent: string;
  lastUpdated: string;
}

export interface Task {
  id: string;
  content: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
}

export interface TimelineNode {
  id: string;
  projectId: string;
  day: string;
  event: string;
  pov: string;
  tension: number; // 1-5
  notes: string;
}

export interface InspirationCard {
  id: string;
  title: string;
  tags: string[];
  description: string;
}

export interface AgentReview {
  agentName: string;
  role: string;
  rating: number; // 0-100
  suggestions: string[];
  critique: string;
  ignoredSuggestions?: string[]; // 人工忽略的具体建议项
}

export interface ParsedChapterOutline {
  chapterNum: number;
  title: string;
  objective: string;
  obstacles: string;
  action: string;
  reversal: string;
  results: string;
  cliffhanger: string;
  tensionScore: number; // 1-5
  feedback: string;
}

// Model configurations
export interface ModelConfig {
  id: string;
  name: string;
  provider: 'Gemini' | 'OpenAI' | 'Claude';
  model: string;
  baseUrl?: string;
  apiKey?: string;
  tags: string[]; // e.g., ["写作", "审稿", "规划", "重写", "拆书"]
}

// Project events (batch, submit, rollback history logs)
export interface ProjectEvent {
  id: string;
  projectId: string;
  timestamp: string;
  type: 'create' | 'submit' | 'rollback' | 'generate' | 'review' | 'edit' | 'bulk';
  title: string;
  details: string;
}

// Chapter Plans Ledger (章节计划账本)
export interface ChapterPlan {
  id: string;
  projectId: string;
  chapterNum: number;
  title: string;
  functionDesc: string; // 章节功能
  mustDo: string; // 必须完成
  target: string; // 目标
  obstacles: string; // 阻碍
  action: string; // 行动
  result: string; // 结果
  hook: string; // 钩子
  status: 'unstarted' | 'draft' | 'accepted';
}

// Continuity facts ledger (连续性账本)
export interface ContinuityFact {
  id: string;
  projectId: string;
  category: 'character_status' | 'realm' | 'location' | 'items' | 'other';
  name: string; // e.g. "林野年龄"
  value: string; // e.g. "27岁"
  description?: string;
  status: 'active' | 'archived';
  lastUpdated: string;
}

// Draft/Chapter History Snapshot
export interface ChapterSnapshot {
  id: string;
  chapterId: string;
  timestamp: string;
  content: string;
  title: string;
  wordCount: number;
}
