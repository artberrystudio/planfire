import { useState } from 'react';
import { Key, ExternalLink, X } from 'lucide-react';

export default function ApiKeyModal({ onSave, onClose }) {
  const [key, setKey] = useState('');
  const [show, setShow] = useState(false);

  function handleSave() {
    if (!key.trim()) return;
    localStorage.setItem('planfire_api_key', key.trim());
    onSave(key.trim());
    onClose();
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(44,51,37,0.4)', backdropFilter: 'blur(4px)' }}>
      <div className="animate-slide-up"
        style={{ background: '#FDFCF7', border: '1px solid #E0DDD3', borderRadius: '20px', padding: '28px', width: '100%', maxWidth: '420px', margin: '16px', boxShadow: '0 20px 60px rgba(44,51,37,0.15)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ padding: '8px', background: '#EFF4EC', borderRadius: '10px' }}>
              <Key size={18} style={{ color: '#6B8F71' }} />
            </div>
            <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#2C3325' }}>Claude API 키 설정</h3>
          </div>
          <button onClick={onClose}
            style={{ padding: '6px', background: 'none', border: 'none', cursor: 'pointer', color: '#A8B5A2', borderRadius: '8px', transition: 'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#F0EFEA'; e.currentTarget.style.color = '#5A6B57'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#A8B5A2'; }}
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ fontSize: '13px', color: '#7A8C73', marginBottom: '16px', lineHeight: '1.6' }}>
          AI 기능을 사용하려면 Anthropic API 키가 필요합니다. 키는 브라우저에만 저장되며 서버로 전송되지 않습니다.
        </p>

        <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer"
          style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#6B8F71', textDecoration: 'none', marginBottom: '16px' }}
        >
          <ExternalLink size={13} /> console.anthropic.com 에서 발급받기
        </a>

        <div style={{ position: 'relative', marginBottom: '20px' }}>
          <input type={show ? 'text' : 'password'} value={key} onChange={e => setKey(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSave()}
            placeholder="sk-ant-api03-..."
            style={{ width: '100%', background: '#F8F7F2', border: '1px solid #DDD9CE', borderRadius: '12px', padding: '12px 70px 12px 16px', color: '#2C3325', fontFamily: 'monospace', fontSize: '13px', outline: 'none' }}
            onFocus={e => { e.target.style.borderColor = '#6B8F71'; e.target.style.boxShadow = '0 0 0 3px rgba(107,143,113,0.12)'; }}
            onBlur={e => { e.target.style.borderColor = '#DDD9CE'; e.target.style.boxShadow = 'none'; }}
          />
          <button onClick={() => setShow(s => !s)}
            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', color: '#A8B5A2' }}
          >
            {show ? '숨기기' : '보기'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={onClose}
            style={{ flex: 1, padding: '12px', background: '#F0EFEA', border: '1px solid #E0DDD3', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', fontWeight: 500, color: '#5A6B57', transition: 'all 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.background = '#E8E4DA'}
            onMouseLeave={e => e.currentTarget.style.background = '#F0EFEA'}
          >
            나중에
          </button>
          <button onClick={handleSave} disabled={!key.trim()}
            style={{ flex: 1, padding: '12px', background: key.trim() ? '#6B8F71' : '#B8CDB8', border: 'none', borderRadius: '12px', cursor: key.trim() ? 'pointer' : 'not-allowed', fontSize: '14px', fontWeight: 600, color: '#FDFCF7', transition: 'all 0.2s', boxShadow: key.trim() ? '0 4px 12px rgba(107,143,113,0.3)' : 'none' }}
          >
            저장하기
          </button>
        </div>
      </div>
    </div>
  );
}
