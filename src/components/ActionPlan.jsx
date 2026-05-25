import { useState } from 'react';
import { Sparkles, Loader2, CheckCircle2, Circle, Rocket, Plus, Trash2 } from 'lucide-react';
import { generateActionItems } from '../utils/claude';

const CAT_STYLE = {
  '리서치':  { bg: '#EBF0F5', text: '#3D6B8F', border: '#C5D8E8' },
  '개발':    { bg: '#F0EBF5', text: '#6B3D8F', border: '#D4B8E8' },
  '마케팅':  { bg: '#F5EBF0', text: '#8F3D6B', border: '#E8B8D4' },
  '법무':    { bg: '#F5F5EB', text: '#7A7A30', border: '#E0E0A8' },
  '재무':    { bg: '#EFF5EB', text: '#3D6B4A', border: '#BDD9B2' },
  '기타':    { bg: '#F0EFEA', text: '#6B6B5F', border: '#D8D6CC' },
};

function RingChart({ progress }) {
  const r = 50, circ = 2 * Math.PI * r;
  const offset = circ - (progress / 100) * circ;
  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="120" height="120" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="60" cy="60" r={r} fill="none" stroke="#E8E4DA" strokeWidth="11" />
        <circle cx="60" cy="60" r={r} fill="none" stroke="url(#sg)" strokeWidth="11"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" className="ring-progress" />
        <defs>
          <linearGradient id="sg" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6B8F71" />
            <stop offset="100%" stopColor="#4A7355" />
          </linearGradient>
        </defs>
      </svg>
      <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <span style={{ fontSize: '26px', fontWeight: 700, color: '#2C3325' }}>{progress}</span>
        <span style={{ fontSize: '12px', color: '#A8B5A2' }}>%</span>
      </div>
    </div>
  );
}

export default function ActionPlan({ idea, onChange }) {
  const [loading, setLoading] = useState(false);
  const [newItem, setNewItem] = useState('');
  const items = idea.actionItems || [];

  const done = items.filter(i => i.done).length;
  const progress = items.length > 0 ? Math.round((done / items.length) * 100) : 0;

  function toggleItem(id) {
    onChange({ actionItems: items.map(item => item.id === id ? { ...item, done: !item.done } : item) });
  }
  function deleteItem(id) { onChange({ actionItems: items.filter(i => i.id !== id) }); }
  function addItem() {
    if (!newItem.trim()) return;
    onChange({ actionItems: [...items, { id: crypto.randomUUID(), text: newItem.trim(), category: '기타', done: false }] });
    setNewItem('');
  }

  async function handleGenerate() {
    if (!idea.name || !idea.solution) { alert('기획 탭에서 아이디어명과 솔루션을 먼저 입력해주세요.'); return; }
    setLoading(true);
    try {
      const result = await generateActionItems(idea, () => {});
      if (result?.length > 0) onChange({ actionItems: result });
      else alert('체크리스트 생성에 실패했습니다. 다시 시도해주세요.');
    } catch (err) { alert(`오류: ${err.message}`); }
    finally { setLoading(false); }
  }

  const catGroups = {};
  items.forEach(item => {
    const cat = item.category || '기타';
    if (!catGroups[cat]) catGroups[cat] = [];
    catGroups[cat].push(item);
  });

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* 헤더 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#2C3325', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Rocket size={22} style={{ color: '#C17B4A' }} /> 실행계획
          </h2>
          <p style={{ fontSize: '13px', color: '#7A8C73', marginTop: '4px' }}>AI가 생성한 체크리스트로 아이디어를 실행하세요</p>
        </div>
        <button onClick={handleGenerate} disabled={loading}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all"
          style={{ background: loading ? '#C4A890' : '#C17B4A', color: '#FDFCF7', boxShadow: '0 3px 10px rgba(193,123,74,0.28)', cursor: loading ? 'not-allowed' : 'pointer' }}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          {loading ? 'AI 생성 중...' : 'AI 체크리스트 생성'}
        </button>
      </div>

      {/* 진행률 링 */}
      <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '28px' }}>
        <RingChart progress={progress} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '18px', fontWeight: 600, color: '#2C3325', marginBottom: '4px' }}>
            {done}/{items.length} 완료
          </div>
          <div style={{ fontSize: '13px', color: '#7A8C73', marginBottom: '16px' }}>
            {progress === 100 && items.length > 0 ? '🎉 모든 항목을 완료했습니다!' :
             progress >= 50 ? '🌿 절반을 넘었어요! 계속 가세요!' :
             progress > 0 ? '🚀 좋은 시작입니다!' :
             items.length === 0 ? 'AI로 체크리스트를 생성해보세요' : '첫 항목을 완료해보세요!'}
          </div>
          <div style={{ height: '6px', background: '#E8E4DA', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ height: '100%', background: 'linear-gradient(to right, #6B8F71, #4A7355)', borderRadius: '3px', width: `${progress}%`, transition: 'width 0.6s ease' }} />
          </div>
          {Object.keys(catGroups).length > 0 && (
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '12px' }}>
              {Object.entries(catGroups).map(([cat, catItems]) => {
                const s = CAT_STYLE[cat] || CAT_STYLE['기타'];
                return (
                  <span key={cat} style={{ fontSize: '11px', padding: '3px 10px', background: s.bg, color: s.text, border: `1px solid ${s.border}`, borderRadius: '20px', fontWeight: 500 }}>
                    {cat} {catItems.filter(i => i.done).length}/{catItems.length}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 직접 추가 */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <input type="text" value={newItem} onChange={e => setNewItem(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addItem()}
          placeholder="직접 항목 추가 (Enter)"
          style={{ flex: 1, background: '#FDFCF7', border: '1px solid #DDD9CE', borderRadius: '12px', padding: '12px 16px', color: '#2C3325', outline: 'none', fontFamily: 'inherit', fontSize: '14px' }}
          onFocus={e => { e.target.style.borderColor = '#6B8F71'; e.target.style.boxShadow = '0 0 0 3px rgba(107,143,113,0.12)'; }}
          onBlur={e => { e.target.style.borderColor = '#DDD9CE'; e.target.style.boxShadow = 'none'; }}
        />
        <button onClick={addItem}
          style={{ padding: '12px 16px', background: '#FDFCF7', border: '1px solid #DDD9CE', borderRadius: '12px', cursor: 'pointer', color: '#6B8F71', transition: 'all 0.2s' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#EFF4EC'; e.currentTarget.style.borderColor = '#A8BBA2'; }}
          onMouseLeave={e => { e.currentTarget.style.background = '#FDFCF7'; e.currentTarget.style.borderColor = '#DDD9CE'; }}
        >
          <Plus size={20} />
        </button>
      </div>

      {/* 체크리스트 */}
      {items.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 0', color: '#C0C8BC' }}>
          <Rocket size={44} style={{ marginBottom: '12px', opacity: 0.4 }} />
          <p style={{ fontSize: '14px' }}>AI 체크리스트 생성 버튼을 눌러보세요</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {items.map((item, idx) => {
            const s = CAT_STYLE[item.category] || CAT_STYLE['기타'];
            return (
              <div key={item.id} className="animate-slide-up"
                style={{ background: '#FDFCF7', border: '1px solid #E0DDD3', borderRadius: '12px', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px', opacity: item.done ? 0.6 : 1, animationDelay: `${idx * 25}ms`, transition: 'opacity 0.2s' }}
              >
                <button onClick={() => toggleItem(item.id)} style={{ flexShrink: 0, background: 'none', border: 'none', cursor: 'pointer', padding: 0, transition: 'transform 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.15)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                  {item.done
                    ? <CheckCircle2 size={22} style={{ color: '#6B8F71' }} />
                    : <Circle size={22} style={{ color: '#C8D0C4' }} />
                  }
                </button>
                <span style={{ flex: 1, fontSize: '14px', color: item.done ? '#A8B5A2' : '#2C3325', textDecoration: item.done ? 'line-through' : 'none', lineHeight: '1.5' }}>
                  {item.text}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', padding: '2px 8px', background: s.bg, color: s.text, border: `1px solid ${s.border}`, borderRadius: '20px', fontWeight: 500 }}>
                    {item.category}
                  </span>
                  <button onClick={() => deleteItem(item.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#D4CFC8', transition: 'color 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#B05A4A'}
                    onMouseLeave={e => e.currentTarget.style.color = '#D4CFC8'}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
