import { useState } from 'react';
import { Sparkles, Loader2, ShieldCheck } from 'lucide-react';
import { analyzeValidation } from '../utils/claude';

const METRICS = [
  { key: 'marketSize',     label: '시장 크기',   desc: '타겟 시장이 얼마나 큰가요?',      emoji: '📊', min: '매우 작음', max: '매우 큼' },
  { key: 'techDifficulty', label: '기술 난이도', desc: '구현이 얼마나 어려운가요?',        emoji: '⚙️', min: '쉬움',     max: '매우 어려움' },
  { key: 'competition',    label: '경쟁 강도',   desc: '경쟁이 얼마나 치열한가요?',        emoji: '⚔️', min: '경쟁 없음', max: '매우 치열' },
  { key: 'profitability',  label: '수익성',      desc: '수익을 얼마나 창출할 수 있나요?',  emoji: '💰', min: '낮음',     max: '매우 높음' },
  { key: 'capability',     label: '팀 역량',     desc: '현재 팀이 실행 가능한가요?',       emoji: '🏆', min: '역량 부족', max: '완벽히 갖춤' },
];

function ScoreRing({ score }) {
  const r = 40, circ = 2 * Math.PI * r;
  const offset = circ - (score / 5) * circ;
  const color = score >= 4 ? '#6B8F71' : score >= 3 ? '#C17B4A' : '#B05A4A';
  return (
    <svg width="96" height="96" style={{ transform: 'rotate(-90deg)' }}>
      <circle cx="48" cy="48" r={r} fill="none" stroke="#E8E4DA" strokeWidth="10" />
      <circle cx="48" cy="48" r={r} fill="none" stroke={color} strokeWidth="10"
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" className="ring-progress" />
    </svg>
  );
}

function renderMarkdown(text) {
  return text.split('\n').map((line, i) => {
    if (line.startsWith('### ')) return <h4 key={i} style={{ color: '#4A7355', fontWeight: 700, marginTop: '16px', marginBottom: '4px' }}>{line.slice(4)}</h4>;
    if (line.startsWith('## ')) return <h3 key={i} style={{ color: '#3A5E44', fontWeight: 700, marginTop: '20px', marginBottom: '8px', fontSize: '16px' }}>{line.slice(3)}</h3>;
    if (line.startsWith('- ') || line.startsWith('• ')) return <li key={i} style={{ marginLeft: '18px', color: '#4A5C45', marginBottom: '3px', listStyleType: 'disc' }}>{line.slice(2)}</li>;
    if (line.trim() === '') return <br key={i} />;
    const parts = line.split(/\*\*(.*?)\*\*/g);
    return <p key={i} style={{ color: '#4A5C45', lineHeight: '1.6', marginBottom: '3px' }}>{parts.map((p, j) => j % 2 === 1 ? <strong key={j} style={{ color: '#2C3325' }}>{p}</strong> : p)}</p>;
  });
}

export default function Validation({ idea, onChange }) {
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(idea.aiValidationFeedback || '');
  const validation = idea.validation || { marketSize: 3, techDifficulty: 3, competition: 3, profitability: 3, capability: 3 };

  function handleSlider(key, val) { onChange({ validation: { ...validation, [key]: Number(val) } }); }

  const avg = (Object.values(validation).reduce((a, b) => a + b, 0) / 5).toFixed(1);

  async function handleAnalyze() {
    setLoading(true); setFeedback('');
    try {
      const result = await analyzeValidation(idea, (text) => setFeedback(text));
      onChange({ aiValidationFeedback: result });
    } catch (err) { setFeedback(`❌ 오류: ${err.message}`); }
    finally { setLoading(false); }
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#2C3325', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={22} style={{ color: '#6B8F71' }} /> 검증
        </h2>
        <p style={{ fontSize: '13px', color: '#7A8C73', marginTop: '4px' }}>슬라이더로 자체 평가 후 AI 투자자의 관점을 받아보세요</p>
      </div>

      {/* 종합 점수 */}
      <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '24px' }}>
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <ScoreRing score={parseFloat(avg)} />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '22px', fontWeight: 700, color: '#2C3325' }}>{avg}</span>
            <span style={{ fontSize: '11px', color: '#A8B5A2' }}>/ 5.0</span>
          </div>
        </div>
        <div>
          <div style={{ fontSize: '17px', fontWeight: 600, color: '#2C3325' }}>종합 점수</div>
          <div style={{ fontSize: '13px', color: '#7A8C73', marginTop: '4px' }}>
            {avg >= 4 ? '🌿 매우 유망한 아이디어입니다!' : avg >= 3 ? '✅ 가능성이 있는 아이디어입니다' : '⚠️ 보완이 필요한 부분이 있습니다'}
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
            {METRICS.map(m => (
              <span key={m.key} style={{ fontSize: '11px', padding: '3px 10px', background: '#EFF4EC', borderRadius: '20px', color: '#5A7A60', border: '1px solid #C8DCC2' }}>
                {m.emoji} {validation[m.key]}/5
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 슬라이더 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {METRICS.map(m => (
          <div key={m.key} className="card" style={{ padding: '18px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div>
                <div style={{ fontWeight: 600, color: '#2C3325', fontSize: '14px' }}>{m.emoji} {m.label}</div>
                <div style={{ fontSize: '12px', color: '#A8B5A2', marginTop: '2px' }}>{m.desc}</div>
              </div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: '#6B8F71' }}>{validation[m.key]}</div>
            </div>
            <input type="range" min={1} max={5} step={1} value={validation[m.key]}
              onChange={e => handleSlider(m.key, e.target.value)} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#B0BBA8', marginTop: '4px' }}>
              <span>{m.min}</span><span>{m.max}</span>
            </div>
          </div>
        ))}
      </div>

      <button onClick={handleAnalyze} disabled={loading}
        className="w-full flex items-center justify-center gap-3 py-4 rounded-xl font-semibold text-base transition-all"
        style={{ background: loading ? '#A8BBA2' : '#6B8F71', color: '#FDFCF7', boxShadow: '0 4px 14px rgba(107,143,113,0.3)', cursor: loading ? 'not-allowed' : 'pointer' }}
      >
        {loading ? <><Loader2 size={20} className="animate-spin" /> AI 분석 중...</> : <><Sparkles size={20} /> AI 투자자 관점 피드백</>}
      </button>

      {feedback && (
        <div className="animate-slide-up" style={{ background: '#EFF4EC', border: '1px solid #C8DCC2', borderRadius: '16px', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Sparkles size={16} style={{ color: '#6B8F71' }} />
            <span style={{ color: '#4A7355', fontWeight: 600, fontSize: '14px' }}>투자자 관점 피드백</span>
            {loading && <span style={{ fontSize: '11px', color: '#A8B5A2' }} className="cursor-blink">입력 중</span>}
          </div>
          <div>{renderMarkdown(feedback)}</div>
        </div>
      )}
    </div>
  );
}
