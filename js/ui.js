// Интерфейс 4 экранов, модальное окно кейса и обработчики событий

function renderAll() {
  renderTopDemoBar();
  renderSubHeader();
  renderCurrentStep();
}

// -------------------------------------------------------------------------
// 1. ВЕРХНЯЯ ПАНЕЛЬ ВНУТРЕННЕГО ТЕСТИРОВАНИЯ И СТЕППЕР (4 ШАГА)
// -------------------------------------------------------------------------
function renderTopDemoBar() {
  const dir = getActiveDirection();
  const scenarios = [
    { id: 'test_4d', label: 'После Профтеста (1 роль)' },
    { id: 'course_selected', label: 'Профкурс (выбрал роль)' },
    { id: 'course_none', label: 'Профкурс (без выбора)' },
    { id: 'direct', label: 'Прямой вход (выбор сферы)' }
  ];

  const scenarioBtns = scenarios.map(sc => {
    const active = state.entryScenario === sc.id;
    return `<button type="button" onclick="setEntryScenario('${sc.id}')"
      class="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
        active ? 'bg-ui-blue text-white shadow-sm' : 'bg-white/10 text-slate-300 hover:bg-white/15'
      }">${sc.label}</button>`;
  }).join('');

  let rolePickerHtml = '';
  if (state.entryScenario === 'test_4d') {
    const opts = dir.roleOrder.map(rid => {
      const r = dir.roles[rid];
      return `<option value="${rid}" ${state.testRecommendedRole === rid ? 'selected' : ''}>${escapeHtml(r.title)}</option>`;
    }).join('');
    rolePickerHtml = `
      <div class="flex items-center gap-2 text-xs text-slate-300">
        <span>Рекомендация теста:</span>
        <select onchange="setTestRecommendedRole(this.value)"
          class="bg-ui-darkCard border border-white/20 text-white rounded-lg px-2.5 py-1 text-xs font-semibold focus:outline-none focus:border-ui-blue">
          ${opts}
        </select>
      </div>`;
  } else if (state.entryScenario === 'course_selected') {
    const opts = dir.roleOrder.map(rid => {
      const r = dir.roles[rid];
      return `<option value="${rid}" ${state.courseSelectedRole === rid ? 'selected' : ''}>${escapeHtml(r.title)}</option>`;
    }).join('');
    rolePickerHtml = `
      <div class="flex items-center gap-2 text-xs text-slate-300">
        <span>Выбор в диалоге курса:</span>
        <select onchange="setCourseSelectedRole(this.value)"
          class="bg-ui-darkCard border border-white/20 text-white rounded-lg px-2.5 py-1 text-xs font-semibold focus:outline-none focus:border-ui-blue">
          ${opts}
        </select>
      </div>`;
  }

  const barEl = document.getElementById('top-demo-bar');
  if (barEl) {
    barEl.innerHTML = `
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-[11px] font-bold uppercase tracking-wider text-ui-lime mr-1">
            <i class="fa-solid fa-flask mr-1"></i>Сценарий входа:
          </span>
          ${scenarioBtns}
        </div>
        <div class="flex items-center gap-3">
          ${rolePickerHtml}
          <button type="button" onclick="resetAllState()"
            class="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-slate-200 transition-colors">
            <i class="fa-solid fa-rotate-left mr-1"></i>Сброс
          </button>
        </div>
      </div>`;
  }
}

function renderSubHeader() {
  const dir = getActiveDirection();
  const steps = [
    { num: 1, label: '1. Профессия' },
    { num: 2, label: '2. Опыт' },
    { num: 3, label: '3. Диагностика' },
    { num: 4, label: '4. Резюме' }
  ];

  const allAnswered = areAllClustersAnswered();
  const navHtml = steps.map(s => {
    const isCurrent = state.currentStep === s.num;
    const isDone = state.currentStep > s.num;
    const isLocked = (s.num === 3 || s.num === 4) && !allAnswered;
    return `<button type="button" onclick="goToStep(${s.num})"
      class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 ${
        isCurrent
          ? 'bg-ui-dark text-white shadow-sm'
          : isLocked
            ? 'text-slate-400 hover:bg-slate-100 cursor-not-allowed'
            : isDone
              ? 'bg-ui-greenLight text-emerald-800 hover:bg-emerald-100'
              : 'text-slate-600 hover:bg-slate-100'
      }">
      ${isDone && !isCurrent ? '<i class="fa-solid fa-check text-[11px]"></i>' : ''}
      <span>${s.label}</span>
    </button>`;
  }).join('');

  const subEl = document.getElementById('main-sub-header');
  if (subEl) {
    subEl.innerHTML = `
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl bg-ui-dark flex items-center justify-center shrink-0">
            <span class="w-2.5 h-2.5 rounded-full bg-ui-blue"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-ui-lime -ml-0.5"></span>
          </div>
          <div>
            <div class="text-sm sm:text-base font-extrabold text-ui-dark leading-tight">
              Конструктор резюме • ${escapeHtml(dir.name)}
            </div>
            <div class="text-[11px] text-slate-500 font-medium">
              Диагностика навыков и сборка резюме для старта с нуля
            </div>
          </div>
        </div>
        <nav class="flex flex-wrap items-center gap-1.5">${navHtml}</nav>
      </div>`;
  }
}

function renderCurrentStep() {
  [1, 2, 3, 4].forEach(n => {
    const el = document.getElementById(`screen-${n}`);
    if (el) el.classList.toggle('hidden', state.currentStep !== n);
  });

  if (state.currentStep === 1) renderStep1();
  else if (state.currentStep === 2) renderStep2();
  else if (state.currentStep === 3) renderStep3();
  else if (state.currentStep === 4) renderStep4();
}

// -------------------------------------------------------------------------
// 2. ОБРАБОТЧИКИ СЦЕНАРИЕВ И НАВИГАЦИИ
// -------------------------------------------------------------------------
function setEntryScenario(scenarioId) {
  state.entryScenario = scenarioId;
  state.showOtherRolesInTest = false;
  state.currentStep = 1;

  if (scenarioId === 'test_4d') {
    state.selectedRoles = [state.testRecommendedRole];
    state.activeDiagRole = state.testRecommendedRole;
    state.directSphereSelected = true;
  } else if (scenarioId === 'course_selected') {
    state.selectedRoles = [state.courseSelectedRole];
    state.activeDiagRole = state.courseSelectedRole;
    state.directSphereSelected = true;
  } else if (scenarioId === 'course_none') {
    state.selectedRoles = [];
    state.activeDiagRole = 'data_analyst';
    state.directSphereSelected = true;
  } else if (scenarioId === 'direct') {
    state.directSphereSelected = false;
    state.selectedRoles = [];
    state.activeDiagRole = 'data_analyst';
  }
  renderAll();
}

function setTestRecommendedRole(roleId) {
  state.testRecommendedRole = roleId;
  state.selectedRoles = [roleId];
  state.activeDiagRole = roleId;
  renderAll();
}

function setCourseSelectedRole(roleId) {
  state.courseSelectedRole = roleId;
  state.selectedRoles = [roleId];
  state.activeDiagRole = roleId;
  renderAll();
}

function resetAllState() {
  const prevScenario = state.entryScenario;
  state = createInitialState();
  setEntryScenario(prevScenario);
  showToast('Состояние конструктора сброшено');
}

function goToStep(stepNum) {
  if (stepNum === 2) {
    if (state.entryScenario === 'direct' && !state.directSphereSelected) {
      showToast('Сначала выберите сферу на Шаге 1', true);
      return;
    }
    if (state.selectedRoles.length === 0) {
      showToast('Выберите хотя бы одну профессию для примерки', true);
      return;
    }
  }
  if (stepNum === 3 || stepNum === 4) {
    if (!areAllClustersAnswered()) {
      showToast(`Отметьте все 8 блоков опыта на Шаге 2 (сейчас ${getAnsweredCount()} из 8)`, true);
      return;
    }
    const sorted = getSortedRoleMetrics();
    if (!state.selectedRoles.includes(state.activeDiagRole)) {
      state.activeDiagRole = sorted[0].roleId;
    }
    if (stepNum === 4 && !state.resumeForm.aboutManuallyEdited) {
      state.resumeForm.aboutText = generateAboutText(state.activeDiagRole);
    }
  }
  state.currentStep = stepNum;
  renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// -------------------------------------------------------------------------
// 3. ШАГ 1: ВЫБОР СФЕРЫ (DIRECT) И ВЫБОР ПРОФЕССИЙ
// -------------------------------------------------------------------------
function selectDirectSphere(sphereId) {
  const sp = ENTRY_SPHERES.find(s => s.id === sphereId);
  if (!sp || sp.locked) return;
  state.activeDirection = sphereId;
  state.directSphereSelected = true;
  renderStep1();
}

function backToDirectSpheres() {
  state.directSphereSelected = false;
  state.selectedRoles = [];
  renderStep1();
}

function toggleRoleSelection(roleId) {
  const idx = state.selectedRoles.indexOf(roleId);
  if (idx >= 0) {
    state.selectedRoles.splice(idx, 1);
  } else {
    state.selectedRoles.push(roleId);
  }
  if (state.selectedRoles.length > 0 && !state.selectedRoles.includes(state.activeDiagRole)) {
    state.activeDiagRole = state.selectedRoles[0];
  }
  renderStep1();
}

function selectAllRolesAuto() {
  const dir = getActiveDirection();
  state.selectedRoles = [...dir.roleOrder];
  state.activeDiagRole = dir.roleOrder[0];
  goToStep(2);
}

function toggleOtherRolesInTest() {
  state.showOtherRolesInTest = !state.showOtherRolesInTest;
  renderStep1();
}

function buildRoleCardHtml(role, isSelected, isPrimaryBadge) {
  const stackHtml = role.keyStack.map(t =>
    `<span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">${escapeHtml(t)}</span>`
  ).join('');

  return `
    <div onclick="toggleRoleSelection('${role.id}')"
      class="cursor-pointer rounded-[24px] p-6 border-2 transition-all flex flex-col justify-between gap-4 bg-white ${
        isSelected ? 'border-ui-blue shadow-md ring-2 ring-ui-blue/10' : 'border-ui-border hover:border-slate-300'
      }">
      <div class="space-y-3.5">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-3.5">
            <div class="w-11 h-11 rounded-2xl flex items-center justify-center text-lg shrink-0 ${
              isSelected ? 'bg-ui-blue text-white' : 'bg-ui-blueLight text-ui-blue'
            }">
              <i class="fa-solid ${role.icon}"></i>
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="text-lg font-extrabold text-ui-dark leading-snug">${escapeHtml(role.title)}</h3>
                ${isPrimaryBadge ? `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-ui-lime text-ui-dark">${escapeHtml(isPrimaryBadge)}</span>` : ''}
              </div>
              <div class="text-xs text-slate-500 font-medium">${escapeHtml(role.enTitle)}</div>
            </div>
          </div>
          <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-1 ${
            isSelected ? 'border-ui-blue bg-ui-blue text-white' : 'border-slate-300 bg-white'
          }">
            ${isSelected ? '<i class="fa-solid fa-check text-[11px]"></i>' : ''}
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span class="px-3 py-1 rounded-xl bg-ui-greenLight text-emerald-800 text-xs font-bold">
            Старт: ${escapeHtml(role.salaryJunior)}
          </span>
          <span class="text-xs text-slate-400 font-medium">Middle: ${escapeHtml(role.salaryMiddle)}</span>
        </div>

        <p class="text-sm text-slate-700 leading-relaxed">${escapeHtml(role.shortDesc)}</p>

        <div class="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
          <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Ценность для бизнеса</div>
          <p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(role.businessValue)}</p>
        </div>
      </div>

      <div class="pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
        ${stackHtml}
      </div>
    </div>`;
}

function renderStep1() {
  const container = document.getElementById('screen-1');
  if (!container) return;

  // Подшаг выбора широкой сферы для холодного входа
  if (state.entryScenario === 'direct' && !state.directSphereSelected) {
    const cardsHtml = ENTRY_SPHERES.map(sp => {
      if (!sp.locked) {
        return `
          <div onclick="selectDirectSphere('${sp.id}')"
            class="cursor-pointer rounded-[24px] p-6 border-2 border-ui-blue bg-white shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4">
            <div class="space-y-3">
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-3.5">
                  <div class="w-12 h-12 rounded-2xl bg-ui-blue text-white flex items-center justify-center text-xl shrink-0">
                    <i class="fa-solid ${sp.icon}"></i>
                  </div>
                  <div>
                    <h3 class="text-lg font-extrabold text-ui-dark">${escapeHtml(sp.title)}</h3>
                    <div class="text-xs text-ui-blue font-semibold mt-0.5">${escapeHtml(sp.subtitle)}</div>
                  </div>
                </div>
                <span class="px-2.5 py-1 rounded-lg bg-ui-greenLight text-emerald-800 font-bold text-xs shrink-0">Доступно</span>
              </div>
              <p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(sp.desc)}</p>
            </div>
            <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span class="text-slate-500 font-medium">${escapeHtml(sp.rolesCountLabel)}</span>
              <span class="font-bold text-ui-blue flex items-center gap-1">
                <span>Открыть профессии</span>
                <i class="fa-solid fa-arrow-right text-[10px]"></i>
              </span>
            </div>
          </div>`;
      }
      return `
        <div class="rounded-[24px] p-6 border border-ui-border bg-slate-50/90 opacity-75 flex flex-col justify-between gap-4 select-none">
          <div class="space-y-3">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-3.5">
                <div class="w-12 h-12 rounded-2xl bg-slate-200 text-slate-500 flex items-center justify-center text-xl shrink-0">
                  <i class="fa-solid ${sp.icon}"></i>
                </div>
                <div>
                  <h3 class="text-lg font-extrabold text-slate-700">${escapeHtml(sp.title)}</h3>
                  <div class="text-xs text-slate-400 font-medium mt-0.5">${escapeHtml(sp.subtitle)}</div>
                </div>
              </div>
              <span class="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-600 font-bold text-xs shrink-0">🔒 Скоро</span>
            </div>
            <p class="text-sm text-slate-500 leading-relaxed">${escapeHtml(sp.desc)}</p>
          </div>
          <div class="pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-400">
            <span>${escapeHtml(sp.rolesCountLabel)}</span>
            <span>🔒 Скоро</span>
          </div>
        </div>`;
    }).join('');

    container.innerHTML = `
      <div class="rounded-[24px] bg-ui-dark text-white p-6 sm:p-8 shadow-sm space-y-2">
        <span class="inline-block px-3 py-1 rounded-full bg-white/10 text-ui-lime text-xs font-bold">Шаг 1 из 4 • Холодный вход</span>
        <h1 class="text-2xl sm:text-3xl font-extrabold leading-tight">Выберите профессиональную сферу</h1>
        <p class="text-sm sm:text-base text-slate-300 max-w-2xl">
          Определите направление, в котором хотите примерить свой опыт и собрать резюме. Сейчас доступен пилотный модуль «Аналитика».
        </p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">${cardsHtml}</div>
    `;
    return;
  }

  const dir = getActiveDirection();
  let bannerBadge = 'Шаг 1 из 4 • Выбор профессии';
  let bannerTitle = 'Выберите профессию для примерки';
  let bannerDesc = 'Отметьте одну или несколько ролей направления «Аналитика», чтобы сравнить совпадение с вашим прошлым опытом.';
  let extraBannerNote = '';

  if (state.entryScenario === 'test_4d') {
    const rec = dir.roles[state.testRecommendedRole];
    bannerBadge = 'Шаг 1 из 4 • Итоги профтеста';
    bannerTitle = `Ваша рекомендация: ${rec.title}`;
    bannerDesc = 'Профтест определил оптимальную роль по профилю вашего мышления. Примерим её на реальный опыт и проверим готовность к рынку.';
  } else if (state.entryScenario === 'course_selected') {
    const fav = dir.roles[state.courseSelectedRole];
    bannerBadge = 'Шаг 1 из 4 • После вводного курса';
    bannerTitle = `Ваш выбор в курсе: ${fav.title}`;
    bannerDesc = 'Вы отметили это направление в финальном диалоге курса. При желании можно добавить к сравнению смежные роли.';
    extraBannerNote = `<div class="mt-3 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-semibold">
      <i class="fa-solid fa-circle-check text-ui-lime"></i>
      <span>Практический микро-кейс вводного курса уже засчитан в ваше портфолио (+5%)</span>
    </div>`;
  } else if (state.entryScenario === 'course_none') {
    bannerBadge = 'Шаг 1 из 4 • После вводного курса';
    bannerTitle = 'Выберите роли для примерки на опыт';
    bannerDesc = 'В конце курса вы не зафиксировали одну роль — выберите 1–4 направления ниже, и мы сравним, куда проще войти с вашим бэкграундом.';
    extraBannerNote = `<div class="mt-3 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-semibold">
      <i class="fa-solid fa-circle-check text-ui-lime"></i>
      <span>Практический микро-кейс вводного курса уже засчитан в ваше портфолио (+5%)</span>
    </div>`;
  }

  let bodyHtml = '';
  if (state.entryScenario === 'test_4d') {
    const recRole = dir.roles[state.testRecommendedRole];
    const otherRoles = dir.roleOrder.filter(id => id !== state.testRecommendedRole).map(id => dir.roles[id]);
    bodyHtml = `
      <div class="space-y-5">
        <div class="max-w-2xl">
          ${buildRoleCardHtml(recRole, state.selectedRoles.includes(recRole.id), 'Рекомендация теста')}
        </div>
        <div class="pt-2">
          <button type="button" onclick="toggleOtherRolesInTest()"
            class="inline-flex items-center gap-2 text-sm font-bold text-ui-blue hover:text-ui-blueHover">
            <i class="fa-solid ${state.showOtherRolesInTest ? 'fa-chevron-up' : 'fa-plus'} text-xs"></i>
            <span>${state.showOtherRolesInTest ? 'Скрыть остальные профессии' : 'Сравнить с другими профессиями аналитики (опционально)'}</span>
          </button>
          ${state.showOtherRolesInTest ? `
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 fade-in">
              ${otherRoles.map(r => buildRoleCardHtml(r, state.selectedRoles.includes(r.id), '')).join('')}
            </div>` : ''}
        </div>
      </div>`;
  } else {
    const backBtn = state.entryScenario === 'direct'
      ? `<button type="button" onclick="backToDirectSpheres()" class="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-ui-dark mb-1">
           <i class="fa-solid fa-arrow-left"></i><span>Вернуться к выбору сферы</span>
         </button>`
      : '';

    const cards = dir.roleOrder.map(rid => {
      const r = dir.roles[rid];
      const badge = (state.entryScenario === 'course_selected' && rid === state.courseSelectedRole) ? 'Ваш выбор в курсе' : '';
      return buildRoleCardHtml(r, state.selectedRoles.includes(rid), badge);
    }).join('');

    bodyHtml = `
      ${backBtn}
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">${cards}</div>`;
  }

  const canNext = state.selectedRoles.length > 0;
  container.innerHTML = `
    <div class="rounded-[24px] bg-ui-dark text-white p-6 sm:p-8 shadow-sm space-y-2">
      <span class="inline-block px-3 py-1 rounded-full bg-white/10 text-ui-lime text-xs font-bold">${bannerBadge}</span>
      <h1 class="text-2xl sm:text-3xl font-extrabold leading-tight">${escapeHtml(bannerTitle)}</h1>
      <p class="text-sm sm:text-base text-slate-300 max-w-2xl">${escapeHtml(bannerDesc)}</p>
      ${extraBannerNote}
    </div>

    ${bodyHtml}

    <div class="bg-white rounded-[24px] p-5 border border-ui-border flex flex-wrap items-center justify-between gap-4">
      <div>
        ${state.entryScenario !== 'test_4d' ? `
          <button type="button" onclick="selectAllRolesAuto()"
            class="text-xs sm:text-sm font-bold text-slate-600 hover:text-ui-blue transition-colors">
            Не знаю, что выбрать — примерить сразу все 4 профессии →
          </button>` : `<span class="text-xs sm:text-sm text-slate-500">Выбрано профессий для примерки: <b class="text-ui-dark">${state.selectedRoles.length}</b></span>`}
      </div>
      <button type="button" onclick="goToStep(2)" ${canNext ? '' : 'disabled'}
        class="px-7 py-3.5 rounded-2xl font-bold text-sm transition-all flex items-center gap-2 ${
          canNext
            ? 'bg-ui-blue hover:bg-ui-blueHover text-white shadow-sm cursor-pointer'
            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
        }">
        <span>Перейти к оценке опыта</span>
        <i class="fa-solid fa-arrow-right text-xs"></i>
      </button>
    </div>
  `;
}

// -------------------------------------------------------------------------
// 4. ШАГ 2: ОЦЕНКА ОПЫТА И ИНСТРУМЕНТОВ + ЖИВОЙ САЙДБАР
// -------------------------------------------------------------------------
function selectPastSphere(sphereId) {
  state.pastSphere = sphereId;
  renderStep2();
}

function setClusterLevel(clusterId, levelNum) {
  if (state.answers[clusterId] !== levelNum) {
    state.answers[clusterId] = levelNum;
    state.selectedTools[clusterId] = [];
  }
  renderStep2();
}

function toggleClusterTool(clusterId, toolText) {
  const arr = state.selectedTools[clusterId] || [];
  const idx = arr.indexOf(toolText);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.push(toolText);
  state.selectedTools[clusterId] = arr;
  renderStep2();
}

function renderStep2() {
  const container = document.getElementById('screen-2');
  if (!container) return;

  const dir = getActiveDirection();
  const answeredCount = getAnsweredCount();
  const totalCount = dir.clusters.length;
  const allDone = answeredCount === totalCount;

  // Выбор прошлой сферы
  const spherePills = PAST_SPHERES.map(sp => {
    const active = state.pastSphere === sp.id;
    return `
      <button type="button" onclick="selectPastSphere('${sp.id}')"
        class="p-3.5 rounded-2xl border-2 text-left transition-all flex items-center gap-3 ${
          active ? 'border-ui-blue bg-ui-blueLight/60 text-ui-dark shadow-sm' : 'border-ui-border bg-white hover:border-slate-300 text-slate-700'
        }">
        <div class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
          active ? 'bg-ui-blue text-white' : 'bg-slate-100 text-slate-500'
        }">
          <i class="fa-solid ${sp.icon} text-sm"></i>
        </div>
        <span class="text-xs sm:text-sm font-bold leading-snug">${escapeHtml(sp.label)}</span>
      </button>`;
  }).join('');

  // 8 многоуровневых кластеров
  const clustersHtml = dir.clusters.map(c => {
    const currentLvl = state.answers[c.id];
    const isAnswered = currentLvl !== null && currentLvl !== undefined;
    const checkedTools = state.selectedTools[c.id] || [];

    const lvlBtns = [0, 1, 2].map(lvl => {
      const cfg = c.levels[lvl];
      const active = currentLvl === lvl;
      let activeClass = 'border-slate-800 bg-slate-800 text-white';
      if (lvl === 1) activeClass = 'border-ui-blue bg-ui-blue text-white';
      if (lvl === 2) activeClass = 'border-ui-green bg-ui-green text-white';

      return `
        <button type="button" onclick="setClusterLevel('${c.id}', ${lvl})"
          class="p-3.5 rounded-2xl border-2 text-left transition-all flex flex-col justify-between gap-1 ${
            active ? activeClass : 'border-ui-border bg-white hover:border-slate-300 text-ui-dark'
          }">
          <div class="text-xs sm:text-sm font-extrabold">${escapeHtml(cfg.label)}</div>
          <div class="text-[11px] leading-snug ${active ? 'text-white/90' : 'text-slate-500'}">${escapeHtml(cfg.sub)}</div>
        </button>`;
    }).join('');

    let level2ToolsHtml = '';
    if (currentLvl === 1 || currentLvl === 2) {
      const toolsList = c.levels[currentLvl].tools || [];
      const isStrong = currentLvl === 2;
      const toolItems = toolsList.map(tool => {
        const checked = checkedTools.includes(tool);
        const safeArg = tool.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        return `
          <label onclick="toggleClusterTool('${c.id}', '${safeArg}')"
            class="cursor-pointer p-3 rounded-xl border-2 transition-all flex items-center justify-between gap-3 select-none ${
              checked
                ? (isStrong ? 'border-ui-green bg-ui-greenLight text-emerald-950 shadow-sm' : 'border-ui-blue bg-ui-blueLight text-blue-950 shadow-sm')
                : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
            }">
            <div class="flex items-center gap-2.5">
              <span class="w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                checked
                  ? (isStrong ? 'border-ui-green bg-ui-green text-white' : 'border-ui-blue bg-ui-blue text-white')
                  : 'border-slate-300 bg-white'
              }">
                ${checked ? '<i class="fa-solid fa-check text-[10px]"></i>' : ''}
              </span>
              <span class="text-xs sm:text-sm font-semibold leading-snug">${escapeHtml(tool)}</span>
            </div>
            ${checked ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-extrabold shrink-0 ${
              isStrong ? 'bg-ui-green text-white' : 'bg-ui-blue text-white'
            }">+ в резюме</span>` : ''}
          </label>`;
      }).join('');

      level2ToolsHtml = `
        <div class="mt-4 pt-4 border-t border-slate-100 space-y-2.5 fade-in">
          <div class="text-xs font-bold text-slate-600">
            Уточните, что именно делали на практике (отметьте подходящее):
          </div>
          <div class="grid grid-cols-1 gap-2">${toolItems}</div>
        </div>`;
    }

    return `
      <div class="bg-white rounded-[24px] p-5 sm:p-6 border ${isAnswered ? 'border-ui-border' : 'border-slate-200'} shadow-sm space-y-4">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isAnswered ? 'bg-ui-blueLight text-ui-blue' : 'bg-slate-100 text-slate-500'
            }">
              <i class="fa-solid ${c.icon}"></i>
            </div>
            <div>
              <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Блок ${c.num} из ${totalCount}</span>
              <h3 class="text-base font-extrabold text-ui-dark leading-snug">${escapeHtml(c.title)}</h3>
            </div>
          </div>
          ${isAnswered ? '<span class="w-6 h-6 rounded-full bg-ui-greenLight text-ui-green flex items-center justify-center text-xs"><i class="fa-solid fa-check"></i></span>' : ''}
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">${lvlBtns}</div>
        ${level2ToolsHtml}
      </div>`;
  }).join('');

  // Живой расчет для сайдбара
  const roleMetrics = getSortedRoleMetrics();
  const topMetric = roleMetrics[0];
  const barsHtml = roleMetrics.map(m => `
    <div class="space-y-1">
      <div class="flex items-center justify-between text-xs">
        <span class="font-bold text-ui-dark">${escapeHtml(m.role.title)}</span>
        <span class="font-mono font-extrabold text-ui-blue">${m.readinessPct}%</span>
      </div>
      <div class="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
        <div class="h-full rounded-full bg-ui-blue transition-all duration-300" style="width: ${m.readinessPct}%"></div>
      </div>
    </div>`).join('');

  container.innerHTML = `
    <div class="rounded-[24px] bg-ui-dark text-white p-6 sm:p-8 shadow-sm space-y-2">
      <span class="inline-block px-3 py-1 rounded-full bg-white/10 text-ui-lime text-xs font-bold">Шаг 2 из 4 • Инвентаризация опыта</span>
      <h1 class="text-2xl sm:text-3xl font-extrabold leading-tight">Оцените свой прошлый опыт и стек</h1>
      <p class="text-sm sm:text-base text-slate-300 max-w-2xl">
        Отметьте реальный уровень в каждом из 8 блоков. При выборе базового или уверенного уровня откроется список конкретных инструментов для резюме.
      </p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div class="lg:col-span-8 space-y-5">
        <div class="bg-white rounded-[24px] p-5 sm:p-6 border border-ui-border shadow-sm space-y-4">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-ui-blue">Контекст карьеры</span>
            <h2 class="text-lg font-extrabold text-ui-dark mt-0.5">Из какой сферы вы переходите?</h2>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${spherePills}</div>
        </div>

        ${clustersHtml}

        <div class="bg-white rounded-[24px] p-5 border border-ui-border flex flex-wrap items-center justify-between gap-4">
          <button type="button" onclick="goToStep(1)"
            class="px-5 py-3 rounded-2xl border border-ui-border text-sm font-bold text-slate-600 hover:bg-slate-50">
            ← Назад
          </button>
          <div class="flex items-center gap-4">
            <span class="text-xs font-bold ${allDone ? 'text-ui-green' : 'text-slate-500'}">
              Отмечено ${answeredCount} из ${totalCount}
            </span>
            <button type="button" onclick="goToStep(3)" ${allDone ? '' : 'disabled'}
              class="px-7 py-3.5 rounded-2xl font-bold text-sm transition-all flex items-center gap-2 ${
                allDone
                  ? 'bg-ui-blue hover:bg-ui-blueHover text-white shadow-sm cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }">
              <span>Собрать резюме</span>
              <i class="fa-solid fa-arrow-right text-xs"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Боковая панель «Живой расчет профиля» -->
      <aside class="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
        <div class="bg-white rounded-[24px] p-5 sm:p-6 border border-ui-border shadow-sm space-y-5">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-extrabold text-ui-dark">Живой расчет профиля</h3>
            <span class="px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${
              allDone ? 'bg-ui-greenLight text-emerald-800' : 'bg-slate-100 text-slate-600'
            }">${answeredCount} / ${totalCount}</span>
          </div>

          <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div class="h-full rounded-full bg-ui-green transition-all duration-300" style="width: ${(answeredCount / totalCount) * 100}%"></div>
          </div>

          <div class="space-y-3 pt-1">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Предварительная готовность</div>
            ${barsHtml}
          </div>

          <div class="pt-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
            <div class="rounded-xl bg-ui-greenLight/70 p-2.5">
              <div class="text-lg font-mono font-extrabold text-emerald-800">${topMetric.activeCount}</div>
              <div class="text-[10px] font-bold text-emerald-700">В активе</div>
            </div>
            <div class="rounded-xl bg-ui-blueLight/70 p-2.5">
              <div class="text-lg font-mono font-extrabold text-ui-blue">${topMetric.baseCount}</div>
              <div class="text-[10px] font-bold text-blue-700">База есть</div>
            </div>
            <div class="rounded-xl bg-slate-100 p-2.5">
              <div class="text-lg font-mono font-extrabold text-slate-600">${topMetric.zeroCount}</div>
              <div class="text-[10px] font-bold text-slate-500">Под замком</div>
            </div>
          </div>

          <button type="button" onclick="goToStep(3)" ${allDone ? '' : 'disabled'}
            class="w-full py-3.5 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
              allDone
                ? 'bg-ui-blue hover:bg-ui-blueHover text-white shadow-sm cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }">
            <span>Собрать резюме</span>
            <i class="fa-solid fa-arrow-right text-xs"></i>
          </button>
        </div>
      </aside>
    </div>
  `;
}

// -------------------------------------------------------------------------
// 5. ШАГ 3: ДИАГНОСТИКА И РАЗРЫВ С РЫНКОМ
// -------------------------------------------------------------------------
function selectDiagRole(roleId) {
  state.activeDiagRole = roleId;
  if (!state.resumeForm.aboutManuallyEdited) {
    state.resumeForm.aboutText = generateAboutText(roleId);
  }
  renderStep3();
}

function openProjectModal(projectId) {
  const dir = getActiveDirection();
  const role = dir.roles[state.activeDiagRole];
  const proj = (role.projects || []).find(p => p.id === projectId);
  if (!proj) return;

  const modal = document.getElementById('project-modal');
  const body = document.getElementById('project-modal-body');
  if (!modal || !body) return;

  body.innerHTML = `
    <div class="space-y-4">
      <div class="flex items-start justify-between gap-4">
        <div>
          <span class="inline-block px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold mb-2">
            🔒 Кейс портфолио • ${escapeHtml(proj.domain)}
          </span>
          <h3 class="text-xl font-extrabold text-ui-dark leading-snug">${escapeHtml(proj.title)}</h3>
        </div>
        <button type="button" onclick="closeProjectModal()"
          class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div class="flex flex-wrap gap-1.5">
        ${proj.tools.map(t => `<span class="px-2.5 py-1 rounded-lg bg-ui-blueLight text-ui-blue text-xs font-bold">${escapeHtml(t)}</span>`).join('')}
      </div>

      <div class="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
        <div class="text-xs font-bold uppercase tracking-wider text-slate-400">Почему это важно для HR</div>
        <p class="text-sm text-slate-700 leading-relaxed">${escapeHtml(proj.hrReason)}</p>
      </div>

      <div class="rounded-2xl bg-ui-greenLight/60 border border-emerald-200 p-4 space-y-1.5">
        <div class="text-xs font-bold uppercase tracking-wider text-emerald-800">Что ляжет в портфолио</div>
        <p class="text-sm text-emerald-950 leading-relaxed">${escapeHtml(proj.deliverable)}</p>
      </div>

      <div class="pt-2 flex justify-end">
        <button type="button" onclick="closeProjectModal()"
          class="px-5 py-2.5 rounded-xl bg-ui-dark text-white text-sm font-bold hover:bg-slate-800">
          Понятно
        </button>
      </div>
    </div>`;

  modal.classList.remove('hidden');
}

function closeProjectModal() {
  const modal = document.getElementById('project-modal');
  if (modal) modal.classList.add('hidden');
}

function renderStep3() {
  const container = document.getElementById('screen-3');
  if (!container) return;

  const sortedMetrics = getSortedRoleMetrics();
  const activeM = sortedMetrics.find(m => m.roleId === state.activeDiagRole) || sortedMetrics[0];
  state.activeDiagRole = activeM.roleId;
  const role = activeM.role;
  const dir = getActiveDirection();
  const sphere = getPastSphereObj();

  // Вкладки профессий
  const tabsHtml = sortedMetrics.length > 1 ? `
    <div class="flex flex-wrap gap-2">
      ${sortedMetrics.map(m => {
        const isAct = m.roleId === activeM.roleId;
        return `<button type="button" onclick="selectDiagRole('${m.roleId}')"
          class="px-4 py-2.5 rounded-2xl text-sm font-bold transition-all border-2 flex items-center gap-2 ${
            isAct ? 'border-ui-blue bg-ui-blue text-white shadow-sm' : 'border-ui-border bg-white text-ui-dark hover:border-slate-300'
          }">
          <span>${escapeHtml(m.role.title)}</span>
          <span class="px-2 py-0.5 rounded-lg text-xs font-mono ${isAct ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}">${m.readinessPct}%</span>
        </button>`;
      }).join('')}
    </div>` : '';

  // Сегменты крупной шкалы
  const totalClusters = activeM.clusterDetails.length || 8;
  const activeBarPct = Math.round((activeM.activeCount / totalClusters) * 100);
  const baseBarPct = Math.round((activeM.baseCount / totalClusters) * 100);
  const zeroBarPct = Math.max(0, 100 - activeBarPct - baseBarPct);

  // 01. Стек технологий (в один столбец, спокойные border-l-4 акценты, сортировка В активе -> База -> С нуля)
  const stackCardsHtml = activeM.clusterDetails.map(d => {
    const c = d.cluster;
    const lvl = d.level;
    const checked = d.checkedTools || [];

    if (lvl === 2) {
      const displayTools = checked.length > 0 ? checked : c.levels[2].tools.slice(0, 2);
      return `
        <div class="rounded-2xl bg-white border border-ui-border border-l-4 border-l-ui-green p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <i class="fa-solid ${c.icon} text-ui-green"></i>
              <h4 class="text-base font-extrabold text-ui-dark">${escapeHtml(c.stackTitle)}</h4>
            </div>
            <span class="px-3 py-1 rounded-lg bg-ui-greenLight text-emerald-800 text-xs font-bold">
              ✓ Сейчас: Уверенная практика
            </span>
          </div>
          <div class="flex items-center gap-2">
            <div class="flex gap-1 w-28">
              <span class="h-2 flex-1 rounded-full bg-ui-green"></span>
              <span class="h-2 flex-1 rounded-full bg-ui-green"></span>
              <span class="h-2 flex-1 rounded-full bg-ui-green"></span>
            </div>
            <span class="text-xs text-slate-500 font-medium">Уровень соответствует стандарту Junior</span>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${displayTools.map(t => `<span class="px-2.5 py-1 rounded-lg bg-ui-greenLight/70 text-emerald-900 text-xs font-semibold">✓ ${escapeHtml(t)}</span>`).join('')}
          </div>
        </div>`;
    }

    if (lvl === 1) {
      const baseTools = checked.length > 0 ? checked : c.levels[1].tools.slice(0, 2);
      const targetTools = c.lockedTools.slice(0, 3);
      return `
        <div class="rounded-2xl bg-white border border-ui-border border-l-4 border-l-ui-blue p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <i class="fa-solid ${c.icon} text-ui-blue"></i>
              <h4 class="text-base font-extrabold text-ui-dark">${escapeHtml(c.stackTitle)}</h4>
            </div>
            <span class="px-3 py-1 rounded-lg bg-ui-blueLight text-ui-blue text-xs font-bold">
              ↗ Сейчас: Базовый опыт → Нужно: Уверенная практика
            </span>
          </div>
          <div class="flex items-center gap-2">
            <div class="flex gap-1 w-28">
              <span class="h-2 flex-1 rounded-full bg-ui-blue"></span>
              <span class="h-2 flex-1 rounded-full bg-ui-blue/30"></span>
              <span class="h-2 flex-1 rounded-full bg-slate-200"></span>
            </div>
            <span class="text-xs text-slate-500 font-medium">Есть фундамент, требуется углубление</span>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div class="rounded-xl bg-slate-50 p-3 space-y-1.5">
              <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">✓ Уже есть в базе</div>
              <div class="flex flex-wrap gap-1.5">
                ${baseTools.map(t => `<span class="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 text-xs font-medium">${escapeHtml(t)}</span>`).join('')}
              </div>
            </div>
            <div class="rounded-xl bg-ui-blueLight/40 p-3 space-y-1.5">
              <div class="text-[11px] font-bold uppercase tracking-wider text-ui-blue">🔒 Дотянуть до Junior</div>
              <div class="flex flex-wrap gap-1.5">
                ${targetTools.map(t => `<span class="px-2 py-0.5 rounded-md bg-white border border-blue-200 text-slate-700 text-xs font-medium">🔒 ${escapeHtml(t)}</span>`).join('')}
              </div>
            </div>
          </div>
        </div>`;
    }

    return `
      <div class="rounded-2xl bg-slate-50/70 border border-ui-border border-l-4 border-l-slate-300 p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2.5">
            <i class="fa-solid ${c.icon} text-slate-400"></i>
            <h4 class="text-base font-extrabold text-slate-700">${escapeHtml(c.stackTitle)}</h4>
          </div>
          <span class="px-3 py-1 rounded-lg bg-slate-200/80 text-slate-600 text-xs font-bold">
            🔒 Сейчас: Нет опыта → Нужно: Уверенная практика
          </span>
        </div>
        <div class="flex items-center gap-2">
          <div class="flex gap-1 w-28">
            <span class="h-2 flex-1 rounded-full bg-slate-200"></span>
            <span class="h-2 flex-1 rounded-full bg-slate-200"></span>
            <span class="h-2 flex-1 rounded-full bg-slate-200"></span>
          </div>
          <span class="text-xs text-slate-400 font-medium">Освоение с нуля</span>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${c.lockedTools.map(t => `<span class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-500 text-xs font-medium">🔒 ${escapeHtml(t)}</span>`).join('')}
        </div>
      </div>`;
  }).join('');

  // 02. Опыт работы и ключевые задачи (отсортированы: Готовые -> База -> С нуля, без шумных подписей)
  const expItemsHtml = activeM.clusterDetails.map(d => {
    const c = d.cluster;
    const lvl = d.level;
    const checked = d.checkedTools || [];

    if (lvl === 2) {
      return `
        <div class="rounded-2xl bg-white border border-ui-border p-4 sm:p-5 space-y-2.5">
          <div class="flex items-start gap-3">
            <span class="w-2 h-2 rounded-full bg-ui-green mt-2 shrink-0"></span>
            <p class="text-sm text-ui-dark font-medium leading-relaxed">${escapeHtml(c.levels[2].readyBullet)}</p>
          </div>
          ${checked.length > 0 ? `
            <div class="pl-5 flex flex-wrap gap-1.5">
              ${checked.map(t => `<span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold">${escapeHtml(t)}</span>`).join('')}
            </div>` : ''}
        </div>`;
    }

    if (lvl === 1) {
      return `
        <div class="rounded-2xl bg-white border border-ui-border p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-1">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Как звучит сейчас</div>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${escapeHtml(c.levels[1].nowBullet)}</p>
          </div>
          <div class="space-y-1 md:border-l md:border-slate-100 md:pl-4">
            <div class="text-[11px] font-bold uppercase tracking-wider text-ui-blue">Как зазвучит после практики</div>
            <p class="text-xs sm:text-sm text-ui-dark font-medium leading-relaxed">${escapeHtml(c.levels[1].targetBullet)}</p>
          </div>
        </div>`;
    }

    return `
      <div class="rounded-2xl bg-slate-50 border border-dashed border-slate-300 p-4 flex items-start gap-3">
        <span class="text-slate-400 mt-0.5 shrink-0"><i class="fa-solid fa-lock text-xs"></i></span>
        <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">${escapeHtml(c.levels[2].readyBullet)}</p>
      </div>`;
  }).join('');

  // 03. Проекты и портфолио
  const coffeeHtml = hasCoffeeCase() ? `
    <div class="rounded-2xl bg-ui-greenLight/60 border border-emerald-200 p-5 space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="px-2.5 py-0.5 rounded-lg bg-ui-green text-white text-[11px] font-bold">✓ Разблокировано (вводный курс)</span>
        <span class="text-xs font-semibold text-emerald-800">${escapeHtml(dir.coffeeMicroCase.domain)}</span>
      </div>
      <h4 class="text-base font-extrabold text-ui-dark">${escapeHtml(dir.coffeeMicroCase.title)}</h4>
      <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">${escapeHtml(dir.coffeeMicroCase.desc)}</p>
      <p class="text-xs text-emerald-900/80 pt-1">${escapeHtml(dir.coffeeMicroCase.note)}</p>
    </div>` : '';

  const lockedProjectsHtml = role.projects.map(p => `
    <div onclick="openProjectModal('${p.id}')"
      class="cursor-pointer rounded-2xl bg-slate-50 hover:bg-white border border-ui-border hover:border-ui-blue p-5 transition-all space-y-2.5">
      <div class="flex items-start justify-between gap-3">
        <div class="space-y-1">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">🔒 ${escapeHtml(p.domain)}</span>
          <h4 class="text-base font-extrabold text-ui-dark leading-snug">${escapeHtml(p.title)}</h4>
        </div>
        <span class="px-2.5 py-1 rounded-lg bg-slate-200/80 text-slate-600 text-xs font-bold shrink-0">Подробнее</span>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${p.tools.map(t => `<span class="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 text-xs font-medium">${escapeHtml(t)}</span>`).join('')}
      </div>
    </div>`).join('');

  const coverLetter = generateCoverLetter(role.id);

  container.innerHTML = `
    <div class="rounded-[24px] bg-ui-dark text-white p-6 sm:p-8 shadow-sm space-y-5">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div class="space-y-1.5">
          <span class="inline-block px-3 py-1 rounded-full bg-white/10 text-ui-lime text-xs font-bold">Шаг 3 из 4 • Диагностика и разрыв с рынком</span>
          <h1 class="text-2xl sm:text-3xl font-extrabold leading-tight">${escapeHtml(role.title)} (${escapeHtml(role.enTitle)})</h1>
          <p class="text-sm text-slate-300">Рыночный ориентир Junior: <b class="text-white">${escapeHtml(role.salaryJunior)}</b></p>
        </div>
        <div class="bg-ui-darkCard border border-white/10 rounded-2xl px-5 py-3.5 text-right shrink-0">
          <div class="text-[11px] uppercase tracking-wider text-slate-400">Готовность к рынку</div>
          <div class="text-3xl sm:text-4xl font-mono font-extrabold text-ui-lime leading-tight">${activeM.readinessPct}%</div>
        </div>
      </div>

      <!-- Крупная сегментированная шкала навыков -->
      <div class="space-y-3 pt-2 border-t border-white/10">
        <div class="w-full h-6 rounded-2xl bg-ui-darkCard p-1 flex gap-1 overflow-hidden border border-white/10">
          ${activeBarPct > 0 ? `<div class="h-full bg-ui-green rounded-l-xl transition-all" style="width:${activeBarPct}%"></div>` : ''}
          ${baseBarPct > 0 ? `<div class="h-full bg-ui-blue transition-all" style="width:${baseBarPct}%"></div>` : ''}
          ${zeroBarPct > 0 ? `<div class="h-full bg-slate-600 rounded-r-xl transition-all" style="width:${zeroBarPct}%"></div>` : ''}
        </div>
        <div class="grid grid-cols-3 gap-3">
          <div class="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 flex items-center justify-between">
            <span class="text-xs text-emerald-300 font-semibold">✓ В активе</span>
            <span class="text-base font-mono font-extrabold text-white">${activeM.activeCount}</span>
          </div>
          <div class="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 flex items-center justify-between">
            <span class="text-xs text-blue-300 font-semibold">↗ База есть</span>
            <span class="text-base font-mono font-extrabold text-white">${activeM.baseCount}</span>
          </div>
          <div class="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 flex items-center justify-between">
            <span class="text-xs text-slate-300 font-semibold">🔒 С нуля</span>
            <span class="text-base font-mono font-extrabold text-white">${activeM.zeroCount}</span>
          </div>
        </div>
      </div>
    </div>

    ${tabsHtml}

    <!-- Раздел 01: Стек технологий -->
    <section class="bg-white rounded-[24px] p-6 sm:p-8 border border-ui-border shadow-sm space-y-5">
      <h2 class="text-xl sm:text-2xl font-extrabold text-ui-dark">01. Стек технологий и уровень владения</h2>
      <div class="grid grid-cols-1 gap-3.5">${stackCardsHtml}</div>
    </section>

    <!-- Раздел 02: Опыт работы и ключевые задачи -->
    <section class="bg-white rounded-[24px] p-6 sm:p-8 border border-ui-border shadow-sm space-y-5">
      <h2 class="text-xl sm:text-2xl font-extrabold text-ui-dark">02. Опыт работы и ключевые задачи</h2>
      <div class="space-y-3">${expItemsHtml}</div>
    </section>

    <!-- Раздел 03: Проекты и портфолио -->
    <section class="bg-white rounded-[24px] p-6 sm:p-8 border border-ui-border shadow-sm space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-xl sm:text-2xl font-extrabold text-ui-dark">03. Проекты и портфолио</h2>
        <span class="text-xs text-slate-500 font-medium">Нажмите на кейс, чтобы посмотреть детали</span>
      </div>
      <div class="space-y-3">
        ${coffeeHtml}
        ${lockedProjectsHtml}
      </div>
    </section>

    <!-- Карьерный навигатор (без блока «Форматы работы») + Сопроводительное письмо -->
    <section class="bg-white rounded-[24px] p-6 sm:p-8 border border-ui-border shadow-sm space-y-6">
      <h2 class="text-xl sm:text-2xl font-extrabold text-ui-dark">Карьерный навигатор по вашему опыту</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-2">
          <div class="text-xs font-bold uppercase tracking-wider text-ui-blue">Куда смотреть прежде всего (Компании и сферы)</div>
          <p class="text-sm text-slate-700 leading-relaxed">${escapeHtml(role.companiesBySphere[sphere.id] || role.companiesBySphere.no_experience)}</p>
        </div>
        <div class="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-2">
          <div class="text-xs font-bold uppercase tracking-wider text-ui-blue">Целевые названия вакансий на hh.ru</div>
          <ul class="space-y-1.5 text-sm text-slate-700">
            ${role.targetTitlesHH.map(t => `<li class="flex items-start gap-2"><span class="text-ui-green font-bold">•</span><span>${escapeHtml(t)}</span></li>`).join('')}
          </ul>
        </div>
      </div>

      <!-- Сопроводительное письмо -->
      <div class="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-sm font-extrabold text-ui-dark">Сопроводительное письмо (Cover Letter)</div>
          <button type="button" onclick="copyCoverLetter()"
            class="px-3.5 py-1.5 rounded-xl bg-ui-dark hover:bg-slate-800 text-white text-xs font-bold transition-colors flex items-center gap-1.5">
            <i class="fa-regular fa-copy"></i><span>Скопировать письмо</span>
          </button>
        </div>
        <pre class="whitespace-pre-wrap font-sans text-xs sm:text-sm text-slate-700 bg-white border border-slate-200 rounded-xl p-4 leading-relaxed">${escapeHtml(coverLetter)}</pre>
      </div>
    </section>

    <!-- Переход к Шагу 4 -->
    <div class="rounded-[24px] bg-ui-dark text-white p-6 flex flex-wrap items-center justify-between gap-4">
      <div class="space-y-1">
        <div class="text-lg font-extrabold">Готовы собрать чистое резюме для отправки работодателю?</div>
        <div class="text-xs sm:text-sm text-slate-300">На Шаге 4 уберем диагностические замки, добавим ваши контакты и экспортируем резюме в PNG.</div>
      </div>
      <button type="button" onclick="goToStep(4)"
        class="px-7 py-3.5 rounded-2xl bg-ui-blue hover:bg-ui-blueHover text-white font-bold text-sm shadow-sm transition-all flex items-center gap-2">
        <span>Собрать готовое резюме</span>
        <i class="fa-solid fa-arrow-right text-xs"></i>
      </button>
    </div>
  `;
}

// -------------------------------------------------------------------------
// 6. ШАГ 4: КОНСТРУКТОР ГОТОВОГО РЕЗЮМЕ + ШКАЛА ЭТАЛОНА + ЭКСПОРТ PNG
// -------------------------------------------------------------------------
function updateResumeField(field, value) {
  state.resumeForm[field] = value;
  if (field === 'aboutText') {
    state.resumeForm.aboutManuallyEdited = true;
  }
  renderStep4LivePanels();
}

function resetAboutToAuto() {
  state.resumeForm.aboutManuallyEdited = false;
  state.resumeForm.aboutText = generateAboutText(state.activeDiagRole);
  const ta = document.getElementById('rf-aboutText');
  if (ta) ta.value = state.resumeForm.aboutText;
  renderStep4LivePanels();
  showToast('Текст «О себе» обновлен по итогам диагностики');
}

function addCustomProject() {
  state.resumeForm.customProjects.push({
    id: 'cp_' + Date.now(),
    title: '',
    tools: '',
    desc: ''
  });
  renderStep4();
}

function updateCustomProject(idx, field, value) {
  if (state.resumeForm.customProjects[idx]) {
    state.resumeForm.customProjects[idx][field] = value;
    renderStep4LivePanels();
  }
}

function removeCustomProject(idx) {
  state.resumeForm.customProjects.splice(idx, 1);
  renderStep4();
}

function renderStep4LivePanels() {
  const complianceEl = document.getElementById('step4-compliance-panel');
  const sheetEl = document.getElementById('resume-a4-sheet');
  const activeM = calculateRoleMetrics(state.activeDiagRole);
  const comp = calculateBenchmarkCompliance(state.activeDiagRole);
  const f = state.resumeForm;
  const dir = getActiveDirection();

  if (complianceEl) {
    const criteriaHtml = comp.criteria.map(cr => {
      const pct = Math.round((cr.score / cr.max) * 100);
      return `
        <div class="space-y-1">
          <div class="flex items-center justify-between text-xs">
            <span class="font-bold text-slate-200">${escapeHtml(cr.label)}</span>
            <span class="font-mono font-bold text-white">${cr.score} / ${cr.max}</span>
          </div>
          <div class="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div class="h-full rounded-full ${pct >= 70 ? 'bg-ui-green' : pct >= 35 ? 'bg-ui-blue' : 'bg-slate-400'} transition-all" style="width:${pct}%"></div>
          </div>
        </div>`;
    }).join('');

    complianceEl.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="text-xs font-bold uppercase tracking-wider text-ui-lime">Соответствие эталонному резюме Junior</div>
          <div class="flex items-baseline gap-3">
            <span class="text-3xl sm:text-4xl font-mono font-extrabold text-white">${comp.total}%</span>
            <span class="text-xs sm:text-sm text-slate-300">по 4 критериям HR-отбора</span>
          </div>
        </div>
        <button type="button" onclick="goToStep(3)"
          class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-bold text-white transition-colors flex items-center gap-2">
          <i class="fa-solid fa-arrow-left text-xs"></i>
          <span>Посмотреть, чего не хватает (Шаг 3: Диагностика)</span>
        </button>
      </div>
      <div class="w-full h-3 rounded-full bg-white/10 overflow-hidden">
        <div class="h-full rounded-full bg-ui-lime transition-all duration-300" style="width:${comp.total}%"></div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">${criteriaHtml}</div>`;
  }

  if (sheetEl) {
    const activeSkills = activeM.clusterDetails.filter(d => d.level === 2);
    const baseSkills = activeM.clusterDetails.filter(d => d.level === 1);

    const contacts = [
      f.city ? `<span class="inline-flex items-center gap-1.5"><i class="fa-solid fa-location-dot text-slate-400"></i>${escapeHtml(f.city)}</span>` : '',
      f.workFormat ? `<span class="inline-flex items-center gap-1.5"><i class="fa-solid fa-laptop-house text-slate-400"></i>${escapeHtml(f.workFormat)}</span>` : '',
      f.telegram ? `<span class="inline-flex items-center gap-1.5"><i class="fa-brands fa-telegram text-slate-400"></i>${escapeHtml(f.telegram)}</span>` : '',
      f.email ? `<span class="inline-flex items-center gap-1.5"><i class="fa-regular fa-envelope text-slate-400"></i>${escapeHtml(f.email)}</span>` : '',
      f.portfolioUrl ? `<span class="inline-flex items-center gap-1.5"><i class="fa-solid fa-link text-slate-400"></i>${escapeHtml(f.portfolioUrl)}</span>` : ''
    ].filter(Boolean).join('<span class="text-slate-300 mx-1">•</span>');

    const skillPills = [];
    activeSkills.forEach(d => {
      if (d.checkedTools.length > 0) {
        d.checkedTools.forEach(t => skillPills.push({ text: t, strong: true }));
      } else {
        skillPills.push({ text: d.cluster.stackTitle, strong: true });
      }
    });
    baseSkills.forEach(d => {
      if (d.checkedTools.length > 0) {
        d.checkedTools.forEach(t => skillPills.push({ text: `${t} (базовый)`, strong: false }));
      } else {
        skillPills.push({ text: `${d.cluster.stackTitle} (базовый)`, strong: false });
      }
    });

    const skillsBlockHtml = skillPills.length > 0
      ? `<div class="flex flex-wrap gap-1.5">${skillPills.map(s =>
          `<span class="resume-pill px-2.5 py-1 rounded-lg text-xs font-semibold ${
            s.strong ? 'bg-ui-dark text-white' : 'bg-slate-100 text-slate-700 border border-slate-200'
          }">${escapeHtml(s.text)}</span>`
        ).join('')}</div>`
      : `<p class="text-xs text-slate-400 italic">Отмеченные навыки появятся здесь после диагностики на Шаге 2.</p>`;

    const expBullets = [];
    activeSkills.forEach(d => expBullets.push(d.cluster.levels[2].readyBullet));
    baseSkills.forEach(d => expBullets.push(d.cluster.levels[1].nowBullet));
    if ((f.pastAchievements || '').trim()) {
      f.pastAchievements.split('\n').map(s => s.trim()).filter(Boolean).forEach(line => expBullets.push(line));
    }

    const projectsList = [];
    if (hasCoffeeCase()) {
      projectsList.push({
        title: dir.coffeeMicroCase.title,
        tools: dir.coffeeMicroCase.tools.join(', '),
        desc: dir.coffeeMicroCase.desc
      });
    }
    (f.customProjects || []).forEach(p => {
      if ((p.title || '').trim()) projectsList.push(p);
    });

    sheetEl.innerHTML = `
      <div class="resume-a4-header bg-ui-dark text-white px-8 py-7 rounded-t-[20px] space-y-2.5">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <h2 class="text-2xl font-extrabold tracking-tight">${escapeHtml((f.fullName || '').trim() || 'Имя Фамилия')}</h2>
          <span class="text-sm font-bold text-ui-lime">${escapeHtml(activeM.role.enTitle)}</span>
        </div>
        <div class="text-base font-bold text-slate-200">${escapeHtml(activeM.role.title)}</div>
        ${contacts ? `<div class="pt-2 text-xs text-slate-300 flex flex-wrap items-center gap-y-1">${contacts}</div>` : ''}
      </div>

      <div class="px-8 py-7 space-y-6 bg-white text-ui-dark">
        <!-- О себе -->
        <div class="space-y-1.5">
          <h3 class="text-xs font-extrabold uppercase tracking-wider text-ui-blue border-b border-slate-200 pb-1">О себе</h3>
          <p class="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">${escapeHtml(f.aboutText || '')}</p>
        </div>

        <!-- Ключевые навыки -->
        <div class="space-y-2">
          <h3 class="text-xs font-extrabold uppercase tracking-wider text-ui-blue border-b border-slate-200 pb-1">Ключевые навыки и инструменты</h3>
          ${skillsBlockHtml}
        </div>

        <!-- Опыт и релевантные задачи -->
        <div class="space-y-2.5">
          <h3 class="text-xs font-extrabold uppercase tracking-wider text-ui-blue border-b border-slate-200 pb-1">Опыт работы и релевантные задачи</h3>
          ${(f.pastRole || f.pastCompany) ? `
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <div class="text-sm font-extrabold text-ui-dark">
                ${escapeHtml(f.pastRole || 'Специалист')}${f.pastCompany ? ` • ${escapeHtml(f.pastCompany)}` : ''}
              </div>
              ${f.pastPeriod ? `<span class="text-xs font-semibold text-slate-400">${escapeHtml(f.pastPeriod)}</span>` : ''}
            </div>` : ''}
          ${expBullets.length > 0 ? `
            <ul class="space-y-1.5 text-xs sm:text-sm text-slate-700">
              ${expBullets.map(b => `<li class="flex items-start gap-2"><span class="text-ui-blue font-bold">•</span><span class="leading-relaxed">${escapeHtml(b)}</span></li>`).join('')}
            </ul>` : `<p class="text-xs text-slate-400 italic">Заполните прошлый опыт в форме слева или отметьте навыки на Шаге 2.</p>`}
        </div>

        <!-- Проекты и портфолио -->
        ${projectsList.length > 0 ? `
          <div class="space-y-2.5">
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-ui-blue border-b border-slate-200 pb-1">Проекты и портфолио</h3>
            <div class="space-y-3">
              ${projectsList.map(p => `
                <div class="space-y-0.5">
                  <div class="text-sm font-extrabold text-ui-dark">${escapeHtml(p.title)}</div>
                  ${p.tools ? `<div class="text-[11px] font-semibold text-ui-blue">${escapeHtml(p.tools)}</div>` : ''}
                  ${p.desc ? `<p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(p.desc)}</p>` : ''}
                </div>`).join('')}
            </div>
          </div>` : ''}

        <!-- Образование -->
        ${(f.education || '').trim() ? `
          <div class="space-y-1.5">
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-ui-blue border-b border-slate-200 pb-1">Образование и курсы</h3>
            <p class="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">${escapeHtml(f.education)}</p>
          </div>` : ''}
      </div>`;
  }
}

function renderStep4() {
  const container = document.getElementById('screen-4');
  if (!container) return;

  if (!state.resumeForm.aboutManuallyEdited) {
    state.resumeForm.aboutText = generateAboutText(state.activeDiagRole);
  }
  const f = state.resumeForm;

  const customProjInputs = (f.customProjects || []).map((p, idx) => `
    <div class="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
      <div class="flex items-center justify-between">
        <span class="text-xs font-bold text-slate-600">Проект #${idx + 1}</span>
        <button type="button" onclick="removeCustomProject(${idx})" class="text-xs font-bold text-rose-500 hover:text-rose-700">Удалить</button>
      </div>
      <input type="text" value="${escapeHtml(p.title)}" oninput="updateCustomProject(${idx}, 'title', this.value)"
        placeholder="Название проекта (например, Дашборд продаж в DataLens)"
        class="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:border-ui-blue" />
      <input type="text" value="${escapeHtml(p.tools)}" oninput="updateCustomProject(${idx}, 'tools', this.value)"
        placeholder="Инструменты (SQL, Python, Excel)"
        class="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:border-ui-blue" />
      <textarea rows="2" oninput="updateCustomProject(${idx}, 'desc', this.value)"
        placeholder="Кратко: задача и ваш результат в цифрах"
        class="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:border-ui-blue">${escapeHtml(p.desc)}</textarea>
    </div>`).join('');

  container.innerHTML = `
    <!-- Панель соответствия эталону Junior -->
    <div id="step4-compliance-panel" class="rounded-[24px] bg-ui-dark text-white p-6 sm:p-7 shadow-sm space-y-4"></div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Левая колонка: Форма персонализации -->
      <div class="lg:col-span-5 bg-white rounded-[24px] p-5 sm:p-6 border border-ui-border shadow-sm space-y-5">
        <h2 class="text-lg font-extrabold text-ui-dark">Данные для резюме</h2>

        <div class="space-y-3">
          <div>
            <label class="block text-xs font-bold text-slate-600 mb-1">Имя и фамилия</label>
            <input type="text" value="${escapeHtml(f.fullName)}" oninput="updateResumeField('fullName', this.value)"
              placeholder="Например, Анна Смирнова"
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-ui-blue" />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">Город / часовой пояс</label>
              <input type="text" value="${escapeHtml(f.city)}" oninput="updateResumeField('city', this.value)"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-ui-blue" />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">Формат работы</label>
              <input type="text" value="${escapeHtml(f.workFormat)}" oninput="updateResumeField('workFormat', this.value)"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-ui-blue" />
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">Telegram</label>
              <input type="text" value="${escapeHtml(f.telegram)}" oninput="updateResumeField('telegram', this.value)"
                placeholder="@username"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-ui-blue" />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">Email</label>
              <input type="email" value="${escapeHtml(f.email)}" oninput="updateResumeField('email', this.value)"
                placeholder="name@example.com"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-ui-blue" />
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-600 mb-1">Ссылка на портфолио / GitHub / Notion</label>
            <input type="text" value="${escapeHtml(f.portfolioUrl)}" oninput="updateResumeField('portfolioUrl', this.value)"
              placeholder="github.com/username"
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-ui-blue" />
          </div>
        </div>

        <div class="pt-3 border-t border-slate-100 space-y-2">
          <div class="flex items-center justify-between">
            <label class="text-xs font-bold text-slate-600">Раздел «О себе»</label>
            <button type="button" onclick="resetAboutToAuto()" class="text-[11px] font-bold text-ui-blue hover:underline">
              Сбросить к автосборке
            </button>
          </div>
          <textarea id="rf-aboutText" rows="4" oninput="updateResumeField('aboutText', this.value)"
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm leading-relaxed focus:outline-none focus:border-ui-blue">${escapeHtml(f.aboutText)}</textarea>
        </div>

        <div class="pt-3 border-t border-slate-100 space-y-3">
          <div class="text-xs font-extrabold uppercase tracking-wider text-slate-400">Последнее место работы</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" value="${escapeHtml(f.pastRole)}" oninput="updateResumeField('pastRole', this.value)"
              placeholder="Ваша должность"
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-ui-blue" />
            <input type="text" value="${escapeHtml(f.pastCompany)}" oninput="updateResumeField('pastCompany', this.value)"
              placeholder="Компания / сфера"
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-ui-blue" />
          </div>
          <input type="text" value="${escapeHtml(f.pastPeriod)}" oninput="updateResumeField('pastPeriod', this.value)"
            placeholder="Период (например, 2022 – 2026)"
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-ui-blue" />
          <textarea rows="2" oninput="updateResumeField('pastAchievements', this.value)"
            placeholder="Дополнительные достижения (каждое с новой строки)"
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-ui-blue">${escapeHtml(f.pastAchievements)}</textarea>
        </div>

        <div class="pt-3 border-t border-slate-100 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-xs font-extrabold uppercase tracking-wider text-slate-400">Свои проекты в портфолио</span>
            <button type="button" onclick="addCustomProject()"
              class="px-3 py-1 rounded-lg bg-ui-blueLight text-ui-blue text-xs font-bold hover:bg-blue-100">
              + Добавить проект
            </button>
          </div>
          <div class="space-y-2.5">${customProjInputs || '<p class="text-xs text-slate-400">Добавьте учебные или пет-проекты, чтобы повысить соответствие эталону.</p>'}</div>
        </div>

        <div class="pt-3 border-t border-slate-100 space-y-2">
          <label class="block text-xs font-bold text-slate-600">Образование и курсы</label>
          <textarea rows="2" oninput="updateResumeField('education', this.value)"
            placeholder="ВУЗ, специальность, профильные курсы"
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-ui-blue">${escapeHtml(f.education)}</textarea>
        </div>
      </div>

      <!-- Правая колонка: Чистый предпросмотр A4 + кнопка PNG -->
      <div class="lg:col-span-7 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl px-5 py-3.5 border border-ui-border">
          <span class="text-sm font-extrabold text-ui-dark">Предпросмотр резюме (Skills-First)</span>
          <button id="btn-export-resume-png" type="button" onclick="exportResumePng()"
            class="px-5 py-2.5 rounded-xl bg-ui-blue hover:bg-ui-blueHover text-white font-bold text-sm shadow-sm transition-all flex items-center gap-2">
            <i class="fa-solid fa-download text-xs"></i>
            <span>Скачать резюме (PNG)</span>
          </button>
        </div>

        <div id="resume-a4-sheet" class="rounded-[20px] border border-ui-border bg-white shadow-md overflow-hidden"></div>
      </div>
    </div>
  `;

  renderStep4LivePanels();
}

window.addEventListener('DOMContentLoaded', () => {
  renderAll();
});
