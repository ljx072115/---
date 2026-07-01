import React from 'react';
import { 
  Cpu, 
  Plus, 
  Trash2, 
  Save, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle,
  Network,
  Settings,
  Eye,
  EyeOff
} from 'lucide-react';
import { ModelConfig } from '../types';

interface ModelSettingsProps {
  modelConfigs: ModelConfig[];
  setModelConfigs: React.Dispatch<React.SetStateAction<ModelConfig[]>>;
}

export default function ModelSettings({
  modelConfigs,
  setModelConfigs
}: ModelSettingsProps) {
  const [newModelName, setNewModelName] = React.useState('');
  const [newModelProvider, setNewModelProvider] = React.useState<'Gemini' | 'OpenAI' | 'Claude'>('Gemini');
  const [newModelId, setNewModelId] = React.useState('gemini-3.5-flash');
  const [newModelBaseUrl, setNewModelBaseUrl] = React.useState('');
  const [newModelApiKey, setNewModelApiKey] = React.useState('');
  const [newModelTags, setNewModelTags] = React.useState<string[]>(['写作']);
  
  const [showApiKey, setShowApiKey] = React.useState<string | null>(null);

  const availableTags = ['写作', '审稿', '规划', '重写', '拆书'];

  const handleAddConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModelName.trim()) return;

    const newConf: ModelConfig = {
      id: `model-${Date.now()}`,
      name: newModelName.trim(),
      provider: newModelProvider,
      model: newModelId.trim(),
      baseUrl: newModelBaseUrl.trim() || undefined,
      apiKey: newModelApiKey.trim() || undefined,
      tags: [...newModelTags]
    };

    setModelConfigs([...modelConfigs, newConf]);
    
    // Reset form
    setNewModelName('');
    setNewModelBaseUrl('');
    setNewModelApiKey('');
    setNewModelTags(['写作']);
  };

  const handleDeleteConfig = (id: string) => {
    if (modelConfigs.length <= 1) {
      alert('请保留至少一个默认模型配置，以保证基础生成功能可用。');
      return;
    }
    setModelConfigs(modelConfigs.filter(m => m.id !== id));
  };

  const handleToggleTag = (tag: string) => {
    if (newModelTags.includes(tag)) {
      setNewModelTags(newModelTags.filter(t => t !== tag));
    } else {
      setNewModelTags([...newModelTags, tag]);
    }
  };

  // Compute usage routing
  const getRouterForTag = (tag: string) => {
    // Find the model config that has this tag. If multiple, return the first one. If none, fall back to "离线模板 / 系统默认"
    const matched = modelConfigs.find(m => m.tags.includes(tag));
    return matched ? matched : null;
  };

  return (
    <div className="flex-1 bg-[#FAF9F6] text-[#4A4843] overflow-y-auto p-6 space-y-6 font-sans animate-fade-in" id="model-settings-view">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-[#4A4843] tracking-tight flex items-center gap-2">
          <Cpu className="w-5 h-5 text-[#828D7B]" />
          <span>大语言模型配置与用途路由表</span>
        </h2>
        <p className="text-xs text-[#8C8980] mt-1">
          配置您的 OpenAI-compatible、Gemini 或 Claude 模型。不同的模型可以通过用途标签分配给不同的工作室 Agent 任务。
        </p>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Usages Router Table */}
        <div className="lg:col-span-1 bg-white p-5 rounded-xl border border-[#EAE7DF] shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-xs text-[#4A4843] mb-4 flex items-center gap-2 uppercase tracking-wider">
              <Network className="w-4 h-4 text-[#828D7B]" />
              <span>智能用途路由表</span>
            </h3>
            
            <div className="space-y-3.5">
              {availableTags.map(tag => {
                const routedModel = getRouterForTag(tag);
                return (
                  <div key={tag} className="p-3 bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg flex items-center justify-between text-xs transition-all hover:shadow-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-[#828D7B] shrink-0" />
                      <div>
                        <strong className="text-[#4A4843] block font-semibold">{tag}服务</strong>
                        <span className="text-[10px] text-[#8C8980]">处理该类型的小说任务</span>
                      </div>
                    </div>
                    <div className="text-right">
                      {routedModel ? (
                        <div>
                          <span className="bg-[#828D7B]/10 text-[#828D7B] border border-[#828D7B]/20 text-[9px] px-2 py-0.5 rounded font-mono font-bold block max-w-[140px] truncate">
                            {routedModel.name}
                          </span>
                          <span className="text-[9px] text-[#8C8980] font-mono mt-0.5 block truncate max-w-[140px]">
                            {routedModel.model}
                          </span>
                        </div>
                      ) : (
                        <span className="bg-amber-500/10 text-amber-700 border border-amber-500/20 text-[9px] px-2 py-0.5 rounded font-bold block">
                          离线模板 (系统兜底)
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#EAE7DF] bg-[#FAF9F6]/50 p-3 rounded text-[10px] text-[#8C8980] leading-relaxed">
            <span className="font-bold text-[#4A4843] block mb-1">💡 路由分配逻辑说明：</span>
            系统运行多 Agent 审稿、大纲规划和正文续写时，会根据任务标签在此路由表中查找适配的模型。若未找到分配了该标签的模型，将自动启用离线模板进行结构化生成。
          </div>
        </div>

        {/* Existing Models & Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Form */}
          <div className="bg-white p-5 rounded-xl border border-[#EAE7DF] shadow-xs">
            <h3 className="font-bold text-xs text-[#4A4843] mb-4 flex items-center gap-2 uppercase tracking-wider">
              <Plus className="w-4 h-4 text-[#828D7B]" />
              <span>添加大模型配置</span>
            </h3>

            <form onSubmit={handleAddConfig} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[#8C8980] font-bold block">配置名称</label>
                  <input 
                    type="text" 
                    placeholder="例如: 我的主力 Gemini 3.5"
                    value={newModelName}
                    onChange={(e) => setNewModelName(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#E6E2D9] rounded px-3 py-2 focus:outline-none focus:border-[#828D7B]"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[#8C8980] font-bold block">供应商协议</label>
                  <select 
                    value={newModelProvider}
                    onChange={(e) => {
                      const val = e.target.value as 'Gemini' | 'OpenAI' | 'Claude';
                      setNewModelProvider(val);
                      if (val === 'Gemini') setNewModelId('gemini-3.5-flash');
                      else if (val === 'OpenAI') setNewModelId('gpt-4o');
                      else setNewModelId('claude-3-5-sonnet');
                    }}
                    className="w-full bg-[#FAF9F6] border border-[#E6E2D9] rounded px-3 py-2 focus:outline-none focus:border-[#828D7B]"
                  >
                    <option value="Gemini">Gemini Protocol</option>
                    <option value="OpenAI">OpenAI Compatible API</option>
                    <option value="Claude">Anthropic Claude</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[#8C8980] font-bold block">模型 ID / 模型名称</label>
                  <input 
                    type="text" 
                    placeholder="如: gemini-3.5-flash 或 gpt-4o"
                    value={newModelId}
                    onChange={(e) => setNewModelId(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#E6E2D9] rounded px-3 py-2 focus:outline-none focus:border-[#828D7B]"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[#8C8980] font-bold block">Base URL (OpenAI 协议选填)</label>
                  <input 
                    type="text" 
                    placeholder="默认: 供应商官方服务器"
                    value={newModelBaseUrl}
                    onChange={(e) => setNewModelBaseUrl(e.target.value)}
                    disabled={newModelProvider === 'Gemini'}
                    className="w-full bg-[#FAF9F6] border border-[#E6E2D9] rounded px-3 py-2 focus:outline-none focus:border-[#828D7B] disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[#8C8980] font-bold block">API 密钥 (API Key)</label>
                <input 
                  type="password" 
                  placeholder="留空则采用系统内置或环境变量中配置的密钥"
                  value={newModelApiKey}
                  onChange={(e) => setNewModelApiKey(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#E6E2D9] rounded px-3 py-2 focus:outline-none focus:border-[#828D7B]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[#8C8980] font-bold block">启用此模型的 Agent 用途标签 (多选)</label>
                <div className="flex flex-wrap gap-2">
                  {availableTags.map(tag => {
                    const isSelected = newModelTags.includes(tag);
                    return (
                      <button
                        type="button"
                        key={tag}
                        onClick={() => handleToggleTag(tag)}
                        className={`px-3 py-1.5 rounded-lg border text-[11px] font-medium transition-all ${
                          isSelected 
                            ? 'bg-[#828D7B] border-[#828D7B] text-white shadow-xs' 
                            : 'bg-[#FAF9F6] border-[#E6E2D9] text-[#6B6862] hover:bg-[#F2F0E9]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button 
                  type="submit"
                  className="bg-[#828D7B] hover:bg-[#828D7B]/90 text-white font-bold px-4 py-2 rounded-lg shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>添加至模型库</span>
                </button>
              </div>
            </form>
          </div>

          {/* Model Config list */}
          <div className="bg-white rounded-xl border border-[#EAE7DF] overflow-hidden shadow-xs">
            <div className="px-5 py-3 border-b border-[#EAE7DF] bg-[#FAF9F6] flex justify-between items-center">
              <h3 className="font-bold text-xs text-[#4A4843] flex items-center gap-2 uppercase tracking-wider">
                <Settings className="w-4 h-4 text-[#828D7B]" />
                <span>模型配置库</span>
              </h3>
              <span className="text-[10px] text-[#8C8980]">已配置 {modelConfigs.length} 个模型</span>
            </div>

            <div className="divide-y divide-[#EAE7DF]">
              {modelConfigs.map((config) => (
                <div key={config.id} className="p-4 hover:bg-[#F2F0E9]/20 flex items-center justify-between gap-4 transition-all text-xs">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <strong className="font-bold text-[#4A4843] truncate">{config.name}</strong>
                      <span className="bg-[#828D7B]/10 text-[#828D7B] text-[9px] px-1.5 py-0.2 rounded font-mono">
                        {config.provider}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#8C8980] font-mono flex items-center gap-4">
                      <span>模型 ID: {config.model}</span>
                      {config.baseUrl && <span className="truncate max-w-[200px]">端点: {config.baseUrl}</span>}
                    </div>
                    {/* API Key mask */}
                    <div className="flex items-center gap-2 text-[10px]">
                      <span className="text-[#8C8980]">API 密钥:</span>
                      <span className="font-mono bg-[#FAF9F6] px-1 py-0.5 rounded border border-[#E6E2D9]">
                        {showApiKey === config.id 
                          ? (config.apiKey || '系统环境变量 (默认)') 
                          : '••••••••••••••••••••'
                        }
                      </span>
                      <button 
                        onClick={() => setShowApiKey(showApiKey === config.id ? null : config.id)}
                        className="text-[#828D7B] hover:underline"
                      >
                        {showApiKey === config.id ? '隐藏' : '显示'}
                      </button>
                    </div>
                    {/* Tags */}
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {config.tags.map(t => (
                        <span key={t} className="bg-[#828D7B]/10 text-[#828D7B] border border-[#828D7B]/15 text-[9px] px-1.5 py-0.2 rounded font-medium">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={() => handleDeleteConfig(config.id)}
                    className="text-[#8C8980] hover:text-rose-600 transition-colors p-1.5 rounded-lg hover:bg-rose-50 cursor-pointer shrink-0"
                    title="删除配置"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
