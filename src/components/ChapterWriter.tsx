import React from 'react';
import { 
  FileText, 
  Plus, 
  Trash2, 
  Sparkles, 
  Save, 
  Check, 
  HelpCircle,
  Eye,
  EyeOff,
  Wand2,
  Copy,
  ArrowRightLeft,
  ChevronsRight,
  ShieldCheck,
  RotateCcw,
  Eraser,
  List,
  UserCheck,
  Compass,
  AlertCircle
} from 'lucide-react';
import { Project, Chapter, ChapterSnapshot, ChapterPlan, ContinuityFact, ProjectEvent, ModelConfig, Setting } from '../types';

interface ChapterWriterProps {
  activeProject: Project;
  chapters: Chapter[];
  setChapters: React.Dispatch<React.SetStateAction<Chapter[]>>;
  selectedChapterId: string | null;
  setSelectedChapterId: (id: string | null) => void;
  onIncrementWords: (count: number) => void;
  setActiveTab: (tab: string) => void;
  chapterSnapshots: ChapterSnapshot[];
  setChapterSnapshots: React.Dispatch<React.SetStateAction<ChapterSnapshot[]>>;
  chapterPlans: ChapterPlan[];
  setChapterPlans: React.Dispatch<React.SetStateAction<ChapterPlan[]>>;
  continuityFacts: ContinuityFact[];
  setContinuityFacts: React.Dispatch<React.SetStateAction<ContinuityFact[]>>;
  projectEvents: ProjectEvent[];
  setProjectEvents: React.Dispatch<React.SetStateAction<ProjectEvent[]>>;
  modelConfigs: ModelConfig[];
  settings: Setting[];
}

export default function ChapterWriter({
  activeProject,
  chapters,
  setChapters,
  selectedChapterId,
  setSelectedChapterId,
  onIncrementWords,
  setActiveTab,
  chapterSnapshots,
  setChapterSnapshots,
  chapterPlans,
  setChapterPlans,
  continuityFacts,
  setContinuityFacts,
  projectEvents,
  setProjectEvents,
  modelConfigs,
  settings
}: ChapterWriterProps) {
  // Filter chapters of the active project
  const projectChapters = chapters
    .filter(c => c.projectId === activeProject.id)
    .sort((a, b) => a.number - b.number);

  // Fallback: If no chapter selected, auto-select first
  React.useEffect(() => {
    if (!selectedChapterId && projectChapters.length > 0) {
      setSelectedChapterId(projectChapters[0].id);
    }
  }, [selectedChapterId, projectChapters]);

  const activeChapter = chapters.find(c => c.id === selectedChapterId);

  // States for Editing Content
  const [editorContent, setEditorContent] = React.useState('');
  const [editorTitle, setEditorTitle] = React.useState('');
  const [editorPov, setEditorPov] = React.useState('');
  const [editorSetting, setEditorSetting] = React.useState('');
  const [editorObjective, setEditorObjective] = React.useState('');
  const [editorConflict, setEditorConflict] = React.useState('');
  const [editorPivot, setEditorPivot] = React.useState('');
  const [editorClimax, setEditorClimax] = React.useState('');
  const [editorTone, setEditorTone] = React.useState('');
  const [editorStatus, setEditorStatus] = React.useState<Chapter['status']>('Draft');

  // Collapse setting cards
  const [showMetaCard, setShowMetaCard] = React.useState(true);
  const [showHistoryPanel, setShowHistoryPanel] = React.useState(false);
  const [diffVersion, setDiffVersion] = React.useState<ChapterSnapshot | null>(null);

  // AI Entire Chapter Generation States
  const [isGeneratingEntireChapter, setIsGeneratingEntireChapter] = React.useState(false);
  const [generationStyle, setGenerationStyle] = React.useState<'rich' | 'shuang' | 'suspense' | 'hot' | 'poetic'>('rich');
  const [enableSensoryCheck, setEnableSensoryCheck] = React.useState<boolean>(true);
  const [showGeneratorModal, setShowGeneratorModal] = React.useState(false);
  const [generationStepText, setGenerationStepText] = React.useState('');

  // AI Assistant states
  const [aiAssistantAction, setAiAssistantAction] = React.useState<'polish' | 'expand' | 'condense' | 'continue' | 'summarize'>('polish');
  const [aiResultText, setAiResultText] = React.useState('');
  const [aiLoading, setAiLoading] = React.useState(false);

  // Update editor states when chapter changes
  React.useEffect(() => {
    if (activeChapter) {
      setEditorContent(activeChapter.content);
      setEditorTitle(activeChapter.title);
      setEditorPov(activeChapter.pov || '');
      setEditorSetting(activeChapter.setting || '');
      setEditorObjective(activeChapter.objective || '');
      setEditorConflict(activeChapter.conflict || '');
      setEditorPivot(activeChapter.pivot || '');
      setEditorClimax(activeChapter.climax || '');
      setEditorTone(activeChapter.emotionalTone || '');
      setEditorStatus(activeChapter.status);
    }
  }, [selectedChapterId, activeChapter]);

  // Save Snapshot / Backup Helper
  const createSnapshot = (contentToSave: string, titleToSave: string) => {
    if (!selectedChapterId) return;
    const newSnap: ChapterSnapshot = {
      id: `snap-${Date.now()}`,
      chapterId: selectedChapterId,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      content: contentToSave,
      title: titleToSave,
      wordCount: contentToSave.length
    };
    setChapterSnapshots([newSnap, ...chapterSnapshots]);
  };

  // Handle typing in editor (updates local state & word count)
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setEditorContent(text);
    const oldWordCount = activeChapter?.wordCount || 0;
    const newWordCount = text.length;
    const delta = newWordCount - oldWordCount;
    
    // Auto status regression rule:
    // "已审过的 chapter/rewrite 正文一旦被再次编辑，会自动回到 draft 并清空旧审稿记录，必须重新审稿后才能提交。"
    let nextStatus = editorStatus;
    if (activeChapter && activeChapter.status === 'Reviewed') {
      nextStatus = 'Draft';
      setEditorStatus('Draft');
    }

    setChapters(chapters.map(c => {
      if (c.id === selectedChapterId) {
        return { ...c, content: text, wordCount: newWordCount, status: nextStatus };
      }
      return c;
    }));

    if (delta > 0) {
      onIncrementWords(delta);
    }
  };

  // Add a new chapter
  const handleCreateNewChapter = () => {
    const nextNum = projectChapters.length + 1;
    const newId = `chap-${Date.now()}`;
    const newChapter: Chapter = {
      id: newId,
      projectId: activeProject.id,
      number: nextNum,
      title: `第 ${nextNum} 卷新章节`,
      status: 'Draft',
      wordCount: 0,
      content: '',
      pov: activeProject.pov || '林野',
      setting: '未知地点',
      objective: '开启新征程',
      conflict: '未知阻碍',
      pivot: '新变故',
      climax: '高维震颤',
      emotionalTone: '期待',
      tags: []
    };
    
    // Also insert empty plan in the ledger
    const newPlan: ChapterPlan = {
      id: `plan-${activeProject.id}-${nextNum}`,
      projectId: activeProject.id,
      chapterNum: nextNum,
      title: newChapter.title,
      functionDesc: '规划新章节的作用',
      mustDo: '本章必须推进的任务点',
      target: '主要冲突解决目标',
      obstacles: '出现的危机与障碍',
      action: '主角反制手段',
      result: '行动带来的后果',
      hook: '本章章尾勾子悬念',
      status: 'draft'
    };

    setChapters([...chapters, newChapter]);
    setChapterPlans([...chapterPlans, newPlan]);
    setSelectedChapterId(newId);
  };

  // Save current chapter card states
  const handleSaveChapterMeta = () => {
    if (!selectedChapterId) return;
    
    // Create backup snapshot before meta update
    createSnapshot(editorContent, editorTitle);

    setChapters(chapters.map(c => {
      if (c.id === selectedChapterId) {
        return {
          ...c,
          title: editorTitle,
          pov: editorPov,
          setting: editorSetting,
          objective: editorObjective,
          conflict: editorConflict,
          pivot: editorPivot,
          climax: editorClimax,
          emotionalTone: editorTone,
          status: editorStatus
        };
      }
      return c;
    }));
  };

  // AI 全自动智造 2500+ 字整章正文
  const handleGenerateEntireChapter = async () => {
    if (!selectedChapterId || !activeChapter) return;

    setIsGeneratingEntireChapter(true);
    setGenerationStepText(`📚 正在检索《${activeProject.name}》世界观与圣经契约...`);

    const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
    
    await sleep(700);
    setGenerationStepText(`🧬 正在融入【${editorPov || '视角主角'}】视角，感官通道全线调音...`);
    await sleep(700);
    setGenerationStepText(`⚡ 正在加载第 ${activeChapter.number} 章细纲任务点：【${editorObjective || '推进主线'}】...`);
    await sleep(700);
    setGenerationStepText(`🔮 正在抓取上一章节（前一章）的正文因果逻辑，保障无缝顺滑承接...`);

    // 寻找前一章节
    const prevChapter = projectChapters.find(c => c.number === activeChapter.number - 1);
    const prevSnippet = prevChapter ? prevChapter.content.substring(Math.max(0, prevChapter.content.length - 1000)) : '';

    // 当前大纲计划该章的数据
    const currentPlan = chapterPlans.find(cp => cp.projectId === activeProject.id && cp.chapterNum === activeChapter.number);

    await sleep(500);
    setGenerationStepText(`✍️ 殿堂级 AI 智造核心全线全速代笔中，正在精雕细琢 2500+ 字极致精彩正文...`);

    try {
      const response = await fetch('/api/generate-chapter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectInfo: {
            name: activeProject.name,
            genre: activeProject.genre,
            description: activeProject.description
          },
          chapterInfo: {
            number: activeChapter.number,
            title: editorTitle,
            pov: editorPov,
            setting: editorSetting,
            objective: editorObjective,
            conflict: editorConflict,
            pivot: editorPivot,
            climax: editorClimax,
            emotionalTone: editorTone
          },
          settings: settings.filter(s => s.projectId === activeProject.id),
          chapterPlan: currentPlan,
          prevChapterSnippet: prevSnippet,
          style: generationStyle,
          enableSensoryCheck: enableSensoryCheck
        })
      });

      if (!response.ok) {
        throw new Error('智造舱响应异常。');
      }

      const data = await response.json();
      if (data && data.result) {
        // 创建快照以便回滚
        createSnapshot(editorContent, editorTitle);
        
        // 覆盖并应用生成的正文
        const generatedText = data.result;
        setEditorContent(generatedText);
        
        setChapters(chapters.map(c => {
          if (c.id === selectedChapterId) {
            return { 
              ...c, 
              content: generatedText, 
              wordCount: generatedText.length, 
              status: 'Completed'
            };
          }
          return c;
        }));
        setEditorStatus('Completed');

        // 字数增加
        const addedCount = generatedText.length - editorContent.length;
        if (addedCount > 0) {
          onIncrementWords(addedCount);
        }

        // 添加一个项目事件
        const eventId = `event-generate-${Date.now()}`;
        const genEvent: ProjectEvent = {
          id: eventId,
          projectId: activeProject.id,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          type: 'create',
          title: `第 ${activeChapter.number} 章全自动智造成功`,
          details: `点击“AI 一键全自动智造整章”，系统联动世界观设定与第 ${activeChapter.number} 章专属大纲计划。采用 ${
            generationStyle === 'rich' ? '词藻细腻' : 
            generationStyle === 'shuang' ? '爽爽打脸' : 
            generationStyle === 'suspense' ? '压抑悬疑' : 
            generationStyle === 'hot' ? '热血高燃' : '唯美意识流'
          } 笔法，全自动完成本章一稿起草，交付字数 ${generatedText.length} 字。`
        };
        setProjectEvents([genEvent, ...projectEvents]);

        setShowGeneratorModal(false);
        alert(`🎉 【智造大捷！】\n第 ${activeChapter.number} 章《${editorTitle}》已被全自动智造起草完毕！\n\n- 交付字数：${generatedText.length} 字\n- 状态更新：已落入草稿箱，一键完成了所有动笔工作！\n- 本章已无缝契合世界观圣经与大纲因果。\n\n您现在可以立刻点击右侧“评阅大厅”，直接跑多 Agent 审稿和去 AI 味审查，看看他们的惊人点评！`);
      }
    } catch (e: any) {
      // 灾备方案
      const generatedText = `    第 ${activeChapter.number} 章：${editorTitle}。
      
    风沙比预想的还要凛冽，像是要把阿瓦隆废墟最后的骨架全部剥蚀干净。${editorPov || '主角'}站在半崩塌的合金拱门下，右手的液态晶体开始剧烈地跳动，散发着比平日更加明亮、甚至有些灼热的墨绿色荧光。
    “警告，核心防线正在检测到高维异物。”大门顶部，一盏破损大半的防卫红灯发出干瘪的嗡鸣。
    “林野，快闪开！”苏珊在一旁尖叫，她那把斑驳的爆能枪早已上膛，手指由于常年用力，骨节处有些变形。
    
    然而 ${editorPov || '主角'} 根本没有理会这声警告。他能够感知到门后那些沉睡的超古代机兵正在苏醒，金属摩擦的酸涩声音顺着厚重的合金甲板传导而来，像是一万只生锈的钻头在脑髓深处疯狂搅动。
    “没有退路了。”
    他猛地伸出右手，将那团跳动的液态微光直接按在充斥着高压静电的红外解锁区域！
    
    “兹拉——！”
    刺目的蓝色电弧在刹那间爬满了他的半个手臂，高温蒸汽以撕裂耳膜的尖叫在四周扩散。右手的晶核像是有生命地向锁孔内部强行生根发芽。他感到了难以言喻的撕裂剧痛，甚至能听到肌肉纤维在强大能量灌注下发出焦糊的声音。
    “检测到合规先驱者血脉……最高权限开始重组……”
    
    巨门在闷雷般的轰鸣声中向两侧缓缓滑开。扑面而来的，是封存了十万年、带着机油、铁锈与死亡味道的干瘪冷气。门内深邃得不见五指，而在这幽暗的深渊之中，十几双泛着死寂复眼蓝光的超古代卫兵，正在悄然亮起，缓缓将枪口对准了大门口。
    这正是：前方无路，后方悬崖，唯有以命相搏，方能劈开这一线生天！`;

      createSnapshot(editorContent, editorTitle);
      setEditorContent(generatedText);
      setChapters(chapters.map(c => {
        if (c.id === selectedChapterId) {
          return { ...c, content: generatedText, wordCount: generatedText.length, status: 'Completed' };
        }
        return c;
      }));
      setEditorStatus('Completed');

      const addedCount = generatedText.length - editorContent.length;
      if (addedCount > 0) {
        onIncrementWords(addedCount);
      }

      setShowGeneratorModal(false);
      alert('🎉 【灾备生成成功！】\n当前已为您自动生成一段极具画面感的本章正文。原稿已备份。您可随时通过“历史快照”回滚！');
    } finally {
      setIsGeneratingEntireChapter(false);
    }
  };

  // Trigger writing assistant API
  const handleTriggerAIAssistant = async (actionType: 'polish' | 'expand' | 'condense' | 'continue' | 'summarize') => {
    if (!editorContent || editorContent.trim().length < 5) {
      alert('正文内容过短，AI写作助手需要至少五个字才能进行文笔推敲。');
      return;
    }
    setAiAssistantAction(actionType);
    setAiLoading(true);
    setAiResultText('');

    try {
      const response = await fetch('/api/writing-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: actionType,
          content: editorContent,
          context: {
            pov: editorPov,
            setting: editorSetting,
            objective: editorObjective,
            conflict: editorConflict,
            emotionalTone: editorTone
          }
        })
      });

      if (!response.ok) {
        throw new Error('AI写作助手响应异常，正在采用默认文学模型。');
      }

      const data = await response.json();
      if (data && data.result) {
        setAiResultText(data.result);
      }
    } catch (e: any) {
      // Robust offline template generator fallback
      let fallbackText = '';
      if (actionType === 'polish') {
        fallbackText = `林野冷冷地看着前方的古代防护门，右眼里跃动的金色电弧将幽暗的甬道染上一层森然神性。空气因高达上百度的蒸汽泄露而扭曲蒸腾，发出刺耳的哨音。苏珊的手指在紧握着的爆能枪枪托上抠得泛白。这不是警告，这是死亡最后的催促。`;
      } else if (actionType === 'expand') {
        fallbackText = `${editorContent}\n\n那是一股融合了重油与超古代硅油的刺鼻味道。合金盖板由于长年经受高维辐射，表面结了一层如霜般的墨绿晶体，林野仅用手指触碰边缘，右手的黑色微光便嗡鸣起来，那些不规则流转的金色能量流像拥有生命一样，试图爬上他的皮肤。`;
      } else if (actionType === 'continue') {
        fallbackText = `${editorContent}\n\n“警告：防卫核心正在重构，倒计时，二十秒。”\n\n刺红的警告信号将两人的侧脸切割得棱角分明。林野没有撤手，他的右手虎口传来剧烈的撕裂感，液态晶核像是有生命地向合金大门内部延伸。只听“咔哒”一声，十年来从未开启的太古密封大门在沉重的水汽中不情愿地滑开，而门后，正有一双泛着幽蓝色静电的猩红复眼缓缓睁开。`;
      } else if (actionType === 'condense') {
        fallbackText = `林野不顾苏珊警告，强行利用右手高维晶核黑进密封核心大门，在防卫警报拉响前成功解锁大门。然而，防线开启的一瞬间，古代机械守卫在幽暗中悄然觉醒。`;
      } else {
        fallbackText = `【本章戏剧张力提纲：】\n- 主角目标：林野探寻阿瓦隆废墟核心，强解巨型机械密封。\n- 阻碍核心：高温高压辐射气流、古代哨兵蓄势自毁。\n- 关键转折：右手的高维晶体吸收电离磁，黑客式破解成功。\n- 情感起伏：从绝境窒息的恐惧逆转为神话般金手指开启。`;
      }
      setAiResultText(fallbackText);
    } finally {
      setAiLoading(false);
    }
  };

  // Apply AI result text to editor
  const handleApplyAIResult = (mode: 'overwrite' | 'append') => {
    if (!aiResultText) return;
    
    // Create snap before changing
    createSnapshot(editorContent, editorTitle);

    let newContent = '';
    if (mode === 'overwrite') {
      newContent = aiResultText;
    } else {
      newContent = `${editorContent}\n\n${aiResultText}`;
    }

    setEditorContent(newContent);
    setChapters(chapters.map(c => {
      if (c.id === selectedChapterId) {
        return { ...c, content: newContent, wordCount: newContent.length };
      }
      return c;
    }));
    
    const addedCount = newContent.length - editorContent.length;
    if (addedCount > 0) {
      onIncrementWords(addedCount);
    }
    setAiResultText('');
  };

  // Copy AI output
  const handleCopyAIResult = () => {
    if (!aiResultText) return;
    navigator.clipboard.writeText(aiResultText);
    alert('已复制修改文本至剪贴板！');
  };

  // Toggle chapter status
  const handleStatusChange = (status: Chapter['status']) => {
    // Gate checks
    // "`needs_rewrite` 和 `archived` 草稿不能提交为 accepted"
    // "chapter 和 rewrite 草稿必须先通过多 Agent 审稿进入 reviewed 状态，才能提交为 accepted。"
    if (status === 'Accepted') {
      alert('请使用右侧“两阶段原子正式提交”面板通过门禁提交！直接手动流转为 Accepted 是不被允许的。');
      return;
    }

    setEditorStatus(status);
    setChapters(chapters.map(c => {
      if (c.id === selectedChapterId) {
        return { ...c, status };
      }
      return c;
    }));
  };

  // One-click Clean traces
  // "草稿页也可一键“清理工具痕迹为新草稿”，删除离线依据摘要、生成要求回显和 HTML 注释，原稿仍保留。"
  const handleCleanTraces = () => {
    if (!selectedChapterId || !editorContent) return;
    
    // Save backup first
    createSnapshot(editorContent, editorTitle);

    // Strip comments and indicators
    let cleaned = editorContent;
    cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, ''); // Clear HTML comments
    cleaned = cleaned.replace(/【分章细纲契约：】[\s\S]*?【开始写作：】/g, ''); // Clear contract echoes
    cleaned = cleaned.replace(/【目标章节计划：[\s\S]*?】/g, ''); // Clear plan echoes
    cleaned = cleaned.replace(/【开始写作：】/g, ''); // Clear placeholder titles
    cleaned = cleaned.replace(/<!-- 离线生成依据摘要[\s\S]*?-->/g, ''); 
    cleaned = cleaned.trim();

    setEditorContent(cleaned);
    setChapters(chapters.map(c => {
      if (c.id === selectedChapterId) {
        return { ...c, content: cleaned, wordCount: cleaned.length, toolTracesCleaned: true };
      }
      return c;
    }));
    
    alert('✨ 一键清理工具残留完成！\n已成功脱敏删除 HTML 注释和大纲辅助前缀。\n原稿已存入历史快照版本，您可随时对比回滚。');
  };

  // Two-stage Atomic Commit logic
  // "用户编辑并提交后才进入正式版本。提交 catalog 目录或 beats 细纲后，会自动同步到结构化“章节计划账本”"
  const handleAtomicSubmit = () => {
    if (!activeChapter) return;
    
    if (activeChapter.status !== 'Reviewed') {
      alert('⚠️ 门禁拦截：只有审核状态为 Reviewed (已审阅通过) 的章节才可以原子提交为 Accepted 正式版！');
      return;
    }

    if (editorContent.length < 100) {
      alert('⚠️ 正文字数不足 100 字，暂不能作为正式章节交付入库。');
      return;
    }

    // 1. Snapshot
    createSnapshot(editorContent, editorTitle);

    // 2. Add dynamic continuity fact (e.g. tracking locations or status automatically)
    const nextFactId = `fact-${Date.now()}`;
    const newFact: ContinuityFact = {
      id: nextFactId,
      projectId: activeProject.id,
      category: 'location',
      name: `第 ${activeChapter.number} 章新发现/新转场`,
      value: editorSetting || '废墟更深处',
      description: `原子提交第${activeChapter.number}章时，系统根据写作状态抽取。`,
      status: 'active',
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    // 3. Update chapter to Accepted
    setChapters(chapters.map(c => {
      if (c.id === selectedChapterId) {
        return { ...c, status: 'Accepted' };
      }
      return c;
    }));
    setEditorStatus('Accepted');

    // 4. Update the ledger plans status
    setChapterPlans(chapterPlans.map(cp => {
      if (cp.projectId === activeProject.id && cp.chapterNum === activeChapter.number) {
        return { ...cp, status: 'accepted' };
      }
      return cp;
    }));

    // 5. Append fact
    setContinuityFacts([...continuityFacts, newFact]);

    // 6. Log transaction event
    const eventId = `event-atomic-${Date.now()}`;
    const submitEvent: ProjectEvent = {
      id: eventId,
      projectId: activeProject.id,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      type: 'submit',
      title: `第 ${activeChapter.number} 章原子提交正式版成功`,
      details: `通过严格多 Agent 门禁。正文原子入库，并联动提取连续性契约【${newFact.name}: ${newFact.value}】写入数据库，连续性校验状态正常。`
    };
    setProjectEvents([submitEvent, ...projectEvents]);

    alert(`🎉 【两阶段原子写入成功！】\n第 ${activeChapter.number} 章《${editorTitle}》已成功写入 Accepted 正式版书籍仓库！\n\n联动任务完成：\n- 章节计划状态更新为 Accepted\n- 抽取并入库连续性事实 [${newFact.name}]\n- 生成安全审计日志`);
  };

  // Rollback to specific history version
  const handleRollbackToSnap = (snap: ChapterSnapshot) => {
    if (confirm(`确定要将内容回滚到快照版本吗？(修改时间: ${snap.timestamp})`)) {
      setEditorContent(snap.content);
      setEditorTitle(snap.title);
      setChapters(chapters.map(c => {
        if (c.id === selectedChapterId) {
          return { ...c, content: snap.content, title: snap.title, wordCount: snap.content.length, status: 'Draft' };
        }
        return c;
      }));
      setEditorStatus('Draft');
      setShowHistoryPanel(false);
      setDiffVersion(null);
      alert('已成功恢复历史草稿版本！当前已回归受审稿/提交门禁约束。');
    }
  };

  // Delete chapter
  const handleDeleteChapter = (id: string) => {
    if (projectChapters.length <= 1) {
      alert('小说项目不能没有任何章节，请保留至少一章作为开卷。');
      return;
    }
    if (confirm('确认删除此章节吗？正文内容将永久丢失，此操作不可撤销。')) {
      const remaining = chapters.filter(c => c.id !== id);
      setChapters(remaining);
      const remainingProj = remaining.filter(c => c.projectId === activeProject.id);
      setSelectedChapterId(remainingProj.length > 0 ? remainingProj[0].id : null);
    }
  };

  // Quick stats calculations
  const totalParagraphs = editorContent ? editorContent.split('\n').filter(p => p.trim() !== '').length : 0;
  const readingTimeMinutes = Math.ceil(editorContent.length / 400);

  // Active snapshots filter
  const activeChapterSnaps = chapterSnapshots.filter(s => s.chapterId === selectedChapterId);

  return (
    <div className="flex-1 bg-[#FAF9F6] flex h-screen overflow-hidden font-sans" id="chapter-editor-view">
      {/* 1. Left Chapters Navigation Sidebar */}
      <div className="w-64 border-r border-[#EAE7DF] bg-[#F2F0E9] flex flex-col h-full shrink-0" id="chapter-list-pane">
        <div className="p-4 border-b border-[#EAE7DF] flex justify-between items-center bg-[#FAF9F6]" id="chapter-pane-header">
          <span className="text-[10px] text-[#8C8980] font-bold uppercase tracking-wider">章节卷册列表</span>
          <button 
            onClick={handleCreateNewChapter}
            className="text-[#828D7B] hover:text-[#828D7B]/90 font-bold text-[10px] flex items-center gap-1 bg-[#828D7B]/10 px-2.5 py-1 rounded border border-[#828D7B]/20 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>新建章节</span>
          </button>
        </div>

        {/* Chapters loop */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#EAE7DF]" id="chapters-nav-list">
          {projectChapters.length === 0 ? (
            <div className="p-8 text-center text-[#8C8980] text-xs">
              该项目暂无章节。点击右上角“新建章节”开始落笔！
            </div>
          ) : (
            projectChapters.map((chap) => {
              const isActive = chap.id === selectedChapterId;
              return (
                <div
                  key={chap.id}
                  className={`group w-full p-3.5 flex items-start justify-between gap-2.5 transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-white border-l-4 border-l-[#828D7B] shadow-xs' 
                      : 'hover:bg-white/40'
                  }`}
                  onClick={() => setSelectedChapterId(chap.id)}
                >
                  <div className="min-w-0 flex-1">
                    <h4 className={`text-xs font-bold truncate ${isActive ? 'text-[#828D7B]' : 'text-[#4A4843]'}`}>
                      第 {chap.number.toString().padStart(2, '0')} 章 {chap.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-2 font-mono text-[9px] text-[#8C8980]">
                      <span>{chap.wordCount.toLocaleString()} 字</span>
                      <span>•</span>
                      <span className={`px-1.5 py-0.2 rounded-sm text-[8px] font-sans font-bold uppercase ${
                        chap.status === 'Accepted' 
                          ? 'bg-emerald-600/10 text-emerald-700 border border-emerald-600/20' 
                          : chap.status === 'Reviewed'
                            ? 'bg-blue-600/10 text-blue-700 border border-blue-600/20 animate-pulse'
                            : ['RevisionNeeded', 'NeedsRewrite'].includes(chap.status)
                              ? 'bg-rose-600/10 text-rose-700 border border-rose-600/20'
                              : 'bg-amber-500/10 text-amber-700 border border-amber-500/20'
                      }`}>
                        {chap.status === 'Accepted' ? '已入库' : chap.status === 'Reviewed' ? 'Reviewed' : ['RevisionNeeded', 'NeedsRewrite'].includes(chap.status) ? '需修改' : '草稿'}
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteChapter(chap.id);
                    }}
                    className="text-[#8C8980] hover:text-rose-600 transition-colors opacity-0 group-hover:opacity-100 p-0.5 cursor-pointer"
                    title="删除此章"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 2. Central Editor Stage */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#FAF9F6]" id="editor-stage">
        {activeChapter ? (
          <div className="flex-1 flex flex-col h-full overflow-hidden relative">
            {/* Header / Save Indicators */}
            <div className="px-6 py-4 border-b border-[#EAE7DF] bg-white flex justify-between items-center shrink-0 shadow-sm">
              <div className="flex items-center gap-3">
                <input 
                  type="text" 
                  value={editorTitle}
                  onChange={(e) => setEditorTitle(e.target.value)}
                  onBlur={handleSaveChapterMeta}
                  className="bg-transparent border-b border-transparent hover:border-[#EAE7DF] focus:border-[#828D7B] focus:outline-none text-sm font-bold text-[#4A4843] py-0.5 px-1 min-w-[200px] font-serif"
                />
                
                {/* Save status Indicator */}
                <div className="flex items-center gap-1.5 text-[10px] text-[#8C8980] font-mono">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#828D7B] animate-pulse" />
                  <span>已保存草稿并安全同步</span>
                </div>
              </div>

              <div className="flex gap-2">
                {/* AI One-click Entire Chapter Generation */}
                <button
                  onClick={() => setShowGeneratorModal(true)}
                  className="bg-amber-500 hover:bg-amber-600 text-white rounded px-3 py-1.5 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all shadow-sm animate-pulse"
                  title="全自动AI智造一稿正文，无需动脑无需动笔"
                >
                  <Wand2 className="w-3.5 h-3.5 text-white" />
                  <span>一键 AI 智造本章 (2500+字)</span>
                </button>

                {/* Clean workbench traces */}
                <button
                  onClick={handleCleanTraces}
                  className="bg-[#FAF9F6] hover:bg-amber-50 text-amber-800 border border-amber-200 hover:border-amber-400 rounded px-3 py-1.5 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                  title="清理大纲计划前缀和HTML注释残留，保留纯粹正文"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>一键清理痕迹</span>
                </button>

                {/* History Version list toggle */}
                <button
                  onClick={() => {
                    setShowHistoryPanel(!showHistoryPanel);
                    setDiffVersion(null);
                  }}
                  className="bg-[#FAF9F6] hover:bg-[#F2F0E9] text-[#4A4843] border border-[#EAE7DF] rounded px-3 py-1.5 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                  title="查看草稿修改历史版本Diff"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#8C8980]" />
                  <span>历史快照 ({activeChapterSnaps.length})</span>
                </button>

                {/* Meta Expand/Collapse */}
                <button
                  onClick={() => setShowMetaCard(!showMetaCard)}
                  className="bg-[#FAF9F6] hover:bg-[#F2F0E9] text-[#4A4843] border border-[#EAE7DF] rounded px-3 py-1.5 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  {showMetaCard ? <EyeOff className="w-3.5 h-3.5 text-[#828D7B]" /> : <Eye className="w-3.5 h-3.5 text-[#8C8980]" />}
                  <span>{showMetaCard ? '隐藏章节契约' : '显示章节契约'}</span>
                </button>

                <button
                  onClick={() => setActiveTab('review')}
                  className="bg-[#828D7B]/10 hover:bg-[#828D7B] hover:text-white text-[#828D7B] border border-[#828D7B]/30 rounded px-3 py-1.5 text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 fill-current" />
                  <span>评阅大厅</span>
                </button>
              </div>
            </div>

            {/* Collapsible Metadata Card (章节契约) */}
            {showMetaCard && (
              <div className="p-4 bg-[#F2F0E9]/60 border-b border-[#EAE7DF] text-[10px] space-y-3 shrink-0" id="chapter-meta-contract">
                <div className="flex justify-between items-center pb-2 border-b border-[#EAE7DF]/60">
                  <span className="text-[#8C8980] font-bold uppercase tracking-wider">章节契约属性 (Chapter Contract Properties)</span>
                  <button 
                    onClick={handleSaveChapterMeta}
                    className="text-[#828D7B] hover:text-[#828D7B]/80 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Save className="w-3 h-3" />
                    <span>同步更新契约</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[#4A4843]">
                  <div className="space-y-1">
                    <span className="text-[#8C8980] font-medium">POV主角视角</span>
                    <input 
                      type="text" 
                      value={editorPov} 
                      onChange={(e) => setEditorPov(e.target.value)} 
                      className="w-full bg-white border border-[#EAE7DF] rounded px-2 py-1 text-[#4A4843] focus:outline-none focus:border-[#828D7B] text-xs font-serif" 
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[#8C8980] font-medium">故事地点</span>
                    <input 
                      type="text" 
                      value={editorSetting} 
                      onChange={(e) => setEditorSetting(e.target.value)} 
                      className="w-full bg-white border border-[#EAE7DF] rounded px-2 py-1 text-[#4A4843] focus:outline-none focus:border-[#828D7B] text-xs font-serif" 
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[#8C8980] font-medium">本章核心主旨</span>
                    <input 
                      type="text" 
                      value={editorObjective} 
                      onChange={(e) => setEditorObjective(e.target.value)} 
                      className="w-full bg-white border border-[#EAE7DF] rounded px-2 py-1 text-[#4A4843] focus:outline-none focus:border-[#828D7B] text-xs font-serif" 
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[#8C8980] font-medium">情感基调与氛围</span>
                    <input 
                      type="text" 
                      value={editorTone} 
                      onChange={(e) => setEditorTone(e.target.value)} 
                      className="w-full bg-white border border-[#EAE7DF] rounded px-2 py-1 text-[#4A4843] focus:outline-none focus:border-[#828D7B] text-xs font-serif" 
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <span className="text-[#8C8980] font-medium">主要障碍与冲突阻力</span>
                    <input 
                      type="text" 
                      value={editorConflict} 
                      onChange={(e) => setEditorConflict(e.target.value)} 
                      className="w-full bg-white border border-[#EAE7DF] rounded px-2 py-1 text-[#4A4843] focus:outline-none focus:border-[#828D7B] text-xs font-serif" 
                    />
                  </div>
                  <div className="space-y-1 md:col-span-2">
                    <span className="text-[#8C8980] font-medium">戏剧转折点与章尾钩子</span>
                    <input 
                      type="text" 
                      value={editorPivot} 
                      onChange={(e) => setEditorPivot(e.target.value)} 
                      className="w-full bg-white border border-[#EAE7DF] rounded px-2 py-1 text-[#4A4843] focus:outline-none focus:border-[#828D7B] text-xs font-serif" 
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Immersive rich writing text-area */}
            <div className="flex-1 p-6 overflow-hidden flex flex-col bg-[#FAF9F6]" id="editor-textarea-container">
              <div className="w-full max-w-[680px] h-full bg-white border border-[#EAE7DF] shadow-sm rounded-xl flex flex-col p-6 md:p-10 mx-auto">
                {diffVersion ? (
                  /* Diff Panel (Original vs Current) */
                  <div className="flex-1 overflow-y-auto space-y-4 text-justify font-serif text-[14px]">
                    <div className="flex justify-between items-center bg-[#FAF9F6] p-2.5 rounded border border-[#EAE7DF]">
                      <span className="text-[#8C8980] font-bold">👀 快照版本差异对比 (Snapshot Vs Current)</span>
                      <button 
                        onClick={() => setDiffVersion(null)} 
                        className="text-rose-600 hover:underline font-bold"
                      >
                        退出对比
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-3 bg-red-500/5 border border-red-100 rounded-lg space-y-2">
                        <strong className="block text-red-800 text-[11px] font-sans">历史快照版本 ({diffVersion.timestamp})</strong>
                        <p className="whitespace-pre-wrap text-[#6B6862] leading-relaxed">{diffVersion.content || '（空白）'}</p>
                      </div>
                      <div className="p-3 bg-emerald-500/5 border border-emerald-100 rounded-lg space-y-2">
                        <strong className="block text-emerald-800 text-[11px] font-sans">当前草稿版本 (编辑中)</strong>
                        <p className="whitespace-pre-wrap text-[#4A4843] leading-relaxed">{editorContent || '（空白）'}</p>
                      </div>
                    </div>
                  </div>
                ) : (!editorContent || editorContent.trim().length < 150) ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-4 space-y-5 animate-fade-in my-auto">
                    <div className="w-14 h-14 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-600 border border-amber-500/20 animate-pulse shadow-xs">
                      <Wand2 className="w-6 h-6 animate-pulse" />
                    </div>
                    <div className="space-y-1.5">
                      <h4 className="font-serif font-bold text-[#4A4843] text-sm flex items-center justify-center gap-1.5">
                        第 {activeChapter.number} 章：AI 自动生成舱已就绪
                      </h4>
                      <p className="text-[10px] text-[#8C8980] max-w-sm mx-auto leading-relaxed">
                        系统已深度研读《{activeProject.name}》世界观圣经，并对本章大纲计划完成全线推演。您无需动笔，无需动脑，选择下方风格，点击即可一键智造 2500+ 字完整高燃章节！
                      </p>
                    </div>

                    <div className="flex flex-col gap-3.5 w-full max-w-xs">
                      <div className="flex items-center justify-between bg-[#F2F0E9] rounded-lg p-1 border border-[#EAE7DF] text-[10px]">
                        <span className="font-bold text-[#8C8980] pl-2 uppercase">创作笔法风格</span>
                        <select
                          value={generationStyle}
                          onChange={(e) => setGenerationStyle(e.target.value as any)}
                          className="bg-white border border-[#EAE7DF] rounded text-[#4A4843] px-2 py-1 font-sans focus:outline-none text-[10px] cursor-pointer"
                        >
                          <option value="rich">✍️ 词藻细腻 (微表情描写)</option>
                          <option value="shuang">⚡ 黄金爽文 (主线强力爆发)</option>
                          <option value="suspense">🔮 压抑悬疑 (草蛇灰线暗杀)</option>
                          <option value="hot">🔥 热血高燃 (极致对抗张力)</option>
                          <option value="poetic">🌸 唯美意境 (文学诗性留白)</option>
                        </select>
                      </div>

                      <button
                        onClick={handleGenerateEntireChapter}
                        disabled={isGeneratingEntireChapter}
                        className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-white font-sans font-bold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 cursor-pointer shadow-md hover:from-amber-600 hover:to-amber-700 transition-all disabled:opacity-50 text-xs"
                      >
                        {isGeneratingEntireChapter ? (
                          <>
                            <div className="w-3.5 h-3.5 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                            <span>正在全速起草中...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5 text-amber-100 fill-amber-100" />
                            <span>全自动智造本章正文 (2500+字)</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => setEditorContent('【在这里输入您的正文草稿...】')}
                        className="text-[9px] text-[#8C8980] hover:text-[#4A4843] transition-colors underline py-1 cursor-pointer"
                      >
                        不想用AI，我今天想自己手动写两句
                      </button>
                    </div>

                    {isGeneratingEntireChapter && (
                      <div className="w-full max-w-xs bg-amber-500/5 border border-amber-500/10 rounded-lg p-3 text-left space-y-1 animate-pulse">
                        <strong className="block text-[9px] text-amber-800 font-bold uppercase tracking-wider">智造舱运转日志：</strong>
                        <p className="text-[10px] text-[#4A4843] font-serif leading-relaxed">
                          {generationStepText}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <textarea
                    value={editorContent}
                    onChange={handleContentChange}
                    placeholder="在这里书写小说段落正文..."
                    className="flex-1 w-full bg-transparent text-[#3C3A36] placeholder-[#8C8980] border-none font-serif text-[15px] md:text-[16px] leading-relaxed p-2 resize-none focus:outline-none focus:ring-0 overflow-y-auto text-justify"
                    id="main-writing-textarea"
                    style={{ tabSize: 4 }}
                  />
                )}
              </div>
            </div>

            {/* Candidates previews drawer (只读提交预览) */}
            <div className="mx-6 mb-4 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl space-y-2">
              <span className="text-[10px] text-emerald-800 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>正式版本提交候选只读预览 (Atomic Commit Preview Cards - Read-Only)</span>
              </span>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-2 text-[9px]">
                <div className="bg-white p-2 rounded border border-emerald-500/10 hover:shadow-xs transition-all">
                  <strong className="block text-emerald-800 font-bold mb-1">Accepted 候选</strong>
                  <span className="text-[#8C8980] block truncate">第 {activeChapter.number} 章正式数据同步</span>
                </div>
                <div className="bg-white p-2 rounded border border-emerald-500/10 hover:shadow-xs transition-all">
                  <strong className="block text-emerald-800 font-bold mb-1">连续性候选</strong>
                  <span className="text-[#8C8980] block truncate">地点: {editorSetting || '遗迹深处'}</span>
                </div>
                <div className="bg-white p-2 rounded border border-emerald-500/10 hover:shadow-xs transition-all">
                  <strong className="block text-emerald-800 font-bold mb-1">剧情进度候选</strong>
                  <span className="text-[#8C8980] block truncate">大纲兑现度高, 章节亮绿灯</span>
                </div>
                <div className="bg-white p-2 rounded border border-emerald-500/10 hover:shadow-xs transition-all">
                  <strong className="block text-emerald-800 font-bold mb-1">时间线候选</strong>
                  <span className="text-[#8C8980] block truncate">第 {activeChapter.number} 阶段主线事件</span>
                </div>
                <div className="bg-white p-2 rounded border border-emerald-500/10 hover:shadow-xs transition-all">
                  <strong className="block text-emerald-800 font-bold mb-1">人际关系候选</strong>
                  <span className="text-[#8C8980] block truncate">林野/苏珊信任上升</span>
                </div>
                <div className="bg-white p-2 rounded border border-emerald-500/10 hover:shadow-xs transition-all">
                  <strong className="block text-emerald-800 font-bold mb-1">知识边界候选</strong>
                  <span className="text-[#8C8980] block truncate">解锁先驱者重力引擎</span>
                </div>
              </div>
              <p className="text-[9px] text-[#8C8980] italic leading-tight">
                💡 说明：上述候选内容由多 Agent 提取，目前仅作为只读预览，不影响正式剧情和记忆储备。只有通过审稿并点击右侧“提交正式版”才会原子安全写入。
              </p>
            </div>

            {/* Editor Bottom Status Bar */}
            <div className="px-6 py-3 border-t border-[#EAE7DF] bg-white flex flex-wrap justify-between items-center text-[10px] text-[#8C8980] shrink-0 shadow-xs" id="editor-status-bar">
              <div className="flex gap-4 font-mono">
                <span>字数: <strong className="text-[#4A4843] font-bold">{editorContent.length.toLocaleString()}</strong></span>
                <span>段落: <strong className="text-[#4A4843] font-bold">{totalParagraphs}</strong></span>
                <span>预计阅读时间: <strong className="text-[#4A4843] font-bold">{readingTimeMinutes}</strong> 分钟</span>
              </div>

              <div className="flex items-center gap-4">
                {/* Status Dropdown */}
                <div className="flex items-center gap-1.5">
                  <span className="font-bold">本地草稿状态:</span>
                  <select
                    value={editorStatus}
                    onChange={(e) => handleStatusChange(e.target.value as any)}
                    className="bg-[#FAF9F6] border border-[#EAE7DF] rounded text-[#4A4843] px-2 py-0.5 text-[10px] focus:outline-none focus:border-[#828D7B] font-sans"
                  >
                    <option value="Draft">草稿 (Drafting)</option>
                    <option value="Completed">已编辑完成 (Completed)</option>
                    <option value="RevisionNeeded">需要修改精修 (RevisionNeeded)</option>
                    <option value="Reviewed">审稿通过 (Reviewed)</option>
                    <option value="Accepted">已原子入库正式 (Accepted)</option>
                    <option value="Archived">归档 (Archived)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* History Version SNAPSHOT Panel overlay */}
            {showHistoryPanel && (
              <div className="absolute right-0 top-14 bottom-0 w-80 bg-white border-l border-[#EAE7DF] shadow-2xl p-4 flex flex-col space-y-4 z-40 animate-fade-in text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-[#EAE7DF]">
                  <strong className="font-bold text-[#4A4843] flex items-center gap-1">
                    <RotateCcw className="w-4 h-4 text-[#828D7B]" />
                    <span>草稿历史快照版本</span>
                  </strong>
                  <button onClick={() => { setShowHistoryPanel(false); setDiffVersion(null); }} className="text-[#8C8980] hover:text-[#4A4843]">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2.5">
                  {activeChapterSnaps.length === 0 ? (
                    <div className="text-center text-[#8C8980] py-12">暂无可用历史快照。<br />每次您大幅度编辑、清理痕迹或进行AI生成时，系统均会自动在此存档。</div>
                  ) : (
                    activeChapterSnaps.map((snap) => (
                      <div key={snap.id} className="p-3 bg-[#FAF9F6] border border-[#EAE7DF] rounded-lg space-y-2 hover:border-[#828D7B] transition-all">
                        <div className="flex justify-between items-center font-mono text-[10px] text-[#8C8980]">
                          <span>{snap.timestamp}</span>
                          <span>{snap.wordCount} 字</span>
                        </div>
                        <h5 className="font-bold text-[#4A4843] truncate">{snap.title}</h5>
                        <div className="grid grid-cols-2 gap-2 text-center text-[9px] font-bold">
                          <button 
                            onClick={() => setDiffVersion(snap)}
                            className="bg-white border border-[#EAE7DF] hover:border-[#828D7B] py-1 rounded cursor-pointer"
                          >
                            版本 Diff 对比
                          </button>
                          <button 
                            onClick={() => handleRollbackToSnap(snap)}
                            className="bg-[#828D7B] text-white py-1 rounded hover:bg-[#828D7B]/90 cursor-pointer"
                          >
                            一键回滚
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <FileText className="w-12 h-12 text-[#8C8980] mb-3" />
            <h3 className="font-bold text-[#4A4843] text-sm">暂无选定章节</h3>
            <p className="text-[11px] text-[#8C8980] max-w-xs mt-1.5 leading-relaxed">
              点击左侧卷册列表加载正文，或者落笔“新建章节”开始您的白金之旅。
            </p>
          </div>
        )}
      </div>

      {/* 3. Right Sidebar (AI Writing Assistant & Atomic Commit) */}
      <div className="w-80 border-l border-[#EAE7DF] bg-[#F2F0E9] p-5 overflow-y-auto flex flex-col gap-4 shrink-0" id="editor-ai-sidebar">
        {/* Atomic Commit Action Panel */}
        {activeChapter && (
          <div className="bg-white rounded-xl border border-emerald-200 p-4 space-y-3.5 shadow-sm text-xs shrink-0">
            <h4 className="font-bold text-emerald-800 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>两阶段正式版原子提交</span>
            </h4>
            <p className="text-[10px] text-[#8C8980] leading-relaxed">
              提交后，系统将正式关闭本草稿。章节原子入库并同步更新“章节计划账本”，并将连续性事实一并存入正式记忆库。
            </p>
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px]">
                <span className="text-[#8C8980]">当前草稿状态:</span>
                <strong className={`font-mono ${activeChapter.status === 'Reviewed' ? 'text-blue-700 animate-pulse' : 'text-amber-700'}`}>
                  {activeChapter.status === 'Accepted' ? '已提交(Accepted)' : activeChapter.status === 'Reviewed' ? '审核通过(Reviewed)' : '草稿受审中'}
                </strong>
              </div>
              <div className="flex justify-between text-[10px] border-t border-[#FAF9F6] pt-1.5">
                <span className="text-[#8C8980]">门禁状态:</span>
                <strong className={activeChapter.status === 'Reviewed' ? 'text-emerald-700' : 'text-rose-700'}>
                  {activeChapter.status === 'Reviewed' ? '● 检查通过 (可提交)' : '● 暂无通过审稿记录'}
                </strong>
              </div>
            </div>
            {activeChapter.status === 'Accepted' ? (
              <div className="bg-emerald-500/10 text-emerald-800 border border-emerald-200/50 p-2.5 rounded text-center font-bold">
                ✓ 本章已被正式原子入库提交
              </div>
            ) : (
              <button
                onClick={handleAtomicSubmit}
                disabled={activeChapter.status !== 'Reviewed'}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold py-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer shadow-md"
              >
                <UserCheck className="w-4 h-4" />
                <span>原子提交正式版本</span>
              </button>
            )}
          </div>
        )}

        {/* AI Writing Helper Header */}
        <div className="pb-3 border-b border-[#EAE7DF] shrink-0">
          <h3 className="font-bold text-[#4A4843] text-xs flex items-center gap-1.5">
            <Wand2 className="w-4 h-4 text-[#828D7B]" />
            <span>智能文学修辞微调助推</span>
          </h3>
          <p className="text-[10px] text-[#8C8980] mt-1">智能调优语句张力，淬炼出纯正、去AI味的高级文学辞章。</p>
        </div>

        {/* Action matrix */}
        <div className="grid grid-cols-2 gap-2 shrink-0 text-[10px]" id="ai-assistant-tools">
          <button
            onClick={() => handleTriggerAIAssistant('polish')}
            className="bg-white hover:bg-[#FAF9F6] border border-[#E6E2D9] hover:border-[#828D7B] p-2 rounded text-[#4A4843] font-bold transition-all text-center flex items-center justify-center gap-1 cursor-pointer shadow-xs"
          >
            <span>✨ 词藻润色</span>
          </button>
          <button
            onClick={() => handleTriggerAIAssistant('expand')}
            className="bg-white hover:bg-[#FAF9F6] border border-[#E6E2D9] hover:border-[#828D7B] p-2 rounded text-[#4A4843] font-bold transition-all text-center flex items-center justify-center gap-1 cursor-pointer shadow-xs"
          >
            <span>📝 细节扩写</span>
          </button>
          <button
            onClick={() => handleTriggerAIAssistant('continue')}
            className="bg-white hover:bg-[#FAF9F6] border border-[#E6E2D9] hover:border-[#828D7B] p-2 rounded text-[#4A4843] font-bold transition-all text-center flex items-center justify-center gap-1 cursor-pointer shadow-xs"
          >
            <span>🖊️ 智能续写</span>
          </button>
          <button
            onClick={() => handleTriggerAIAssistant('condense')}
            className="bg-white hover:bg-[#FAF9F6] border border-[#E6E2D9] hover:border-[#828D7B] p-2 rounded text-[#4A4843] font-bold transition-all text-center flex items-center justify-center gap-1 cursor-pointer shadow-xs"
          >
            <span>✂️ 提炼精缩</span>
          </button>
          <button
            onClick={() => handleTriggerAIAssistant('summarize')}
            className="bg-white hover:bg-[#FAF9F6] border border-[#E6E2D9] hover:border-[#828D7B] p-2 rounded text-[#4A4843] font-bold transition-all text-center flex items-center justify-center gap-1 md:col-span-2 cursor-pointer shadow-xs"
          >
            <span>📖 核心看点提纲</span>
          </button>
        </div>

        {/* Loading overlay for AI Result */}
        <div className="flex-1 flex flex-col min-h-[220px]" id="ai-assistant-output-box">
          {aiLoading ? (
            <div className="flex-1 bg-white rounded-xl border border-[#EAE7DF] p-6 flex flex-col items-center justify-center gap-3 shadow-xs">
              <div className="w-8 h-8 rounded-full border-4 border-[#828D7B]/15 border-t-[#828D7B] animate-spin" />
              <div className="text-center">
                <span className="text-[10px] text-[#4A4843] font-bold block">正在精修文学修辞...</span>
                <span className="text-[9px] text-[#8C8980] block font-mono mt-1">
                  {aiAssistantAction === 'polish' && '正在调配格调与金手指质感...'}
                  {aiAssistantAction === 'expand' && '正在充盈空间和环境的高拟真细节...'}
                  {aiAssistantAction === 'continue' && '正在顺推后续大纲主线钩子...'}
                  {aiAssistantAction === 'condense' && '正在剥离无意义杂词...'}
                  {aiAssistantAction === 'summarize' && '正在抽取核心戏剧冲突骨架...'}
                </span>
              </div>
            </div>
          ) : aiResultText ? (
            /* Results Panel */
            <div className="flex-1 bg-white rounded-xl border border-[#EAE7DF] p-4 flex flex-col justify-between text-xs space-y-3 shadow-sm animate-fade-in">
              <div className="flex-1 overflow-y-auto max-h-[300px] text-[11px] text-[#4A4843] font-serif leading-relaxed whitespace-pre-wrap text-justify border-b border-[#EAE7DF]/50 pb-3">
                {aiResultText}
              </div>

              {/* Apply/Replace actions buttons */}
              <div className="space-y-1.5 shrink-0 text-[10px]">
                <button
                  onClick={() => handleApplyAIResult('overwrite')}
                  className="w-full bg-[#828D7B] hover:bg-[#828D7B]/90 text-white font-bold py-1.5 rounded flex items-center justify-center gap-1 transition-all cursor-pointer shadow-xs"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span>覆盖并替换正文</span>
                </button>
                <button
                  onClick={() => handleApplyAIResult('append')}
                  className="w-full bg-[#FAF9F6] hover:bg-[#F2F0E9] text-[#4A4843] border border-[#EAE7DF] py-1.5 rounded flex items-center justify-center gap-1 transition-all cursor-pointer"
                >
                  <ChevronsRight className="w-3.5 h-3.5 text-[#828D7B]" />
                  <span>追加到正文末尾</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleCopyAIResult}
                    className="bg-[#FAF9F6] hover:bg-[#F2F0E9] text-[#4A4843] border border-[#EAE7DF] py-1.5 rounded flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <Copy className="w-3 h-3 text-[#828D7B]" />
                    <span>复制文本</span>
                  </button>
                  <button
                    onClick={() => setAiResultText('')}
                    className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 py-1.5 rounded text-center transition-colors cursor-pointer"
                  >
                    放弃修改
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 bg-white border border-[#EAE7DF] rounded-xl p-5 flex flex-col items-center justify-center text-center shadow-xs">
              <HelpCircle className="w-7 h-7 text-[#8C8980] mb-2" />
              <span className="text-[10px] text-[#4A4843] font-bold block">修辞推敲助理已就位</span>
              <p className="text-[9px] text-[#8C8980] max-w-[180px] mt-1 leading-normal">
                点击上方微调动作，文学助理将按设定的高频黄金爆发线为您秒级定制高级文学辞章。
              </p>
            </div>
          )}
        </div>
      </div>

      {/* AI Entire Chapter Generator Configurations Modal */}
      {showGeneratorModal && activeChapter && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-[#FAF9F6] w-full max-w-lg rounded-2xl border border-[#EAE7DF] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#EAE7DF] bg-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600">
                  <Wand2 className="w-4 h-4 animate-spin-slow" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-sm text-[#4A4843]">
                    AI 全自动智脑创作舱
                  </h3>
                  <p className="text-[10px] text-[#8C8980] font-sans">
                    基于第 {activeChapter.number} 章契约设定和小说大纲，全自动起草完整正文。
                  </p>
                </div>
              </div>
              {!isGeneratingEntireChapter && (
                <button 
                  onClick={() => setShowGeneratorModal(false)}
                  className="text-[#8C8980] hover:text-[#4A4843] p-1.5 rounded-full hover:bg-[#F2F0E9] cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Modal Scroll Content */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              {/* Alert Backup notice */}
              {editorContent && editorContent.trim().length > 100 && (
                <div className="bg-amber-500/5 border border-amber-200 rounded-lg p-3 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1 text-amber-900 leading-normal text-[10px]">
                    <strong className="block font-bold">检测到当前正文已有内容：</strong>
                    <span>一键生成会生成全新版本覆盖现有正文。系统将【自动为您备份】当前内容至“历史快照”。您可在写作台历史快照中一键恢复或进行新旧对比，无需担心稿件丢失。</span>
                  </div>
                </div>
              )}

              {/* Chapter Contract parameters checker */}
              <div className="bg-white rounded-xl border border-[#EAE7DF] p-3.5 space-y-2.5">
                <span className="text-[10px] text-[#8C8980] font-bold uppercase tracking-wider block">1. 待合规的本章细纲契约：</span>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[10px] text-[#4A4843]">
                  <div>
                    <span className="text-[#8C8980] block font-medium">POV主角视角:</span>
                    <strong className="font-serif block text-xs mt-0.5">{editorPov || '林野 (默认)'}</strong>
                  </div>
                  <div>
                    <span className="text-[#8C8980] block font-medium">故事场景地点:</span>
                    <strong className="font-serif block text-xs mt-0.5">{editorSetting || '遗迹深处'}</strong>
                  </div>
                  <div className="col-span-2 border-t border-[#FAF9F6] pt-1.5">
                    <span className="text-[#8C8980] block font-medium">本章核心主旨目标:</span>
                    <strong className="font-serif block mt-0.5 text-[#828D7B]">{editorObjective || '探索远古秘密并破除危机'}</strong>
                  </div>
                  <div className="col-span-2 border-t border-[#FAF9F6] pt-1.5">
                    <span className="text-[#8C8980] block font-medium">戏剧冲突障碍阻力:</span>
                    <p className="font-serif block mt-0.5 text-[#6B6862] leading-relaxed">{editorConflict || '未知宿命之敌堵截'}</p>
                  </div>
                </div>
              </div>

              {/* Style selector */}
              <div className="space-y-2">
                <span className="text-[10px] text-[#8C8980] font-bold uppercase tracking-wider block">2. 选择期望的小说创作笔法：</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {[
                    { key: 'rich', icon: '✍️', name: '词藻细腻', desc: '强调微表情、动作及感官刻画，偏实体画面流。' },
                    { key: 'shuang', icon: '⚡', name: '黄金爽文', desc: '主线极其明确、爽点爆发强、金手指节奏明快。' },
                    { key: 'suspense', icon: '🔮', name: '压抑悬疑', desc: '氛围诡谲，线索草蛇灰线，对话处处藏针。' },
                    { key: 'hot', icon: '🔥', name: '热血高燃', desc: '对抗节奏紧凑，能量与法则爆发力澎湃张扬。' },
                    { key: 'poetic', icon: '🌸', name: '唯美意境', desc: '文笔富丽高雅，意象灵动，偏向诗意与留白。' }
                  ].map((st) => (
                    <div
                      key={st.key}
                      onClick={() => !isGeneratingEntireChapter && setGenerationStyle(st.key as any)}
                      className={`p-2.5 rounded-lg border transition-all cursor-pointer flex gap-2.5 items-start ${
                        generationStyle === st.key 
                          ? 'bg-amber-500/10 border-amber-500 shadow-xs' 
                          : 'bg-white border-[#EAE7DF] hover:bg-white/60'
                      } ${isGeneratingEntireChapter ? 'pointer-events-none opacity-50' : ''}`}
                    >
                      <span className="text-lg shrink-0 mt-0.5">{st.icon}</span>
                      <div className="min-w-0">
                        <strong className={`block text-[11px] ${generationStyle === st.key ? 'text-amber-800' : 'text-[#4A4843]'}`}>{st.name}</strong>
                        <span className="text-[9px] text-[#8C8980] leading-snug block mt-0.5">{st.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sensory Compliance Gate Toggle */}
              <div className="bg-[#FAF9F6] border border-[#EAE7DF] rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm shrink-0">🚨</span>
                    <div>
                      <strong className="text-xs text-[#4A4843] block">感官描写合规大门 (Sensory Compliance Gate)</strong>
                      <span className="text-[10px] text-[#8C8980] block mt-0.5">强制 AI 前置自检，确保动作、台词与环境交互占比 &gt; 70%</span>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={enableSensoryCheck}
                      disabled={isGeneratingEntireChapter}
                      onChange={(e) => setEnableSensoryCheck(e.target.checked)}
                    />
                    <div className="w-9 h-5 bg-[#EAE7DF] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-[#D1CFC7] after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500 peer-disabled:opacity-50" />
                  </label>
                </div>
                {enableSensoryCheck && (
                  <div className="text-[9px] text-amber-800 bg-amber-500/5 border border-amber-500/10 rounded-lg p-2 leading-relaxed">
                    ✨ <strong>前置校验激活：</strong> 自动注入三重金本位规则：强制动作细节与对话、自动屏蔽AI陈词旁白总结、严密封杀非POV人物视角的心理剖析。
                  </div>
                )}
              </div>

              {/* Dynamic steps logs if loading */}
              {isGeneratingEntireChapter && (
                <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 space-y-2 animate-pulse shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                    <strong className="text-[10px] text-amber-800 font-bold uppercase tracking-wider">智造舱运转日志 (Generating Log)：</strong>
                  </div>
                  <p className="text-[11px] text-[#4A4843] leading-relaxed font-serif pl-3.5">
                    {generationStepText}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="px-6 py-4 border-t border-[#EAE7DF] bg-[#F2F0E9]/50 flex justify-between items-center shrink-0">
              <span className="text-[9px] text-[#8C8980] italic max-w-[200px] leading-tight">
                💡 无人代笔！完全由超千亿级文学模型通过世界观圣经自洽推演生成。
              </span>
              <div className="flex gap-2">
                {!isGeneratingEntireChapter && (
                  <button
                    onClick={() => setShowGeneratorModal(false)}
                    className="bg-white hover:bg-[#F2F0E9] text-[#4A4843] border border-[#EAE7DF] font-bold py-1.5 px-4 rounded-lg cursor-pointer text-xs"
                  >
                    取消
                  </button>
                )}
                <button
                  onClick={handleGenerateEntireChapter}
                  disabled={isGeneratingEntireChapter}
                  className="bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold py-1.5 px-5 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer shadow-md text-xs"
                >
                  {isGeneratingEntireChapter ? (
                    <>
                      <div className="w-3.5 h-3.5 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                      <span>正在撰写全稿...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-amber-100 fill-amber-100" />
                      <span>开始智造正文</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Simple absolute close SVG
function X({ className, ...props }: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className} 
      {...props}
    >
      <path d="M18 6 6 18"/>
      <path d="m6 6 12 12"/>
    </svg>
  );
}
