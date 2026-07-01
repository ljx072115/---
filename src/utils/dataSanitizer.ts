import { Project, Chapter, Setting, ChapterPlan, ProjectEvent, TimelineNode, ContinuityFact, ChapterSnapshot } from '../types';

export interface CleanedDataResult {
  settings: Setting[];
  chapters: Chapter[];
  chapterPlans: ChapterPlan[];
  projectEvents: ProjectEvent[];
  timeline: TimelineNode[];
  continuityFacts: ContinuityFact[];
  chapterSnapshots: ChapterSnapshot[];
}

/**
 * 扫描 localStorage，清理或修复不属于任何已知项目或当前活跃项目的关联数据碎片。
 * @param activeProjectId 当前活跃项目 ID
 */
export function sanitizeLocalStorageProjectData(activeProjectId: string): CleanedDataResult {
  console.log(`%c[项目切换安全引擎] 开始扫描 localStorage... 目标活跃项目 ID: ${activeProjectId}`, 'color: #828D7B; font-weight: bold;');
  
  // 1. 获取所有合法的项目
  const projectsRaw = localStorage.getItem('studio-projects');
  let projects: Project[] = [];
  try {
    projects = projectsRaw ? JSON.parse(projectsRaw) : [];
  } catch (e) {
    console.error('[项目切换安全引擎] 读取 studio-projects 失败:', e);
  }
  const validProjectIds = new Set(projects.map(p => p.id));
  
  // 即使列表里没有，当前的 activeProjectId 也视为合法，避免在创建初期的时序问题
  if (activeProjectId) {
    validProjectIds.add(activeProjectId);
  }

  let totalRemoved = 0;
  let totalRepaired = 0;

  // 1. settings
  const settingsRaw = localStorage.getItem('studio-settings');
  let settings: Setting[] = [];
  try { settings = settingsRaw ? JSON.parse(settingsRaw) : []; } catch (e) { console.error(e); }
  const cleanedSettings = settings.map(s => {
    if (!s.projectId) {
      console.warn(`[数据修复] 设定 [${s.title}] 缺少 projectId，已自动链接至活跃项目: ${activeProjectId}`);
      totalRepaired++;
      return { ...s, projectId: activeProjectId };
    }
    return s;
  }).filter(s => {
    if (!validProjectIds.has(s.projectId)) {
      console.warn(`[数据清理] 设定 [${s.title}] 属于不存在项目 [${s.projectId}]，已被清除。`);
      totalRemoved++;
      return false;
    }
    return true;
  });

  // 2. chapters
  const chaptersRaw = localStorage.getItem('studio-chapters');
  let chapters: Chapter[] = [];
  try { chapters = chaptersRaw ? JSON.parse(chaptersRaw) : []; } catch (e) { console.error(e); }
  const cleanedChapters = chapters.map(c => {
    if (!c.projectId) {
      console.warn(`[数据修复] 章节 [${c.title}] 缺少 projectId，已自动链接至活跃项目: ${activeProjectId}`);
      totalRepaired++;
      return { ...c, projectId: activeProjectId };
    }
    return c;
  }).filter(c => {
    if (!validProjectIds.has(c.projectId)) {
      console.warn(`[数据清理] 章节 [${c.title}] 属于不存在项目 [${c.projectId}]，已被清除。`);
      totalRemoved++;
      return false;
    }
    return true;
  });

  // 3. plans
  const plansRaw = localStorage.getItem('studio-plans');
  let chapterPlans: ChapterPlan[] = [];
  try { chapterPlans = plansRaw ? JSON.parse(plansRaw) : []; } catch (e) { console.error(e); }
  const cleanedPlans = chapterPlans.map(cp => {
    if (!cp.projectId) {
      console.warn(`[数据修复] 章节计划 [${cp.title}] 缺少 projectId，已自动链接至活跃项目: ${activeProjectId}`);
      totalRepaired++;
      return { ...cp, projectId: activeProjectId };
    }
    return cp;
  }).filter(cp => {
    if (!validProjectIds.has(cp.projectId)) {
      console.warn(`[数据清理] 章节计划 [${cp.title}] 属于不存在项目 [${cp.projectId}]，已被清除。`);
      totalRemoved++;
      return false;
    }
    return true;
  });

  // 4. events
  const eventsRaw = localStorage.getItem('studio-events');
  let projectEvents: ProjectEvent[] = [];
  try { projectEvents = eventsRaw ? JSON.parse(eventsRaw) : []; } catch (e) { console.error(e); }
  const cleanedEvents = projectEvents.map(e => {
    if (!e.projectId) {
      console.warn(`[数据修复] 事件 [${e.title}] 缺少 projectId，已自动链接至活跃项目: ${activeProjectId}`);
      totalRepaired++;
      return { ...e, projectId: activeProjectId };
    }
    return e;
  }).filter(e => {
    if (!validProjectIds.has(e.projectId)) {
      console.warn(`[数据清理] 事件 [${e.title}] 属于不存在项目 [${e.projectId}]，已被清除。`);
      totalRemoved++;
      return false;
    }
    return true;
  });

  // 5. timeline
  const timelineRaw = localStorage.getItem('studio-timeline');
  let timeline: TimelineNode[] = [];
  try { timeline = timelineRaw ? JSON.parse(timelineRaw) : []; } catch (e) { console.error(e); }
  const cleanedTimeline = timeline.map(t => {
    if (!t.projectId) {
      console.warn(`[数据修复] 时间线节点 [${t.event}] 缺少 projectId，已自动链接至活跃项目: ${activeProjectId}`);
      totalRepaired++;
      return { ...t, projectId: activeProjectId };
    }
    return t;
  }).filter(t => {
    if (!validProjectIds.has(t.projectId)) {
      console.warn(`[数据清理] 时间线节点 [${t.event}] 属于不存在项目 [${t.projectId}]，已被清除。`);
      totalRemoved++;
      return false;
    }
    return true;
  });

  // 6. continuityFacts
  const factsRaw = localStorage.getItem('studio-facts');
  let continuityFacts: ContinuityFact[] = [];
  try { continuityFacts = factsRaw ? JSON.parse(factsRaw) : []; } catch (e) { console.error(e); }
  const cleanedFacts = continuityFacts.map(f => {
    if (!f.projectId) {
      console.warn(`[数据修复] 连续性事实 [${f.name}] 缺少 projectId，已自动链接至活跃项目: ${activeProjectId}`);
      totalRepaired++;
      return { ...f, projectId: activeProjectId };
    }
    return f;
  }).filter(f => {
    if (!validProjectIds.has(f.projectId)) {
      console.warn(`[数据清理] 连续性事实 [${f.name}] 属于不存在项目 [${f.projectId}]，已被清除。`);
      totalRemoved++;
      return false;
    }
    return true;
  });

  // 7. snapshots
  const snapshotsRaw = localStorage.getItem('studio-snapshots');
  let chapterSnapshots: ChapterSnapshot[] = [];
  try { chapterSnapshots = snapshotsRaw ? JSON.parse(snapshotsRaw) : []; } catch (e) { console.error(e); }
  const validChapterIds = new Set(cleanedChapters.map(c => c.id));
  const cleanedSnapshots = chapterSnapshots.filter(snap => {
    if (!snap.chapterId || !validChapterIds.has(snap.chapterId)) {
      console.warn(`[数据清理] 孤立章节快照 [${snap.id}] 不属于任何有效章节，已被清除。`);
      totalRemoved++;
      return false;
    }
    return true;
  });

  // 将清理后的数据回写到 localStorage
  localStorage.setItem('studio-settings', JSON.stringify(cleanedSettings));
  localStorage.setItem('studio-chapters', JSON.stringify(cleanedChapters));
  localStorage.setItem('studio-plans', JSON.stringify(cleanedPlans));
  localStorage.setItem('studio-events', JSON.stringify(cleanedEvents));
  localStorage.setItem('studio-timeline', JSON.stringify(cleanedTimeline));
  localStorage.setItem('studio-facts', JSON.stringify(cleanedFacts));
  localStorage.setItem('studio-snapshots', JSON.stringify(cleanedSnapshots));

  console.log(`%c[项目切换安全引擎] 扫描完毕！共清除 ${totalRemoved} 个关联数据碎片，修复了 ${totalRepaired} 个异常数据项。`, 'color: #238636; font-weight: bold;');

  return {
    settings: cleanedSettings,
    chapters: cleanedChapters,
    chapterPlans: cleanedPlans,
    projectEvents: cleanedEvents,
    timeline: cleanedTimeline,
    continuityFacts: cleanedFacts,
    chapterSnapshots: cleanedSnapshots
  };
}
