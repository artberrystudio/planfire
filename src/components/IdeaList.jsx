import { Plus, Flame, Lightbulb, Trash2, ChevronRight, Calendar, Tag } from 'lucide-react';

const CATEGORY_COLORS = {
  'SaaS':      { bg: '#EBF0F5', text: '#3D6B8F', border: '#C5D8E8' },
  '커머스':   { bg: '#EFF5EB', text: '#3D6B4A', border: '#BDD9B2' },
  '플랫폼':  { bg: '#F0EBF5', text: '#6B3D8F', border: '#D4B8E8' },
  '소셜':     { bg: '#F5EBF0', text: '#8F3D6B', border: '#E8B8D4' },
  'O2O':      { bg: '#F5F0EB', text: '#8F6B3D', border: '#E8D4B8' },
  '핀테크':  { bg: '#F5F5EB', text: '#7A7A30', border: '#E0E0A8' },
  '헬스케어': { bg: '#F5EBEB', text: '#8F3D3D', border: '#E8B8B8' },
  'AI/ML':    { bg: '#EBF5F5', text: '#3D7A7A', border: '#B8E0E0' },
  '기타':     { bg: '#F0EFEA', text: '#6B6B5F', border: '#D8D6CC' },
};

function getProgress(idea) {
  const total = (idea.actionItems || []).length;
  const done = (idea.actionItems || []).filter(i => i.done).length;
  return total > 0 ? Math.round((done / total) * 100) : 0;
}

function formatDate(iso) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export default function IdeaList({ ideas, onSelect, onNew, onDelete }) {
  return (
    <div className="animate-fade-in">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3" style={{ color: '#2C3325' }}>
            <Flame style={{ color: '#C17B4A' }} size={30} />
            PlanFire
          </h1>
          <p className="mt-1 text-sm" style={{ color: '#7A8C73' }}>아이디어를 불태워 사업으로 만드세요 🔥</p>
        </div>
        <button
          onClick={onNew}
          className="flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all hover:scale-105 active:scale-95"
          style={{ background: '#6B8F71', color: '#FDFCF7', boxShadow: '0 4px 14px rgba(107,143,113,0.35)' }}
        >
          <Plus size={19} />
          새 아이디어
        </button>
      </div>

      {/* 통계 */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: '전체 아이디어', value: ideas.length, bg: '#EFF4EC', text: '#4A7355', border: '#C8DCC2' },
          { label: '실행 중', value: ideas.filter(i => (i.actionItems||[]).some(a => a.done)).length, bg: '#EAF5F0', text: '#3A7060', border: '#B8DDD4' },
          { label: '평균 진행률', value: ideas.length ? Math.round(ideas.reduce((a,b) => a + getProgress(b), 0) / ideas.length) + '%' : '0%', bg: '#F4F0E8', text: '#7A6040', border: '#DDD0B8' },
        ].map(s => (
          <div key={s.label} className="rounded-2xl p-4 border" style={{ background: s.bg, borderColor: s.border }}>
            <div className="text-2xl font-bold" style={{ color: s.text }}>{s.value}</div>
            <div className="text-sm mt-1" style={{ color: '#7A8C73' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* 목록 */}
      {ideas.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24" style={{ color: '#B0BBA8' }}>
          <Lightbulb size={56} className="mb-4 opacity-40" />
          <p className="text-lg font-medium">아직 아이디어가 없어요</p>
          <p className="text-sm mt-1">새 아이디어 버튼을 눌러 시작하세요!</p>
          <button onClick={onNew}
            className="mt-6 px-6 py-3 rounded-xl font-semibold transition-all"
            style={{ background: '#6B8F71', color: '#FDFCF7' }}
          >
            첫 아이디어 만들기
          </button>
        </div>
      ) : (
        <div className="grid gap-3">
          {ideas.map(idea => {
            const progress = getProgress(idea);
            const cat = CATEGORY_COLORS[idea.category] || CATEGORY_COLORS['기타'];
            return (
              <div
                key={idea.id}
                onClick={() => onSelect(idea.id)}
                className="card card-hover cursor-pointer group animate-slide-up"
                style={{ padding: '20px' }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h3 className="text-base font-semibold transition-colors group-hover:text-[#4A7355] truncate" style={{ color: '#2C3325' }}>
                        {idea.name || '(이름 없음)'}
                      </h3>
                      {idea.category && (
                        <span className="text-xs px-2 py-0.5 rounded-full border font-medium flex items-center gap-1"
                          style={{ background: cat.bg, color: cat.text, borderColor: cat.border }}>
                          <Tag size={9} />
                          {idea.category}
                        </span>
                      )}
                    </div>
                    <p className="text-sm line-clamp-2 mb-3" style={{ color: '#7A8C73' }}>
                      {idea.problem || '문제 정의를 입력해주세요'}
                    </p>
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <div className="flex justify-between text-xs mb-1" style={{ color: '#A8B5A2' }}>
                          <span>실행 진행률</span>
                          <span style={{ color: '#6B8F71', fontWeight: 600 }}>{progress}%</span>
                        </div>
                        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#E8E4DA' }}>
                          <div className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${progress}%`, background: 'linear-gradient(to right, #6B8F71, #4A7355)' }} />
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-xs" style={{ color: '#B0BBA8' }}>
                        <Calendar size={11} />
                        {formatDate(idea.updatedAt)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={e => { e.stopPropagation(); onDelete(idea.id); }}
                      className="p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      style={{ color: '#C4A89A' }}
                      onMouseEnter={e => { e.currentTarget.style.color = '#B05A4A'; e.currentTarget.style.background = '#FDF0ED'; }}
                      onMouseLeave={e => { e.currentTarget.style.color = '#C4A89A'; e.currentTarget.style.background = 'transparent'; }}
                    >
                      <Trash2 size={15} />
                    </button>
                    <ChevronRight size={18} className="transition-colors group-hover:text-[#6B8F71]" style={{ color: '#C8D0C4' }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
