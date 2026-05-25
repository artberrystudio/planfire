import { useState } from 'react';
import { Sparkles, Loader2, ChevronDown } from 'lucide-react';
import { analyzePlanning } from '../utils/claude';

const CATEGORIES = ['SaaS', '커머스', '플랫폼', '소셜', 'O2O', '핀테크', '헬스케어', 'AI/ML', '기타'];

const inputStyle = {
  width: '100%',
  background: '#F8F7F2',
  border: '1px solid #DDD9CE',
  borderRadius: '12px',
  padding: '12px 16px',
  color: '#2C3325',
  outline: 'none',
  transition: 'border-color 0.2s, box-shadow 0.2s',
  resize: 'none',
  fontFamily: 'inherit',
  fontSize: '14px',
};

function Field({ label, name, value, onChange, placeholder, multiline, rows = 3, required }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#5A6B57', marginBottom: '8px' }}>
        {label} {required && <span style={{ color: '#B05A4A' }}>*</span>}
      </label>
      {multiline ? (
        <textarea name={name} value={value} onChange={onChange} placeholder={placeholder} rows={rows}
          style={{ ...inputStyle, placeholder: '#A8B5A2' }}
          onFocus={e => { e.target.style.borderColor = '#6B8F71'; e.target.style.boxShadow = '0 0 0 3px rgba(107,143,113,0.12)'; }}
          onBlur={e => { e.target.style.borderColor = '#DDD9CE'; e.target.style.boxShadow = 'none'; }}
        />
      ) : (
        <input type="text" name={name} value={value} onChange={onChange} placeholder={placeholder}
          style={inputStyle}
          onFocus={e => { e.target.style.borderColor = '#6B8F71'; e.target.style.boxShadow = '0 0 0 3px rgba(107,143,113,0.12)'; }}
          onBlur={e => { e.target.style.borderColor = '#DDD9CE'; e.target.style.boxShadow = 'none'; }}
        />
      )}
    </div>
  );
}

function renderMarkdown(text) {
  return text.split('\n').map((line, i) => {
    if (line.startsWith('### ')) return <h4 key={i} style={{ color: '#4A7355', fontWeight: 700, marginTop: '16px', marginBottom: '4px' }}>{line.slice(4)}</h4>;
    if (line.startsWith('## ')) return <h3 key={i} style={{ color: '#3A5E44', fontWeight: 700, marginTop: '20px', marginBottom: '8px', fontSize: '16px' }}>{line.slice(3)}</h3>;
    if (line.startsWith('- ') || line.startsWith('• ')) return <li key={i} style={{ marginLeft: '18px', color: '#4A5C45', marginBottom: '3px', listStyleType: 'disc' }}>{line.slice(2)}</li>;
    if (line.trim() === '') return <br key={i} />;
    const parts = line.split(/\*\*(.*?)\*\*/g);
    return <p key={i} style={{ color: '#4A5C45', marginBottom: '3px', lineHeight: '1.6' }}>{parts.map((p, j) => j % 2 === 1 ? <strong key={j} style={{ color: '#2C3325' }}>{p}</strong> : p)}</p>;
  });
}

export default function Planning({ idea, onChange }) {
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(idea.aiPlanningFeedback || '');

  function handleChange(e) { onChange({ [e.target.name]: e.target.value }); }

  async function handleAnalyze() {
    if (!idea.name || !idea.problem || !idea.solution) {
      alert('아이디어명, 문제, 솔루션은 필수입니다.');
      return;
    }
    setLoading(true);
    setFeedback('');
    try {
      const result = await analyzePlanning(idea, (text) => setFeedback(text));
      onChange({ aiPlanningFeedback: result });
    } catch (err) {
      setFeedback(`❌ 오류: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#2C3325', marginBottom: '4px' }}>💡 기획</h2>
        <p style={{ fontSize: '13px', color: '#7A8C73' }}>아이디어의 핵심 내용을 입력하고 AI 스타트업 멘토의 의견을 받아보세요</p>
      </div>

      <div style={{ display: 'grid', gap: '18px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Field label="아이디어 이름" name="name" value={idea.name} onChange={handleChange} placeholder="예: 반려동물 건강관리 앱" required />
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#5A6B57', marginBottom: '8px' }}>카테고리</label>
            <div style={{ position: 'relative' }}>
              <select name="category" value={idea.category} onChange={handleChange}
                style={{ ...inputStyle, appearance: 'none', cursor: 'pointer', paddingRight: '36px' }}
                onFocus={e => { e.target.style.borderColor = '#6B8F71'; e.target.style.boxShadow = '0 0 0 3px rgba(107,143,113,0.12)'; }}
                onBlur={e => { e.target.style.borderColor = '#DDD9CE'; e.target.style.boxShadow = 'none'; }}
              >
                <option value="">선택하세요</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <ChevronDown size={15} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#A8B5A2', pointerEvents: 'none' }} />
            </div>
          </div>
        </div>

        <Field label="해결하려는 문제" name="problem" value={idea.problem} onChange={handleChange}
          placeholder="어떤 불편함이나 문제를 해결하나요?" multiline rows={2} required />
        <Field label="솔루션" name="solution" value={idea.solution} onChange={handleChange}
          placeholder="어떻게 문제를 해결하나요? 핵심 기능은?" multiline rows={2} required />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Field label="타겟 고객" name="target" value={idea.target} onChange={handleChange} placeholder="예: 20-30대 반려동물 보호자" />
          <Field label="수익 모델" name="revenueModel" value={idea.revenueModel} onChange={handleChange} placeholder="예: 구독료, 광고, 중개 수수료" />
        </div>
      </div>

      <button onClick={handleAnalyze} disabled={loading}
        className="w-full flex items-center justify-center gap-3 py-4 rounded-xl font-semibold text-base transition-all"
        style={{ background: loading ? '#A8BBA2' : '#6B8F71', color: '#FDFCF7', boxShadow: '0 4px 14px rgba(107,143,113,0.3)', cursor: loading ? 'not-allowed' : 'pointer' }}
      >
        {loading ? <><Loader2 size={20} className="animate-spin" /> AI 분석 중...</> : <><Sparkles size={20} /> AI로 분석하기</>}
      </button>

      {feedback && (
        <div className="animate-slide-up" style={{ background: '#EFF4EC', border: '1px solid #C8DCC2', borderRadius: '16px', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Sparkles size={16} style={{ color: '#6B8F71' }} />
            <span style={{ color: '#4A7355', fontWeight: 600, fontSize: '14px' }}>스타트업 멘토 의견</span>
            {loading && <span style={{ fontSize: '11px', color: '#A8B5A2' }} className="cursor-blink">입력 중</span>}
          </div>
          <div>{renderMarkdown(feedback)}</div>
        </div>
      )}
    </div>
  );
}
