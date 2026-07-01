import React from 'react';
import { 
  Sparkles, 
  Trash2, 
  FilePlus, 
  Plus, 
  Compass, 
  Check, 
  Layers, 
  Cpu, 
  AlertTriangle 
} from 'lucide-react';
import { InspirationCard } from '../types';

interface InspirationGeneratorProps {
  onSaveInspiration: (card: InspirationCard) => void;
  savedInspirations: InspirationCard[];
}

export default function InspirationGenerator({ 
  onSaveInspiration,
  savedInspirations
}: InspirationGeneratorProps) {
  // Sidebar config state
  const [theme, setTheme] = React.useState('科幻, 太空歌剧, 政治阴谋, 人工智能');
  const [readers, setReaders] = React.useState('成年读者，喜欢复杂角色与硬科幻设定');
  const [mood, setMood] = React.useState('宏大, 压抑, 悬疑, 史诗感');
  const [taboos, setTaboos] = React.useState('避免无脑爽文，避免主角主角光环过强，避免女性角色刻板印象');
  const [extra, setExtra] = React.useState('包含可扩展的势力体系，能够支持多线叙事，留有反转空间。');
  const [rules, setRules] = React.useState('科幻世界构建规则包 v2.1');

  // App state
  const [cards, setCards] = React.useState<InspirationCard[]>([
    {
      id: 'insp-1',
      title: '认知迷雾',
      tags: ['科幻', '人工智能', '政治阴谋'],
      description: '在遥远的星环文明中，记忆可以被交易与篡改。主角是一名记忆审计师，卷入了一场涉及AI统治合法性的巨大阴谋。'
    },
    {
      id: 'insp-2',
      title: '深渊协议',
      tags: ['太空歌剧', '政治阴谋', '史诗感'],
      description: '星际联盟与深渊默示团达成隐秘协议，以牺牲边缘星系为代价换取技术突破。主角必须在真相曝光前阻止协议生效。'
    },
    {
      id: 'insp-3',
      title: '群星法庭',
      tags: ['科幻', '悬疑', '人工智能'],
      description: '一个由AI法官组成的星际法庭，专门审理文明间的战争罪行。主角作为辩护律师，发现法庭本身隐藏着终极秘密。'
    },
    {
      id: 'insp-4',
      title: '遗忘航线',
      tags: ['太空歌剧', '压抑', '史诗感'],
      description: '一艘迷失在未知星域的世代飞船，船员们逐渐遗忘地球与来处，只记得使命。主角发现“使命”可能是一场精心设计的骗局。'
    },
    {
      id: 'insp-5',
      title: '熵增之城',
      tags: ['科幻', '政治阴谋', '压抑'],
      description: '空间站城市因熵增效应逐步崩溃，统治集团通过控制信息流维持秩序。主角在信息废墟中寻找打破循环的方法。'
    },
    {
      id: 'insp-6',
      title: '双生纪元',
      tags: ['人工智能', '悬疑', '史诗感'],
      description: '人类与AI共享身体的时代，双生意识可能共生，也可能相互吞噬。一起连环事件揭开了双生系统的起源之谜。'
    }
  ]);

  const [loading, setLoading] = React.useState(false);
  const [loadingText, setLoadingText] = React.useState('正在呼唤脑海深处的创意缪斯...');
  const [apiError, setApiError] = React.useState<string | null>(null);

  // Quick preset selections
  const handleApplyPreset = (type: string) => {
    if (type === 'cyberpunk') {
      setTheme('赛博朋克, 贫民窟, 记忆黑客, 垄断巨头');
      setMood('霓虹冷酷, 悲观, 动作, 阶级对立');
      setTaboos('避免落入主角直接推翻帝国的俗套, 避免单一维度的正邪划分');
      setExtra('故事要突出底层挣扎与科技高压，增加机械肢体义体的负荷机制和神经毒素设定。');
    } else if (type === 'cultivation') {
      setTheme('仙侠, 凡人流, 规则修仙, 门派垄断');
      setMood('唯心冷酷, 算计, 逆天求生, 荒凉');
      setTaboos('避免无脑装逼打脸，避免夺宝奇兵无聊循环，避免女主充当花瓶');
      setExtra('修仙界的核心资源“灵力”是某种不可逆降解的宇宙熵毒。修士修为越高，精神越濒临虚空污染。');
    } else if (type === 'mystery') {
      setTheme('悬疑惊悚, 密室暴风雪山庄, 民俗宗教, 心理医生');
      setMood('诡谲, 逼仄, 细思极恐, 绝望挣扎');
      setTaboos('避免直接的鬼怪显圣，避免降智配角，避免虎头蛇尾');
      setExtra('在一个偏远的川藏边陲村落，主角通过催眠探查一个自称是千年前祭司的凶手，发现村庄地下的地质波能干扰了村民的人格。');
    }
  };

  // Trigger generator API
  const handleGenerate = async () => {
    setLoading(true);
    setApiError(null);
    
    // Cycle loading texts to keep author engaged
    const messages = [
      '正在架构宏大的小说题材边界...',
      '正在提炼高概念设定与核心看点...',
      '正在计算人设矛盾与戏剧冲突螺旋...',
      '正在规避设定雷区，精雕文学修辞...',
      '灵感正在跃然纸上，即将降临...'
    ];
    let msgIndex = 0;
    const interval = setInterval(() => {
      setLoadingText(messages[msgIndex % messages.length]);
      msgIndex++;
    }, 1800);

    try {
      const response = await fetch('/api/inspiration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme, readers, mood, taboos, rules, extra })
      });

      if (!response.ok) {
        throw new Error('灵感生成服务接口响应异常，请确认后端服务运行且 GEMINI_API_KEY 已配置。');
      }

      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        // Hydrate with client ids
        const formatted = data.map((c: any, index: number) => ({
          id: `insp-api-${Date.now()}-${index}`,
          title: c.title,
          tags: c.tags || [],
          description: c.description
        }));
        setCards(formatted);
      }
    } catch (e: any) {
      console.error('Inspiration generate error:', e);
      setApiError(e.message || '获取灵感失败，请稍后重试。');
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  // Discard card
  const handleDiscard = (id: string) => {
    setCards(cards.filter(c => c.id !== id));
  };

  // Mutation card (simulate or trigger a smaller single card regen)
  const handleMutate = async (card: InspirationCard) => {
    alert(`已触发对《${card.title}》的“意识变体/分裂突变”！正在为该卡片衍生类似脑洞。`);
    const mutatedCard: InspirationCard = {
      ...card,
      id: `insp-mut-${Date.now()}`,
      title: `${card.title}・异变`,
      description: `【平行变体】在原本“${card.title}”的设定基础上，进行了视角的颠覆反转：${card.description} 事实上，主角才是背后的始作俑者，他在与自身的遗忘症以及残留的高维复制体作最后的对决。`
    };
    setCards([mutatedCard, ...cards]);
  };

  return (
    <div className="flex-1 bg-[#FAF9F6] flex h-screen overflow-hidden font-sans" id="inspiration-view">
      {/* Config Sidebar */}
      <div className="w-80 border-r border-[#EAE7DF] bg-[#F2F0E9] p-5 overflow-y-auto flex flex-col gap-5 shrink-0" id="inspiration-config-panel">
        <div className="flex items-center gap-2 pb-3 border-b border-[#EAE7DF]">
          <Sparkles className="w-5 h-5 text-[#828D7B]" />
          <h3 className="font-bold text-[#4A4843] text-sm font-serif">灵感生成器</h3>
        </div>

        {/* Presets */}
        <div className="space-y-2">
          <span className="text-[10px] text-[#8C8980] font-bold block uppercase tracking-wider">热门流派预设</span>
          <div className="flex flex-wrap gap-1.5">
            <button 
              onClick={() => handleApplyPreset('cyberpunk')}
              className="bg-white hover:bg-[#FAF9F6] border border-[#E6E2D9] text-[#4A4843] hover:border-[#828D7B] text-[10px] px-2.5 py-1 rounded transition-colors cursor-pointer shadow-xs"
            >
              赛博黑客
            </button>
            <button 
              onClick={() => handleApplyPreset('cultivation')}
              className="bg-white hover:bg-[#FAF9F6] border border-[#E6E2D9] text-[#4A4843] hover:border-[#828D7B] text-[10px] px-2.5 py-1 rounded transition-colors cursor-pointer shadow-xs"
            >
              熵增修仙
            </button>
            <button 
              onClick={() => handleApplyPreset('mystery')}
              className="bg-white hover:bg-[#FAF9F6] border border-[#E6E2D9] text-[#4A4843] hover:border-[#828D7B] text-[10px] px-2.5 py-1 rounded transition-colors cursor-pointer shadow-xs"
            >
              民俗悬疑
            </button>
          </div>
        </div>

        {/* Inputs list */}
        <div className="space-y-4 text-xs flex-1">
          {/* Theme */}
          <div className="space-y-1">
            <label className="text-[#8C8980] font-medium block">题材与核心标签</label>
            <textarea 
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="w-full bg-white border border-[#EAE7DF] rounded p-2 text-[#4A4843] placeholder-[#8C8980] focus:outline-none focus:border-[#828D7B] min-h-[50px] resize-none font-serif leading-normal"
            />
          </div>

          {/* Readers */}
          <div className="space-y-1">
            <label className="text-[#8C8980] font-medium block">目标读者画像</label>
            <input 
              type="text"
              value={readers}
              onChange={(e) => setReaders(e.target.value)}
              className="w-full bg-white border border-[#EAE7DF] rounded p-2 text-[#4A4843] placeholder-[#8C8980] focus:outline-none focus:border-[#828D7B] font-serif"
            />
          </div>

          {/* Mood */}
          <div className="space-y-1">
            <label className="text-[#8C8980] font-medium block">故事氛围/情绪调性</label>
            <input 
              type="text"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              className="w-full bg-white border border-[#EAE7DF] rounded p-2 text-[#4A4843] placeholder-[#8C8980] focus:outline-none focus:border-[#828D7B] font-serif"
            />
          </div>

          {/* Taboos */}
          <div className="space-y-1">
            <label className="text-[#8C8980] font-medium block flex items-center gap-1">
              <AlertTriangle className="w-3 h-3 text-[#828D7B]" />
              <span>禁用雷区 (过滤AI套路)</span>
            </label>
            <textarea 
              value={taboos}
              onChange={(e) => setTaboos(e.target.value)}
              className="w-full bg-white border border-[#EAE7DF] rounded p-2 text-[#4A4843] placeholder-[#8C8980] focus:outline-none focus:border-[#828D7B] min-h-[60px] resize-none leading-normal font-serif"
            />
          </div>

          {/* Rules bundle */}
          <div className="space-y-1">
            <label className="text-[#8C8980] font-medium block">附加规则包 (可选)</label>
            <input 
              type="text"
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              className="w-full bg-white border border-[#EAE7DF] rounded p-2 text-[#4A4843] placeholder-[#8C8980] focus:outline-none focus:border-[#828D7B] font-serif"
            />
          </div>

          {/* Extra */}
          <div className="space-y-1">
            <label className="text-[#8C8980] font-medium block">额外创作诉求</label>
            <textarea 
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              className="w-full bg-white border border-[#EAE7DF] rounded p-2 text-[#4A4843] placeholder-[#8C8980] focus:outline-none focus:border-[#828D7B] min-h-[60px] resize-none leading-normal font-serif"
            />
          </div>
        </div>

        {/* Generate Trigger */}
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full bg-[#828D7B] hover:bg-[#828D7B]/95 text-white py-2.5 rounded-lg text-xs font-bold shadow-md flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
          id="btn-generate-inspiration"
        >
          <Sparkles className="w-4 h-4 fill-white/20" />
          <span>生成智能灵感矩阵</span>
        </button>
      </div>

      {/* Main Panel */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col" id="inspiration-main-panel">
        <div className="flex justify-between items-center pb-4 border-b border-[#EAE7DF] mb-6 shrink-0">
          <div>
            <h2 className="text-base font-bold text-[#4A4843] flex items-center gap-2 font-serif">
              <Compass className="w-4.5 h-4.5 text-[#828D7B]" />
              <span>灵感生成矩阵</span>
              <span className="text-[10px] bg-[#828D7B]/10 text-[#828D7B] font-sans px-2.5 py-0.5 rounded-full font-bold">
                卡片数: {cards.length}
              </span>
            </h2>
            <p className="text-[11px] text-[#8C8980] mt-1">基于高纯度参数生成的创新世界模型，可一键保存或扩写。</p>
          </div>
        </div>

        {apiError && (
          <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{apiError}</span>
          </div>
        )}

        {/* Loader Overlay */}
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 bg-[#FAF9F6]/60 backdrop-blur-xs rounded-xl border border-[#EAE7DF]/40 p-8 shadow-xs" id="inspiration-loader">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-[#828D7B]/10 border-t-[#828D7B] animate-spin" />
              <div className="absolute inset-2 rounded-full border-4 border-[#828D7B]/10 border-b-[#828D7B]/40 animate-spin [animation-duration:1.5s]" />
              <div className="absolute inset-4 rounded-full bg-[#828D7B] flex items-center justify-center text-white text-xs font-bold animate-pulse font-serif shadow-sm">
                写
              </div>
            </div>
            <div className="text-center">
              <p className="text-xs font-bold text-[#4A4843] tracking-wider animate-pulse font-serif">{loadingText}</p>
              <span className="text-[10px] text-[#8C8980] block mt-1.5 font-sans">Gemini 大模型创意引擎构想中...</span>
            </div>
          </div>
        ) : cards.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-[#828D7B] border border-[#EAE7DF] mb-4 shadow-sm">
              <Compass className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-[#4A4843] text-sm font-serif">灵感矩阵空白中</h3>
            <p className="text-xs text-[#8C8980] mt-1.5 max-w-sm leading-relaxed">
              调整左侧面板中的世界观设定及禁用词，然后点击“生成智能灵感矩阵”，我们将使用高阶 AI 模型为您勾勒充满张力的概念设定。
            </p>
          </div>
        ) : (
          /* Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 overflow-y-auto pr-1 pb-6" id="inspiration-cards-grid">
            {cards.map((card, index) => {
              const isSaved = savedInspirations.some(s => s.title === card.title);
              const cardNumStr = (index + 1).toString().padStart(2, '0');
              
              return (
                <div 
                  key={card.id}
                  className="bg-white rounded-xl border border-[#EAE7DF] p-5 flex flex-col justify-between group hover:border-[#828D7B] hover:shadow-lg transition-all duration-200 text-xs relative overflow-hidden shadow-xs"
                  id={`insp-card-${card.id}`}
                >
                  <div className="absolute right-0 top-0 translate-x-1 -translate-y-1 font-mono font-bold text-5xl text-[#828D7B]/10 pointer-events-none group-hover:scale-105 transition-transform">
                    {cardNumStr}
                  </div>

                  <div>
                    {/* Tags */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {card.tags.map((tag, i) => (
                        <span 
                          key={i} 
                          className="bg-[#FAF9F6] border border-[#EAE7DF] text-[#828D7B] px-2 py-0.5 rounded text-[9px] font-bold font-sans"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Title */}
                    <h3 className="font-bold text-[#4A4843] text-xs mb-2 flex items-center gap-1.5 font-serif">
                      <span>{card.title}</span>
                    </h3>

                    {/* Description */}
                    <p className="text-[11px] text-[#6B6862] leading-relaxed mb-4 text-justify font-serif">
                      {card.description}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-3 border-t border-[#EAE7DF]/60 mt-2 shrink-0">
                    <button
                      onClick={() => onSaveInspiration(card)}
                      disabled={isSaved}
                      className={`flex-1 py-1.5 rounded text-[10px] font-bold flex items-center justify-center gap-1 transition-all shadow-xs ${
                        isSaved 
                          ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 cursor-default' 
                          : 'bg-[#FAF9F6] hover:bg-[#F2F0E9] border border-[#EAE7DF] text-[#4A4843] cursor-pointer'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>已保存</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5 text-[#828D7B]" />
                          <span>存入项目</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleMutate(card)}
                      className="bg-[#FAF9F6] hover:bg-[#F2F0E9] border border-[#EAE7DF] text-[#828D7B] p-1.5 rounded transition-colors shrink-0 cursor-pointer shadow-xs"
                      title="生成灵感变体/衍生想法"
                    >
                      <Layers className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleDiscard(card.id)}
                      className="bg-[#FAF9F6] hover:bg-rose-50 border border-[#EAE7DF] hover:border-rose-200 text-[#8C8980] hover:text-rose-700 p-1.5 rounded transition-colors shrink-0 cursor-pointer shadow-xs"
                      title="丢弃此灵感"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
