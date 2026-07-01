import { Project, Chapter, Setting, Task, TimelineNode, InspirationCard } from '../types';

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    name: '星海旅人',
    genre: '科幻',
    tags: ['太空歌剧', '文明发展', '群像'],
    description: '在遥远的未来，人类已经迈向星辰大海。联合地球政府与多方势力在星际间博弈，古老文明的遗迹，AI的崛起，以及未知的威胁，正逐渐揭开宇宙深处的真相……一群来自不同背景的英雄，被命运所指引，踏上改变文明命运的旅程。',
    status: 'In Progress',
    wordCount: 86732,
    targetWordCount: 300000,
    progress: 28,
    lastUpdated: '2025-05-24 21:30',
    targetDate: '2025-11-15',
    language: '中文',
    pov: '多视角',
    tense: '过去时',
    notes: '一部跨越星海的史诗。'
  },
  {
    id: 'proj-2',
    name: '长安风雨录',
    genre: '历史',
    tags: ['权谋', '断案', '群像'],
    description: '盛唐之下，暗流涌动。一个神秘的古琴案扯出朝廷重臣、外戚势力与地方藩镇之间的明争暗斗。主角李羽，一个落魄世家子弟，意外卷入其中，凭借聪慧的头脑在风雨长安中破开迷雾。',
    status: 'In Progress',
    wordCount: 45621,
    targetWordCount: 250000,
    progress: 18,
    lastUpdated: '2025-05-24 18:42',
    targetDate: '2025-12-01',
    language: '中文',
    pov: '第三人称',
    tense: '过去时',
    notes: '细节需考究唐朝律法。'
  },
  {
    id: 'proj-3',
    name: '深渊回响',
    genre: '悬疑',
    tags: ['惊悚', '克苏鲁', '脑洞'],
    description: '临海小镇频繁发生渔民失踪案件。精神科医生林默在治疗一名自称听到“深渊低语”的病人后，自己也开始遭遇离奇的幻觉。随着调查深入，一个隐藏在深海之下的古老信仰露出狰狞一角。',
    status: 'In Progress',
    wordCount: 112003,
    targetWordCount: 200000,
    progress: 56,
    lastUpdated: '2025-05-23 14:11',
    targetDate: '2025-09-30',
    language: '中文',
    pov: '第一人称',
    tense: '现在时',
    notes: '着重心理惊悚氛围的营造。'
  },
  {
    id: 'proj-4',
    name: '白夜之歌',
    genre: '都市',
    tags: ['言情', '商战', '治愈'],
    description: '两个在黑夜中独行的人意外相遇。一个是背负家族秘密的冷酷总裁，一个是身处逆境却依然乐观的独立插画师。他们在激烈的商海对抗与人生低谷中相互依偎、相互救赎。',
    status: 'Concept',
    wordCount: 12501,
    targetWordCount: 150000,
    progress: 8,
    lastUpdated: '2025-05-20 09:33',
    targetDate: '2026-02-14',
    language: '中文',
    pov: '双视角',
    tense: '现在时',
    notes: '节奏要温和舒缓，情感层层递进。'
  },
  {
    id: 'proj-5',
    name: '旧日之门',
    genre: '奇幻',
    tags: ['冒险', '西幻', '救世'],
    description: '封印了千年的魔王再次蠢蠢欲动，世界边界的“旧日之门”开始出现裂缝。年轻的守门人后裔艾伦，带着一把生锈的重剑与一本无字天书，踏上了寻找上古六大元素符文的宿命之旅。',
    status: 'Completed',
    wordCount: 201556,
    targetWordCount: 200000,
    progress: 100,
    lastUpdated: '2025-05-18 16:20',
    targetDate: '2025-05-18',
    language: '中文',
    pov: '第三人称限知',
    tense: '过去时',
    notes: '已完结，准备进行第二轮精修。'
  }
];

export const INITIAL_CHAPTERS: Chapter[] = [
  {
    id: 'chap-1',
    projectId: 'proj-1',
    number: 1,
    title: '序章：夜的开端',
    status: 'Completed',
    wordCount: 3512,
    content: '冰冷的水滴从顶部的管道滴落，砸在积水的地面，发出单调的回响。林野紧了紧肩上的背包，借着头灯微弱的光，扫视着这条狭窄的排水通道。空气中弥漫着铁锈、霉菌和某种腐烂的味道。\n\n前方十米处，石壁上有一道被撕裂的划痕，深深嵌入墙体，像是某种巨爪留下的印记。\n\n“小心。”身后的苏珊压低声音提醒。\n\n林野点了点头，举手示意暂停。远处似乎传来水流以外的轻微声响。他们已经在这片地下区域搜索了两个小时，依旧没有找到失联小队的踪迹。就在这时，头灯的光束扫过右侧的管道口——那里有一块金属盖板，边缘被撬开，露出黑暗的洞口。林野蹲下身，靠近观察。',
    pov: '林野',
    setting: '碎星城 地下排水系统',
    objective: '寻找失联的勘探小队',
    conflict: '地下辐射生物的潜伏威胁',
    pivot: '发现巨爪划痕与撬开的管道盖板',
    climax: '听到管道深处的异常呼救声',
    emotionalTone: '紧张 压抑',
    tags: ['地下城', '探索', '伏笔']
  },
  {
    id: 'chap-2',
    projectId: 'proj-1',
    number: 2,
    title: '第一章：遥远的信标',
    status: 'Completed',
    wordCount: 4823,
    content: '联合地球政府（UEG）的星际穿梭机在虚空中划出一道亮白色的弧线。林野静静地坐在靠窗的位置，舷窗外，碎星城的庞大轮廓正在慢慢缩小，最后化作无垠星海中一颗闪烁的蓝紫色尘埃。\n\n“我们收到了紧急信标信号。”苏珊在控制台前操作着，脸色凝重。屏幕上，一串跳动的红色频率波段正在不断增强。“信号源来自于已经废弃的阿瓦隆-4号哨所。”\n\n“阿瓦隆-4号？”林野皱起眉头。那是一颗在十年前因为矿难而被彻底封锁的死星，地表环境极其恶劣，重力是地球的三倍，且充斥着狂暴的等离子风暴。怎么可能会有活人的信标信号？\n\n“信号非常古老，但确实是联合政府第一代开拓队专用的密语。”苏珊将信号翻译出来，只有简短的四个字：【星门已启】。',
    pov: '林野',
    setting: '联合政府星际穿梭机 驾驶舱',
    objective: '破译阿瓦隆-4号的未知求救信号',
    conflict: '废弃死星阿瓦隆-4号的未知危险与气象封锁',
    pivot: '解码出极其古老的开拓队密语',
    climax: '穿梭机遭遇突如其来的等离子流冲击，强行降落',
    emotionalTone: '悬疑 惊险',
    tags: ['星际航行', '废弃哨所', '古老密语']
  },
  {
    id: 'chap-3',
    projectId: 'proj-1',
    number: 3,
    title: '第二章：风暴之上',
    status: 'Completed',
    wordCount: 5102,
    content: '阿瓦隆-4号的地表是一片暗红色的荒漠。肆虐的沙暴夹杂着带电的矿物微粒，疯狂地撞击着勘探队员的重型防护服。每走一步，都像是拖着百斤巨石。\n\n“林野，我们的氧气只能支撑四十分钟！”苏珊的声音在无线电里因电磁干扰而充满沙沙的杂音。\n\n“跟紧我，避雷针显示前方有一处峡谷，可以提供掩护。”林野大声喊道。他的雷达地图上，红色的危险区域正如同潮水般蔓延。突然，一阵巨大的闪电在不远处劈落，狂暴的能量将地面轰出一个焦黑的深坑。\n\n就在闪电亮起的瞬间，林野看到了。在峡谷的入口处，一座巨大的半球形人造建筑废墟正静静地矗立在风暴之中。那不是阿瓦隆矿业的建筑，其流畅的黑色外壳和发光的复杂几何纹路表明，它属于一个早于人类文明数十万年的未知种族。',
    pov: '林野',
    setting: '阿瓦隆-4号 地表风暴区',
    objective: '在风暴中寻找到安全避难所',
    conflict: '极端的重力与闪电风暴，以及防护服能源泄漏',
    pivot: '风暴中雷击暴露上古先驱者遗迹的入口',
    climax: '大门在他们抵达前的最后一秒轰然闭合，主角利用黑进系统强行开启',
    emotionalTone: '震撼 绝望中求生',
    tags: ['超古代遗迹', '恶劣环境', '科技解谜']
  },
  {
    id: 'chap-4',
    projectId: 'proj-1',
    number: 4,
    title: '第三章：幸存者营地',
    status: 'Draft',
    wordCount: 4398,
    content: '遗迹内部出奇地安静，狂风和雷暴被隔绝在厚重的黑色墙体之外。淡蓝色的微光顺着墙壁上的几何凹槽缓缓流动，给这个巨大的空间披上了一层神秘的轻纱。\n\n“这里的空气成分居然可以直接呼吸。”苏珊脱下沉重的头盔，深吸了一口气，脸上满是不可思议，“而且，这里的重力是标准的1G，超古代文明的重力补偿器还在工作！”\n\n林野端着手枪，警惕地观察着四周。地面上散落着一些人类的物品：破损的便携式睡袋、空罐头，以及几具残破的无人机残骸。这里的标志显示是三年前失踪的“星火号”科考队的设备。\n\n“有人吗？”苏珊试探着喊了一声。\n\n空旷的走廊里回荡着她的声音。林野突然看到地面的灰尘上有新鲜的脚印，延伸至大厅中央的控制台。在那里，一盏微弱的绿色工作灯正一闪一闪地发着光。',
    pov: '林野',
    setting: '超古代遗迹 核心大厅',
    objective: '搜寻星火号科考队的幸存者',
    conflict: '对未知古代遗迹防卫机制的恐惧与潜在幸存者的戒备',
    pivot: '发现地面的新鲜人类脚印',
    climax: '在阴暗的角落里，一个衣衫褴褛、眼神惊恐的青年用激光枪指向了他们',
    emotionalTone: '戒备 惊喜',
    tags: ['幸存者', '超古代科技', '对峙']
  },
  {
    id: 'chap-5',
    projectId: 'proj-1',
    number: 5,
    title: '第四章：夜袭',
    status: 'Draft',
    wordCount: 5863,
    content: '青年自称叫阿修，是星火号科考队的唯一幸存者。他紧紧抱着一本日记，声音颤抖地告诉林野和苏珊：“不要动这里的任何发光晶体，那些不是能源，它们是……‘猎犬’的茧。”\n\n“猎犬？”林野心中一凛。\n\n阿修还没来得及解释，整座遗迹突然剧烈震颤起来。头顶的淡蓝色光流瞬间转为刺眼的猩红色。走廊两旁的黑色墙壁发出低沉的金属摩擦声，裂开无数道缝隙。缝隙中，一颗颗原本晶莹剔透的晶体开始破裂，露出里面如同水银般流动的液态金属生物。\n\n这些生物没有固定的形态，它们感知到人类的体温，瞬间凝聚出锋利的肢刃，发出刺耳的电磁咆哮，向着三人疯狂扑来！\n\n“跑！”林野大吼，一枪击碎了最前方一只水银生物的内核，但更多的生物正从墙体中汹涌而出。',
    pov: '林野',
    setting: '先驱者遗迹 红色警戒走廊',
    objective: '保护阿修并撤离到遗迹的安全舱段',
    conflict: '液态金属防御系统（“猎犬”）的苏醒和围攻',
    pivot: '探测到水银生物的弱点是其核心处的能量核心',
    climax: '在狭窄的闸门前，林野孤身断后，用手雷炸塌通道阻挡猎犬群',
    emotionalTone: '极度紧张 惨烈',
    tags: ['动作冒险', '液态生物', '舍身保护']
  },
  {
    id: 'chap-6',
    projectId: 'proj-1',
    number: 6,
    title: '第五章：真相的碎片',
    status: 'RevisionNeeded',
    wordCount: 6112,
    content: '通过炸毁通道，三人暂时甩开了“猎犬”的追击，来到了一处类似于主控室的舱段。这里的中央树立着一根高达十米的巨型晶体柱，里面有一团耀眼的金光在缓缓舒张，宛如跳动的心脏。\n\n“这就是阿瓦隆的秘密。”阿修惨笑着，指着那根晶体柱，“阿瓦隆-4号根本不是因为矿难被封锁的。联合政府在这里挖出了这根‘星神之源’。它能够提供近乎无限的能源，甚至能开启通往另一个维度的‘星门’。”\n\n“但是，”阿修的眼神里充满了恐惧，“开启它的代价是，唤醒更深处的‘观测者’。联合政府为了掩盖实验失败、整个殖民地被吞噬的真相，才制造了矿难的假象，将整颗星球从星图上抹去。”\n\n苏珊震惊得捂住了嘴。林野走近晶体柱，当他的手放在晶体表面时，脑海里突然炸开一幅幅破碎的画面：无数星辰在毁灭，一个由机械与光芒构成的庞大阴影正跨越虚空而来……',
    pov: '林野 (限知)',
    setting: '遗迹主控舱段 星神殿',
    objective: '获取星门控制权并探明政府封锁阿瓦隆的真正原因',
    conflict: '对宇宙终极真相的认知冲击与防卫核心的自我保护意识',
    pivot: '触摸星神之源引发精神共鸣，获得超维视觉',
    climax: '林野看到未来地球被庞大阴影吞噬的景象，精神几近崩溃',
    emotionalTone: '震撼 恐惧 宿命感',
    tags: ['世界观真相', '超维度意识', '危机伏笔']
  }
];

export const INITIAL_SETTINGS: Setting[] = [
  {
    id: 'set-1',
    projectId: 'proj-1',
    title: '世界本源：星核与虚空',
    category: 'worldview',
    draftContent: '宇宙由“星核”与“虚空”两大本源构成。星核诞生秩序与规则，虚空孕育混沌与可能。两者在无尽的对峙与共生中，塑造了现今的多元世界。',
    formalContent: '宇宙起源于一次未知的“共鸣”，分化出“星核”（秩序与物质）与“虚空之海”（精神与可能性）三大本源。三者相互牵制，构成了多层次的现实。在星核密集的星区，物理法则极其严密稳定，而靠近虚空边界的星区，物理法则变得模糊甚至可由意识扭曲。',
    lastUpdated: '2025-05-20 12:30'
  },
  {
    id: 'set-2',
    projectId: 'proj-1',
    title: '主角：林野',
    category: 'character',
    draftContent: '林野，前UEG特种侦察兵，性格冷静孤僻。在一次废墟探险中感染了“虚空结晶”，获得了能短暂感知高维波动的能力。',
    formalContent: '林野（27岁），前联合地球政府（UEG）第七特种探险队王牌侦察员。因不愿参与掩盖“阿瓦隆惨剧”而被强制除役，成为一名星际游侠。在地下碎星城探险时被上古晶体侵蚀，其右手和右眼部分细胞“高维化”，能看到常人无法察觉的高维度电磁波动和空间缝隙，副作用是会遭受高维低语污染。性格外冷内热，重情重义，对政府充满警惕。',
    lastUpdated: '2025-05-24 10:15'
  },
  {
    id: 'set-3',
    projectId: 'proj-1',
    title: '反派阶梯：联合地球政府内部激进派',
    category: 'villain',
    draftContent: 'UEG内部的“复兴会”，试图通过启动星神之源来掌控银河系。',
    formalContent: 'UEG高层秘密组织“深空复兴会”（Ascendancy Group），由凯恩议员领导。他们坚信太阳系资源即将枯竭，人类唯一的生路是强行开启阿瓦隆遗迹中的“星门”，跃迁至高维度星区。他们将人命视为统计数字，不惜用整颗行星作为试验能源，在全银河搜捕“感染高维结晶”的适格者作为星门钥匙。',
    lastUpdated: '2025-05-22 16:45'
  },
  {
    id: 'set-4',
    projectId: 'proj-1',
    title: '硬事实：星门跃迁守则',
    category: 'rules',
    draftContent: '跃迁时必须穿防护服，否则会被虚空风暴撕裂。',
    formalContent: '【星际跃迁三大定律】\n1. 质量守恒补偿：每次飞船跃迁都会导致出发点与目的地之间的空间引力红移，必须提前计算引力波扰动，否则会引起小行星轨道偏离。\n2. 精神阈值限制：没有注射“稳定剂”的智慧生命在通过高维星门时，有73%的概率遭遇“意识剥离”，产生永久性精神分裂。\n3. 物质排异性：禁止携带任何活跃有机体（如未加工的植物种子）进行星门跳跃，否则会导致高维能量诱发恶性基因畸变。',
    lastUpdated: '2025-05-23 11:20'
  }
];

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    content: '完成《星海旅人》第六章：真相的碎片精修',
    priority: 'high',
    completed: false
  },
  {
    id: 'task-2',
    content: '设定完善：星际联盟背景资料',
    priority: 'medium',
    completed: false
  },
  {
    id: 'task-3',
    content: '更新角色：林野高维污染的具体副作用描述',
    priority: 'medium',
    completed: false
  },
  {
    id: 'task-4',
    content: '资料整理：收集量子物理和高维膜理论的相关科普资料',
    priority: 'low',
    completed: false
  },
  {
    id: 'task-5',
    content: '每日写作目标：完成2000字创作',
    priority: 'high',
    completed: true
  }
];

export const INITIAL_TIMELINE: TimelineNode[] = [
  {
    id: 'node-1',
    projectId: 'proj-1',
    day: '第1天',
    event: '林野抵达阿瓦隆-4号，调查勘探小队失联线索',
    pov: '林野',
    tension: 3,
    notes: '建立偏远废弃星球荒凉、压抑的基调。'
  },
  {
    id: 'node-2',
    projectId: 'proj-1',
    day: '第2天',
    event: '穿梭机遭遇风暴迫降，被迫寻找地下遗迹入口',
    pov: '林野',
    tension: 4,
    notes: '危机升级，自然灾害逼迫。'
  },
  {
    id: 'node-3',
    projectId: 'proj-1',
    day: '第3天',
    event: '遭遇水银防御生物“猎犬”，逃入核心舱段',
    pov: '林野',
    tension: 5,
    notes: '第一波动作大戏，展现遗迹防御机制的残暴。'
  },
  {
    id: 'node-4',
    projectId: 'proj-1',
    day: '第5天',
    event: '遇到幸存者阿修，得知十年前矿难的惊天真相',
    pov: '苏珊',
    tension: 4,
    notes: '世界观信息揭露，悬疑核心解开。'
  },
  {
    id: 'node-5',
    projectId: 'proj-1',
    day: '第7天',
    event: '主角林野触摸星神之源，获得超维视觉并预见未来毁灭',
    pov: '林野',
    tension: 5,
    notes: '全书第一卷大高潮，林野感染高维毒素，埋下宿命主线。'
  }
];

// Helper to interact with LocalStorage
export const getStoredData = <T>(key: string, initialData: T): T => {
  if (typeof window === 'undefined') return initialData;
  const stored = localStorage.getItem(key);
  if (stored) {
    try {
      return JSON.parse(stored) as T;
    } catch (e) {
      console.error('Error parsing stored data for key:', key, e);
    }
  }
  return initialData;
};

export const setStoredData = <T>(key: string, data: T): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data));
  }
};

import { ModelConfig, ProjectEvent, ChapterPlan, ContinuityFact, ChapterSnapshot } from '../types';

export const INITIAL_MODEL_CONFIGS: ModelConfig[] = [
  {
    id: 'model-gemini',
    name: 'Gemini 3.5 Flash (系统推荐)',
    provider: 'Gemini',
    model: 'gemini-3.5-flash',
    apiKey: 'DEFAULT_ENV_KEY',
    tags: ['写作', '审稿', '规划', '重写', '拆书']
  },
  {
    id: 'model-gpt4o',
    name: 'OpenAI GPT-4o (高保真大模型)',
    provider: 'OpenAI',
    model: 'gpt-4o',
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    tags: ['写作', '重写']
  },
  {
    id: 'model-claude',
    name: 'Claude 3.5 Sonnet (深度审稿推荐)',
    provider: 'Claude',
    model: 'claude-3-5-sonnet',
    apiKey: '',
    tags: ['审稿']
  }
];

export const INITIAL_PROJECT_EVENTS: ProjectEvent[] = [
  {
    id: 'event-1',
    projectId: 'proj-1',
    timestamp: '2026-06-29 10:00',
    type: 'create',
    title: '初始化小说项目《星海旅人》',
    details: '创建项目并初始化项目圣经、全书大纲、100章目录和20章细纲草稿。'
  },
  {
    id: 'event-2',
    projectId: 'proj-1',
    timestamp: '2026-06-29 14:35',
    type: 'generate',
    title: '批量生成章节草稿第1-3章',
    details: '使用 Gemini 3.5 Flash 默认模型根据分章细纲完成初稿生成，数据已保存进入草稿。'
  },
  {
    id: 'event-3',
    projectId: 'proj-1',
    timestamp: '2026-06-29 15:10',
    type: 'review',
    title: '批量多Agent审稿第1-3章完成',
    details: '12个Agent审查了第1、2、3章。第1、2、3章判定为reviewed，通过门禁。'
  },
  {
    id: 'event-4',
    projectId: 'proj-1',
    timestamp: '2026-06-30 09:20',
    type: 'submit',
    title: '第1章、第2章、第3章原子提交为Accepted正式版',
    details: '通过两阶段原子提交：1. 抽取连续性事实与剧情进度候选；2. 一次性写入Accepted正式库、连续性账本、更新剧情进度，事件状态正常。'
  }
];

export const INITIAL_CHAPTER_PLANS: ChapterPlan[] = [
  {
    id: 'plan-1',
    projectId: 'proj-1',
    chapterNum: 1,
    title: '序章：夜的开端',
    functionDesc: '引入主角与地下世界背景，揭开古文明探索主线。',
    mustDo: '林野发现失联小队的踪迹，并触发上古机械异动。',
    target: '交代林野侦察兵背景，确立悬疑感。',
    obstacles: '地下管道的毒性辐射与塌方。',
    action: '林野利用右眼的高维微光视觉黑进废弃管道。',
    result: '林野成功找到失联队员留下的撬开盖板。',
    hook: '管道深处传来微弱的惨叫声。',
    status: 'accepted'
  },
  {
    id: 'plan-2',
    projectId: 'proj-1',
    chapterNum: 2,
    title: '第一章：遥远的信标',
    functionDesc: '过渡章节，转场到宇宙高维阿瓦隆星球。',
    mustDo: '林野和苏珊收到十年前开拓队的紧急信号。',
    target: '引出阿瓦隆-4号死星设定。',
    obstacles: '超强电磁等离子沙尘暴，信号被高度污染。',
    action: '林野使用自制波段过滤器强行解析出古老开拓队密文。',
    result: '解析出“星门已启”四字，星际航线确定。',
    hook: '飞船刚进入阿瓦隆重力井，防护引擎被风暴击穿！',
    status: 'accepted'
  },
  {
    id: 'plan-3',
    projectId: 'proj-1',
    chapterNum: 3,
    title: '第二章：风暴之上',
    functionDesc: '落难荒星，探索古代巨遗迹。',
    mustDo: '防护服泄露，林野带苏珊冲进古代避难所。',
    target: '展现阿瓦隆恶劣的重力和上古遗迹外观。',
    obstacles: '狂暴雷击与仅剩10%的氧气存量。',
    action: '林野扛着昏迷的苏珊，在被雷击暴露的石缝中攀爬。',
    result: '惊险进入遗迹，重力补偿器起作用，两人获救。',
    hook: '大门在身后彻底闭锁，四周墙壁亮起猩红的光流。',
    status: 'accepted'
  },
  {
    id: 'plan-4',
    projectId: 'proj-1',
    chapterNum: 4,
    title: '第三章：幸存者营地',
    functionDesc: '建立营地防线，引入第三角色阿修。',
    mustDo: '发现脚印并收容星火号唯一幸存者阿修。',
    target: '揭示星火号探险队在遗迹中的生存惨状。',
    obstacles: '阿修极度精神错乱并具有高度防备心。',
    action: '林野放下枪，展现失联搜救信标，获得信任。',
    result: '阿修崩溃痛哭并交出探险日记。',
    hook: '阿修大喊：“千万不要碰发光的晶体，那是猎犬！”',
    status: 'draft'
  },
  {
    id: 'plan-5',
    projectId: 'proj-1',
    chapterNum: 5,
    title: '第四章：夜袭击',
    functionDesc: '遭遇猎犬围攻，第一场动作高潮。',
    mustDo: '遭遇液态金属“猎犬”围剿，林野断后。',
    target: '展现猎犬可塑形、不死的液态金属特性。',
    obstacles: '成千上万条从墙体孵化出的液态刃犬。',
    action: '林野扔出手雷，引爆电磁核心阀门阻断通道。',
    result: '林野右手被液态金属轻微刮伤，众人逃进主舱。',
    hook: '被刮伤的伤口处，皮肤下有金属液体在诡异地流转。',
    status: 'draft'
  },
  {
    id: 'plan-6',
    projectId: 'proj-1',
    chapterNum: 6,
    title: '第五章：真相的碎片',
    functionDesc: '重大真相反转，确立第一卷高潮。',
    mustDo: '触摸星神之源，引发高维精神共鸣并感染污染。',
    target: '展示世界观，点出太阳系面临的危机和政府阴谋。',
    obstacles: '防卫晶体高电压，精神力面临撕裂风险。',
    action: '林野强行触碰晶体，精神硬核接入，接收高维记忆。',
    result: '看见虚空之海和庞大阴影毁灭地球的景象。',
    hook: '林野右眼高维化染成金色，虚空低语在耳边狂啸。',
    status: 'draft'
  }
];

export const INITIAL_CONTINUITY_FACTS: ContinuityFact[] = [
  {
    id: 'fact-1',
    projectId: 'proj-1',
    category: 'character_status',
    name: '林野的年龄/境界',
    value: '27岁 / 凡人状态（右手右眼有轻度高维化晶体）',
    description: '林野的生理年龄与感染特征。',
    status: 'active',
    lastUpdated: '2026-06-30 08:00'
  },
  {
    id: 'fact-2',
    projectId: 'proj-1',
    category: 'location',
    name: '林野的位置',
    value: '阿瓦隆-4号星，古代先驱者遗迹星神殿',
    description: '当前所处的宇宙坐标。',
    status: 'active',
    lastUpdated: '2026-06-30 08:05'
  },
  {
    id: 'fact-3',
    projectId: 'proj-1',
    category: 'items',
    name: '星火号探险日记',
    value: '在林野背包中，记录了超古代晶体和猎犬的防范事项。',
    description: '第4章中阿修转交。',
    status: 'active',
    lastUpdated: '2026-06-30 08:10'
  }
];

export const INITIAL_CHAPTER_SNAPSHOTS: ChapterSnapshot[] = [
  {
    id: 'snap-1',
    chapterId: 'chap-6',
    timestamp: '2026-06-30 00:15',
    content: '林野来到晶体柱前，那金光微弱得快要熄灭。他伸出手想要去触碰，苏珊大叫：“别碰它！”但林野已经触及了它。一刹那，无尽的光冲进脑海，他晕了过去。',
    title: '第五章：真相的碎片 (快照版)',
    wordCount: 81
  }
];
