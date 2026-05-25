/**
 * Claude API 호출 유틸리티
 * API 키는 환경변수 VITE_ANTHROPIC_API_KEY 에서 읽음
 */

const API_URL = 'https://api.anthropic.com/v1/messages';

function getApiKey() {
  return import.meta.env.VITE_ANTHROPIC_API_KEY || localStorage.getItem('planfire_api_key') || '';
}

async function callClaude(systemPrompt, userPrompt, onChunk) {
  const API_KEY = getApiKey();
  if (!API_KEY) {
    throw new Error('API 키가 설정되지 않았습니다. 우측 상단의 🔑 버튼을 눌러 API 키를 입력해주세요.');
  }

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      stream: true,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`API 오류 (${response.status}): ${err}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split('\n');
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6).trim();
        if (data === '[DONE]') continue;
        try {
          const parsed = JSON.parse(data);
          if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
            fullText += parsed.delta.text;
            onChunk?.(fullText);
          }
        } catch {
          // 무시
        }
      }
    }
  }

  return fullText;
}

// ── 기획 AI 분석 ──────────────────────────────────────────
export async function analyzePlanning(idea, onChunk) {
  const system = `당신은 10년 경력의 스타트업 멘토입니다. 창업자의 아이디어를 듣고 실용적이고 솔직한 피드백을 한국어로 제공합니다.
마크다운을 활용해 구조적으로 작성하세요. 이모지를 적절히 사용해 가독성을 높이세요.`;

  const user = `다음 사업 아이디어를 분석해주세요:

**아이디어명:** ${idea.name}
**카테고리:** ${idea.category}
**해결하려는 문제:** ${idea.problem}
**솔루션:** ${idea.solution}
**타겟 고객:** ${idea.target}
**수익 모델:** ${idea.revenueModel}

아래 항목으로 피드백을 주세요:
1. 핵심 강점 (2-3가지)
2. 주요 리스크 및 도전과제 (2-3가지)
3. 차별화 포인트 제안
4. 초기 MVP 추천 방향
5. 종합 의견 (스타트업 멘토로서 솔직한 한 줄 평가)`;

  return callClaude(system, user, onChunk);
}

// ── 비즈니스 모델 캔버스 자동 생성 ──────────────────────────
export async function generateCanvas(idea, onChunk) {
  const system = `당신은 비즈니스 모델 전문가입니다. 주어진 사업 아이디어를 바탕으로 비즈니스 모델 캔버스 9개 항목을 채워주세요.
각 항목은 간결하고 실용적으로, 불릿 포인트(•)로 2-4개씩 작성하세요. 한국어로 작성하세요.`;

  const user = `아이디어: ${idea.name}
문제: ${idea.problem}
솔루션: ${idea.solution}
타겟: ${idea.target}
수익모델: ${idea.revenueModel}

다음 JSON 형식으로만 응답하세요 (마크다운 코드블록 없이):
{
  "keyPartners": "핵심 파트너 내용",
  "keyActivities": "핵심 활동 내용",
  "keyResources": "핵심 자원 내용",
  "valueProposition": "가치 제안 내용",
  "customerRelationships": "고객 관계 내용",
  "channels": "채널 내용",
  "customerSegments": "고객 세그먼트 내용",
  "costStructure": "비용 구조 내용",
  "revenueStreams": "수익 흐름 내용"
}`;

  let raw = '';
  const result = await callClaude(system, user, (text) => {
    raw = text;
    onChunk?.(text);
  });

  try {
    const jsonStr = result.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(jsonStr);
  } catch {
    return null;
  }
}

// ── 검증 AI 투자자 피드백 ──────────────────────────────────
export async function analyzeValidation(idea, onChunk) {
  const scores = idea.validation;
  const system = `당신은 시리즈 A 투자자입니다. 창업자가 자체 평가한 점수를 바탕으로 투자 관점에서 솔직하고 날카로운 피드백을 한국어로 제공합니다.`;

  const user = `사업 아이디어: ${idea.name}
솔루션: ${idea.solution}
타겟: ${idea.target}

창업자 자체 평가 (1-5점):
- 시장 크기: ${scores.marketSize}/5
- 기술 난이도: ${scores.techDifficulty}/5 (높을수록 어려움)
- 경쟁 강도: ${scores.competition}/5 (높을수록 치열)
- 수익성: ${scores.profitability}/5
- 팀 역량: ${scores.capability}/5

투자자 관점에서 아래를 분석해주세요:
1. 투자 매력도 총평 (⭐ 1-5점 평가 포함)
2. 가장 우려되는 점 (2가지)
3. 투자 전 반드시 검증해야 할 가설 (2가지)
4. 만약 투자한다면 / 투자하지 않는다면 그 이유
5. 한 줄 최종 결론`;

  return callClaude(system, user, onChunk);
}

// ── 실행계획 체크리스트 생성 ──────────────────────────────
export async function generateActionItems(idea, onChunk) {
  const system = `당신은 창업 코치입니다. 사업 아이디어의 초기 실행을 위한 구체적이고 실행 가능한 체크리스트를 만들어주세요.`;

  const user = `사업 아이디어: ${idea.name}
문제: ${idea.problem}
솔루션: ${idea.solution}
타겟: ${idea.target}
수익모델: ${idea.revenueModel}

이 아이디어를 실제로 시작하기 위한 초기 실행 체크리스트 10개를 만들어주세요.
우선순위 순서로, 각 항목은 1-2주 내 완료 가능한 구체적인 액션이어야 합니다.

다음 JSON 배열 형식으로만 응답하세요:
[
  {"id": 1, "text": "실행 항목", "category": "리서치|개발|마케팅|법무|재무|기타", "done": false},
  ...
]`;

  let raw = '';
  const result = await callClaude(system, user, (text) => {
    raw = text;
    onChunk?.(text);
  });

  try {
    const jsonStr = result.replace(/```json\n?|\n?```/g, '').trim();
    const items = JSON.parse(jsonStr);
    return items.map((item, i) => ({
      id: crypto.randomUUID(),
      text: item.text,
      category: item.category || '기타',
      done: false,
    }));
  } catch {
    return [];
  }
}
