import { useState, useEffect } from 'react';
import { ArrowLeft, Lightbulb, LayoutGrid, ShieldCheck, Rocket, Flame, Key, Settings2 } from 'lucide-react';
import { loadIdeas, saveIdeas, createIdea, updateIdea, deleteIdea } from './utils/storage';
import { isConfigured } from './utils/supabase';
import IdeaList from './components/IdeaList';
import Planning from './components/Planning';
import Canvas from './components/Canvas';
import Validation from './components/Validation';
import ActionPlan from './components/ActionPlan';
import ApiKeyModal from './components/ApiKeyModal';
import Settings from './components/Settings';

const TABS = [
  { id: 'planning',   label: '기획',     icon: Lightbulb  },
  { id: 'canvas',     label: '캔버스',   icon: LayoutGrid },
  { id: 'validation', label: '검증',     icon: ShieldCheck },
  { id: 'action',     label: '실행계획', icon: Rocket     },
];

export default function App() {
  const [ideas, setIdeas] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [activeTab, setActiveTab] = useState('planning');
  const [showApiModal, setShowApiModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [serverConnected, setServerConnected] = useState(false);

  useEffect(() => { setIdeas(loadIdeas()); }, []);
  useEffect(() => { saveIdeas(ideas); }, [ideas]);
  useEffect(() => {
    const key = import.meta.env.VITE_ANTHROPIC_API_KEY || localStorage.getItem('planfire_api_key');
    setHasApiKey(!!key);
    setServerConnected(isConfigured());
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
  function handleSettingsClose() {
    setServerConnected(isConfigured());
    setShowSettings(false);
  }

  // 상단 우측 버튼 모음
  function TopButtons() {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {/* 서버 연결 상태 */}
        <div style={{ fontSize: '11px', padding: '3px 10px', borderRadius: '20px', fontWeight: 500,
          background: serverConnected ? '#EFF4EC' : '#F4F2EB',
          color: serverConnected ? '#4A7355' : '#A8B5A2',
          border: `1px solid ${serverConnected ? '#C8DCC2' : '#DDD9CE'}` }}
        >
          {serverConnected ? '☁️ 서버 연결' : '💾 로컬'}
        </div>
        {/* API 키 */}
        <button onClick={() => setShowApiModal(true)}
          style={{ padding: '6px', background: 'none', border: 'none', cursor: 'pointer', borderRadius: '8px',
            color: hasApiKey ? '#6B8F71' : '#C17B4A' }}
          title="Claude API 키 설정"
          onMouseEnter={e => e.currentTarget.style.background = '#F0EFEA'}
          onMouseLeave={e => e.currentTarget.style.background = 'none'}
        >
          <Key size={16} />
        </button>
        {/* 설정 */}
        <button onClick={() => setShowSettings(true)}
          style={{ padding: '6px', background: 'none', border: 'none', cursor: 'pointer', borderRadius: '8px', color: '#A8B5A2' }}
          title="설정"
          onMouseEnter={e => { e.currentTarget.style.background = '#F0EFEA'; e.currentTarget.style.color = '#5A6B57'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#A8B5A2'; }}
        >
          <Settings2 size={16} />
        </button>
      </div>
    );
  }

  // ── 목록 화면 ──
  if (!selectedId) {
    return (
      <div className="min-h-screen p-6 max-w-2xl mx-auto" style={{ background: '#F4F2EB' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
          <TopButtons />
        </div>
        <IdeaList ideas={ideas} onSelect={handleSelect} onNew={handleNew} onDelete={handleDelete} />
        {showApiModal && <ApiKeyModal onSave={(k) => setHasApiKey(!!k)} onClose={() => setShowApiModal(false)} />}
        {showSettings && <Settings ideas={ideas} onLoadIdeas={setIdeas} onClose={handleSettingsClose} />}
      </div>
    );
  }

  // ── 상세 화면 ──
  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#F4F2EB' }}>
      {showApiModal && <ApiKeyModal onSave={(k) => setHasApiKey(!!k)} onClose={() => setShowApiModal(false)} />}
      {showSettings && <Settings ideas={ideas} onLoadIdeas={setIdeas} onClose={handleSettingsClose} />}

      {/* 헤더 */}
      <div className="sticky top-0 z-20 border-b" style={{ background: '#FDFCF7', borderColor: '#E0DDD3', boxShadow: '0 1px 4px rgba(44,51,37,0.06)' }}>
        <div className="max-w-3xl mx-auto px-4">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '12px', paddingBottom: '4px' }}>
            <button onClick={() => setSelectedId(null)}
              style={{ padding: '6px', background: 'none', border: 'none', cursor: 'pointer', borderRadius: '8px', color: '#7A8C73', flexShrink: 0 }}
              onMouseEnter={e => e.currentTarget.style.background = '#F0EFEA'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >
              <ArrowLeft size={19} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flex: 1, minWidth: 0 }}>
              <Flame size={17} style={{ color: '#C17B4A', flexShrink: 0 }} />
              <span style={{ fontWeight: 600, color: '#2C3325', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {selectedIdea?.name || '새 아이디어'}
              </span>
            </div>
            <TopButtons />
          </div>

          {/* 탭 */}
          <div style={{ display: 'flex', overflowX: 'auto' }}>
            {TABS.map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 20px', fontSize: '13px', fontWeight: 500, whiteSpace: 'nowrap', border: 'none', borderBottom: `2px solid ${active ? '#6B8F71' : 'transparent'}`, cursor: 'pointer', transition: 'all 0.2s',
                    color: active ? '#4A7355' : '#9BA89A',
                    background: active ? '#EFF4EC' : 'transparent' }}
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
