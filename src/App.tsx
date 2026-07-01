import React from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import OutlinePlanner from './components/OutlinePlanner';
import ProjectBible from './components/ProjectBible';
import ChapterWriter from './components/ChapterWriter';
import InspirationGenerator from './components/InspirationGenerator';
import AgentReviewMatrix from './components/AgentReviewMatrix';
import ModelSettings from './components/ModelSettings';

import { 
  INITIAL_PROJECTS, 
  INITIAL_CHAPTERS, 
  INITIAL_SETTINGS, 
  INITIAL_TASKS, 
  INITIAL_TIMELINE,
  INITIAL_MODEL_CONFIGS,
  INITIAL_PROJECT_EVENTS,
  INITIAL_CHAPTER_PLANS,
  INITIAL_CONTINUITY_FACTS,
  INITIAL_CHAPTER_SNAPSHOTS,
  getStoredData, 
  setStoredData 
} from './utils/mockData';
import { 
  Project, 
  Chapter, 
  Setting, 
  Task, 
  TimelineNode, 
  InspirationCard, 
  ParsedChapterOutline,
  ModelConfig,
  ProjectEvent,
  ChapterPlan,
  ContinuityFact,
  ChapterSnapshot
} from './types';
import { sanitizeLocalStorageProjectData } from './utils/dataSanitizer';

export default function App() {
  // Tab Navigation State
  const [activeTab, setActiveTab] = React.useState<string>('dashboard');

  // Core database states (lazy load from localStorage)
  const [projects, setProjects] = React.useState<Project[]>(() => 
    getStoredData('studio-projects', INITIAL_PROJECTS)
  );
  
  const [chapters, setChapters] = React.useState<Chapter[]>(() => 
    getStoredData('studio-chapters', INITIAL_CHAPTERS)
  );
  
  const [settings, setSettings] = React.useState<Setting[]>(() => 
    getStoredData('studio-settings', INITIAL_SETTINGS)
  );
  
  const [tasks, setTasks] = React.useState<Task[]>(() => 
    getStoredData('studio-tasks', INITIAL_TASKS)
  );
  
  const [timeline, setTimeline] = React.useState<TimelineNode[]>(() => 
    getStoredData('studio-timeline', INITIAL_TIMELINE)
  );
  
  const [savedInspirations, setSavedInspirations] = React.useState<InspirationCard[]>(() => 
    getStoredData('studio-saved-inspirations', [])
  );
  
  const [activeProjectId, setActiveProjectId] = React.useState<string>(() => 
    getStoredData('studio-active-project-id', INITIAL_PROJECTS[0].id)
  );
  
  const [wordsToday, setWordsToday] = React.useState<number>(() => 
    getStoredData('studio-words-today', 2104)
  );

  // Advanced States
  const [modelConfigs, setModelConfigs] = React.useState<ModelConfig[]>(() =>
    getStoredData('studio-models', INITIAL_MODEL_CONFIGS)
  );

  const [projectEvents, setProjectEvents] = React.useState<ProjectEvent[]>(() =>
    getStoredData('studio-events', INITIAL_PROJECT_EVENTS)
  );

  const [chapterPlans, setChapterPlans] = React.useState<ChapterPlan[]>(() =>
    getStoredData('studio-plans', INITIAL_CHAPTER_PLANS)
  );

  const [continuityFacts, setContinuityFacts] = React.useState<ContinuityFact[]>(() =>
    getStoredData('studio-facts', INITIAL_CONTINUITY_FACTS)
  );

  const [chapterSnapshots, setChapterSnapshots] = React.useState<ChapterSnapshot[]>(() =>
    getStoredData('studio-snapshots', INITIAL_CHAPTER_SNAPSHOTS)
  );

  // Chapter selected within writing tab or review tab
  const [selectedChapterId, setSelectedChapterId] = React.useState<string | null>(null);

  // -------------------------------------------------------------
  // Synchronization Effects
  // -------------------------------------------------------------
  React.useEffect(() => {
    setStoredData('studio-projects', projects);
  }, [projects]);

  React.useEffect(() => {
    setStoredData('studio-chapters', chapters);
  }, [chapters]);

  React.useEffect(() => {
    setStoredData('studio-settings', settings);
  }, [settings]);

  React.useEffect(() => {
    setStoredData('studio-tasks', tasks);
  }, [tasks]);

  React.useEffect(() => {
    setStoredData('studio-timeline', timeline);
  }, [timeline]);

  React.useEffect(() => {
    setStoredData('studio-saved-inspirations', savedInspirations);
  }, [savedInspirations]);

  React.useEffect(() => {
    setStoredData('studio-active-project-id', activeProjectId);
  }, [activeProjectId]);

  React.useEffect(() => {
    setStoredData('studio-words-today', wordsToday);
  }, [wordsToday]);

  React.useEffect(() => {
    setStoredData('studio-models', modelConfigs);
  }, [modelConfigs]);

  React.useEffect(() => {
    setStoredData('studio-events', projectEvents);
  }, [projectEvents]);

  React.useEffect(() => {
    setStoredData('studio-plans', chapterPlans);
  }, [chapterPlans]);

  React.useEffect(() => {
    setStoredData('studio-facts', continuityFacts);
  }, [continuityFacts]);

  React.useEffect(() => {
    setStoredData('studio-snapshots', chapterSnapshots);
  }, [chapterSnapshots]);

  // Project Switch Safety: scan & sanitize project data to prevent bleed-over and clean orphaned items
  React.useEffect(() => {
    if (!activeProjectId) return;
    
    // Scan and sanitize localStorage, getting the cleaned collections
    const cleaned = sanitizeLocalStorageProjectData(activeProjectId);
    
    // Sync the React states with the sanitized/repaired data lists
    setSettings(cleaned.settings);
    setChapters(cleaned.chapters);
    setChapterPlans(cleaned.chapterPlans);
    setProjectEvents(cleaned.projectEvents);
    setTimeline(cleaned.timeline);
    setContinuityFacts(cleaned.continuityFacts);
    setChapterSnapshots(cleaned.chapterSnapshots);

    // Update selected chapter to align with the new project
    const firstChap = cleaned.chapters.find(c => c.projectId === activeProjectId);
    setSelectedChapterId(firstChap ? firstChap.id : null);
  }, [activeProjectId]);

  // Derived Active Project object
  const activeProject = projects.find(p => p.id === activeProjectId) || projects[0];

  const handleSetActiveProject = (project: Project) => {
    setActiveProjectId(project.id);
    // Reset selected chapter for new project so we don't bleed selection
    const firstChap = chapters.find(c => c.projectId === project.id);
    setSelectedChapterId(firstChap ? firstChap.id : null);
  };

  // Safe incremental word target counter
  const handleIncrementWordsToday = (count: number) => {
    if (count > 0) {
      setWordsToday(prev => prev + count);
      // Sync up project word count
      setProjects(prevProjects => prevProjects.map(p => {
        if (p.id === activeProjectId) {
          const newTotal = p.wordCount + count;
          const newProgress = Math.min(100, Math.round((newTotal / p.targetWordCount) * 100));
          return {
            ...p,
            wordCount: newTotal,
            progress: newProgress,
            lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
          };
        }
        return p;
      }));
    }
  };

  // Convert parsed outline data directly to interactive writing drafts
  const handleImportParsedChapters = (parsed: ParsedChapterOutline[]) => {
    const newChapters: Chapter[] = parsed.map((p, index) => ({
      id: `chap-parsed-${Date.now()}-${index}`,
      projectId: activeProjectId,
      number: p.chapterNum,
      title: p.title,
      status: 'Draft',
      wordCount: 0,
      content: `【分章细纲契约：】\n主角目标: ${p.objective}\n核心阻碍: ${p.obstacles}\n主动行动: ${p.action}\n转折冲突: ${p.reversal}\n章尾钩子: ${p.cliffhanger}\n\n【开始写作：】\n在这里书写你的正文...`,
      pov: activeProject?.pov || '林野',
      setting: '遗迹空间',
      objective: p.objective,
      conflict: p.obstacles,
      pivot: p.reversal,
      climax: p.results,
      emotionalTone: '紧张',
      tags: []
    }));

    // Filter out previous chapters of this active project to overwrite cleanly or let user expand
    const otherProjectsChapters = chapters.filter(c => c.projectId !== activeProjectId);
    const updatedChapters = [...otherProjectsChapters, ...newChapters];
    
    setChapters(updatedChapters);
    setSelectedChapterId(newChapters[0].id);

    // Also update project overall properties
    setProjects(prev => prev.map(p => {
      if (p.id === activeProjectId) {
        return {
          ...p,
          wordCount: 0,
          progress: 0,
          lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
        };
      }
      return p;
    }));
  };

  // Save Inspiration Card to Setting list
  const handleSaveInspiration = (card: InspirationCard) => {
    const isAlreadySaved = savedInspirations.some(s => s.title === card.title);
    if (isAlreadySaved) return;

    setSavedInspirations([...savedInspirations, card]);

    // Push into Project Bible settings (worldview or plot)
    const newSetting: Setting = {
      id: `set-insp-${Date.now()}`,
      projectId: activeProjectId,
      title: `灵感：${card.title}`,
      category: 'worldview',
      draftContent: card.description,
      formalContent: `【正式设定储备】\n题材关联: ${card.tags.join(', ')}\n\n核心梗概: ${card.description}`,
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    setSettings([...settings, newSetting]);
    alert(`成功！灵感《${card.title}》已成功存入《项目圣经 - 世界观》，您可以在圣经中随时编辑该设定并跑一致性检测。`);
  };

  // Derived global stats for sidebar
  const totalWordsToday = wordsToday;
  const totalWordsWeek = wordsToday + 8540; // mock static + dynamic
  const totalWordsAccumulated = projects.reduce((acc, curr) => acc + curr.wordCount, 0);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#FAF9F6] text-[#4A4843]" id="smart-novel-studio-root">
      {/* Dynamic Workspace Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        projects={projects}
        activeProject={activeProject}
        setActiveProject={handleSetActiveProject}
        totalWordsToday={totalWordsToday}
        totalWordsWeek={totalWordsWeek}
        totalWordsAccumulated={totalWordsAccumulated}
      />

      {/* Primary Workspace Stage */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-[#FAF9F6]" id="studio-main-stage">
        {activeTab === 'dashboard' && (
          <Dashboard 
            projects={projects}
            setProjects={setProjects}
            chapters={chapters}
            setChapters={setChapters}
            tasks={tasks}
            setTasks={setTasks}
            activeProject={activeProject}
            setActiveProject={handleSetActiveProject}
            setActiveTab={setActiveTab}
            setSelectedChapterId={setSelectedChapterId}
            wordsToday={wordsToday}
            modelConfigs={modelConfigs}
            projectEvents={projectEvents}
            setProjectEvents={setProjectEvents}
            chapterPlans={chapterPlans}
            setChapterPlans={setChapterPlans}
            continuityFacts={continuityFacts}
            setContinuityFacts={setContinuityFacts}
            settings={settings}
            setSettings={setSettings}
            timeline={timeline}
            setTimeline={setTimeline}
          />
        )}

        {activeTab === 'outline' && (
          <OutlinePlanner 
            activeProject={activeProject}
            timeline={timeline}
            setTimeline={setTimeline}
            onImportParsedChapters={handleImportParsedChapters}
            chapterPlans={chapterPlans}
            setChapterPlans={setChapterPlans}
          />
        )}

        {activeTab === 'bible' && (
          <ProjectBible 
            activeProject={activeProject}
            settings={settings}
            setSettings={setSettings}
            chapters={chapters}
          />
        )}

        {activeTab === 'editor' && (
          <ChapterWriter 
            activeProject={activeProject}
            chapters={chapters}
            setChapters={setChapters}
            selectedChapterId={selectedChapterId}
            setSelectedChapterId={setSelectedChapterId}
            onIncrementWords={handleIncrementWordsToday}
            setActiveTab={setActiveTab}
            chapterSnapshots={chapterSnapshots}
            setChapterSnapshots={setChapterSnapshots}
            chapterPlans={chapterPlans}
            setChapterPlans={setChapterPlans}
            continuityFacts={continuityFacts}
            setContinuityFacts={setContinuityFacts}
            projectEvents={projectEvents}
            setProjectEvents={setProjectEvents}
            modelConfigs={modelConfigs}
            settings={settings}
          />
        )}

        {activeTab === 'inspiration' && (
          <InspirationGenerator 
            onSaveInspiration={handleSaveInspiration}
            savedInspirations={savedInspirations}
          />
        )}

        {activeTab === 'review' && (
          <AgentReviewMatrix 
            activeProject={activeProject}
            chapters={chapters}
            setChapters={setChapters}
            selectedChapterId={selectedChapterId}
            setSelectedChapterId={setSelectedChapterId}
            chapterPlans={chapterPlans}
            continuityFacts={continuityFacts}
            projectEvents={projectEvents}
            setProjectEvents={setProjectEvents}
            modelConfigs={modelConfigs}
            setActiveTab={setActiveTab}
            settings={settings}
          />
        )}

        {activeTab === 'models' && (
          <ModelSettings 
            modelConfigs={modelConfigs}
            setModelConfigs={setModelConfigs}
          />
        )}
      </main>
    </div>
  );
}
