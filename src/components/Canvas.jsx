import { useState } from 'react';
import { Sparkles, Loader2, LayoutGrid } from 'lucide-react';
import { generateCanvas } from '../utils/claude';

const CELLS = [
  { key: 'keyPartners',          label: '🤝 핵심 파트너',      desc: '핵심 파트너 및 공급자' },
  { key: 'keyActivities',        label: '⚡ 핵심 활동',        desc: '가치 창출을 위한 주요 활동' },
  { key: 'valueProposition',     label: '💎 가치 제안',        desc: '고객에게 전달하는 핵심 가치', highlight: true },
  { key: 'customerRelationships', label: '💬 고객 관계',       desc: '고객과의 관계 유지 방식' },
  { key: 'customerSegments',     label: '👥 고객 세그먼트',    desc: '가장 중요한 고객 그룹' },
  { key: 'keyResources',         label: '🔧 핵심 자원',        desc: '가치 제안을 위한 핵심 자원' },
  { key: 'channels',             label: '📢 채널',             desc: '고객 도달 경로' },
  { key: 'costStructure',        label: '💸 비용 구조',        desc: '가장 중요한 비용 항목' },
  { key: 'revenueStreams',       label: '💰 수익 흐름',        desc: '수익 창출 방식' },
];

const cellBase = {
  background: '#FDFCF7',
  border: '1px solid #E0DDD3',
  borderRadius: '12px',
  padding: '12px',
  display: 'flex',
  flexDirection: 'column',
  minHeight: '120px',
};
const cellHighlight = { ...cellBase, background: '#EFF4EC', border: '1px solid #C8DCC2' };

export default function Canvas({ idea, onChange }) {
  const [loading, setLoading] = useState(false);
  const canvas = idea.canvas || {};

  function handleCell(key, value) { onChange({ canvas: { ...canvas, [key]: value } }); }

  async function handleGenerate() {
    if (!idea.name || !idea.solution) {
      alert('기획 탭에서 아이디어명과 솔루션을 먼저 입력해주세요.');
      return;
    }
    setLoading(true);
    try {
      const result = await generateCanvas(idea, () => {});
      if (result) onChange({ canvas: { ...canvas, ...result } });
      else alert('캔버스 생성에 실패했습니다. 다시 시도해주세요.');
    } catch (err) {
      alert(`오류: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  function Cell({ item, style = {} }) {
    const v = canvas[item.key] || '';
    const s = item.highlight ? { ...cellHighlight, ...style } : { ...cellBase, ...style };
    return (
      <div style={s}>
        <div style={{ marginBottom: '8px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#2C3325' }}>{item.label}</div>
          <div style={{ fontSize: '11px', color: '#A8B5A2', marginTop: '2px' }}>{item.desc}</div>
        </div>
        <textarea value={v} onChange={e => handleCell(item.key, e.target.value)}
          placeholder="내용 입력..."
          style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', resize: 'none', fontSize: '12px', color: '#4A5C45', fontFamily: 'inherit', lineHeight: '1.5' }}
        />
      </div>
    );
  }

  const [p1, p2, p3, p4, p5, p6, p7, p8, p9] = CELLS;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#2C3325', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <LayoutGrid size={22} style={{ color: '#6B8F71' }} />
            비즈니스 모델 캔버스
          </h2>
          <p style={{ fontSize: '13px', color: '#7A8C73', marginTop: '4px' }}>9개 블록으로 사업 모델을 구조화하세요</p>
        </div>
        <button onClick={handleGenerate} disabled={loading}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all"
          style={{ background: loading ? '#A8BBA2' : '#6B8F71', color: '#FDFCF7', boxShadow: '0 3px 10px rgba(107,143,113,0.28)', cursor: loading ? 'not-allowed' : 'pointer' }}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          {loading ? 'AI 생성 중...' : 'AI로 채우기'}
        </button>
      </div>

      {/* 캔버스 그리드 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr', gap: '8px' }}>
        {/* Row 1+2: Partners(span2) | Activities | ValueProp(span2) | CustRel | Segments(span2) */}
        <div style={{ gridColumn: '1', gridRow: '1/3' }}>
          <Cell item={p1} style={{ height: '100%', minHeight: '220px' }} />
        </div>
        <div style={{ gridColumn: '2', gridRow: '1' }}>
          <Cell item={p2} />
        </div>
        <div style={{ gridColumn: '3', gridRow: '1/3' }}>
          <Cell item={p3} style={{ height: '100%', minHeight: '220px' }} />
        </div>
        <div style={{ gridColumn: '4', gridRow: '1' }}>
          <Cell item={p4} />
        </div>
        <div style={{ gridColumn: '5', gridRow: '1/3' }}>
          <Cell item={p5} style={{ height: '100%', minHeight: '220px' }} />
        </div>
        <div style={{ gridColumn: '2', gridRow: '2' }}>
          <Cell item={p6} />
        </div>
        <div style={{ gridColumn: '4', gridRow: '2' }}>
          <Cell item={p7} />
        </div>
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 3fr', gap: '8px' }}>
        <Cell item={p8} style={{ minHeight: '80px' }} />
        <Cell item={p9} style={{ minHeight: '80px' }} />
      </div>

      <p style={{ fontSize: '11px', color: '#B0BBA8', textAlign: 'center' }}>
        각 칸을 클릭해 직접 편집하거나, "AI로 채우기"로 자동 생성할 수 있습니다
      </p>
    </div>
  );
}
