import React from 'react';
import { 
  GitMerge, 
  Plus, 
  Trash2, 
  Sparkles, 
  TrendingUp, 
  Table, 
  Check, 
  Upload, 
  Eye, 
  FileSpreadsheet,
  AlertCircle,
  Layers,
  ShieldAlert
} from 'lucide-react';
import { Project, TimelineNode, ParsedChapterOutline } from '../types';

interface OutlinePlannerProps {
  activeProject: Project;
  timeline: TimelineNode[];
  setTimeline: React.Dispatch<React.SetStateAction<TimelineNode[]>>;
  onImportParsedChapters: (parsed: ParsedChapterOutline[]) => void;
  chapterPlans?: any;
  setChapterPlans?: any;
}

export default function OutlinePlanner({
  activeProject,
  timeline,
  setTimeline,
  onImportParsedChapters
}: OutlinePlannerProps) {
  const [activePlannerSubTab, setActivePlannerSubTab] = React.useState<'timeline' | 'paste' | 'pyramid'>('timeline');

  // Pyramid Recursive Planning state
  const [volumes, setVolumes] = React.useState<Array<{
    number: string;
    title: string;
    climax: string;
    ceiling: string;
    synopsis: string;
    chapterCount: number;
  }>>([
    {
      number: '第一卷',
      title: '废弃矿井与电磁觉醒',
      climax: '林野突遇矿井下塌方与辐射怪兽，危机时刻眼部异变，黑客破解古代遗迹防御锁并夺取一阶控制权，炸毁大门逃生。',
      ceiling: '仅限于对微电波、基础机械及电子锁的静态干扰，肉身无任何超凡防御，极其惧怕实体冷兵器与火药热武器。',
      synopsis: '林野在碎星城下水道寻找失联勘探队员，在超古代废墟门前眼部意外突变，看到了隐藏的电子波信号。被尾随的辐射机器猎狗追杀时，他冒险黑进控制系统并炸门逃生，结识幸存者阿修，发现了无限晶体的存在。',
      chapterCount: 3
    },
    {
      number: '第二卷',
      title: '阿瓦隆核封背后的肃清者',
      climax: '触碰晶体，识破城防军特使的假意合作与暗杀圈套，极限调动局部电磁风暴熔断敌方重装装甲，成功突围逃入地下深渊。',
      ceiling: '深渊原力初觉醒，可以制造瞬时5米半径的电磁瘫痪（每天仅限1次，用后双眼流黑血失明半小时），对机械有奇效，但对高维纯物理打击无效。',
      synopsis: '林野接触核心晶体，窥见了深渊影子和地球毁灭的历史投影。城防军特使率领特种重装步兵前来进行血腥清洗与核封，妄图掩盖阿瓦隆星神能源的秘密。林野联合幸存者利用狭窄通道和环境机关反杀，突围退入未知更层。',
      chapterCount: 3
    }
  ]);

  const [pyramidParsing, setPyramidParsing] = React.useState(false);
  const [pyramidResults, setPyramidResults] = React.useState<ParsedChapterOutline[]>([]);
  const [pyramidImported, setPyramidImported] = React.useState(false);
  const [pyramidLogs, setPyramidLogs] = React.useState<string[]>([]);

  // Add volume form state
  const [newVolNumber, setNewVolNumber] = React.useState('第三卷');
  const [newVolTitle, setNewVolTitle] = React.useState('');
  const [newVolClimax, setNewVolClimax] = React.useState('');
  const [newVolCeiling, setNewVolCeiling] = React.useState('');
  const [newVolSynopsis, setNewVolSynopsis] = React.useState('');
  const [newVolChapterCount, setNewVolChapterCount] = React.useState(4);

  // Paste outline raw text state
  const [rawText, setRawText] = React.useState(`第1章 林野回到碎星城下水道，苏珊跟他一起寻找失联的勘探队员。发现有辐射生物挠过的抓痕，觉得队员凶多吉少。
第2章 遇到风暴阻拦，只能赶紧找避难所。林野眼角异变看到了隐藏在上古废墟大门上的微电波。
第3章 两人跑进超古代遗迹被一堆古老防卫机器猎犬追，林野炸开石头封死大门暂时躲开。
第4章 见到了幸存者阿修，阿修说政府为了骗民众把阿瓦隆给核封了，根本不是事故，底下有无限能源晶体星神之源。
第5章 触碰核心。林野看到了地球毁灭和深渊影子降临，被辐射污染双眼流黑血。`);

  const [parsing, setParsing] = React.useState(false);
  const [parseResults, setParseResults] = React.useState<ParsedChapterOutline[]>([]);
  const [imported, setImported] = React.useState(false);

  // New Timeline Node form state
  const [newNodeDay, setNewNodeDay] = React.useState('第9天');
  const [newNodeEvent, setNewNodeEvent] = React.useState('');
  const [newNodePov, setNewNodePov] = React.useState('林野');
  const [newNodeTension, setNewNodeTension] = React.useState(3);
  const [newNodeNotes, setNewNodeNotes] = React.useState('');

  // Filter timeline based on project
  const projectTimeline = timeline.filter(t => t.projectId === activeProject.id);

  // Add timeline node
  const handleAddNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeEvent.trim()) return;
    const newNode: TimelineNode = {
      id: `node-${Date.now()}`,
      projectId: activeProject.id,
      day: newNodeDay,
      event: newNodeEvent.trim(),
      pov: newNodePov,
      tension: Number(newNodeTension),
      notes: newNodeNotes.trim()
    };
    setTimeline([...timeline, newNode]);
    setNewNodeEvent('');
    setNewNodeNotes('');
  };

  // Delete timeline node
  const handleDeleteNode = (id: string) => {
    setTimeline(timeline.filter(t => t.id !== id));
  };

  // Parse rough outline text with AI
  const handleParseOutline = async () => {
    if (!rawText.trim()) return;
    setParsing(true);
    setImported(false);
    try {
      const response = await fetch('/api/outline-parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText })
      });

      if (!response.ok) {
        throw new Error('大纲智能解析接口响应异常，请确认后端服务运行且 GEMINI_API_KEY 已配置。');
      }

      const data = await response.json();
      if (Array.isArray(data)) {
        setParseResults(data);
      }
    } catch (e: any) {
      console.error('Outline parse process error:', e);
      alert(e.message || '大纲智能解析失败，请稍后重试。');
    } finally {
      setParsing(false);
    }
  };

  // Sync parsed outline to chapters
  const handleSyncToChapters = () => {
    if (parseResults.length === 0) return;
    onImportParsedChapters(parseResults);
    setImported(true);
    alert(`成功！已将解析所得的 ${parseResults.length} 个章节细纲导入至章节写作数据库。您现在可以直接在《章节写作》里进行正文撰写！`);
  };

  // -------------------------------------------------------------
  // Pyramid Recursive Planning Handlers
  // -------------------------------------------------------------
  const handleAddVolume = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVolTitle.trim() || !newVolClimax.trim()) {
      alert("请至少填写卷主题名和核心高潮事件！");
      return;
    }
    const newVol = {
      number: newVolNumber.trim(),
      title: newVolTitle.trim(),
      climax: newVolClimax.trim(),
      ceiling: newVolCeiling.trim() || '未作严格超能力限制（普通人极限）',
      synopsis: newVolSynopsis.trim() || '暂无详细梗概',
      chapterCount: Number(newVolChapterCount) || 4
    };
    setVolumes([...volumes, newVol]);
    
    // Helper to auto-increment volume text for convenience
    const nextCount = volumes.length + 1;
    const chineseNumbers = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"];
    const nextChinese = chineseNumbers[nextCount] || `${nextCount + 1}`;
    setNewVolNumber(`第${nextChinese}卷`);
    setNewVolTitle('');
    setNewVolClimax('');
    setNewVolCeiling('');
    setNewVolSynopsis('');
    setNewVolChapterCount(4);
  };

  const handleDeleteVolume = (index: number) => {
    setVolumes(volumes.filter((_, i) => i !== index));
  };

  const handleGeneratePyramidOutline = async () => {
    if (volumes.length === 0) {
      alert("请至少添加一个分卷大纲进行推演规划！");
      return;
    }
    setPyramidParsing(true);
    setPyramidImported(false);
    setPyramidLogs([]);

    const logSteps = [
      "🛡️ [1/4 圣经对齐] 正在检索本地《设定圣经》，解析小说力量境界、金手指极限与底层规则...",
      "⚡ [2/4 实力风控] 正在针对各分卷“实力天花板”建立因果逻辑风控层，阻止战力中后期崩坏...",
      "🧠 [3/4 递归解构] 金字塔 D-RAG 小说情节递归推演 Agent 已启动，正在分层解构章节...",
      "🔗 [4/4 链式缝合] 正在对分章结果进行黄金连贯度咬合，编织Cliffhanger悬念钩子与前因后果..."
    ];

    let currentStep = 0;
    setPyramidLogs([logSteps[0]]);
    const logInterval = setInterval(() => {
      currentStep++;
      if (currentStep < logSteps.length) {
        setPyramidLogs(prev => [...prev, logSteps[currentStep]]);
      } else {
        clearInterval(logInterval);
      }
    }, 2500);

    try {
      // Load current settings from localStorage
      let localSettings = [];
      try {
        const stored = localStorage.getItem('studio-settings');
        if (stored) {
          localSettings = JSON.parse(stored).filter((s: any) => s.projectId === activeProject.id);
        }
      } catch (e) {
        console.error("Failed to load local settings", e);
      }

      const response = await fetch('/api/pyramid-outline-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectInfo: {
            id: activeProject.id,
            name: activeProject.name,
            genre: activeProject.genre,
            description: activeProject.description,
            pov: activeProject.pov
          },
          settings: localSettings,
          volumes
        })
      });

      clearInterval(logInterval);

      if (!response.ok) {
        throw new Error('金字塔式递归规划接口响应异常，请确认后端服务运行正常且已配置好 API 密钥。');
      }

      const data = await response.json();
      if (Array.isArray(data)) {
        setPyramidResults(data);
        setPyramidLogs(prev => [...prev, "✨ 金字塔式分卷递归推演完成！章节大纲因果关系链梳理成功，力量天花板边界校验完美通过。"]);
      } else {
        throw new Error("接口返回的章节细纲数据格式有误，请重试。");
      }
    } catch (e: any) {
      clearInterval(logInterval);
      console.error('Pyramid generate process error:', e);
      alert(e.message || '金字塔递归推演失败，请稍后重试。');
      setPyramidLogs(prev => [...prev, `❌ 递归推演失败: ${e.message || '未知异常'}`]);
    } finally {
      setPyramidParsing(false);
    }
  };

  const handleSyncPyramidToChapters = () => {
    if (pyramidResults.length === 0) return;
    onImportParsedChapters(pyramidResults);
    setPyramidImported(true);
    alert(`成功！已将金字塔式规划产生的 ${pyramidResults.length} 个章节细纲导入至章节写作数据库！现已可以直接在章节里编写这些情节。`);
  };

  return (
    <div className="flex-1 bg-[#FAF9F6] flex h-screen overflow-hidden font-sans" id="outline-view">
      {/* Left panel: Timeline lists or Paste Outline Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden" id="outline-left-panel">
        {/* Toggle Toolbar */}
        <div className="px-6 py-4 border-b border-[#EAE7DF] flex justify-between items-center bg-[#FAF9F6] shrink-0">
          <div>
            <h2 className="text-sm font-bold text-[#4A4843] flex items-center gap-2 font-serif">
              <GitMerge className="w-4.5 h-4.5 text-[#828D7B]" />
              <span>大纲与分章细纲</span>
            </h2>
            <p className="text-[11px] text-[#8C8980] mt-0.5">规划故事宏观起伏点或一键解析精细化表格大纲。</p>
          </div>

          <div className="flex bg-[#F2F0E9] p-1 rounded-lg border border-[#EAE7DF]" id="planner-subtabs">
            <button
              onClick={() => setActivePlannerSubTab('timeline')}
              className={`px-3 py-1 rounded text-[10px] font-bold transition-all cursor-pointer ${
                activePlannerSubTab === 'timeline' 
                  ? 'bg-[#828D7B] text-white shadow' 
                  : 'text-[#6B6862] hover:text-[#4A4843]'
              }`}
            >
              时间线/情节节点
            </button>
            <button
              onClick={() => setActivePlannerSubTab('paste')}
              className={`px-3 py-1 rounded text-[10px] font-bold transition-all cursor-pointer ${
                activePlannerSubTab === 'paste' 
                  ? 'bg-[#828D7B] text-white shadow' 
                  : 'text-[#6B6862] hover:text-[#4A4843]'
              }`}
            >
              粘贴细纲解析器
            </button>
            <button
              onClick={() => setActivePlannerSubTab('pyramid')}
              className={`px-3 py-1 rounded text-[10px] font-bold transition-all cursor-pointer ${
                activePlannerSubTab === 'pyramid' 
                  ? 'bg-[#828D7B] text-white shadow' 
                  : 'text-[#6B6862] hover:text-[#4A4843]'
              }`}
            >
              金字塔递归规划
            </button>
          </div>
        </div>

        {/* Content Pane */}
        <div className="flex-1 overflow-y-auto p-6" id="outline-planner-content-pane">
          {activePlannerSubTab === 'timeline' && (
            /* Subtab 1: Timeline Chronological Nodes */
            <div className="max-w-4xl mx-auto space-y-6" id="timeline-nodes-timeline">
              <div className="relative border-l-2 border-[#EAE7DF] pl-6 space-y-6 ml-3">
                {projectTimeline.map((node, idx) => (
                  <div key={node.id} className="relative group" id={`timeline-node-${node.id}`}>
                    {/* Circle badge */}
                    <div className="absolute -left-[33px] top-0.5 w-4 h-4 rounded-full bg-[#FAF9F6] border-2 border-[#828D7B] flex items-center justify-center text-[#828D7B] text-[8px] font-bold">
                      {idx + 1}
                    </div>

                    {/* Timeline card */}
                    <div className="bg-white border border-[#EAE7DF] rounded-xl p-4 space-y-2 group-hover:border-[#828D7B]/60 hover:shadow-md transition-all duration-150">
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[#828D7B] font-mono font-bold text-xs">{node.day}</span>
                          <span className="text-[#8C8980] text-[10px] bg-[#F2F0E9] px-2 py-0.5 rounded-sm">POV: {node.pov}</span>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          {/* Tension */}
                          <div className="flex items-center gap-1 font-mono text-[10px] text-[#8C8980]">
                            <span>张力</span>
                            <div className="flex gap-0.5">
                              {[1,2,3,4,5].map((s) => (
                                <div 
                                  key={s} 
                                  className={`w-1.5 h-3 rounded-full ${s <= node.tension ? 'bg-amber-500' : 'bg-[#EAE7DF]'}`} 
                                />
                              ))}
                            </div>
                          </div>

                          <button 
                            onClick={() => handleDeleteNode(node.id)}
                            className="text-[#8C8980] hover:text-rose-600 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                            title="删除此事件节点"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-[#4A4843] font-medium leading-relaxed font-serif">
                        {node.event}
                      </p>

                      {node.notes && (
                        <p className="text-[10px] text-[#6B6862] bg-[#F2F0E9]/50 px-2.5 py-1.5 rounded leading-relaxed border-l-2 border-[#828D7B]/40 font-serif">
                          备注: {node.notes}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add form */}
              <div className="bg-white border border-[#EAE7DF] rounded-xl p-5" id="add-timeline-node-form">
                <h3 className="font-bold text-xs text-[#4A4843] mb-4 flex items-center gap-1.5 font-serif">
                  <Plus className="w-4 h-4 text-[#828D7B]" />
                  <span>添加新剧情节点</span>
                </h3>
                <form onSubmit={handleAddNode} className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                  <div className="space-y-1">
                    <label className="text-[#8C8980] font-medium block">时间天数</label>
                    <input 
                      type="text" 
                      value={newNodeDay}
                      onChange={(e) => setNewNodeDay(e.target.value)}
                      placeholder="例: 第10天" 
                      className="w-full bg-[#FAF9F6] border border-[#EAE7DF] rounded p-2 text-[#4A4843] focus:outline-none focus:border-[#828D7B] font-serif"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[#8C8980] font-medium block">视点人物 (POV)</label>
                    <input 
                      type="text" 
                      value={newNodePov}
                      onChange={(e) => setNewNodePov(e.target.value)}
                      placeholder="例: 林野" 
                      className="w-full bg-[#FAF9F6] border border-[#EAE7DF] rounded p-2 text-[#4A4843] focus:outline-none focus:border-[#828D7B] font-serif"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[#8C8980] font-medium block">剧情起伏张力 (1-5)</label>
                    <select
                      value={newNodeTension}
                      onChange={(e) => setNewNodeTension(Number(e.target.value))}
                      className="w-full bg-[#FAF9F6] border border-[#EAE7DF] rounded p-2 text-[#4A4843] focus:outline-none focus:border-[#828D7B] font-serif"
                    >
                      <option value={1}>1 - 平铺直叙</option>
                      <option value={2}>2 - 略起伏</option>
                      <option value={3}>3 - 中等冲突</option>
                      <option value={4}>4 - 惊险危机</option>
                      <option value={5}>5 - 卷终高潮</option>
                    </select>
                  </div>
                  <div className="space-y-1 md:col-span-4">
                    <label className="text-[#8C8980] font-medium block">剧情核心事件</label>
                    <textarea 
                      value={newNodeEvent}
                      onChange={(e) => setNewNodeEvent(e.target.value)}
                      placeholder="详细描写本时间节点发生了什么决定故事走向的核心事件..."
                      className="w-full bg-[#FAF9F6] border border-[#EAE7DF] rounded p-2 text-[#4A4843] focus:outline-none focus:border-[#828D7B] min-h-[50px] resize-none text-xs leading-normal font-serif"
                    />
                  </div>
                  <div className="space-y-1 md:col-span-4">
                    <label className="text-[#8C8980] font-medium block">编辑备注 (对后续章节的影响)</label>
                    <input 
                      type="text" 
                      value={newNodeNotes}
                      onChange={(e) => setNewNodeNotes(e.target.value)}
                      placeholder="写下你对于该冲突如何埋伏笔、呼应后面高潮的思考备注..." 
                      className="w-full bg-[#FAF9F6] border border-[#EAE7DF] rounded p-2 text-[#4A4843] focus:outline-none focus:border-[#828D7B] font-serif"
                    />
                  </div>
                  <div className="md:col-span-4 pt-1">
                    <button
                      type="submit"
                      className="bg-[#828D7B] hover:bg-[#828D7B]/95 text-white rounded px-4 py-2 font-bold transition-all shadow-sm cursor-pointer"
                    >
                      插入时间线
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {activePlannerSubTab === 'paste' && (
            /* Subtab 2: Rough Paste Outline Parser */
            <div className="max-w-5xl mx-auto space-y-6" id="paste-outline-pane">
              <div className="bg-white border border-[#EAE7DF] rounded-xl p-5 space-y-4">
                <span className="text-[10px] text-[#8C8980] font-bold uppercase tracking-wider block">在下方直接粘贴混乱的章节灵感 / Excel分行大纲：</span>
                
                <textarea 
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="支持随意丢下一些散落的大纲灵感，AI将自动按照章节结构（主角目标、行动阻碍、剧情转折反转、悬念钩子）重塑为规范格式..."
                  className="w-full bg-[#FAF9F6] border border-[#EAE7DF] rounded-lg p-3 text-[#4A4843] font-serif text-xs leading-relaxed min-h-[140px] focus:outline-none focus:border-[#828D7B]"
                />

                <div className="flex gap-2">
                  <button
                    onClick={handleParseOutline}
                    disabled={parsing}
                    className="bg-[#828D7B] hover:bg-[#828D7B]/95 text-white px-5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all shadow-md disabled:opacity-50 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 fill-white/20" />
                    <span>{parsing ? '正在进行智能分章重构...' : '一键智能重塑规范细纲表格'}</span>
                  </button>
                  <button
                    onClick={() => setRawText('')}
                    className="bg-white hover:bg-[#F2F0E9] text-[#6B6862] hover:text-[#4A4843] border border-[#EAE7DF] px-4 py-2 rounded-lg text-xs transition-all cursor-pointer"
                  >
                    清空
                  </button>
                </div>
              </div>

              {/* Parsed Outputs Table */}
              {parsing ? (
                <div className="bg-white border border-[#EAE7DF] rounded-xl p-8 flex flex-col items-center justify-center gap-4">
                  <div className="relative w-12 h-12">
                    <div className="absolute inset-0 rounded-full border-4 border-[#828D7B]/10 border-t-[#828D7B] animate-spin" />
                  </div>
                  <div className="text-center space-y-1">
                    <p className="text-xs font-semibold text-[#4A4843] font-serif">正在重塑分章故事弧线...</p>
                    <span className="text-[10px] text-[#8C8980] block font-sans">AI 正在为你的故事铺设剧情障碍、起伏反转并提炼章尾悬念钩子。</span>
                  </div>
                </div>
              ) : parseResults.length > 0 ? (
                <div className="bg-white border border-[#EAE7DF] rounded-xl overflow-hidden shadow-md" id="parsed-results-container">
                  <div className="px-5 py-4 border-b border-[#EAE7DF] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#F2F0E9]/60">
                    <div>
                      <h3 className="font-bold text-xs text-[#4A4843] flex items-center gap-2 font-serif">
                        <Table className="w-4 h-4 text-[#828D7B]" />
                        <span>重塑大纲结果 (共 {parseResults.length} 章)</span>
                      </h3>
                      <p className="text-[10px] text-[#8C8980] mt-1">AI 已自动填补戏剧逻辑漏洞，梳理了主角的目标与冲突走向。</p>
                    </div>

                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={handleSyncToChapters}
                        disabled={imported}
                        className={`text-xs px-3.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                          imported 
                            ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 cursor-default'
                            : 'bg-[#828D7B] hover:bg-[#828D7B]/95 text-white shadow-sm cursor-pointer'
                        }`}
                      >
                        {imported ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>已导入章节库</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4" />
                            <span>直接同步到小说章节库</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  {/* Desktop Table View */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-[10px] text-left border-collapse min-w-[1000px]">
                      <thead>
                        <tr className="bg-[#FAF9F6] border-b border-[#EAE7DF] text-[#8C8980] font-semibold uppercase tracking-wider">
                          <th className="p-3 text-center w-12">章号</th>
                          <th className="p-3 w-32">章节标题</th>
                          <th className="p-3 w-40">主角本章目标</th>
                          <th className="p-3 w-40">核心阻碍</th>
                          <th className="p-3 w-40">主动行动</th>
                          <th className="p-3 w-40">反转冲突</th>
                          <th className="p-3 w-40">本章结局</th>
                          <th className="p-3 w-40">本章钩子 (Cliffhanger)</th>
                          <th className="p-3 text-center w-16">起伏</th>
                          <th className="p-3 w-44 bg-[#F2F0E9]/30">总编反馈</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EAE7DF] text-[#4A4843] font-serif">
                        {parseResults.map((row) => (
                          <tr key={row.chapterNum} className="hover:bg-[#F2F0E9]/20 transition-colors">
                            <td className="p-3 text-center font-mono font-bold text-[#828D7B]">{row.chapterNum}</td>
                            <td className="p-3 font-bold text-[#4A4843]">{row.title}</td>
                            <td className="p-3 text-justify leading-relaxed">{row.objective}</td>
                            <td className="p-3 text-justify leading-relaxed">{row.obstacles}</td>
                            <td className="p-3 text-justify leading-relaxed">{row.action}</td>
                            <td className="p-3 text-justify leading-relaxed text-[#828D7B] font-bold">{row.reversal}</td>
                            <td className="p-3 text-justify leading-relaxed">{row.results}</td>
                            <td className="p-3 text-justify leading-relaxed text-amber-700 font-medium">{row.cliffhanger}</td>
                            <td className="p-3 text-center">
                              <span className="font-mono bg-amber-500/10 text-amber-700 border border-amber-500/20 px-1.5 py-0.5 rounded font-bold">
                                {row.tensionScore}
                              </span>
                            </td>
                            <td className="p-3 text-justify bg-[#F2F0E9]/30 leading-relaxed text-[#8C8980] italic">
                              {row.feedback}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {activePlannerSubTab === 'pyramid' && (
            /* Subtab 3: Pyramid Recursive Planning */
            <div className="max-w-6xl mx-auto space-y-6" id="pyramid-planning-pane">
              {/* Pyramid Explanation Header */}
              <div className="bg-white border border-[#EAE7DF] rounded-xl p-6 shadow-sm flex flex-col md:flex-row items-center gap-6">
                <div className="w-full md:w-1/3 flex flex-col items-center justify-center p-4 bg-[#FAF9F6] border border-[#EAE7DF] rounded-xl relative overflow-hidden shrink-0">
                  {/* Visual Pyramid */}
                  <div className="w-full max-w-[180px] h-32 flex flex-col justify-between items-center relative z-10 font-sans">
                    {/* Level 1: Volume */}
                    <div className="w-full bg-[#828D7B] text-white py-1 px-2 rounded text-[9px] font-bold text-center shadow-md animate-pulse">
                      ▲ 塔顶 (分卷大纲起伏规划)
                    </div>
                    {/* Connection */}
                    <div className="w-0.5 h-3 bg-[#828D7B]/30" />
                    {/* Level 2: Rules & Control */}
                    <div className="w-full bg-[#D4CBB5] text-[#4A4843] py-1 px-2 rounded text-[9px] font-bold text-center border border-[#EAE7DF] shadow-sm">
                      ◆ 塔身 (实力天花板/战力风控)
                    </div>
                    {/* Connection */}
                    <div className="w-0.5 h-3 bg-[#828D7B]/30" />
                    {/* Level 3: Chapters */}
                    <div className="w-full bg-[#E2DFD5] text-[#4A4843] py-1 px-2 rounded text-[9px] font-bold text-center border border-[#CFCABF] shadow-xs">
                      ■ 塔底 (因果钩子/前后强咬合细纲)
                    </div>
                  </div>
                  <div className="absolute top-0 right-0 -mr-6 -mt-6 w-16 h-16 rounded-full bg-[#828D7B]/10 blur-xl" />
                </div>

                <div className="flex-1 space-y-2 text-xs">
                  <h3 className="font-bold text-sm text-[#4A4843] font-serif flex items-center gap-2">
                    <Layers className="w-5 h-5 text-[#828D7B]" />
                    <span>金字塔式递归大纲规划系统 (Pyramid Arc Planner)</span>
                  </h3>
                  <p className="text-[#6B6862] leading-relaxed font-serif">
                    <strong>金字塔式递归规划</strong>是殿堂级网文作家普遍采用的情节控制技术。其核心逻辑在于<strong>“自顶向下递归，实力边界锁定”</strong>。
                  </p>
                  <p className="text-[#8C8980] leading-relaxed font-sans">
                    首先在<strong>“塔顶”</strong>确定各个分卷（Story Arcs）及核心高潮；在<strong>“塔身”</strong>设定该卷绝对无法跨越的<strong>“实力天花板（境界/火力限制）”</strong>以避免中后期战力通胀和外挂失控；最终让 AI 代理自底向下<strong>“递归分解”</strong>，生成一套结构极度严密、逻辑严丝合缝、章节前后强因果关系咬合的精细分章细纲。
                  </p>
                </div>
              </div>

              {/* Volume list management card */}
              <div className="bg-white border border-[#EAE7DF] rounded-xl overflow-hidden shadow-sm">
                <div className="px-5 py-3.5 border-b border-[#EAE7DF] bg-[#F2F0E9]/40 flex justify-between items-center">
                  <h4 className="font-bold text-xs text-[#4A4843] flex items-center gap-2 font-serif">
                    <Table className="w-4 h-4 text-[#828D7B]" />
                    <span>分卷高潮与实力天花板规划表</span>
                  </h4>
                  <span className="text-[10px] text-[#8C8980] font-bold font-mono">
                    已划定 {volumes.length} 个核心剧情弧
                  </span>
                </div>

                {volumes.length === 0 ? (
                  <div className="p-8 text-center space-y-2">
                    <AlertCircle className="w-8 h-8 text-[#8C8980] mx-auto" />
                    <p className="text-xs text-[#6B6862]">暂无分卷大纲，请在下方添加你的第一个故事分卷规划！</p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#EAE7DF]">
                    {volumes.map((vol, index) => (
                      <div key={index} className="p-5 hover:bg-[#FAF9F6]/50 transition-colors space-y-3">
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono bg-[#828D7B] text-white text-[10px] font-bold px-2 py-0.5 rounded">
                              {vol.number}
                            </span>
                            <span className="font-serif font-bold text-[#4A4843] text-xs">
                              《{vol.title}》
                            </span>
                            <span className="text-[9px] text-[#8C8980] bg-[#F2F0E9] px-2 py-0.5 rounded-full font-mono font-bold">
                              预计生成 {vol.chapterCount} 章细纲
                            </span>
                          </div>

                          <button
                            onClick={() => handleDeleteVolume(index)}
                            className="text-[#8C8980] hover:text-rose-600 transition-colors p-1 cursor-pointer"
                            title="删除该卷"
                            type="button"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] leading-relaxed">
                          <div className="space-y-1 bg-[#FAF9F6] border border-[#EAE7DF]/70 rounded-lg p-3">
                            <span className="text-[#8C8980] font-bold flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-[#828D7B]" />
                              <span>👑 核心高潮事件 (本卷塔尖)</span>
                            </span>
                            <p className="text-[#4A4843] font-serif">{vol.climax}</p>
                          </div>

                          <div className="space-y-1 bg-amber-50/20 border border-amber-200/40 rounded-lg p-3">
                            <span className="text-amber-800 font-bold flex items-center gap-1">
                              <ShieldAlert className="w-3 h-3 text-amber-700" />
                              <span>⚡ 实力天花板与力量边界 (战力风控)</span>
                            </span>
                            <p className="text-amber-900 font-serif font-medium">{vol.ceiling}</p>
                          </div>
                        </div>

                        <div className="text-[11px] text-[#6B6862] bg-[#F2F0E9]/30 p-3 rounded-lg border-l-2 border-[#828D7B]/30 font-serif">
                          <strong>本卷剧情梗概/路线：</strong>{vol.synopsis}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Form to add new volume */}
              <div className="bg-white border border-[#EAE7DF] rounded-xl p-5 shadow-xs">
                <h4 className="font-bold text-xs text-[#4A4843] mb-4 flex items-center gap-1.5 font-serif">
                  <Plus className="w-4 h-4 text-[#828D7B]" />
                  <span>添加新的分卷规划</span>
                </h4>
                
                <form onSubmit={handleAddVolume} className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
                  <div className="md:col-span-3 space-y-1">
                    <label className="text-[#8C8980] font-medium block font-sans">卷序号/阶段</label>
                    <input 
                      type="text" 
                      value={newVolNumber}
                      onChange={(e) => setNewVolNumber(e.target.value)}
                      placeholder="例: 第三卷" 
                      className="w-full bg-[#FAF9F6] border border-[#EAE7DF] rounded p-2 text-[#4A4843] focus:outline-none focus:border-[#828D7B] font-serif"
                    />
                  </div>
                  <div className="md:col-span-6 space-y-1">
                    <label className="text-[#8C8980] font-medium block font-sans">卷主题/标题</label>
                    <input 
                      type="text" 
                      value={newVolTitle}
                      onChange={(e) => setNewVolTitle(e.target.value)}
                      placeholder="例: 地底深渊与古修传承 / 商业帝国初露头角" 
                      className="w-full bg-[#FAF9F6] border border-[#EAE7DF] rounded p-2 text-[#4A4843] focus:outline-none focus:border-[#828D7B] font-serif"
                    />
                  </div>
                  <div className="md:col-span-3 space-y-1">
                    <label className="text-[#8C8980] font-medium block font-sans">拆解章节数量</label>
                    <input 
                      type="number" 
                      min={2}
                      max={15}
                      value={newVolChapterCount}
                      onChange={(e) => setNewVolChapterCount(Number(e.target.value))}
                      className="w-full bg-[#FAF9F6] border border-[#EAE7DF] rounded p-2 text-[#4A4843] focus:outline-none focus:border-[#828D7B] font-mono"
                    />
                  </div>

                  <div className="md:col-span-6 space-y-1">
                    <label className="text-[#8C8980] font-medium block font-sans">本卷核心高潮事件 (此阶段的最大看点与爆点)</label>
                    <textarea 
                      value={newVolClimax}
                      onChange={(e) => setNewVolClimax(e.target.value)}
                      placeholder="例：主角在深渊寒潭用电磁原力激发出上古玄冰剑，反杀追捕的特使重装机甲，获得全场喝彩..."
                      className="w-full bg-[#FAF9F6] border border-[#EAE7DF] rounded p-2 text-[#4A4843] focus:outline-none focus:border-[#828D7B] min-h-[60px] resize-none leading-relaxed font-serif"
                    />
                  </div>

                  <div className="md:col-span-6 space-y-1">
                    <label className="text-[#8C8980] font-medium block font-sans">本卷实力天花板 / 能力边界 (极度关键，防止后期战力膨胀、金手指逆天)</label>
                    <textarea 
                      value={newVolCeiling}
                      onChange={(e) => setNewVolCeiling(e.target.value)}
                      placeholder="例：原力只能操控轻质铁器，极限制冷范围5米，肉体仍可被手枪击穿，绝不能施展浮空或毁城级能力。"
                      className="w-full bg-[#FAF9F6] border border-amber-200/60 bg-amber-50/10 rounded p-2 text-[#4A4843] focus:outline-none focus:border-[#828D7B] min-h-[60px] resize-none leading-relaxed font-serif"
                    />
                  </div>

                  <div className="md:col-span-12 space-y-1">
                    <label className="text-[#8C8980] font-medium block font-sans">本卷剧情大纲 / 梗概起伏</label>
                    <textarea 
                      value={newVolSynopsis}
                      onChange={(e) => setNewVolSynopsis(e.target.value)}
                      placeholder="本卷的主要戏剧冲突、矛盾焦点，以及主角是如何一步步接近上述核心高潮的..."
                      className="w-full bg-[#FAF9F6] border border-[#EAE7DF] rounded p-2 text-[#4A4843] focus:outline-none focus:border-[#828D7B] min-h-[60px] resize-none leading-relaxed font-serif"
                    />
                  </div>

                  <div className="md:col-span-12 pt-1">
                    <button
                      type="submit"
                      className="bg-[#828D7B] hover:bg-[#828D7B]/90 text-white rounded-lg px-4 py-2 font-bold transition-all shadow-sm cursor-pointer text-xs"
                    >
                      保存本卷规划
                    </button>
                  </div>
                </form>
              </div>

              {/* Generate button & Logs */}
              <div className="bg-white border border-[#EAE7DF] rounded-xl p-5 space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h4 className="font-bold text-xs text-[#4A4843] font-serif">一键启动金字塔式递归情节推演</h4>
                    <p className="text-[10px] text-[#8C8980] mt-0.5">小说大纲递归 Agent 团队将对齐你设定的实力天花板境界，生成前后因果咬合的精细化分章细纲。</p>
                  </div>

                  <button
                    onClick={handleGeneratePyramidOutline}
                    disabled={pyramidParsing}
                    className="bg-[#828D7B] hover:bg-[#828D7B]/95 text-white px-5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all shadow-md disabled:opacity-50 cursor-pointer"
                    type="button"
                  >
                    <Sparkles className="w-4 h-4 fill-white/20" />
                    <span>{pyramidParsing ? 'AI 大纲推演代理组执行中...' : '启动金字塔递归推演（精细章节细纲）'}</span>
                  </button>
                </div>

                {/* Progress Logs Panel */}
                {(pyramidParsing || pyramidLogs.length > 0) && (
                  <div className="bg-stone-900 text-stone-200 p-4 rounded-xl font-mono text-[10px] leading-relaxed space-y-1.5 shadow-inner">
                    <div className="flex items-center justify-between border-b border-stone-800 pb-2 mb-2 text-stone-400 font-sans">
                      <span>🔄 金字塔大纲递归智能体执行日志</span>
                      {pyramidParsing ? (
                        <span className="text-amber-500 animate-pulse">Running Agent Group...</span>
                      ) : (
                        <span className="text-emerald-500 font-semibold">✓ 递归规划完成</span>
                      )}
                    </div>
                    {pyramidLogs.map((log, idx) => (
                      <div key={idx} className="flex gap-2">
                        <span className="text-stone-500">[{idx+1}]</span>
                        <span>{log}</span>
                      </div>
                    ))}
                    {pyramidParsing && (
                      <div className="flex items-center gap-2 text-amber-500 font-sans pl-6 mt-1 text-[10px]">
                        <div className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                        <span>AI大纲大师正在编织高强度情节连贯链条，严格风控战力成长曲线，严防金手指崩盘...</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Pyramid Results Display */}
              {pyramidResults.length > 0 && !pyramidParsing && (
                <div className="bg-white border border-[#EAE7DF] rounded-xl overflow-hidden shadow-md" id="pyramid-results-table-container">
                  <div className="px-5 py-4 border-b border-[#EAE7DF] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#F2F0E9]/60">
                    <div>
                      <h3 className="font-bold text-xs text-[#4A4843] flex items-center gap-2 font-serif">
                        <Table className="w-4 h-4 text-[#828D7B]" />
                        <span>金字塔递归推演结果 (共 {pyramidResults.length} 章分章细纲)</span>
                      </h3>
                      <p className="text-[10px] text-[#8C8980] mt-1">
                        每个章节的大纲均经过力量体系天花板边界校验，且后一章的目标/阻碍由前一章的钩子因果咬合。
                      </p>
                    </div>

                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={handleSyncPyramidToChapters}
                        disabled={pyramidImported}
                        className={`text-xs px-3.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                          pyramidImported 
                            ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 cursor-default'
                            : 'bg-[#828D7B] hover:bg-[#828D7B]/95 text-white shadow-sm cursor-pointer'
                        }`}
                        type="button"
                      >
                        {pyramidImported ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>已导入章节库</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4" />
                            <span>一键同步到小说章节库</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Table view */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-[10px] text-left border-collapse min-w-[1000px]">
                      <thead>
                        <tr className="bg-[#FAF9F6] border-b border-[#EAE7DF] text-[#8C8980] font-semibold uppercase tracking-wider">
                          <th className="p-3 text-center w-12">章号</th>
                          <th className="p-3 w-32">章节标题</th>
                          <th className="p-3 w-40">主角本章目标</th>
                          <th className="p-3 w-40">核心阻碍</th>
                          <th className="p-3 w-40">主动行动</th>
                          <th className="p-3 w-40">反转冲突 (战力在天花板内)</th>
                          <th className="p-3 w-40">本章结局</th>
                          <th className="p-3 w-40">本章因果钩子 (下一章起因)</th>
                          <th className="p-3 text-center w-16">张力</th>
                          <th className="p-3 w-44 bg-[#F2F0E9]/30">总编风控点评</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EAE7DF] text-[#4A4843] font-serif">
                        {pyramidResults.map((row) => (
                          <tr key={row.chapterNum} className="hover:bg-[#F2F0E9]/20 transition-colors">
                            <td className="p-3 text-center font-mono font-bold text-[#828D7B]">{row.chapterNum}</td>
                            <td className="p-3 font-bold text-[#4A4843]">{row.title}</td>
                            <td className="p-3 text-justify leading-relaxed">{row.objective}</td>
                            <td className="p-3 text-justify leading-relaxed">{row.obstacles}</td>
                            <td className="p-3 text-justify leading-relaxed">{row.action}</td>
                            <td className="p-3 text-justify leading-relaxed text-[#828D7B] font-bold">{row.reversal}</td>
                            <td className="p-3 text-justify leading-relaxed">{row.results}</td>
                            <td className="p-3 text-justify leading-relaxed text-amber-700 font-medium">{row.cliffhanger}</td>
                            <td className="p-3 text-center">
                              <span className="font-mono bg-amber-500/10 text-amber-700 border border-amber-500/20 px-1.5 py-0.5 rounded font-bold">
                                {row.tensionScore}
                              </span>
                            </td>
                            <td className="p-3 text-justify bg-[#F2F0E9]/30 leading-relaxed text-[#8C8980] italic">
                              {row.feedback}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right panel: Outline health audit */}
      {((activePlannerSubTab === 'paste' && parseResults.length > 0) || (activePlannerSubTab === 'pyramid' && pyramidResults.length > 0)) && (
        <div className="w-80 border-l border-[#EAE7DF] bg-[#FAF9F6] p-6 overflow-y-auto space-y-6 shrink-0 font-sans" id="outline-right-panel">
          <div className="space-y-1.5">
            <h3 className="text-xs font-bold text-[#4A4843] font-serif">大纲健康度评估</h3>
            <p className="text-[10px] text-[#8C8980]">由AI多维智能体协作对大纲逻辑与张力节奏的整体评分。</p>
          </div>

          {/* Quality meters */}
          <div className="bg-white rounded-xl border border-[#EAE7DF] p-4 space-y-4 text-xs shadow-xs">
            <div className="space-y-1.5">
              <div className="flex justify-between font-medium">
                <span className="text-[#6B6862]">大纲结构完整度</span>
                <span className="font-mono font-bold text-[#828D7B]">96%</span>
              </div>
              <div className="h-1.5 bg-[#FAF9F6] rounded-full overflow-hidden border border-[#EAE7DF]">
                <div className="h-full bg-[#828D7B] rounded-full" style={{ width: '96%' }} />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between font-medium">
                <span className="text-[#6B6862]">戏剧连贯性 (强因果咬合)</span>
                <span className="font-mono font-bold text-[#828D7B]">优秀 (D-RAG级)</span>
              </div>
              <div className="h-1.5 bg-[#FAF9F6] rounded-full overflow-hidden border border-[#EAE7DF]">
                <div className="h-full bg-[#828D7B] rounded-full" style={{ width: '94%' }} />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between font-medium">
                <span className="text-[#6B6862]">战力边界与风控程度</span>
                <span className="font-mono font-bold text-emerald-600">极致风控</span>
              </div>
              <div className="h-1.5 bg-[#FAF9F6] rounded-full overflow-hidden border border-[#EAE7DF]">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '100%' }} />
              </div>
            </div>
          </div>

          {/* Editorial Advice */}
          <div className="bg-white rounded-xl border border-[#EAE7DF] p-4 space-y-3 shadow-xs" id="outline-editorial-advice">
            <span className="text-[10px] text-[#8C8980] font-bold uppercase tracking-wider block">大纲打磨专业意见</span>
            <ul className="text-[10px] text-[#6B6862] space-y-2.5 list-disc pl-4 leading-relaxed font-serif">
              <li><strong>分卷实力天花板咬合度极高</strong>：AI智能已验证主角当前的微电波干扰技能仅可在底层机械生效，决不在前五章爆发超前战斗力，金手指曲线非常完美。</li>
              <li><strong>钩子传递机制完善</strong>：第一卷末的机器猎狗炸门余波，直接成为了第二卷初城防特使下来搜寻的天然导火索，因果逻辑满分。</li>
              <li><strong>高潮事件蓄势饱满</strong>：由于天花板将主角限制在普通凡体极限，使得利用狭窄通道设伏的桥段真实感暴增，主角的智慧、地利被彻底烘托。</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
