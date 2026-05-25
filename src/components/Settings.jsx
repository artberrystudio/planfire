import { useState, useEffect } from 'react';
import { X, Trash2, Cloud, CloudOff, CheckCircle2, Loader2, ExternalLink, Copy, RefreshCw, AlertCircle } from 'lucide-react';
import { saveSupabaseConfig, testConnection, isConfigured, getUserId } from '../utils/supabase';

const s = {
  overlay: { position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(44,51,37,0.4)', backdropFilter: 'blur(4px)', padding: '16px' },
  modal: { background: '#FDFCF7', border: '1px solid #E0DDD3', borderRadius: '20px', width: '100%', maxWidth: '500px', boxShadow: '0 20px 60px rgba(44,51,37,0.15)', maxHeight: '90vh', overflowY: 'auto' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 24px 0' },
  body: { padding: '20px 24px 24px', display: 'flex', flexDirection: 'column', gap: '20px' },
  section: { background: '#F8F7F2', border: '1px solid #E8E4DA', borderRadius: '14px', padding: '18px' },
  label: { fontSize: '12px', fontWeight: 600, color: '#7A8C73', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' },
  input: { width: '100%', background: '#FDFCF7', border: '1px solid #DDD9CE', borderRadius: '10px', padding: '10px 14px', color: '#2C3325', fontSize: '13px', fontFamily: 'monospace', outline: 'none' },
  btn: (color = '#6B8F71', bg = null) => ({ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '10px 16px', background: bg || color, border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, color: bg ? color : '#FDFCF7', transition: 'all 0.2s' }),
};

export default function Settings({ ideas, onLoadIdeas, onClose }) {
  const [sbUrl, setSbUrl] = useState(localStorage.getItem('planfire_sb_url') || '');
  const [sbKey, setSbKey] = useState(localStorage.getItem('planfire_sb_key') || '');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null); // 'ok' | 'fail' | null
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const userId = getUserId();
  const connected = isConfigured();

  async function handleTest() {
    if (!sbUrl || !sbKey) { setTestResult('fail'); return; }
    setTesting(true); setTestResult(null);
    try {
      await testConnection(sbUrl, sbKey);
      saveSupabaseConfig(sbUrl, sbKey);
      setTestResult('ok');
    } catch (e) {
      setTestResult('fail');
    } finally { setTesting(false); }
  }

  async function handleSyncUp() {
    setSyncing(true); setSyncMsg('');
    try {
      const { syncToServer } = await import('../utils/supabase');
      await syncToServer(ideas);
      setSyncMsg('✅ 서버에 저장 완료!');
    } catch (e) { setSyncMsg('❌ ' + e.message); }
    finally { setSyncing(false); }
  }

  async function handleSyncDown() {
    setSyncing(true); setSyncMsg('');
    try {
      const { loadFromServer } = await import('../utils/supabase');
      const serverIdeas = await loadFromServer();
      onLoadIdeas(serverIdeas);
      setSyncMsg(`✅ 서버에서 ${serverIdeas.length}개 불러옴!`);
    } catch (e) { setSyncMsg('❌ ' + e.message); }
    finally { setSyncing(false); }
  }

  function handleClearCache() {
    if (!confirm('로컬 데이터를 모두 삭제할까요?\n(서버에 저장된 데이터는 유지됩니다)')) return;
    const keysToKeep = ['planfire_api_key', 'planfire_sb_url', 'planfire_sb_key', 'planfire_user_id'];
    const saved = {};
    keysToKeep.forEach(k => { saved[k] = localStorage.getItem(k); });
    localStorage.clear();
    keysToKeep.forEach(k => { if (saved[k]) localStorage.setItem(k, saved[k]); });
    alert('캐시가 삭제됐습니다. 페이지를 새로고침합니다.');
    window.location.reload();
  }

  function copyUserId() {
    navigator.clipboard.writeText(userId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div style={s.overlay}>
      <div style={s.modal} className="animate-slide-up">
        {/* 헤더 */}
        <div style={s.header}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#2C3325' }}>⚙️ 설정</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: '8px', color: '#A8B5A2' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#F0EFEA'; e.currentTarget.style.color = '#5A6B57'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#A8B5A2'; }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={s.body}>

          {/* ── 서버 저장 ── */}
          <div style={s.section}>
            <div style={s.label}>☁️ 서버 저장 (Supabase)</div>

            {/* 연결 상태 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', padding: '10px 12px', background: connected ? '#EFF4EC' : '#FDF5ED', borderRadius: '8px', border: `1px solid ${connected ? '#C8DCC2' : '#F0D8BC'}` }}>
              {connected ? <CheckCircle2 size={15} style={{ color: '#6B8F71' }} /> : <CloudOff size={15} style={{ color: '#C17B4A' }} />}
              <span style={{ fontSize: '13px', color: connected ? '#4A7355' : '#9A5A2A', fontWeight: 500 }}>
                {connected ? '서버에 연결됨' : '서버 미연결 — 로컬에만 저장 중'}
              </span>
            </div>

            {/* 내 유저 ID */}
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', color: '#A8B5A2', marginBottom: '6px' }}>내 유저 ID (다른 기기에서 데이터 불러올 때 사용)</div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <div style={{ flex: 1, background: '#FDFCF7', border: '1px solid #E0DDD3', borderRadius: '8px', padding: '8px 12px', fontSize: '12px', fontFamily: 'monospace', color: '#5A6B57' }}>{userId}</div>
                <button onClick={copyUserId} style={s.btn(copied ? '#6B8F71' : '#A8B5A2', '#F0EFEA')}>
                  {copied ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                </button>
              </div>
            </div>

            {/* Supabase 설정 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
              <div>
                <div style={{ fontSize: '12px', color: '#7A8C73', marginBottom: '5px', fontWeight: 500 }}>Project URL</div>
                <input value={sbUrl} onChange={e => setSbUrl(e.target.value)} placeholder="https://xxxx.supabase.co"
                  style={s.input}
                  onFocus={e => { e.target.style.borderColor = '#6B8F71'; e.target.style.boxShadow = '0 0 0 3px rgba(107,143,113,0.12)'; }}
                  onBlur={e => { e.target.style.borderColor = '#DDD9CE'; e.target.style.boxShadow = 'none'; }}
                />
              </div>
              <div>
                <div style={{ fontSize: '12px', color: '#7A8C73', marginBottom: '5px', fontWeight: 500 }}>Anon Key</div>
                <input type="password" value={sbKey} onChange={e => setSbKey(e.target.value)} placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  style={s.input}
                  onFocus={e => { e.target.style.borderColor = '#6B8F71'; e.target.style.boxShadow = '0 0 0 3px rgba(107,143,113,0.12)'; }}
                  onBlur={e => { e.target.style.borderColor = '#DDD9CE'; e.target.style.boxShadow = 'none'; }}
                />
              </div>
            </div>

            {/* 테스트 연결 버튼 */}
            <button onClick={handleTest} disabled={testing}
              style={{ ...s.btn('#6B8F71'), width: '100%', marginBottom: testResult ? '10px' : '0', opacity: testing ? 0.7 : 1 }}
            >
              {testing ? <Loader2 size={15} className="animate-spin" /> : <Cloud size={15} />}
              {testing ? '연결 확인 중...' : '연결 테스트 & 저장'}
            </button>

            {testResult === 'ok' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#4A7355', padding: '8px 12px', background: '#EFF4EC', borderRadius: '8px' }}>
                <CheckCircle2 size={14} /> 연결 성공! 설정이 저장됐습니다.
              </div>
            )}
            {testResult === 'fail' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#9A3A2A', padding: '8px 12px', background: '#FDF0ED', borderRadius: '8px' }}>
                <AlertCircle size={14} /> 연결 실패. URL과 키를 확인해주세요.
              </div>
            )}

            {/* Supabase 가이드 링크 */}
            <a href="https://supabase.com" target="_blank" rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#A8B5A2', textDecoration: 'none', marginTop: '12px' }}
            >
              <ExternalLink size={11} /> Supabase 무료 계정 만들기
            </a>
          </div>

          {/* ── 동기화 버튼 ── */}
          {connected && (
            <div style={s.section}>
              <div style={s.label}>🔄 데이터 동기화</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button onClick={handleSyncUp} disabled={syncing}
                  style={{ ...s.btn('#6B8F71'), opacity: syncing ? 0.7 : 1 }}
                >
                  {syncing ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
                  서버에 저장
                </button>
                <button onClick={handleSyncDown} disabled={syncing}
                  style={{ ...s.btn('#4A7355'), opacity: syncing ? 0.7 : 1 }}
                >
                  {syncing ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
                  서버에서 불러오기
                </button>
              </div>
              {syncMsg && (
                <div style={{ marginTop: '10px', fontSize: '13px', color: syncMsg.startsWith('✅') ? '#4A7355' : '#9A3A2A', padding: '8px 12px', background: syncMsg.startsWith('✅') ? '#EFF4EC' : '#FDF0ED', borderRadius: '8px' }}>
                  {syncMsg}
                </div>
              )}
            </div>
          )}

          {/* ── 캐시 지우기 ── */}
          <div style={s.section}>
            <div style={s.label}>🗑️ 로컬 데이터</div>
            <p style={{ fontSize: '13px', color: '#7A8C73', marginBottom: '12px', lineHeight: '1.6' }}>
              브라우저에 저장된 아이디어 데이터를 삭제합니다.<br />
              서버에 저장된 데이터는 유지됩니다.
            </p>
            <button onClick={handleClearCache}
              style={{ ...s.btn('#B05A4A', '#FDF0ED'), width: '100%' }}
              onMouseEnter={e => e.currentTarget.style.background = '#F8E4E0'}
              onMouseLeave={e => e.currentTarget.style.background = '#FDF0ED'}
            >
              <Trash2 size={15} />
              로컬 캐시 전체 삭제
            </button>
          </div>

          {/* ── Supabase 테이블 생성 SQL ── */}
          <details style={{ cursor: 'pointer' }}>
            <summary style={{ fontSize: '13px', color: '#A8B5A2', fontWeight: 500, padding: '4px 0' }}>
              📋 Supabase 테이블 생성 SQL 보기
            </summary>
            <pre style={{ marginTop: '10px', background: '#2C3325', color: '#A8DCA0', borderRadius: '10px', padding: '14px', fontSize: '12px', overflowX: 'auto', lineHeight: '1.6' }}>
{`create table planfire_data (
  user_id text primary key,
  ideas   jsonb default '[]',
  updated_at timestamptz default now()
);

alter table planfire_data
  enable row level security;

create policy "public read/write"
  on planfire_data
  for all using (true)
  with check (true);`}
            </pre>
          </details>

        </div>
      </div>
    </div>
  );
}
