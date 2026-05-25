import { useState, useEffect } from 'react';
import { ArrowLeft, Lightbulb, LayoutGrid, ShieldCheck, Rocket, Flame, Key } from 'lucide-react';
import { loadIdeas, saveIdeas, createIdea, updateIdea, deleteIdea } from './utils/storage';
import IdeaList from './components/IdeaList';
import Planning from './components/Planning';
import Canvas from './components/Canvas';
import Validation from './components/Validation';
import ActionPlan from './components/ActionPlan';
import ApiKeyModal from './components/ApiKeyModal';

const TABS = [
  { id: 'planning',   label: '기획',     icon: Lightbulb,   active: 'text-sage border-sage' },
  { id: 'canvas',     label: '캔버스',   icon: LayoutGrid,  active: 'text-sage border-sage' },
  { id: 'validation', label: '검증',     icon: ShieldCheck, active: 'text-sage border-sage' },
  { id: 'action',     label: '실행계획', icon: Rocket,      active: 'text-sage border-sage' },
];

export default function App() {
  const [ideas, setIdeas] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [activeTab, setActiveTab] = useState('planning');
  const [showApiModal, setShowApiModal] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);

  useEffect(() => { setIdeas(loadIdeas()); }, []);
  useEffect(() => { saveIdeas(ideas); }, [ideas]);
  useEffect(() => {
    const key = import.meta.env.VITE_ANTHROPIC_API_KEY || localStorage.getItem('planfire_api_key');
    setHasApiKey(!!key);
  }, []);

  const selectedIdea = ideas.find(i => i.id === selectedId);

  function handleNew() {
    const idea = createIdea();
    setIdeas(prev => [idea, ...prev]);
    setSelectedId(idea.id);
    setActiveTab('planning');
  }
  function handleSelect(id) { setSelectedId(id); setActiveTab('planning'); }
  function handleDelete(id) {
    if (!confirm('이 아이디어를 삭제할까요?')) return;
    setIdeas(prev => deleteIdea(prev, id));
    if (selectedId === id) setSelectedId(null);
  }
  function handleChange(patch) {
    if (!selectedId) return;
    setIdeas(prev => updateIdea(prev, selectedId, patch));
  }

  if (!selectedId) {
    return (
      <div className="min-h-screen p-6 max-w-2xl mx-auto" style={{ background: '#F4F2EB' }}>
        <div className="flex justify-end mb-4">
          <button onClick={() => setShowApiModal(true)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
              hasApiKey
                ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                : 'bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100'
            }`}
          >
            <Key size={13} />
            {hasApiKey ? 'API 키 설정됨 ✓' : 'API 키 설정 필요'}
          </button>
        </div>
        <IdeaList ideas={ideas} onSelect={handleSelect} onNew={handleNew} onDelete={handleDelete} />
        {showApiModal && <ApiKeyModal onSave={(k) => setHasApiKey(!!k)} onClose={() => setShowApiModal(false)} />}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#F4F2EB' }}>
      {showApiModal && <ApiKeyModal onSave={(k) => setHasApiKey(!!k)} onClose={() => setShowApiModal(false)} />}

      {/* 헤더 */}
      <div className="sticky top-0 z-20 border-b" style={{ background: '#FDFCF7', borderColor: '#E0DDD3', boxShadow: '0 1px 4px rgba(44,51,37,0.06)' }}>
        <div className="max-w-3xl mx-auto px-4">
          <div className="flex items-center gap-3 py-3">
            <button onClick={() => setSelectedId(null)}
              className="p-2 rounded-lg transition-all hover:bg-stone-100"
              style={{ color: '#7A8C73' }}
            >
              <ArrowLeft size={20} />
            </button>
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Flame size={18} style={{ color: '#C17B4A' }} className="flex-shrink-0" />
              <span className="font-semibold truncate" style={{ color: '#2C3325' }}>
                {selectedIdea?.name || '새 아이디어'}
              </span>
            </div>
            <button onClick={() => setShowApiModal(true)}
              className={`p-2 rounded-lg transition-all ${hasApiKey ? 'hover:bg-green-50' : 'hover:bg-amber-50'}`}
              style={{ color: hasApiKey ? '#6B8F71' : '#C17B4A' }}
              title="API 키 설정"
            >
              <Key size={16} />
            </button>
          </div>

          {/* 탭 */}
          <div className="flex gap-0 overflow-x-auto">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className="flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium transition-all whitespace-nowrap border-b-2"
                  style={active
                    ? { color: '#4A7355', borderColor: '#6B8F71', background: '#EFF4EC' }
                    : { color: '#9BA89A', borderColor: 'transparent', background: 'transparent' }
                  }
                >
                  <Icon size={14} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 컨텐츠 */}
      <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-6">
        {selectedIdea && (
          <>
            {activeTab === 'planning'   && <Planning   idea={selectedIdea} onChange={handleChange} />}
            {activeTab === 'canvas'     && <Canvas     idea={selectedIdea} onChange={handleChange} />}
            {activeTab === 'validation' && <Validation idea={selectedIdea} onChange={handleChange} />}
            {activeTab === 'action'     && <ActionPlan idea={selectedIdea} onChange={handleChange} />}
          </>
        )}
      </div>
    </div>
  );
}
