// Ядро состояния, честная математика диагностики, расчет эталона Junior и генераторы текстов

function getActiveDirection() {
  return (window.DIRECTIONS && window.DIRECTIONS[state.activeDirection]) || window.DIRECTIONS.analytics;
}

function buildEmptyAnswers(dir) {
  const answers = {};
  const tools = {};
  (dir.clusters || []).forEach(c => {
    answers[c.id] = null;
    tools[c.id] = [];
  });
  return { answers, tools };
}

function createInitialState() {
  const dir = window.DIRECTIONS.analytics;
  const empty = buildEmptyAnswers(dir);
  return {
    activeDirection: 'analytics',
    entryScenario: 'test_4d', // 'test_4d' | 'course_selected' | 'course_none' | 'direct'
    testRecommendedRole: 'data_analyst',
    courseSelectedRole: 'sys_analyst',
    directSphereSelected: false,
    showOtherRolesInTest: false,
    currentStep: 1, // 1..4
    selectedRoles: ['data_analyst'],
    activeDiagRole: 'data_analyst',
    pastSphere: 'finance',
    answers: empty.answers,
    selectedTools: empty.tools,
    resumeForm: {
      fullName: '',
      city: 'Москва / Удалённо',
      workFormat: 'Удалённая работа / Гибрид',
      telegram: '',
      email: '',
      portfolioUrl: '',
      aboutText: '',
      aboutManuallyEdited: false,
      pastCompany: '',
      pastRole: '',
      pastPeriod: '',
      pastAchievements: '',
      education: '',
      customProjects: [] // { id, title, tools, desc }
    }
  };
}

let state = createInitialState();

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hasCoffeeCase() {
  return state.entryScenario === 'course_selected' || state.entryScenario === 'course_none';
}

function getPastSphereObj() {
  return PAST_SPHERES.find(s => s.id === state.pastSphere) || PAST_SPHERES[0];
}

function getAnsweredCount() {
  const dir = getActiveDirection();
  return dir.clusters.filter(c => state.answers[c.id] !== null && state.answers[c.id] !== undefined).length;
}

function areAllClustersAnswered() {
  const dir = getActiveDirection();
  return getAnsweredCount() === dir.clusters.length;
}

function getSelectedRoleIds() {
  const dir = getActiveDirection();
  const valid = (state.selectedRoles || []).filter(id => !!dir.roles[id]);
  if (valid.length > 0) return valid;
  return [dir.roleOrder[0]];
}

// Честная математика расчета готовности (0% при отсутствии опыта, +5% при прохождении микро-кейса курса)
function calculateRoleMetrics(roleId) {
  const dir = getActiveDirection();
  const role = dir.roles[roleId] || dir.roles[dir.roleOrder[0]];
  let maxWeight = 0;
  let earnedWeight = 0;
  let activeCount = 0;
  let baseCount = 0;
  let zeroCount = 0;

  const clusterDetails = dir.clusters.map(c => {
    const rel = (c.roleRelevance && c.roleRelevance[role.id]) || 0;
    const lvl = state.answers[c.id] === null || state.answers[c.id] === undefined ? 0 : state.answers[c.id];
    const checkedTools = state.selectedTools[c.id] || [];

    maxWeight += rel;
    if (lvl === 2) {
      activeCount++;
      const totalTools = (c.levels[2].tools || []).length || 1;
      const toolFactor = checkedTools.length > 0 ? (0.85 + 0.15 * Math.min(1, checkedTools.length / totalTools)) : 0.85;
      earnedWeight += rel * toolFactor;
    } else if (lvl === 1) {
      baseCount++;
      const totalTools = (c.levels[1].tools || []).length || 1;
      const toolFactor = checkedTools.length > 0 ? (0.35 + 0.15 * Math.min(1, checkedTools.length / totalTools)) : 0.35;
      earnedWeight += rel * toolFactor;
    } else {
      zeroCount++;
    }

    return {
      cluster: c,
      relevance: rel,
      level: lvl,
      checkedTools: checkedTools
    };
  });

  // Сортировка строго: В активе (2) -> База есть (1) -> С нуля (0), внутри по релевантности к роли
  clusterDetails.sort((a, b) => {
    if (b.level !== a.level) return b.level - a.level;
    if (b.relevance !== a.relevance) return b.relevance - a.relevance;
    return a.cluster.num - b.cluster.num;
  });

  // Стек дает до 75% общей готовности резюме (25% — реальные проекты портфолио, которых у новичка пока нет)
  const rawStackPct = maxWeight > 0 ? (earnedWeight / maxWeight) * 75 : 0;
  const coffeeBonus = hasCoffeeCase() ? 5 : 0;
  const readinessPct = Math.min(80, Math.round(rawStackPct + coffeeBonus));

  return {
    roleId: role.id,
    role: role,
    readinessPct: readinessPct,
    activeCount: activeCount,
    baseCount: baseCount,
    zeroCount: zeroCount,
    clusterDetails: clusterDetails
  };
}

function getSortedRoleMetrics(roleIds) {
  const ids = roleIds && roleIds.length ? roleIds : getSelectedRoleIds();
  return ids.map(id => calculateRoleMetrics(id)).sort((a, b) => b.readinessPct - a.readinessPct);
}

// 4-критериальный расчет соответствия готового резюме эталону Junior (Шаг 4)
function calculateBenchmarkCompliance(roleId) {
  const m = calculateRoleMetrics(roleId);
  const f = state.resumeForm;

  // 1. Целевой стек (40%)
  let coreMax = 0;
  let coreEarned = 0;
  m.clusterDetails.forEach(item => {
    const w = item.relevance;
    coreMax += w;
    if (item.level === 2) coreEarned += w;
    else if (item.level === 1) coreEarned += w * 0.45;
  });
  const stackScore = coreMax > 0 ? Math.round((coreEarned / coreMax) * 40) : 0;

  // 2. Глубина владения и подтвержденные инструменты (20%)
  let depthEarned = 0;
  let depthMax = 0;
  m.clusterDetails.forEach(item => {
    if (item.relevance >= 6) {
      depthMax += 1;
      if (item.level === 2) {
        depthEarned += item.checkedTools.length > 0 ? 1 : 0.75;
      } else if (item.level === 1) {
        depthEarned += item.checkedTools.length > 0 ? 0.35 : 0.2;
      }
    }
  });
  const depthScore = depthMax > 0 ? Math.round((depthEarned / depthMax) * 20) : 0;

  // 3. Портфолио и кейсы (25%)
  let portfolioScore = 0;
  if (hasCoffeeCase()) portfolioScore += 5;
  const customCount = (f.customProjects || []).filter(p => (p.title || '').trim().length > 0).length;
  portfolioScore += Math.min(20, customCount * 10);
  portfolioScore = Math.min(25, portfolioScore);

  // 4. Упаковка, контакты и опыт (15%)
  let packScore = 0;
  if ((f.fullName || '').trim().length >= 2 && ((f.telegram || '').trim() || (f.email || '').trim())) packScore += 4;
  if ((f.aboutText || '').trim().length >= 30) packScore += 4;
  if ((f.pastCompany || '').trim() || (f.pastRole || '').trim() || m.activeCount > 0 || m.baseCount > 0) packScore += 4;
  if ((f.education || '').trim().length >= 3) packScore += 3;

  const total = Math.min(100, stackScore + depthScore + portfolioScore + packScore);

  return {
    total: total,
    criteria: [
      { label: 'Целевой стек', score: stackScore, max: 40, desc: 'Покрытие ключевых навыков роли' },
      { label: 'Глубина владения', score: depthScore, max: 20, desc: 'Уверенная практика vs базовый уровень' },
      { label: 'Портфолио и кейсы', score: portfolioScore, max: 25, desc: 'Практические проекты для HR' },
      { label: 'Упаковка резюме', score: packScore, max: 15, desc: 'Контакты, «О себе», прошлый опыт' }
    ]
  };
}

// Точная автосборка блока «О себе» строго по ответам Шага 2
function generateAboutText(roleId) {
  const m = calculateRoleMetrics(roleId);
  const sphere = getPastSphereObj();

  const activeItems = m.clusterDetails.filter(d => d.level === 2);
  const baseItems = m.clusterDetails.filter(d => d.level === 1);

  const formatItem = (d) => {
    const baseName = d.cluster.stackTitle;
    if (d.checkedTools && d.checkedTools.length > 0) {
      const shortTools = d.checkedTools.slice(0, 2).join(', ');
      return `${baseName} (${shortTools})`;
    }
    return baseName;
  };

  if (activeItems.length === 0 && baseItems.length === 0) {
    if (sphere.id === 'no_experience') {
      return `Начинающий специалист, развиваюсь в направлении «${m.role.title}». Осваиваю профильный стек с нуля, делаю упор на структурирование данных, системное мышление и решение практических бизнес-задач.`;
    }
    return `Перехожу в профессию «${m.role.title}» из сферы ${sphere.resumePhrase}. Моя сильная сторона — ${sphere.transferableStrength}. Сейчас целенаправленно осваиваю профильный стек инструментов с нуля и готов(а) к стартовым задачам и стажировке.`;
  }

  const parts = [];
  if (sphere.id === 'no_experience') {
    parts.push(`Начинающий ${m.role.title.toLowerCase()} с фокусом на практические задачи бизнеса.`);
  } else {
    parts.push(`Перехожу на позицию «${m.role.title}» с бэкграундом в сфере ${sphere.resumePhrase} (${sphere.transferableStrength}).`);
  }

  if (activeItems.length > 0) {
    const list = activeItems.slice(0, 3).map(formatItem).join('; ');
    parts.push(`В уверенной практике применяю: ${list}.`);
  }

  if (baseItems.length > 0) {
    const list = baseItems.slice(0, 3).map(d => d.cluster.stackTitle).join(', ');
    parts.push(`На базовом уровне знаком(а) с направлениями: ${list} — активно углубляю эти навыки до стандарта Junior.`);
  }

  return parts.join(' ');
}

// Генератор Сопроводительного письма (Cover Letter) для Шага 3
function generateCoverLetter(roleId) {
  const m = calculateRoleMetrics(roleId);
  const sphere = getPastSphereObj();
  const activeItems = m.clusterDetails.filter(d => d.level === 2);
  const baseItems = m.clusterDetails.filter(d => d.level === 1);

  const strengthLine = activeItems.length > 0
    ? `Уже сейчас уверенно закрываю задачи по направлениям: ${activeItems.slice(0, 3).map(d => d.cluster.stackTitle).join(', ')}.`
    : (baseItems.length > 0
        ? `Имею базовую практику по направлениям: ${baseItems.slice(0, 3).map(d => d.cluster.stackTitle).join(', ')} и активно развиваю их на реальных кейсах.`
        : `Сейчас активно осваиваю ключевые инструменты направления (${m.role.keyStack.slice(0, 3).join(', ')}) и готов(а) выполнять тестовое задание.`);

  const portfolioLine = hasCoffeeCase()
    ? `В портфолио уже есть разобранный практический кейс по аудиту воронки и метрик, и я продолжаю пополнять его проектами.`
    : `Готов(а) выполнить тестовое задание, чтобы продемонстрировать логику рассуждений и аккуратность работы с данными.`;

  return `Здравствуйте!

Откликаюсь на вакансию «${m.role.title}». ${sphere.coverLetterBridge}

${strengthLine} ${portfolioLine}

Буду рад(а) обсудить задачи команды и пройти техническое интервью или тестовое задание.

С уважением,
${(state.resumeForm.fullName || '').trim() || '[Ваше имя]'}`;
}
