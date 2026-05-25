const STORAGE_KEY = 'planfire_ideas';

export function loadIdeas() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveIdeas(ideas) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
}

export function createIdea(overrides = {}) {
  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    // 기획
    name: '',
    category: '',
    problem: '',
    solution: '',
    target: '',
    revenueModel: '',
    aiPlanningFeedback: '',
    // 캔버스
    canvas: {
      keyPartners: '',
      keyActivities: '',
      keyResources: '',
      valueProposition: '',
      customerRelationships: '',
      channels: '',
      customerSegments: '',
      costStructure: '',
      revenueStreams: '',
    },
    // 검증
    validation: {
      marketSize: 3,
      techDifficulty: 3,
      competition: 3,
      profitability: 3,
      capability: 3,
    },
    aiValidationFeedback: '',
    // 실행계획
    actionItems: [],
    ...overrides,
  };
}

export function updateIdea(ideas, id, patch) {
  return ideas.map(idea =>
    idea.id === id
      ? { ...idea, ...patch, updatedAt: new Date().toISOString() }
      : idea
  );
}

export function deleteIdea(ideas, id) {
  return ideas.filter(idea => idea.id !== id);
}
