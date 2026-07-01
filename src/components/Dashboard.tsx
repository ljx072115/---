import React from 'react';
import { 
  Play, 
  Plus, 
  FolderPlus, 
  FileText, 
  CheckSquare, 
  Square, 
  Trash2, 
  Clock, 
  BookMarked,
  Layers,
  ArrowRight,
  Sparkles,
  X,
  Sliders,
  Cpu,
  Bookmark,
  Award,
  AlertTriangle,
  FileCheck,
  CheckCircle2,
  ListTodo,
  TrendingUp,
  BarChart2,
  Zap
} from 'lucide-react';
import { Project, Chapter, Task, ModelConfig, ProjectEvent, ChapterPlan, ContinuityFact, Setting, TimelineNode } from '../types';
import AIProjectInitializer from './AIProjectInitializer';

interface DashboardProps {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  chapters: Chapter[];
  setChapters: React.Dispatch<React.SetStateAction<Chapter[]>>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  activeProject: Project;
  setActiveProject: (project: Project) => void;
  setActiveTab: (tab: string) => void;
  setSelectedChapterId: (id: string | null) => void;
  wordsToday: number;
  modelConfigs: ModelConfig[];
  projectEvents: ProjectEvent[];
  setProjectEvents: React.Dispatch<React.SetStateAction<ProjectEvent[]>>;
  chapterPlans: ChapterPlan[];
  setChapterPlans: React.Dispatch<React.SetStateAction<ChapterPlan[]>>;
  continuityFacts: ContinuityFact[];
  setContinuityFacts: React.Dispatch<React.SetStateAction<ContinuityFact[]>>;
  settings: Setting[];
  setSettings: React.Dispatch<React.SetStateAction<Setting[]>>;
  timeline: TimelineNode[];
  setTimeline: React.Dispatch<React.SetStateAction<TimelineNode[]>>;
}

export default function Dashboard({
  projects,
  setProjects,
  chapters,
  setChapters,
  tasks,
  setTasks,
  activeProject,
  setActiveProject,
  setActiveTab,
  setSelectedChapterId,
  wordsToday,
  modelConfigs,
  projectEvents,
  setProjectEvents,
  chapterPlans,
  setChapterPlans,
  continuityFacts,
  setContinuityFacts,
  settings,
  setSettings,
  timeline,
  setTimeline
}: DashboardProps) {
  const [newTaskText, setNewTaskText] = React.useState('');
  
  // Tabs for project status section
  const [activeBoardTab, setActiveBoardTab] = React.useState<'kanban' | 'quality' | 'progress' | 'acceptance'>('kanban');

  // Project Creation Wizard modal state
  const [showCreateWizard, setShowCreateWizard] = React.useState(false);
  const [wizardName, setWizardName] = React.useState('');
  const [wizardGenre, setWizardGenre] = React.useState('科幻');
  const [wizardPov, setWizardPov] = React.useState('林野');
  const [wizardDesc, setWizardDesc] = React.useState('');
  const [wizardStyle, setWizardStyle] = React.useState('快节奏爽文');
  const [wizardModel, setWizardModel] = React.useState('model-gemini');
  const [wizardLoading, setWizardLoading] = React.useState(false);
  const [isAiInitializing, setIsAiInitializing] = React.useState(false);

  // New Wizard state elements for AI Auto-Initialization
  const [wizardTargetWordCount, setWizardTargetWordCount] = React.useState('300000');
  const [wizardStep, setWizardStep] = React.useState(0);
  const [wizardLog, setWizardLog] = React.useState<string[]>([]);

  // Style customization advanced details
  const [sentenceLength, setSentenceLength] = React.useState('中短结合，核心句单行');
  const [feedbackFreq, setFeedbackFreq] = React.useState('黄金三章必须完成反转，之后每两章小爆发');
  const [panelWrite, setPanelWrite] = React.useState('高维晶体进度条显示，不使用无脑数值面板');

  // Add todo task
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    const newTask: Task = {
      id: `task-${Date.now()}`,
      content: newTaskText.trim(),
      priority: 'medium',
      completed: false
    };
    setTasks([...tasks, newTask]);
    setNewTaskText('');
  };

  // Toggle todo task
  const handleToggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  // Delete todo task
  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const handleLoadDraft = (id: string) => {
    setSelectedChapterId(id);
    setActiveTab('editor');
  };

  // Filter current active project's chapters
  const projectChapters = chapters.filter(c => c.projectId === activeProject.id);
  const draftChapters = projectChapters.filter(c => c.status !== 'Accepted');
  const acceptedChapters = projectChapters.filter(c => c.status === 'Accepted');

  const handleAIInitComplete = (data: {
    project: Project;
    settings: Setting[];
    chapterPlans: ChapterPlan[];
    chapters: Chapter[];
    genesisEvent: ProjectEvent;
    timeline: TimelineNode[];
  }) => {
    // Update local parent states
    setProjects([data.project, ...projects]);
    setChapters([...chapters, ...data.chapters]);
    setChapterPlans([...chapterPlans, ...data.chapterPlans]);
    setProjectEvents([data.genesisEvent, ...projectEvents]);
    setSettings([...settings, ...data.settings]);
    setTimeline([...timeline, ...data.timeline]);
    
    // Choose active project & select first chapter
    setActiveProject(data.project);
    if (data.chapters.length > 0) {
      setSelectedChapterId(data.chapters[0].id);
    }
    
    // Close wizards
    setIsAiInitializing(false);
    setShowCreateWizard(false);
    
    // Alert the user and navigate
    alert(`🎉 恭喜！《${data.project.name}》项目智造成功！\n\n已为您自动在账本中录入：\n- 5项专属【${data.project.genre}】设定大类项目圣经\n- 黄金分章目录计划与细纲草稿\n- 时间线核心起伏点大纲\n\n所有内容已存入“草稿箱”，快去“章节写作”和“审稿工作”中对第1章跑多Agent审稿吧！`);
    
    // Navigate to Editor
    setActiveTab('editor');
  };

  const handleGenesisProject = async () => {
    if (!wizardName.trim()) {
      alert('请输入小说项目名称！');
      return;
    }
    setWizardLoading(true);
    setWizardLog(['启动智驱创世规划引擎...', '加载多模型提示词策略...', '正在推演首章剧情矛盾...', '正在规划大纲目录...']);

    setTimeout(() => {
      const newProjId = `project-${Date.now()}`;
      
      // 1. Create project
      const newProject: Project = {
        id: newProjId,
        name: wizardName.trim(),
        genre: wizardGenre,
        tags: [wizardStyle, 'AI创核', '神级大纲'],
        description: wizardDesc.trim() || `一部融合了 ${wizardStyle} 节奏与深邃世界观的网文神作。主角为 ${wizardPov}。`,
        status: 'In Progress',
        wordCount: 2500,
        targetWordCount: parseInt(wizardTargetWordCount) || 300000,
        progress: 1,
        lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
        targetDate: '2026-12-31',
        language: '简体中文',
        pov: wizardPov,
        tense: '第三人称',
        notes: 'AI智驱创世引擎。',
        stylePreset: wizardStyle
      };

      // Create Settings (5 worldview elements)
      const initialSettings: Setting[] = [
        {
          id: `set-worldview-${newProjId}`,
          projectId: newProjId,
          title: '世界观与社会常识谱系',
          category: 'worldview',
          draftContent: `这是根据【${wizardGenre}】类型深度智构的世界，具有宏大的时代背景和法则。`,
          formalContent: `这是根据【${wizardGenre}】类型深度智构的世界，具有宏大的时代背景和法则。`,
          lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
        },
        {
          id: `set-power-${newProjId}`,
          projectId: newProjId,
          title: '修行与力量能级谱系',
          category: 'power',
          draftContent: `力量阶梯清晰，遵循【${wizardStyle}】规则。`,
          formalContent: `力量阶梯清晰，遵循【${wizardStyle}】规则。`,
          lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
        },
        {
          id: `set-rules-${newProjId}`,
          projectId: newProjId,
          title: '天轨三大法则禁忌',
          category: 'rules',
          draftContent: `法则一：不可言说。法则二：因果守恒。法则三：灵能潮汐。`,
          formalContent: `法则一：不可言说。法则二：因果守恒。法则三：灵能潮汐。`,
          lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
        },
        {
          id: `set-character-${newProjId}`,
          projectId: newProjId,
          title: `主角档案: ${wizardPov}`,
          category: 'character',
          draftContent: `姓名：${wizardPov}。身份：世界线观测者，拥有破局天演能力。`,
          formalContent: `姓名：${wizardPov}。身份：世界线观测者，拥有破局天演能力。`,
          lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
        },
        {
          id: `set-villain-${newProjId}`,
          projectId: newProjId,
          title: '宿敌设定与反派智谋',
          category: 'villain',
          draftContent: `深谋远虑，智商在线，绝不无脑送。`,
          formalContent: `深谋远虑，智商在线，绝不无脑送。`,
          lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
        }
      ];

      // 2. Create 100 Chapter Plans & 20 initial Chapters
      const generatedPlans: ChapterPlan[] = [];
      const generatedChapters: Chapter[] = [];

      for (let i = 1; i <= 100; i++) {
        let title = '';
        let functionDesc = '';
        let mustDo = '';
        let target = '3000字左右';
        let obstacles = '';
        let action = '';
        let result = '';
        let hook = '';

        if (i === 1) {
          title = '泾河关外，惊退胡马';
          functionDesc = '主角展示基础战力，引出主线，并设立反转。';
          mustDo = '击退突袭据点的胡人。';
          obstacles = '敌众我寡，关外斥候全部阵亡。';
          action = '拉开千斤巨弓，风刃破空，一箭穿心胡人先锋。';
          result = '退敌，村民欢呼，但也惊动了关内暗谍。';
          hook = '在胡人先锋怀中发现了一封密信，上面印着大周朝廷的血色玺印。';
        } else if (i === 2) {
          title = '宿主苏醒，强弩立功';
          functionDesc = '开发金手指，建立第一支百人强弩守卫。';
          mustDo = '制造出神机诸葛弩，守住后山麦田。';
          obstacles = '铁矿匮乏，工匠被胡人俘虏。';
          action = '系统积分兑换绊马坑图纸，组织流民设伏全歼胡人游骑。';
          result = '根据地人口剧增，播下百亩土豆，初级强弩兵建立。';
          hook = '正在庆祝土豆丰收，远处泾河关隘的方向突然升起了两道猩红的狼烟。';
        } else if (i === 3) {
          title = '狼烟冲天，关隘惊变';
          functionDesc = '第一重高潮，面对关外主力，不得不守。';
          mustDo = '阻挡三千胡人铁骑，坚守待援。';
          obstacles = '守军仅有五百人，主将被刺杀。';
          action = '主角亲自接管防务，火药罐狂轰乱炸。';
          result = '关口险胜，但也引起了大周权臣的猜忌。';
          hook = '权臣密使到来，宣读了一道让主角即刻入京的圣旨……';
        } else {
          title = `第 ${i} 章 风起云涌`;
          functionDesc = `承接剧情，主角在【${wizardGenre}】世界线中进一步扩展领地与势力。`;
          mustDo = '稳固当前境界/收服地方豪强';
          obstacles = '外有强敌窥伺，内有资源匮乏';
          action = '使用智谋布局，各个击破';
          result = '取得局部胜利，收获全新设定线索';
          hook = '黑暗中，一个更大的阴影正在缓缓睁开巨眼……';
        }

        generatedPlans.push({
          id: `plan-${newProjId}-${i}`,
          projectId: newProjId,
          chapterNum: i,
          title,
          functionDesc,
          mustDo,
          target,
          obstacles,
          action,
          result,
          hook,
          status: i <= 20 ? 'draft' : 'unstarted'
        });

        if (i <= 20) {
          const newChap: Chapter = {
            id: `chap-${newProjId}-${i}`,
            projectId: newProjId,
            number: i,
            title,
            status: 'Draft',
            wordCount: i === 1 ? 2500 : 0,
            content: i === 1 ? `【第 1 章 泾河关外，惊退胡马】\n\n夕阳如血，将泾河关外的黄沙染成了一片妖异的赤红。\n\n${wizardPov}站在残破的箭楼上，手中的千斤巨弓已被拉得如满月。冷冽的风沙穿堂而过，吹得他的麻衣猎猎作响。\n\n“胡虏又来了……”\n\n远处地平线上，黑压压的胡人铁骑如黑云压城。他们马蹄如雷，掀起滔天的烟尘。\n\n关内的守军早已吓破了胆，唯有${wizardPov}，眼神中闪烁着淡漠。他的脑海中，金手指进度条正在疯狂闪烁：\n【系统预设：击退突袭据点的胡人。本章大纲契约启动！】\n\n“那就，死吧。”\n\n${wizardPov}大喝一声，指尖一松！\n\n咻——\n\n一道风刃裹挟着刺耳的音爆，破空而出！\n\n胡人先锋还没来得及发出惨叫，整个人便被风刃贯穿，爆开一团血雾！\n\n……` : '',
            pov: wizardPov,
            setting: '泾河关外据点',
            objective: mustDo,
            conflict: obstacles,
            pivot: action,
            climax: result,
            emotionalTone: '期待、高热、紧张',
            tags: [wizardStyle, wizardGenre]
          };
          generatedChapters.push(newChap);
        }
      }

      // 3. Create initial Project Events
      const genesisEvent: ProjectEvent = {
        id: `event-genesis-${Date.now()}`,
        projectId: newProjId,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
        type: 'create',
        title: `AI 智驱项目《${wizardName}》建册成功`,
        details: `项目通过多 Agent 圣经规划。成功为您深度智构了【${wizardGenre}】类型世界观设定、100章大纲目录及前20章精修细纲！已完美导入“项目圣经”和“大纲设计”模块。`
      };

      // 4. Create timeline nodes
      const initialTimelineNodes: TimelineNode[] = [
        {
          id: `node-${newProjId}-1`,
          projectId: newProjId,
          day: '第1天',
          event: '泾河关外惊退胡马，发现朝廷密信。',
          pov: wizardPov,
          tension: 4,
          notes: '主角展示初始武力，埋下政治风波伏笔。'
        },
        {
          id: `node-${newProjId}-2`,
          projectId: newProjId,
          day: '第3天',
          event: '设伏全歼胡人游骑，首播百亩土豆。',
          pov: wizardPov,
          tension: 3,
          notes: '种田发育第一步，建立根据地基础民心。'
        },
        {
          id: `node-${newProjId}-3`,
          projectId: newProjId,
          day: '第5天',
          event: '三千胡骑压境，火药大显神威，朝廷密使强宣圣旨。',
          pov: wizardPov,
          tension: 5,
          notes: '爆发第一次主线大高潮，主角被迫踏入京城局势。'
        }
      ];

      // 5. Update states
      setProjects([newProject, ...projects]);
      setChapters([...chapters, ...generatedChapters]);
      setChapterPlans([...chapterPlans, ...generatedPlans]);
      setProjectEvents([genesisEvent, ...projectEvents]);
      setSettings([...settings, ...initialSettings]);
      setTimeline([...timeline, ...initialTimelineNodes]);
      
      // Select the newly generated project
      setActiveProject(newProject);
      
      setWizardLoading(false);
      setShowCreateWizard(false);
      
      // Auto-select Chapter 1 of the new project
      setSelectedChapterId(generatedChapters[0].id);

      alert(`🎉 恭喜！《${wizardName}》项目智造成功！\n\n已为您自动在账本中录入：\n- 5项专属【${wizardGenre}】设定大类项目圣经\n- 100章分章目录计划 ledger\n- 20章细纲及初始草稿 \n- 3个大纲时间线核心节点\n\n所有内容已存入“草稿箱”，快去“章节写作”和“审稿工作”中对第1章跑多Agent审稿吧！`);
      
      // Navigate to Editor
      setActiveTab('editor');
    }, 1500);
  };


  return (
    <div className="flex-1 bg-[#FAF9F6] text-[#4A4843] overflow-y-auto p-6 space-y-6 font-sans animate-fade-in" id="dashboard-view">
      {/* Welcome banner & Stats summary */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4" id="dashboard-header">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-[#4A4843] tracking-tight">
              欢迎来到智驱小说创作工作台
            </h2>
            <span className="bg-[#828D7B]/10 border border-[#828D7B]/25 text-[#828D7B] text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5" />
              <span>Multi-Agent Engine Active</span>
            </span>
          </div>
          <p className="text-xs text-[#8C8980] mt-1">
            当前项目：<strong className="text-[#4A4843]">《{activeProject.name}》</strong> • 风格预设: <span className="bg-[#828D7B]/10 text-[#828D7B] border border-[#828D7B]/15 px-1.5 py-0.2 rounded font-semibold text-[10px]">{activeProject.stylePreset || '通用爽文'}</span>
          </p>
        </div>
        <div className="flex gap-3" id="dashboard-quick-stats">
          <div className="bg-white px-4 py-2 rounded-lg border border-[#EAE7DF] flex items-center gap-3 shadow-xs">
            <div className="w-8 h-8 rounded-full bg-[#828D7B]/10 flex items-center justify-center text-[#828D7B] text-xs">
              🎯
            </div>
            <div>
              <span className="text-[9px] text-[#8C8980] block font-bold">今日码字量</span>
              <span className="text-xs font-bold font-mono text-[#4A4843]">{wordsToday.toLocaleString()} / 2,000 字</span>
            </div>
          </div>
          <div className="bg-white px-4 py-2 rounded-lg border border-[#EAE7DF] flex items-center gap-3 shadow-xs">
            <div className="w-8 h-8 rounded-full bg-[#828D7B]/10 flex items-center justify-center text-[#828D7B] text-xs">
              📚
            </div>
            <div>
              <span className="text-[9px] text-[#8C8980] block font-bold">已提交正式</span>
              <span className="text-xs font-bold font-mono text-emerald-700">{acceptedChapters.length} 卷/章</span>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Actions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="dashboard-actions-grid">
        <button 
          onClick={() => {
            const lastChap = projectChapters[projectChapters.length - 1];
            if (lastChap) {
              handleLoadDraft(lastChap.id);
            } else {
              setActiveTab('editor');
            }
          }}
          className="bg-white p-5 rounded-xl border border-[#EAE7DF] text-left hover:border-[#828D7B] group transition-all duration-200 shadow-sm relative overflow-hidden cursor-pointer"
          id="action-card-continue"
        >
          <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 opacity-[0.04] group-hover:scale-110 transition-transform duration-200">
            <FileText className="w-28 h-28 text-[#4A4843]" />
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#828D7B]/10 border border-[#828D7B]/20 flex items-center justify-center text-[#828D7B] mb-4 group-hover:bg-[#828D7B] group-hover:text-white transition-all duration-200">
            <Play className="w-4 h-4 fill-current animate-pulse" />
          </div>
          <h3 className="font-bold text-xs text-[#4A4843] flex items-center gap-1.5 uppercase tracking-wider">
            继续执笔 《{activeProject.name}》 <ArrowRight className="w-3.5 h-3.5 text-[#828D7B] group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-[10px] text-[#8C8980] mt-1.5 leading-relaxed">
            从草稿段落继续续写，或在章节写作中运行 AI 写作助手与一键重塑。
          </p>
        </button>

        <button 
          onClick={() => setShowCreateWizard(true)}
          className="bg-gradient-to-br from-white to-[#FAF9F6] p-5 rounded-xl border border-[#EAE7DF] hover:border-[#828D7B] text-left group transition-all duration-200 shadow-sm relative overflow-hidden cursor-pointer"
          id="action-card-create"
        >
          <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 opacity-[0.04]">
            <FolderPlus className="w-28 h-28 text-[#4A4843]" />
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 mb-4 group-hover:bg-[#828D7B] group-hover:text-white group-hover:border-[#828D7B] transition-all duration-200">
            <Plus className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-xs text-[#4A4843] flex items-center gap-1.5 uppercase tracking-wider">
            AI 智构新小说项目 <ArrowRight className="w-3.5 h-3.5 text-[#828D7B] group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-[10px] text-[#8C8980] mt-1.5 leading-relaxed">
            极速建构大纲、100章目录账本与20章细纲草稿，所有草稿一次生成。
          </p>
        </button>

        <button 
          onClick={() => {
            setActiveTab('review');
          }}
          className="bg-white p-5 rounded-xl border border-[#EAE7DF] text-left hover:border-[#828D7B] group transition-all duration-200 shadow-sm relative overflow-hidden cursor-pointer"
          id="action-card-bible"
        >
          <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 opacity-[0.04]">
            <BookMarked className="w-28 h-28 text-[#4A4843]" />
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-600/10 border border-blue-600/20 flex items-center justify-center text-blue-600 mb-4 group-hover:bg-[#828D7B] group-hover:text-white group-hover:border-[#828D7B] transition-all duration-200">
            <Layers className="w-5 h-5 animate-spin-slow" />
          </div>
          <h3 className="font-bold text-xs text-[#4A4843] flex items-center gap-1.5 uppercase tracking-wider">
            12 Agent 多维审稿 <ArrowRight className="w-3.5 h-3.5 text-[#828D7B] group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-[10px] text-[#8C8980] mt-1.5 leading-relaxed">
            对草稿运行总编、节奏、去AI味、读者、防抄袭等核心拦截门禁。
          </p>
        </button>
      </div>

      {/* Advanced Project Status Boards */}
      <div className="bg-white rounded-xl border border-[#EAE7DF] shadow-xs overflow-hidden" id="project-status-boards">
        {/* Navigation Tabs */}
        <div className="flex border-b border-[#EAE7DF] bg-[#FAF9F6]/50 select-none">
          <button 
            onClick={() => setActiveBoardTab('kanban')}
            className={`px-5 py-3 text-xs font-bold transition-all flex items-center gap-1.5 border-r border-[#EAE7DF] ${
              activeBoardTab === 'kanban' 
                ? 'bg-white border-t-2 border-t-[#828D7B] text-[#828D7B]' 
                : 'text-[#8C8980] hover:bg-white/40'
            }`}
          >
            <ListTodo className="w-3.5 h-3.5" />
            <span>草稿进展看板 ({draftChapters.length})</span>
          </button>
          
          <button 
            onClick={() => setActiveBoardTab('quality')}
            className={`px-5 py-3 text-xs font-bold transition-all flex items-center gap-1.5 border-r border-[#EAE7DF] ${
              activeBoardTab === 'quality' 
                ? 'bg-white border-t-2 border-t-[#828D7B] text-[#828D7B]' 
                : 'text-[#8C8980] hover:bg-white/40'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>写作质量汇总</span>
          </button>

          <button 
            onClick={() => setActiveBoardTab('progress')}
            className={`px-5 py-3 text-xs font-bold transition-all flex items-center gap-1.5 border-r border-[#EAE7DF] ${
              activeBoardTab === 'progress' 
                ? 'bg-white border-t-2 border-t-[#828D7B] text-[#828D7B]' 
                : 'text-[#8C8980] hover:bg-white/40'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>正式进度审计</span>
          </button>

          <button 
            onClick={() => setActiveBoardTab('acceptance')}
            className={`px-5 py-3 text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeBoardTab === 'acceptance' 
                ? 'bg-white border-t-2 border-t-[#828D7B] text-[#828D7B]' 
                : 'text-[#8C8980] hover:bg-white/40'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>项目里程碑验收报告</span>
          </button>
        </div>

        {/* Tab contents */}
        <div className="p-5">
          {/* TAB 1: KANBAN */}
          {activeBoardTab === 'kanban' && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-fade-in text-xs">
              {/* Col 1: Drafts */}
              <div className="bg-[#FAF9F6] p-3 rounded-lg border border-[#EAE7DF]">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-bold text-[#4A4843] flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <span>草稿中 ({projectChapters.filter(c => c.status === 'Draft').length})</span>
                  </h4>
                </div>
                <div className="space-y-2 max-h-[350px] overflow-y-auto">
                  {projectChapters.filter(c => c.status === 'Draft').map(c => (
                    <div 
                      key={c.id} 
                      onClick={() => handleLoadDraft(c.id)}
                      className="bg-white p-2.5 rounded border border-[#EAE7DF] hover:border-[#828D7B] cursor-pointer transition-all hover:shadow-xs"
                    >
                      <h5 className="font-bold text-[#4A4843]">第 {c.number} 章 {c.title}</h5>
                      <span className="text-[9px] text-[#8C8980] mt-1 block">未受审 • {c.wordCount} 字</span>
                    </div>
                  ))}
                  {projectChapters.filter(c => c.status === 'Draft').length === 0 && (
                    <div className="p-4 text-center text-[#8C8980] text-[10px]">无该状态草稿</div>
                  )}
                </div>
              </div>

              {/* Col 2: Needs Rewrite */}
              <div className="bg-[#FAF9F6] p-3 rounded-lg border border-[#EAE7DF]">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-bold text-[#4A4843] flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span>需修改/重写 ({projectChapters.filter(c => ['RevisionNeeded', 'NeedsRewrite'].includes(c.status)).length})</span>
                  </h4>
                </div>
                <div className="space-y-2 max-h-[350px] overflow-y-auto">
                  {projectChapters.filter(c => ['RevisionNeeded', 'NeedsRewrite'].includes(c.status)).map(c => (
                    <div 
                      key={c.id} 
                      onClick={() => handleLoadDraft(c.id)}
                      className="bg-white p-2.5 rounded border border-rose-200 hover:border-rose-400 cursor-pointer transition-all hover:shadow-xs"
                    >
                      <h5 className="font-bold text-rose-700">第 {c.number} 章 {c.title}</h5>
                      <span className="text-[9px] text-rose-500 font-semibold mt-1 block">审稿未通过 • 亟需精修</span>
                    </div>
                  ))}
                  {projectChapters.filter(c => ['RevisionNeeded', 'NeedsRewrite'].includes(c.status)).length === 0 && (
                    <div className="p-4 text-center text-[#8C8980] text-[10px]">没有需要重写的草稿</div>
                  )}
                </div>
              </div>

              {/* Col 3: Reviewed */}
              <div className="bg-[#FAF9F6] p-3 rounded-lg border border-[#EAE7DF]">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-bold text-[#4A4843] flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    <span>通过已审稿 ({projectChapters.filter(c => c.status === 'Reviewed').length})</span>
                  </h4>
                </div>
                <div className="space-y-2 max-h-[350px] overflow-y-auto">
                  {projectChapters.filter(c => c.status === 'Reviewed').map(c => (
                    <div 
                      key={c.id} 
                      onClick={() => handleLoadDraft(c.id)}
                      className="bg-white p-2.5 rounded border border-blue-200 hover:border-[#828D7B] cursor-pointer transition-all hover:shadow-xs"
                    >
                      <h5 className="font-bold text-blue-700">第 {c.number} 章 {c.title}</h5>
                      <span className="text-[9px] text-blue-500 font-bold mt-1 block">通过多Agent审查 • 待原子提交</span>
                    </div>
                  ))}
                  {projectChapters.filter(c => c.status === 'Reviewed').length === 0 && (
                    <div className="p-4 text-center text-[#8C8980] text-[10px]">无通过未提交的章节</div>
                  )}
                </div>
              </div>

              {/* Col 4: Accepted (Formal) */}
              <div className="bg-emerald-50/30 p-3 rounded-lg border border-emerald-100">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-bold text-emerald-800 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span>已正式提交 ({projectChapters.filter(c => c.status === 'Accepted').length})</span>
                  </h4>
                </div>
                <div className="space-y-2 max-h-[350px] overflow-y-auto">
                  {projectChapters.filter(c => c.status === 'Accepted').map(c => (
                    <div 
                      key={c.id} 
                      onClick={() => handleLoadDraft(c.id)}
                      className="bg-white p-2.5 rounded border border-emerald-200 hover:border-emerald-500 cursor-pointer transition-all hover:shadow-xs"
                    >
                      <h5 className="font-bold text-emerald-800">第 {c.number} 章 {c.title}</h5>
                      <span className="text-[9px] text-emerald-600 font-bold mt-1 block flex items-center gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        <span>正式版正文已入库 • {c.wordCount} 字</span>
                      </span>
                    </div>
                  ))}
                  {projectChapters.filter(c => c.status === 'Accepted').length === 0 && (
                    <div className="p-4 text-center text-[#8C8980] text-[10px]">尚无已提交正式的章节</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: QUALITY SUMMARY */}
          {activeBoardTab === 'quality' && (
            <div className="space-y-4 animate-fade-in text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#FAF9F6] p-4 rounded-xl border border-[#EAE7DF] space-y-2">
                  <h4 className="font-bold text-[#4A4843] flex items-center gap-1.5 text-xs">
                    <span className="bg-amber-100 p-1 rounded-lg">📏</span>
                    <span>句式与文本风格度量</span>
                  </h4>
                  <ul className="space-y-1.5 text-[11px] text-[#6B6862]">
                    <li>平均句长: <strong className="text-[#4A4843]">18.5字/句</strong> (标准在15-22字之间)</li>
                    <li>超长句拦截概率: <strong className="text-[#828D7B]">2.3% (极低)</strong></li>
                    <li>去 AI 味抽象词密度: <strong className="text-emerald-600">3.1% (健康阈值)</strong></li>
                    <li className="text-[10px] text-[#8C8980] italic">风格Agent评价：多为动作句和画面流，表现出色，符合精修预设。</li>
                  </ul>
                </div>

                <div className="bg-[#FAF9F6] p-4 rounded-xl border border-[#EAE7DF] space-y-2">
                  <h4 className="font-bold text-[#4A4843] flex items-center gap-1.5 text-xs">
                    <span className="bg-blue-100 p-1 rounded-lg">👑</span>
                    <span>金手指与金币增长线</span>
                  </h4>
                  <ul className="space-y-1.5 text-[11px] text-[#6B6862]">
                    <li>金手指“高维微光”露出频率: <strong className="text-[#4A4843]">每3.5章露面</strong></li>
                    <li>连续低价值流程拖沓度: <strong className="text-emerald-600">0章 (高效率转场)</strong></li>
                    <li>读者状态可感知更新率: <strong className="text-[#4A4843]">85.3%</strong></li>
                    <li className="text-[10px] text-[#8C8980] italic">读者Agent评价：无“账单/流程类低价值字数占用”， payoff充实。</li>
                  </ul>
                </div>

                <div className="bg-[#FAF9F6] p-4 rounded-xl border border-[#EAE7DF] space-y-2">
                  <h4 className="font-bold text-[#4A4843] flex items-center gap-1.5 text-xs">
                    <span className="bg-rose-100 p-1 rounded-lg">🚨</span>
                    <span>系统工作台痕迹警报</span>
                  </h4>
                  <ul className="space-y-1.5 text-[11px] text-[#6B6862]">
                    <li>离线依据残留词: <strong className="text-emerald-600">0 处</strong></li>
                    <li>生成大纲回显残留: <strong className="text-emerald-600">0 处</strong></li>
                    <li>HTML段落注释拦截: <strong className="text-emerald-600">0 处已彻底脱敏</strong></li>
                    <li className="text-[10px] text-amber-600 font-bold">编辑Agent拦截门禁已100%覆盖，自动静默清除残留痕迹。</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: FORMAL PROGRESS */}
          {activeBoardTab === 'progress' && (
            <div className="space-y-4 animate-fade-in text-xs">
              <div className="bg-[#FAF9F6] p-4 rounded-xl border border-[#EAE7DF] flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h4 className="font-bold text-emerald-800 text-sm">正式版书籍资产明细</h4>
                  <p className="text-[10px] text-[#8C8980] mt-0.5">只有用户点击“原子提交”且审稿通过的数据才会存入此正式库。</p>
                </div>
                <div className="flex gap-6 font-mono">
                  <div className="text-center">
                    <span className="text-[10px] text-[#8C8980] block font-sans">正式总字数</span>
                    <strong className="text-sm text-[#4A4843]">{(acceptedChapters.reduce((acc, c) => acc + c.wordCount, 0)).toLocaleString()} 字</strong>
                  </div>
                  <div className="text-center border-l border-[#EAE7DF] pl-6">
                    <span className="text-[10px] text-[#8C8980] block font-sans">正式总章卷</span>
                    <strong className="text-sm text-emerald-700">{acceptedChapters.length} 章</strong>
                  </div>
                  <div className="text-center border-l border-[#EAE7DF] pl-6">
                    <span className="text-[10px] text-[#8C8980] block font-sans">大纲契约兑现率</span>
                    <strong className="text-sm text-blue-600">100% (完全兑现)</strong>
                  </div>
                </div>
              </div>

              {/* Event logging */}
              <div className="space-y-2">
                <h4 className="font-bold text-[#4A4843] text-xs uppercase tracking-wider flex items-center gap-1">
                  <span>项目事件审计追踪 (最近)</span>
                </h4>
                <div className="divide-y divide-[#EAE7DF] border border-[#EAE7DF] rounded-lg bg-white overflow-hidden max-h-[160px] overflow-y-auto">
                  {projectEvents.filter(e => e.projectId === activeProject.id).map(e => (
                    <div key={e.id} className="p-2.5 flex items-start gap-3 hover:bg-[#FAF9F6]">
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold font-mono mt-0.5 shrink-0 ${
                        e.type === 'create' ? 'bg-amber-100 text-amber-800' :
                        e.type === 'submit' ? 'bg-emerald-100 text-emerald-800' :
                        e.type === 'review' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {e.type.toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1 text-[11px]">
                        <div className="flex justify-between items-center">
                          <strong className="font-bold text-[#4A4843]">{e.title}</strong>
                          <span className="text-[9px] text-[#8C8980] font-mono">{e.timestamp}</span>
                        </div>
                        <p className="text-[10px] text-[#8C8980] mt-0.5">{e.details}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ACCEPTANCE REPORT */}
          {activeBoardTab === 'acceptance' && (
            <div className="space-y-4 animate-fade-in text-xs">
              <div className="bg-[#FAF9F6] p-4 rounded-xl border border-[#EAE7DF] space-y-4">
                <div className="flex items-center gap-2 border-b border-[#EAE7DF] pb-2">
                  <Award className="w-5 h-5 text-amber-500 shrink-0" />
                  <div>
                    <h4 className="font-bold text-[#4A4843] text-sm">《{activeProject.name}》前 10/30 章里程碑验收报告</h4>
                    <p className="text-[10px] text-[#8C8980]">由多 Agent 读者审计与结构审计结合，对比已提交正式章节正文给出客观评估。</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Part 1 */}
                  <div className="space-y-2.5">
                    <h5 className="font-bold text-[#4A4843] border-l-2 border-l-[#828D7B] pl-2">前 10 章里程碑（人设、实力、资源演变）</h5>
                    <div className="p-3 bg-white border border-[#EAE7DF] rounded-lg space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold">主角实力/境界是否发生演进？</span>
                        <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">已达标</span>
                      </div>
                      <p className="text-[10px] text-[#8C8980] leading-relaxed">
                        第1章凡人林野触碰信标，右手晶体高维觉醒微光视觉，生理与能级在第1章末即出现决定性变轨。
                      </p>

                      <div className="flex items-center justify-between text-[11px] pt-1">
                        <span className="font-semibold">身份与资源是否获得质变积累？</span>
                        <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">已达标</span>
                      </div>
                      <p className="text-[10px] text-[#8C8980] leading-relaxed">
                        第4章在探索阿瓦隆巨型避难所时，林野成功收容搜救幸存者阿修并获得探险遗迹日记（高能世界观道具已进入连续性账本）。
                      </p>
                    </div>
                  </div>

                  {/* Part 2 */}
                  <div className="space-y-2.5">
                    <h5 className="font-bold text-[#4A4843] border-l-2 border-l-[#828D7B] pl-2">前 30 章里程碑（地图扩展、宏大冲突）</h5>
                    <div className="p-3 bg-white border border-[#EAE7DF] rounded-lg space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold">是否打开更大层级的冒险地图？</span>
                        <span className="text-blue-700 font-bold bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200">规划中</span>
                      </div>
                      <p className="text-[10px] text-[#8C8980] leading-relaxed">
                        目录大纲中显示，第15章队伍将通过先驱者巨型星门，转场到“中层天火死星”，在第22章跃迁至“外高维虚空”，地图链条顺畅，层次合理。
                      </p>

                      <div className="flex items-center justify-between text-[11px] pt-1">
                        <span className="font-semibold">是否接入更高层级的冲突？</span>
                        <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">已达标</span>
                      </div>
                      <p className="text-[10px] text-[#8C8980] leading-relaxed">
                        第6章林野由于触摸星神之源而精神接入，触发了“地球毁灭大危机”设定。从地方废土矿道，迅速升级到星际大博弈。
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-2.5 bg-emerald-500/5 rounded-lg border border-emerald-500/15 text-[11px] text-emerald-800 leading-relaxed flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>结构与总编 Agent 终审评价：</strong>当前项目的大纲和已提交正式版第1-3章的衔接度极高，符合长篇白金品质架构。10章及30章里程碑门禁已全部亮绿灯，建议保持当下的转场和金手指露出节奏！</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Grid Layout (Original Right & Left Items) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="dashboard-main-grid">
        {/* Left Column (Projects & Drafts list) */}
        <div className="lg:col-span-2 space-y-6" id="dashboard-left-col">
          {/* Projects Matrix */}
          <div className="bg-white rounded-xl border border-[#EAE7DF] overflow-hidden shadow-xs" id="dashboard-projects-card">
            <div className="px-5 py-3 border-b border-[#EAE7DF] flex justify-between items-center bg-[#FAF9F6]">
              <h3 className="font-bold text-xs text-[#4A4843] flex items-center gap-2 uppercase tracking-wider">
                <BookMarked className="w-4 h-4 text-[#828D7B]" />
                <span>写作项目库</span>
              </h3>
              <span className="text-[10px] text-[#8C8980]">共 {projects.length} 个项目</span>
            </div>

            <div className="divide-y divide-[#EAE7DF]" id="dashboard-projects-list">
              {projects.map((proj) => (
                <div key={proj.id} className="p-4 hover:bg-[#F2F0E9]/30 flex items-center justify-between gap-4 transition-all">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-12 bg-[#F2F0E9] rounded border border-[#E6E2D9] flex flex-col justify-center items-center shrink-0">
                      <span className="text-[9px] font-bold text-[#828D7B]">{proj.genre}</span>
                      <span className="text-[8px] text-[#8C8980] mt-0.5">{proj.tags[0] || '故事'}</span>
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-[#4A4843] truncate hover:text-[#828D7B] transition-colors cursor-pointer" onClick={() => setActiveProject(proj)}>
                        {proj.name}
                      </h4>
                      <p className="text-[10px] text-[#8C8980] truncate max-w-[320px] mt-1 leading-relaxed">
                        {proj.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 shrink-0 font-mono text-xs">
                    {/* Progress */}
                    <div className="hidden md:block w-24">
                      <div className="flex justify-between text-[9px] text-[#8C8980] mb-1 font-sans">
                        <span>大纲契约进度</span>
                        <span>{proj.progress}%</span>
                      </div>
                      <div className="h-1.5 bg-[#F2F0E9] rounded-full overflow-hidden border border-[#E6E2D9]">
                        <div 
                          className="h-full bg-[#828D7B] rounded-full transition-all" 
                          style={{ width: `${proj.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Word Count */}
                    <div className="text-right hidden sm:block">
                      <span className="text-[9px] text-[#8C8980] block font-sans">正文字数</span>
                      <span className="text-xs text-[#4A4843] font-bold">{(proj.wordCount).toLocaleString()}</span>
                    </div>

                    {/* Status badge */}
                    <div>
                      {proj.status === 'In Progress' ? (
                        <span className="bg-[#828D7B]/10 text-[#828D7B] border border-[#828D7B]/20 px-2 py-0.5 rounded text-[10px] font-bold font-sans">
                          进行中
                        </span>
                      ) : proj.status === 'Completed' ? (
                        <span className="bg-blue-600/10 text-blue-700 border border-blue-600/20 px-2 py-0.5 rounded text-[10px] font-bold font-sans">
                          已完成
                        </span>
                      ) : (
                        <span className="bg-amber-500/10 text-amber-700 border border-amber-500/20 px-2 py-0.5 rounded text-[10px] font-bold font-sans">
                          构思中
                        </span>
                      )}
                    </div>

                    <button 
                      onClick={() => setActiveProject(proj)}
                      className="text-[#8C8980] hover:text-[#828D7B] transition-colors cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (To-Do list & Writing Goals) */}
        <div className="space-y-6" id="dashboard-right-col">
          {/* Today's Tasks (Todo Checklist) */}
          <div className="bg-white rounded-xl border border-[#EAE7DF] overflow-hidden shadow-xs" id="dashboard-tasks-card">
            <div className="px-5 py-3 border-b border-[#EAE7DF] flex justify-between items-center bg-[#FAF9F6]">
              <h3 className="font-bold text-xs text-[#4A4843] flex items-center gap-2 uppercase tracking-wider">
                <CheckSquare className="w-4 h-4 text-[#828D7B]" />
                <span>今日写作待办</span>
              </h3>
            </div>

            <div className="p-4 space-y-4">
              <form onSubmit={handleAddTask} className="flex gap-2">
                <input 
                  type="text" 
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="添加创作任务、设定精修或大纲查验..." 
                  className="flex-1 bg-[#FAF9F6] border border-[#EAE7DF] rounded px-2.5 py-1.5 text-xs text-[#4A4843] placeholder-[#8C8980] focus:outline-none focus:border-[#828D7B] transition-colors"
                />
                <button 
                  type="submit"
                  className="bg-[#828D7B] hover:bg-[#828D7B]/90 text-white rounded p-1.5 transition-colors shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>

              <div className="space-y-2 max-h-[160px] overflow-y-auto" id="dashboard-tasks-list">
                {tasks.length === 0 ? (
                  <div className="text-center text-[#8C8980] text-xs py-4">
                    今天所有事情都搞定啦！快去写两千字吧！
                  </div>
                ) : (
                  tasks.map((task) => (
                    <div 
                      key={task.id} 
                      className={`flex items-start justify-between p-2 rounded text-xs border transition-all ${
                        task.completed 
                          ? 'bg-[#FAF9F6] border-[#E6E2D9] text-[#8C8980] line-through opacity-70' 
                          : 'bg-white border-[#EAE7DF] text-[#4A4843] shadow-xs'
                      }`}
                    >
                      <button 
                        onClick={() => handleToggleTask(task.id)}
                        className="text-[#8C8980] hover:text-[#828D7B] transition-colors mr-2 mt-0.5 shrink-0 cursor-pointer"
                      >
                        {task.completed ? (
                          <div className="w-3.5 h-3.5 rounded bg-emerald-500/15 text-emerald-600 flex items-center justify-center border border-emerald-500/30 text-[9px] font-bold">
                            ✓
                          </div>
                        ) : (
                          <Square className="w-3.5 h-3.5 text-[#8C8980]" />
                        )}
                      </button>
                      <span className="flex-1 select-none text-[10px] leading-tight pr-1">
                        {task.content}
                      </span>
                      <button 
                        onClick={() => handleDeleteTask(task.id)}
                        className="text-[#8C8980] hover:text-rose-600 transition-colors ml-2 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Today's Goals (Word target) */}
          <div className="bg-white rounded-xl border border-[#EAE7DF] overflow-hidden shadow-xs" id="dashboard-goals-card">
            <div className="px-5 py-3 border-b border-[#EAE7DF] bg-[#FAF9F6]">
              <h3 className="font-bold text-xs text-[#4A4843] flex items-center gap-2 uppercase tracking-wider">
                <Clock className="w-4 h-4 text-[#828D7B]" />
                <span>今日码字打卡</span>
              </h3>
            </div>

            <div className="p-4 space-y-4">
              {/* Words target progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-[#8C8980]">字数目标</span>
                  <span className="font-mono text-[#4A4843]">
                    <strong className="text-[#828D7B] font-bold">{wordsToday.toLocaleString()}</strong> / 2,000字
                  </span>
                </div>
                <div className="h-2 bg-[#F2F0E9] rounded-full overflow-hidden border border-[#EAE7DF]">
                  <div 
                    className="h-full bg-gradient-to-r from-[#828D7B] to-[#99A493] rounded-full transition-all" 
                    style={{ width: `${Math.min(100, (wordsToday / 2000) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Hours target progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-[#8C8980]">写作时长</span>
                  <span className="font-mono text-[#4A4843]">
                    <strong className="text-blue-600 font-bold">1.8</strong> / 2.0小时
                  </span>
                </div>
                <div className="h-2 bg-[#F2F0E9] rounded-full overflow-hidden border border-[#EAE7DF]">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500/70 to-teal-500/70 rounded-full transition-all" 
                    style={{ width: `90%` }}
                  />
                </div>
              </div>

              {/* Quick links to fast features */}
              <div className="pt-3 border-t border-[#EAE7DF]">
                <span className="text-[10px] text-[#8C8980] font-bold block uppercase mb-2">快速快捷入口</span>
                <div className="grid grid-cols-2 gap-2 text-center text-xs">
                  <button 
                    onClick={() => setActiveTab('bible')}
                    className="bg-[#FAF9F6] border border-[#EAE7DF] hover:border-[#828D7B] py-2 rounded font-bold text-[#4A4843] hover:text-[#828D7B] transition-all cursor-pointer shadow-xs"
                  >
                    设定集/世界观
                  </button>
                  <button 
                    onClick={() => setActiveTab('inspiration')}
                    className="bg-[#FAF9F6] border border-[#EAE7DF] hover:border-[#828D7B] py-2 rounded font-bold text-[#4A4843] hover:text-[#828D7B] transition-all cursor-pointer shadow-xs"
                  >
                    灵感生成器
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. AI PROJECT GENESIS WIZARD MODAL */}
      {showCreateWizard && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto text-xs animate-fade-in" id="project-wizard-modal">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#EAE7DF] shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="p-5 border-b border-[#EAE7DF] flex justify-between items-center bg-[#FAF9F6] shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#828D7B] flex items-center justify-center text-white font-bold text-sm">
                  <FolderPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#4A4843]">AI 智驱小说项目生成器 (Project Genesis Wizard)</h3>
                  <p className="text-[10px] text-[#8C8980]">一键生成世界观设定圣经、100章大纲账本及前20章精细草稿</p>
                </div>
              </div>
              <button 
                onClick={() => setShowCreateWizard(false)}
                className="text-[#8C8980] hover:text-[#4A4843] p-1.5 rounded-lg hover:bg-[#F2F0E9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <div className="p-6 space-y-4 flex-1 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Book name */}
                <div className="space-y-1">
                  <label className="text-[#8C8980] font-bold block">书籍名称</label>
                  <input 
                    type="text" 
                    placeholder="如: 星神禁区、大唐捉鬼人..."
                    value={wizardName}
                    onChange={(e) => setWizardName(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#EAE7DF] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#828D7B]"
                    required
                  />
                </div>

                {/* Genre */}
                <div className="space-y-1">
                  <label className="text-[#8C8980] font-bold block">主要类型</label>
                  <select 
                    value={wizardGenre}
                    onChange={(e) => setWizardGenre(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#EAE7DF] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#828D7B]"
                  >
                    <option value="科幻">科幻太空 (阿瓦隆/星门/高维遗迹)</option>
                    <option value="奇幻">玄幻修仙 (升级/金手指面板/洪荒)</option>
                    <option value="都市">都市异能 (高武入侵/神豪系统/吐槽)</option>
                    <option value="悬疑">悬疑破案 (诡秘/克苏鲁/规则怪谈)</option>
                    <option value="历史">历史脑洞 (两晋南北朝/系统大秦/门阀)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* POV 주인공 */}
                <div className="space-y-1">
                  <label className="text-[#8C8980] font-bold block">主角姓名 (第一视角主角)</label>
                  <input 
                    type="text" 
                    placeholder="默认: 林野"
                    value={wizardPov}
                    onChange={(e) => setWizardPov(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#EAE7DF] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#828D7B]"
                  />
                </div>

                {/* Style preset */}
                <div className="space-y-1">
                  <label className="text-[#8C8980] font-bold block">叙事风格预设 (决定多Agent语气及去AI味审查)</label>
                  <select 
                    value={wizardStyle}
                    onChange={(e) => setWizardStyle(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#EAE7DF] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#828D7B]"
                  >
                    <option value="快节奏爽文">快节奏爽文 (面板系统、高反馈率)</option>
                    <option value="都市高武">都市高武 (人设吐槽、群像武学)</option>
                    <option value="玄幻升级">玄幻升级 (境界严密、慢热装逼)</option>
                    <option value="黑暗压迫">黑暗压迫 (生存、克苏鲁高张力、无后宫)</option>
                    <option value="群像权谋">群像权谋 (门阀斗争、极简幽默)</option>
                  </select>
                </div>
              </div>

              {/* Project brief */}
              <div className="space-y-1">
                <label className="text-[#8C8980] font-bold block">核心梗概 / 世界观简介</label>
                <textarea 
                  rows={2}
                  placeholder="例如: 林野右手意外长出高维晶核，能够看穿时空因果线，从此在星门废墟中横行黑客技术..."
                  value={wizardDesc}
                  onChange={(e) => setWizardDesc(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#EAE7DF] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#828D7B] resize-none"
                />
              </div>

              {/* Advanced styling configs details */}
              <div className="p-3 bg-[#FAF9F6] rounded-xl border border-[#EAE7DF] space-y-3">
                <span className="text-[10px] text-[#828D7B] font-bold uppercase tracking-wider flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>高级文字风格细则定制 (Style Preset Details)</span>
                </span>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[#8C8980] font-bold text-[10px] block">句式规范</label>
                    <input 
                      type="text" 
                      value={sentenceLength}
                      onChange={(e) => setSentenceLength(e.target.value)}
                      className="w-full bg-white border border-[#EAE7DF] rounded px-2.5 py-1 text-[10px] focus:outline-none focus:border-[#828D7B]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[#8C8980] font-bold text-[10px] block">爽点/反馈频率</label>
                    <input 
                      type="text" 
                      value={feedbackFreq}
                      onChange={(e) => setFeedbackFreq(e.target.value)}
                      className="w-full bg-white border border-[#EAE7DF] rounded px-2.5 py-1 text-[10px] focus:outline-none focus:border-[#828D7B]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[#8C8980] font-bold text-[10px] block">金手指面板写法</label>
                    <input 
                      type="text" 
                      value={panelWrite}
                      onChange={(e) => setPanelWrite(e.target.value)}
                      className="w-full bg-white border border-[#EAE7DF] rounded px-2.5 py-1 text-[10px] focus:outline-none focus:border-[#828D7B]"
                    />
                  </div>
                </div>
              </div>

              {/* Model select */}
              <div className="space-y-1">
                <label className="text-[#8C8980] font-bold block">指派创世规划模型</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {modelConfigs.map((mc) => (
                    <div 
                      key={mc.id}
                      onClick={() => setWizardModel(mc.id)}
                      className={`p-2.5 rounded-lg border flex items-center gap-2.5 cursor-pointer transition-all ${
                        wizardModel === mc.id 
                          ? 'border-[#828D7B] bg-[#828D7B]/5 shadow-xs' 
                          : 'border-[#EAE7DF] hover:bg-[#FAF9F6]'
                      }`}
                    >
                      <Cpu className={`w-4 h-4 ${wizardModel === mc.id ? 'text-[#828D7B]' : 'text-[#8C8980]'}`} />
                      <div className="min-w-0">
                        <strong className="block font-bold text-[#4A4843] truncate">{mc.name}</strong>
                        <span className="text-[10px] text-[#8C8980] font-mono">{mc.model}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[#EAE7DF] bg-[#FAF9F6] flex justify-between items-center shrink-0 rounded-b-2xl">
              <span className="text-[10px] text-[#8C8980] flex items-center gap-1 font-mono">
                🛡️ AI 创核引擎已就绪
              </span>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowCreateWizard(false)}
                  className="px-3 py-2 bg-white hover:bg-[#F2F0E9] border border-[#EAE7DF] rounded-lg font-bold transition-all cursor-pointer"
                >
                  取消
                </button>
                <button
                  onClick={handleGenesisProject}
                  disabled={wizardLoading}
                  className="px-3 py-2 bg-[#FAF9F6] hover:bg-[#F2F0E9] border border-[#828D7B]/30 hover:border-[#828D7B] text-[#828D7B] font-bold rounded-lg transition-all flex items-center gap-1 shadow-xs disabled:opacity-50 cursor-pointer"
                  title="使用智能模板在1秒内快速智造沙盒测试项目，适合快速演示体验"
                >
                  {wizardLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-[#828D7B]/30 border-t-[#828D7B] rounded-full animate-spin" />
                      <span>正在规划中...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5" />
                      <span>1秒闪电建册</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    if (!wizardName.trim()) {
                      alert('请输入小说项目名称！');
                      return;
                    }
                    setIsAiInitializing(true);
                  }}
                  disabled={wizardLoading}
                  className="px-3 py-2 bg-[#828D7B] hover:bg-[#828D7B]/90 text-white font-bold rounded-lg transition-all flex items-center gap-1 shadow-sm disabled:opacity-50 cursor-pointer"
                  title="启动多智能体全串行深度推演，大约耗时 12~20秒，生成真实世界观、分章大纲和首章细纲"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI 串行深度智构</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAiInitializing && (
        <AIProjectInitializer 
          isOpen={isAiInitializing}
          onClose={() => setIsAiInitializing(false)}
          projectMeta={{
            name: wizardName,
            genre: wizardGenre,
            pov: wizardPov || '林野',
            style: wizardStyle,
            desc: wizardDesc,
            model: wizardModel,
            targetWordCount: wizardTargetWordCount,
            sentenceLength,
            feedbackFreq,
            panelWrite
          }}
          onComplete={handleAIInitComplete}
        />
      )}
    </div>
  );
}
