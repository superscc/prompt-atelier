/* Prompt Atelier — 应用层
 * 负责渲染、交互、本地草稿与收藏。所有提示词逻辑都在 core.js。
 */
(function () {
  'use strict';

  const data = window.PROMPT_ATELIER_DATA;
  const Core = window.PromptAtelierCore;
  if (!data || !Core) {
    console.error('提示词工坊：data.js 或 core.js 没有加载成功。');
    return;
  }

  const STORAGE_KEY = 'prompt-atelier.state.v1';
  const MAX_SAVED = 100;
  const libs = Core.buildLibraries(data);
  const formulas = data.formulas.slice();
  const formulaMap = new Map(formulas.map(function (formula) { return [formula.id, formula]; }));
  const exampleCache = new Map();
  formulas.forEach(function (formula) {
    exampleCache.set(formula.id, Core.createContentFromExample(data, libs, formula));
  });

  const reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const scrollBehavior = reducedMotion ? 'auto' : 'smooth';

  const $ = function (selector, root) {
    return (root || document).querySelector(selector);
  };
  const $$ = function (selector, root) {
    return Array.from((root || document).querySelectorAll(selector));
  };
  const pad2 = function (number) {
    return String(number).padStart(2, '0');
  };
  const escapeMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) { return escapeMap[ch]; });
  };
  const clone = function (value) {
    return JSON.parse(JSON.stringify(value));
  };
  const makeId = function () {
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  };

  /* ---------- DOM 引用 ---------- */
  const topbar = $('#topbar');
  const layout = $('.layout');
  const mobileDock = $('.mobile-dock');
  const draftState = $('#draftState');
  const savedCountEl = $('#savedCount');
  const formulaList = $('#formulaList');
  const composer = $('#composer');
  const heroKicker = $('#heroKicker');
  const heroTitle = $('#heroTitle');
  const heroAlias = $('#heroAlias');
  const heroTagline = $('#heroTagline');
  const heroFormula = $('#heroFormula');
  const heroIndex = $('#heroIndex');
  const remixBtn = $('#remixBtn');
  const formulaBar = $('#formulaBar');
  const modulesEl = $('#modules');
  const langToggle = $('#langToggle');
  const previewLangLabel = $('#previewLangLabel');
  const promptText = $('#promptText');
  const promptStats = $('#promptStats');
  const copyBtn = $('#copyBtn');
  const saveBtn = $('#saveBtn');
  const clearBtn = $('#clearBtn');
  const negativeInput = $('#negativeInput');
  const resetNegative = $('#resetNegative');
  const openSavedBtn = $('#openSaved');
  const galleryOverlay = $('#galleryOverlay');
  const galleryGrid = $('#galleryGrid');
  const savedOverlay = $('#savedOverlay');
  const savedList = $('#savedList');
  const savedSub = $('#savedSub');
  const saveOverlay = $('#saveOverlay');
  const saveForm = $('#saveForm');
  const saveName = $('#saveName');
  const saveError = $('#saveError');
  const toastStack = $('#toastStack');
  const overlays = [galleryOverlay, savedOverlay, saveOverlay];

  /* ---------- 默认状态与本地存储 ---------- */
  function mergeNegatives(raw, formula) {
    const out = { zh: formula.negative.zh, en: formula.negative.en };
    if (raw && typeof raw === 'object') {
      if (typeof raw.zh === 'string') out.zh = raw.zh.slice(0, 2000);
      if (typeof raw.en === 'string') out.en = raw.en.slice(0, 2000);
    }
    return out;
  }

  function buildDefaultState() {
    const content = {};
    const negatives = {};
    formulas.forEach(function (formula) {
      content[formula.id] = Core.createContentFromExample(data, libs, formula);
      negatives[formula.id] = { zh: formula.negative.zh, en: formula.negative.en };
    });
    return {
      version: 1,
      formulaId: formulas[0].id,
      lang: 'zh',
      content: content,
      negatives: negatives,
      saved: []
    };
  }

  function sanitizeSavedList(rawList) {
    if (!Array.isArray(rawList)) return [];
    const result = [];
    const seen = new Set();
    for (let index = 0; index < rawList.length && result.length < MAX_SAVED; index++) {
      const raw = rawList[index];
      if (!raw || typeof raw !== 'object') continue;
      const formula = formulaMap.get(raw.formulaId);
      if (!formula) continue;
      const content = Core.normalizeContent(formula, libs, raw.content);
      const negatives = mergeNegatives(raw.negatives, formula);
      const lang = raw.lang === 'en' ? 'en' : 'zh';
      const built = Core.buildPrompt(formula, libs, content, lang);
      if (built.empty) continue;
      const signature = Core.recipeSignature(formula.id, content, negatives, lang);
      if (seen.has(signature)) continue;
      seen.add(signature);
      const name = (typeof raw.name === 'string' && raw.name.trim() !== ''
        ? raw.name.trim()
        : formula.name + '配方').slice(0, 40);
      const id = typeof raw.id === 'string' && raw.id !== '' ? raw.id : makeId();
      const createdAt = typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt)
        ? raw.createdAt
        : Date.now();
      result.push({
        id: id,
        name: name,
        formulaId: formula.id,
        content: content,
        negatives: negatives,
        lang: lang,
        createdAt: createdAt
      });
    }
    return result;
  }

  function loadState() {
    const base = buildDefaultState();
    try {
      const text = window.localStorage.getItem(STORAGE_KEY);
      if (!text) return base;
      const raw = JSON.parse(text);
      if (!raw || typeof raw !== 'object') return base;
      const content = {};
      const negatives = {};
      formulas.forEach(function (formula) {
        content[formula.id] = raw.content && raw.content[formula.id]
          ? Core.normalizeContent(formula, libs, raw.content[formula.id])
          : Core.createContentFromExample(data, libs, formula);
        negatives[formula.id] = mergeNegatives(raw.negatives && raw.negatives[formula.id], formula);
      });
      return {
        version: 1,
        formulaId: formulaMap.has(raw.formulaId) ? raw.formulaId : formulas[0].id,
        lang: raw.lang === 'en' ? 'en' : 'zh',
        content: content,
        negatives: negatives,
        saved: sanitizeSavedList(raw.saved)
      };
    } catch (error) {
      return base;
    }
  }

  let state = loadState();
  let saveTimer = null;
  let dirty = false;
  let storageWarned = false;

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      return false;
    }
  }

  function setDraftState(mode) {
    if (!draftState) return;
    draftState.dataset.state = mode;
    draftState.textContent = mode === 'dirty' ? '编辑中…' : mode === 'error' ? '草稿未保存' : '草稿已保存';
  }

  function persistDraft() {
    if (saveTimer) {
      window.clearTimeout(saveTimer);
      saveTimer = null;
    }
    const ok = saveState();
    if (ok) {
      dirty = false;
      setDraftState('saved');
    } else {
      setDraftState('error');
      if (!storageWarned) {
        storageWarned = true;
        toast('浏览器不允许本地存储：刷新后草稿和收藏会丢失');
      }
    }
    return ok;
  }

  function markDirty() {
    dirty = true;
    setDraftState('dirty');
    if (saveTimer) window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(persistDraft, 260);
  }

  /* ---------- 当前上下文 ---------- */
  function currentFormula() {
    return formulaMap.get(state.formulaId) || formulas[0];
  }

  function currentContent() {
    const formula = currentFormula();
    if (!state.content[formula.id]) {
      state.content[formula.id] = Core.createContentFromExample(data, libs, formula);
    }
    return state.content[formula.id];
  }

  /* ---------- Toast ---------- */
  let toastTimer = null;
  function toast(message) {
    if (!toastStack) return;
    while (toastStack.firstChild) toastStack.removeChild(toastStack.firstChild);
    const item = document.createElement('div');
    item.className = 'toast';
    const mark = document.createElement('span');
    mark.className = 'toast-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = '✦';
    const msg = document.createElement('span');
    msg.className = 'toast-msg';
    msg.textContent = message;
    item.appendChild(mark);
    item.appendChild(msg);
    toastStack.appendChild(item);
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      item.classList.add('is-leaving');
      window.setTimeout(function () {
        if (item.parentNode === toastStack) toastStack.removeChild(item);
      }, 220);
    }, 2400);
  }

  /* ---------- 剪贴板 ---------- */
  async function copyText(text) {
    const value = String(text || '');
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch (error) {
        /* 继续用旧方案兜底 */
      }
    }
    try {
      const helper = document.createElement('textarea');
      helper.value = value;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.top = '-9999px';
      helper.style.left = '-9999px';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.focus();
      helper.select();
      helper.setSelectionRange(0, value.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(helper);
      return ok;
    } catch (error) {
      return false;
    }
  }

  /* ---------- 左侧：公式列表 ---------- */
  function renderFormulaList() {
    const html = data.meta.groups.map(function (group) {
      const cards = group.formulas.map(function (id) {
        const formula = formulaMap.get(id);
        if (!formula) return '';
        const active = formula.id === state.formulaId;
        return `<button class="formula-card${active ? ' is-active' : ''}" type="button" data-formula="${formula.id}"${active ? ' aria-current="true"' : ''}>` +
          `<span class="formula-card-top"><span class="num">${pad2(formula.index)}</span><span class="name">${esc(formula.name)}</span><span class="alias">${esc(formula.alias)}</span></span>` +
          `<span class="slots">${formula.slots.map(function (slot) { return esc(slot.label); }).join(' · ')}</span>` +
          '</button>';
      }).join('');
      return `<div class="formula-group"><p class="formula-group-head"><span>${esc(group.label)}</span><span class="formula-group-en">${esc(group.en)}</span></p>${cards}</div>`;
    }).join('');
    formulaList.innerHTML = html;
  }

  function syncFormulaList() {
    $$('.formula-card', formulaList).forEach(function (card) {
      const active = card.dataset.formula === state.formulaId;
      card.classList.toggle('is-active', active);
      if (active) card.setAttribute('aria-current', 'true');
      else card.removeAttribute('aria-current');
    });
  }

  /* ---------- 中栏：Hero 与公式条 ---------- */
  function renderHero() {
    const formula = currentFormula();
    const group = data.meta.groups.find(function (item) {
      return item.formulas.indexOf(formula.id) !== -1;
    });
    heroKicker.textContent = 'RECIPE ' + pad2(formula.index) + ' / ' + (group ? group.label : formula.group);
    heroTitle.textContent = formula.name;
    heroAlias.textContent = formula.alias;
    heroTagline.textContent = formula.tagline;
    heroIndex.textContent = pad2(formula.index);
    heroFormula.innerHTML = formula.slots.map(function (slot, index) {
      return (index > 0 ? '<span class="hero-formula-plus" aria-hidden="true">+</span>' : '') +
        `<span class="hero-formula-part">${esc(slot.label)}</span>`;
    }).join('');
    document.title = formula.name + ' · 提示词工坊 PROMPT ATELIER';
  }

  function renderFormulaBar() {
    const formula = currentFormula();
    formulaBar.innerHTML = formula.slots.map(function (slot, index) {
      return (index > 0 ? '<span class="formula-plus" aria-hidden="true">+</span>' : '') +
        `<button class="formula-pill" type="button" data-jump="${slot.id}" title="跳到「${esc(slot.label)}」模块"><span class="pill-num">${pad2(index + 1)}</span><span class="pill-label">${esc(slot.label)}</span></button>`;
    }).join('');
  }

  function scrollStageToTop() {
    const topbarHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h')) || 68;
    const top = composer.getBoundingClientRect().top + window.scrollY - topbarHeight;
    window.scrollTo({ top: Math.max(0, top), behavior: scrollBehavior });
  }

  function scrollToSlot(slotId) {
    const target = document.getElementById('module-' + slotId);
    if (!target) return;
    const topbarHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h')) || 68;
    const top = target.getBoundingClientRect().top + window.scrollY - topbarHeight - formulaBar.offsetHeight - 16;
    window.scrollTo({ top: Math.max(0, top), behavior: scrollBehavior });
  }

  let scrollTicking = false;
  function updateCurrentModule() {
    const modules = $$('.module', modulesEl);
    if (!modules.length) return;
    const topbarHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h')) || 68;
    const threshold = topbarHeight + formulaBar.offsetHeight + 28;
    let current = modules[0];
    const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (nearBottom) {
      current = modules[modules.length - 1];
    } else {
      for (let index = 0; index < modules.length; index++) {
        if (modules[index].getBoundingClientRect().top <= threshold) current = modules[index];
        else break;
      }
    }
    modules.forEach(function (moduleEl) {
      moduleEl.classList.toggle('is-current', moduleEl === current);
    });
    const currentSlot = current.dataset.slot;
    $$('.formula-pill', formulaBar).forEach(function (pill) {
      pill.classList.toggle('is-current', pill.dataset.jump === currentSlot);
    });
  }

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      scrollTicking = false;
      updateCurrentModule();
    });
  }

  /* ---------- 中栏：模块 ---------- */
  function categoryCount(lib, selectedIds, categoryIndex) {
    let count = 0;
    selectedIds.forEach(function (id) {
      const option = lib.optionMap.get(id);
      if (option && option.categoryIndex === categoryIndex) count += 1;
    });
    return count;
  }

  function metaHtml(slot, content) {
    const total = Core.slotValueCount(content, slot.id);
    const hasCustom = !Core.isBlank(content.customs[slot.id] || '');
    return '已选 <b>' + total + '</b> / ' + slot.max + (hasCustom ? ' · 含自定义' : '');
  }

  function chosenHtml(slot, lib, content) {
    const bits = [];
    (content.selections[slot.id] || []).forEach(function (id) {
      const option = lib.optionMap.get(id);
      if (!option) return;
      bits.push(`<button class="chosen-chip" type="button" data-remove-option="${esc(option.id)}" title="点击移除「${esc(option.label)}」"><span>${esc(option.label)}</span><span class="x" aria-hidden="true">×</span></button>`);
    });
    const custom = (content.customs[slot.id] || '').trim();
    if (custom !== '') {
      bits.push(`<span class="chosen-chip chosen-chip--custom" title="${esc(custom)}"><span class="chosen-key">自定义</span><span class="chosen-val">${esc(custom)}</span></span>`);
    }
    return bits.length ? '<span class="chosen-label">已选</span>' + bits.join('') : '';
  }

  function moduleMarkup(slot, index) {
    const formula = currentFormula();
    const content = state.content[formula.id];
    const lib = libs[slot.lib];
    const selected = content.selections[slot.id] || [];
    const catIndex = content.cats[slot.id] || 0;
    const category = lib.categories[catIndex] || lib.categories[0];
    const custom = content.customs[slot.id] || '';
    const chosen = chosenHtml(slot, lib, content);
    const tabs = lib.categories.map(function (cat, ci) {
      const count = categoryCount(lib, selected, ci);
      return `<button class="cat-tab${ci === catIndex ? ' is-active' : ''}" type="button" data-cat="${ci}" aria-pressed="${ci === catIndex}" title="${esc(cat.en)}">` +
        `${esc(cat.label)}<span class="cat-en">${esc(cat.en)}</span>` +
        `<span class="cat-count${count > 0 ? ' has-count' : ''}" data-count="${ci}">${count}</span>` +
        '</button>';
    }).join('');
    const chips = category.options.map(function (option) {
      return `<button class="chip" type="button" data-option-id="${esc(option.id)}" aria-pressed="${selected.indexOf(option.id) !== -1}">` +
        `<span class="chip-zh">${esc(option.label)}</span><span class="chip-en">${esc(option.en)}</span>` +
        '</button>';
    }).join('');
    return `<section class="module" id="module-${slot.id}" data-slot="${slot.id}" aria-labelledby="module-title-${slot.id}">` +
      '<div class="module-head">' +
      `<span class="module-num" aria-hidden="true">${pad2(index + 1)}</span>` +
      `<div class="module-title"><h3 id="module-title-${slot.id}">${esc(slot.label)}</h3><span class="en">${esc(slot.en)}</span></div>` +
      `<div class="module-head-right"><span class="module-meta" id="slot-meta-${slot.id}">${metaHtml(slot, content)}</span>` +
      `<button class="random-slot" type="button" data-random-slot="${slot.id}" title="随机换一个「${esc(slot.label)}」">↻ 随机</button></div>` +
      '</div>' +
      '<div class="module-body">' +
      `<p class="module-hint">${esc(slot.hint)}</p>` +
      `<div class="chosen${chosen ? '' : ' chosen--empty'}" id="chosen-${slot.id}">${chosen}</div>` +
      `<div class="cat-tabs" aria-label="${esc(slot.label)} 分类">${tabs}</div>` +
      `<div class="option-grid" id="options-${slot.id}" role="group" aria-label="${esc(slot.label)} 选项">${chips}</div>` +
      '<div class="custom-row">' +
      `<label class="custom-label" for="custom-${slot.id}">自定义 CUSTOM</label>` +
      `<input class="custom-input" id="custom-${slot.id}" type="text" data-custom-slot="${slot.id}" maxlength="${Core.CUSTOM_MAX}" autocomplete="off" placeholder="没有合适的？写下你自己的想法（中英文均可）" value="${esc(custom)}">` +
      '</div>' +
      '</div>' +
      '</section>';
  }

  function renderModules() {
    const formula = currentFormula();
    modulesEl.innerHTML = formula.slots.map(function (slot, index) {
      return moduleMarkup(slot, index);
    }).join('');
    updateCurrentModule();
  }

  function rerenderModule(slotId) {
    const formula = currentFormula();
    const index = formula.slots.findIndex(function (slot) { return slot.id === slotId; });
    if (index === -1) return;
    const target = document.getElementById('module-' + slotId);
    if (!target) return;
    target.outerHTML = moduleMarkup(formula.slots[index], index);
    updateCurrentModule();
  }

  function syncSlot(slot) {
    const formula = currentFormula();
    const content = state.content[formula.id];
    const lib = libs[slot.lib];
    const selected = content.selections[slot.id] || [];
    const catIndex = content.cats[slot.id] || 0;
    const moduleEl = document.getElementById('module-' + slot.id);
    if (!moduleEl) return;

    $$('.chip', moduleEl).forEach(function (chip) {
      chip.setAttribute('aria-pressed', selected.indexOf(chip.dataset.optionId) !== -1 ? 'true' : 'false');
    });

    $$('.cat-tab', moduleEl).forEach(function (tab) {
      const ci = Number(tab.dataset.cat);
      const active = ci === catIndex;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-pressed', active ? 'true' : 'false');
      const countEl = $('.cat-count', tab);
      if (countEl) {
        const count = categoryCount(lib, selected, ci);
        countEl.textContent = String(count);
        countEl.classList.toggle('has-count', count > 0);
      }
    });

    const chosenEl = document.getElementById('chosen-' + slot.id);
    if (chosenEl) {
      const chosen = chosenHtml(slot, lib, content);
      chosenEl.innerHTML = chosen;
      chosenEl.classList.toggle('chosen--empty', !chosen);
    }

    const metaEl = document.getElementById('slot-meta-' + slot.id);
    if (metaEl) metaEl.innerHTML = metaHtml(slot, content);
  }

  function toggleOption(slot, optionId) {
    const formula = currentFormula();
    const content = state.content[formula.id];
    const lib = libs[slot.lib];
    if (!lib.optionMap.has(optionId)) return;
    const selected = content.selections[slot.id];
    const existingIndex = selected.indexOf(optionId);
    if (existingIndex !== -1) {
      selected.splice(existingIndex, 1);
      syncSlot(slot);
      markDirty();
      renderPromptPreview();
      return;
    }
    const hasCustom = !Core.isBlank(content.customs[slot.id] || '');
    const optionLimit = Math.max(0, slot.max - (hasCustom ? 1 : 0));
    if (optionLimit === 0 || selected.length >= optionLimit) {
      toast('「' + slot.label + '」已选满 ' + slot.max + ' 个，先取消一个再选');
      return;
    }
    if (slot.max === 1) {
      content.selections[slot.id] = [optionId];
    } else {
      selected.push(optionId);
    }
    const option = lib.optionMap.get(optionId);
    if (option) content.cats[slot.id] = option.categoryIndex;
    syncSlot(slot);
    markDirty();
    renderPromptPreview();
  }

  function removeOption(slot, optionId) {
    const formula = currentFormula();
    const content = state.content[formula.id];
    const selected = content.selections[slot.id];
    if (!selected) return;
    const existingIndex = selected.indexOf(optionId);
    if (existingIndex === -1) return;
    selected.splice(existingIndex, 1);
    syncSlot(slot);
    markDirty();
    renderPromptPreview();
  }

  function setCategory(slot, catIndex) {
    const formula = currentFormula();
    const content = state.content[formula.id];
    const lib = libs[slot.lib];
    if (!Number.isInteger(catIndex) || catIndex < 0 || catIndex >= lib.categories.length) return;
    if (content.cats[slot.id] === catIndex) return;
    content.cats[slot.id] = catIndex;
    rerenderModule(slot.id);
    markDirty();
    const activeTab = $('#module-' + slot.id + ' .cat-tab.is-active');
    if (activeTab) activeTab.focus({ preventScroll: true });
  }

  function randomizeSlot(slot) {
    const formula = currentFormula();
    const content = state.content[formula.id];
    const result = Core.randomSlot(slot, libs[slot.lib]);
    content.selections[slot.id] = result.ids;
    content.customs[slot.id] = '';
    content.cats[slot.id] = result.cat;
    rerenderModule(slot.id);
    markDirty();
    renderPromptPreview();
    const button = $('#module-' + slot.id + ' [data-random-slot]');
    if (button) button.focus({ preventScroll: true });
  }

  function onCustomInput(event) {
    const target = event.target;
    if (!(target instanceof Element) || !target.classList.contains('custom-input')) return;
    const moduleEl = target.closest('.module');
    if (!moduleEl) return;
    const slotId = moduleEl.dataset.slot;
    const formula = currentFormula();
    const slot = formula.slots.find(function (item) { return item.id === slotId; });
    if (!slot) return;
    const content = state.content[formula.id];
    const raw = target.value.slice(0, Core.CUSTOM_MAX);
    if (target.value !== raw) target.value = raw;
    content.customs[slot.id] = raw;
    if (!Core.isBlank(raw)) {
      const optionLimit = Math.max(0, slot.max - 1);
      if (content.selections[slot.id].length > optionLimit) {
        content.selections[slot.id] = content.selections[slot.id].slice(0, optionLimit);
      }
    }
    syncSlot(slot);
    markDirty();
    renderPromptPreview();
  }

  /* ---------- 右侧：预览与负面提示词 ---------- */
  function syncLangButtons() {
    $$('.lang-btn', langToggle).forEach(function (button) {
      button.setAttribute('aria-pressed', button.dataset.lang === state.lang ? 'true' : 'false');
    });
  }

  function syncNegativeInput() {
    const formula = currentFormula();
    const value = state.negatives[formula.id] && typeof state.negatives[formula.id][state.lang] === 'string'
      ? state.negatives[formula.id][state.lang]
      : '';
    if (negativeInput.value !== value) negativeInput.value = value;
  }

  function renderPromptPreview() {
    const formula = currentFormula();
    const result = Core.buildPrompt(formula, libs, state.content[formula.id], state.lang);
    const lang = state.lang;
    previewLangLabel.textContent = lang === 'zh' ? 'ZH' : 'EN';
    if (result.empty) {
      promptText.textContent = '在中间模块里选几个词，提示词会实时出现在这里。';
      promptText.dataset.empty = 'true';
      promptStats.textContent = '等待拼接 · 0 个模块';
    } else {
      promptText.textContent = result.text;
      promptText.dataset.empty = 'false';
      const stats = Core.countStats(result.text, lang);
      promptStats.textContent = result.moduleCount + ' 个模块 · ' + result.segments.length + ' 个片段 · ' +
        stats.value + ' ' + (lang === 'zh' ? '字符' : '词');
    }
    copyBtn.disabled = result.empty;
    copyBtn.setAttribute('aria-label', lang === 'zh' ? '复制中文提示词' : '复制英文提示词');
  }

  function refreshAll() {
    syncFormulaList();
    syncLangButtons();
    renderHero();
    renderFormulaBar();
    renderModules();
    syncNegativeInput();
    renderPromptPreview();
  }

  /* ---------- 配方操作 ---------- */
  function selectFormula(id, options) {
    const opts = options || {};
    const formula = formulaMap.get(id);
    if (!formula) return;
    if (state.formulaId === id && !opts.force) return;
    state.formulaId = id;
    refreshAll();
    markDirty();
    if (opts.scroll !== false) scrollStageToTop();
  }

  function randomizeCurrentFormula(notify) {
    const formula = currentFormula();
    state.content[formula.id] = Core.randomContent(formula, libs);
    renderModules();
    renderPromptPreview();
    markDirty();
    if (notify) toast('已为「' + formula.name + '」换一组新搭配');
  }

  function surprise() {
    const formula = Core.randomFormula(data, state.formulaId);
    state.formulaId = formula.id;
    state.content[formula.id] = Core.randomContent(formula, libs);
    refreshAll();
    markDirty();
    toast('灵感盲盒：' + formula.name + ' · ' + formula.alias);
    scrollStageToTop();
  }

  function clearCurrent() {
    const formula = currentFormula();
    const result = Core.buildPrompt(formula, libs, state.content[formula.id], state.lang);
    if (result.empty) {
      toast('当前还没有可清空的内容');
      return;
    }
    state.content[formula.id] = Core.createEmptyContent(formula, libs);
    renderModules();
    renderPromptPreview();
    markDirty();
    toast('已清空当前搭配，可以从头开始');
  }

  async function copyPrompt() {
    const formula = currentFormula();
    const lang = state.lang;
    const result = Core.buildPrompt(formula, libs, state.content[formula.id], lang);
    if (result.empty) {
      toast('还没有可复制的提示词，先选几个词吧');
      return;
    }
    const ok = await copyText(result.text);
    toast(ok ? (lang === 'zh' ? '中文提示词已复制' : '英文提示词已复制') : '复制失败，请手动选中提示词复制');
  }

  function setLanguage(lang) {
    if (lang !== 'zh' && lang !== 'en') return;
    if (state.lang === lang) return;
    state.lang = lang;
    syncLangButtons();
    syncNegativeInput();
    renderPromptPreview();
    markDirty();
  }

  /* ---------- 保存 / 收藏 ---------- */
  function hideSaveError() {
    saveError.hidden = true;
    saveError.textContent = '';
  }

  function showSaveError(message) {
    saveError.textContent = message;
    saveError.hidden = false;
  }

  function openSaveModal(trigger) {
    const formula = currentFormula();
    const result = Core.buildPrompt(formula, libs, state.content[formula.id], state.lang);
    if (result.empty) {
      toast('还没有可保存的内容，先选几个词吧');
      return;
    }
    hideSaveError();
    const snippet = result.text.replace(/\s+/g, ' ').trim().slice(0, 16);
    saveName.value = (formula.name + (snippet ? ' · ' + snippet : '')).slice(0, 40);
    openOverlay(saveOverlay, trigger);
    saveName.focus({ preventScroll: true });
    saveName.select();
  }

  function formatDate(timestamp) {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return '未知时间';
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate()) +
      ' ' + pad2(date.getHours()) + ':' + pad2(date.getMinutes());
  }

  function renderSaved() {
    savedCountEl.textContent = String(state.saved.length);
    savedSub.textContent = state.saved.length > 0
      ? '共 ' + state.saved.length + ' 个配方 · 只保存在当前浏览器'
      : '保存在当前浏览器里';
    if (state.saved.length === 0) {
      savedList.innerHTML = '<div class="empty-state">' +
        '<span class="glyph" aria-hidden="true">“</span>' +
        '<h3>还没有收藏的配方</h3>' +
        '<p>在拼接台拼出满意的画面，点「保存这个配方」，它会出现在这里。</p>' +
        '<button class="btn btn--accent" type="button" data-close>去拼接台</button>' +
        '</div>';
      return;
    }
    savedList.innerHTML = state.saved.map(function (item) {
      const formula = formulaMap.get(item.formulaId);
      if (!formula) return '';
      const built = Core.buildPrompt(formula, libs, item.content, item.lang);
      return '<article class="saved-card">' +
        '<div class="saved-card-head"><h3 class="saved-name">' + esc(item.name) + '</h3><span class="saved-tag">' + esc(formula.name) + '</span></div>' +
        '<p class="saved-date">' + esc(formatDate(item.createdAt)) + ' · ' + (item.lang === 'en' ? 'EN' : '中文') + ' · ' + built.segments.length + ' 个片段</p>' +
        '<p class="saved-prompt">' + esc(built.text) + '</p>' +
        '<div class="saved-actions">' +
        '<button class="btn btn--accent" type="button" data-load-saved="' + esc(item.id) + '">载入</button>' +
        '<button class="btn" type="button" data-copy-saved="' + esc(item.id) + '">复制</button>' +
        '<button class="btn btn--ghost" type="button" data-delete-saved="' + esc(item.id) + '">删除</button>' +
        '</div>' +
        '</article>';
    }).join('');
  }

  function submitSave(event) {
    event.preventDefault();
    const name = saveName.value.trim();
    if (!name) {
      showSaveError('请先给配方起个名字');
      saveName.focus();
      return;
    }
    const formula = currentFormula();
    const content = Core.normalizeContent(formula, libs, state.content[formula.id]);
    const lang = state.lang;
    const result = Core.buildPrompt(formula, libs, content, lang);
    if (result.empty) {
      showSaveError('当前还没有内容，先选几个词再保存');
      return;
    }
    const negatives = {
      zh: state.negatives[formula.id].zh,
      en: state.negatives[formula.id].en
    };
    const signature = Core.recipeSignature(formula.id, content, negatives, lang);
    const duplicate = state.saved.some(function (item) {
      return Core.recipeSignature(item.formulaId, item.content, item.negatives, item.lang) === signature;
    });
    if (duplicate) {
      closeOverlay(saveOverlay);
      toast('这个配方已经保存过了');
      return;
    }
    const item = {
      id: makeId(),
      name: name.slice(0, 40),
      formulaId: formula.id,
      content: clone(content),
      negatives: clone(negatives),
      lang: lang,
      createdAt: Date.now()
    };
    state.saved.unshift(item);
    if (state.saved.length > MAX_SAVED) state.saved.length = MAX_SAVED;
    persistDraft();
    renderSaved();
    closeOverlay(saveOverlay);
    toast('已保存「' + item.name + '」');
  }

  function loadSaved(item) {
    const formula = formulaMap.get(item.formulaId);
    if (!formula) return;
    state.formulaId = formula.id;
    state.lang = item.lang === 'en' ? 'en' : 'zh';
    state.content[formula.id] = Core.normalizeContent(formula, libs, item.content);
    state.negatives[formula.id] = {
      zh: item.negatives && typeof item.negatives.zh === 'string' ? item.negatives.zh : formula.negative.zh,
      en: item.negatives && typeof item.negatives.en === 'string' ? item.negatives.en : formula.negative.en
    };
    refreshAll();
    markDirty();
    closeOverlay(savedOverlay);
    scrollStageToTop();
    toast('已载入「' + item.name + '」');
  }

  async function copySavedPrompt(item) {
    const formula = formulaMap.get(item.formulaId);
    if (!formula) return;
    const built = Core.buildPrompt(formula, libs, item.content, item.lang);
    const ok = await copyText(built.text);
    toast(ok ? '已复制「' + item.name + '」的提示词' : '复制失败，请载入后手动复制');
  }

  function deleteSaved(itemId) {
    const item = state.saved.find(function (entry) { return entry.id === itemId; });
    if (!item) return;
    state.saved = state.saved.filter(function (entry) { return entry.id !== itemId; });
    persistDraft();
    renderSaved();
    toast('已删除「' + item.name + '」');
  }

  /* ---------- 配方图鉴 ---------- */
  function renderGallery() {
    const lang = state.lang;
    galleryGrid.innerHTML = formulas.map(function (formula) {
      const sample = Core.buildPrompt(formula, libs, exampleCache.get(formula.id), lang);
      return '<article class="gallery-card">' +
        '<div class="g-head"><span class="g-num" aria-hidden="true">' + pad2(formula.index) + '</span>' +
        '<span class="g-group">' + esc(formula.group) + ' / ' + esc(formula.nameEn) + '</span></div>' +
        '<div class="g-title"><h3 class="g-name">' + esc(formula.name) + '</h3><span class="g-alias">' + esc(formula.alias) + '</span></div>' +
        '<p class="g-tagline">' + esc(formula.tagline) + '</p>' +
        '<div class="g-formula">' + formula.slots.map(function (slot, index) {
          return (index > 0 ? '<span class="plus" aria-hidden="true">+</span>' : '') + '<span>' + esc(slot.label) + '</span>';
        }).join('') + '</div>' +
        '<p class="g-example">' + esc(sample.text) + '</p>' +
        '<div class="g-actions">' +
        '<button class="btn btn--accent" type="button" data-use-formula="' + formula.id + '">用这套公式</button>' +
        '<button class="btn" type="button" data-copy-example="' + formula.id + '">复制示例</button>' +
        '</div>' +
        '</article>';
    }).join('');
  }

  /* ---------- 弹层 / 抽屉 / 焦点 ---------- */
  const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
  let activeOverlay = null;
  let overlayTrigger = null;
  let backgroundNodes = [];

  function setBackgroundInert(value) {
    backgroundNodes.forEach(function (node) {
      node.inert = value;
    });
  }

  function openOverlay(overlay, trigger) {
    if (!overlay) return;
    if (activeOverlay && activeOverlay !== overlay) {
      closeOverlay(activeOverlay, { restoreFocus: false });
    }
    overlayTrigger = trigger || document.activeElement;
    overlay.hidden = false;
    activeOverlay = overlay;
    document.body.classList.add('is-overlay-open');
    const focusTarget = overlay.querySelector('[data-autofocus]') || overlay.querySelector('.modal, .drawer');
    if (focusTarget) {
      try {
        focusTarget.focus({ preventScroll: true });
      } catch (error) {
        focusTarget.focus();
      }
    }
    setBackgroundInert(true);
  }

  function closeOverlay(overlay, options) {
    const opts = options || {};
    const target = overlay || activeOverlay;
    if (!target) return;
    target.hidden = true;
    if (target === activeOverlay) {
      activeOverlay = null;
      document.body.classList.remove('is-overlay-open');
      setBackgroundInert(false);
      const trigger = overlayTrigger;
      overlayTrigger = null;
      if (opts.restoreFocus !== false && trigger && typeof trigger.focus === 'function' && document.contains(trigger)) {
        try {
          trigger.focus({ preventScroll: true });
        } catch (error) {
          trigger.focus();
        }
      }
    }
  }

  function onKeydown(event) {
    if (!activeOverlay) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeOverlay(activeOverlay);
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = $$(FOCUSABLE_SELECTOR, activeOverlay).filter(function (node) {
      return !node.disabled && node.getClientRects().length > 0;
    });
    if (focusable.length === 0) {
      event.preventDefault();
      const dialog = $('.modal, .drawer', activeOverlay);
      if (dialog) dialog.focus();
      return;
    }
    const index = focusable.indexOf(document.activeElement);
    if (event.shiftKey) {
      if (index <= 0) {
        event.preventDefault();
        focusable[focusable.length - 1].focus();
      }
    } else if (index === -1 || index === focusable.length - 1) {
      event.preventDefault();
      focusable[0].focus();
    }
  }

  /* ---------- 事件绑定 ---------- */
  function onModulesClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const button = target.closest('button');
    if (!button) return;
    const moduleEl = button.closest('.module');
    if (!moduleEl) return;
    const slotId = moduleEl.dataset.slot;
    const slot = currentFormula().slots.find(function (item) { return item.id === slotId; });
    if (!slot) return;
    if (button.hasAttribute('data-option-id')) {
      toggleOption(slot, button.dataset.optionId);
    } else if (button.hasAttribute('data-remove-option')) {
      removeOption(slot, button.dataset.removeOption);
    } else if (button.hasAttribute('data-cat')) {
      setCategory(slot, Number(button.dataset.cat));
    } else if (button.hasAttribute('data-random-slot')) {
      randomizeSlot(slot);
    }
  }

  function onDocumentClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const closeEl = target.closest('[data-close]');
    if (closeEl) {
      const overlay = closeEl.closest('.overlay');
      if (overlay) closeOverlay(overlay);
      return;
    }
    const actionEl = target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;
    if (action === 'gallery') {
      renderGallery();
      openOverlay(galleryOverlay, actionEl);
    } else if (action === 'surprise') {
      surprise();
    } else if (action === 'copy') {
      copyPrompt();
    }
  }

  function initEvents() {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('pagehide', function () {
      if (dirty) saveState();
    });

    document.addEventListener('click', onDocumentClick);
    document.addEventListener('keydown', onKeydown);

    overlays.forEach(function (overlay) {
      overlay.addEventListener('click', function (event) {
        if (event.target === overlay) closeOverlay(overlay);
      });
    });

    formulaList.addEventListener('click', function (event) {
      const target = event.target instanceof Element ? event.target.closest('.formula-card') : null;
      if (!target) return;
      if (target.dataset.formula && target.dataset.formula !== state.formulaId) {
        selectFormula(target.dataset.formula);
      }
    });

    formulaBar.addEventListener('click', function (event) {
      const target = event.target instanceof Element ? event.target.closest('[data-jump]') : null;
      if (!target) return;
      scrollToSlot(target.dataset.jump);
    });

    modulesEl.addEventListener('click', onModulesClick);
    modulesEl.addEventListener('input', onCustomInput);

    remixBtn.addEventListener('click', function () {
      randomizeCurrentFormula(true);
    });

    langToggle.addEventListener('click', function (event) {
      const target = event.target instanceof Element ? event.target.closest('[data-lang]') : null;
      if (!target) return;
      setLanguage(target.dataset.lang);
    });

    negativeInput.addEventListener('input', function () {
      const formula = currentFormula();
      if (!state.negatives[formula.id]) {
        state.negatives[formula.id] = { zh: formula.negative.zh, en: formula.negative.en };
      }
      state.negatives[formula.id][state.lang] = negativeInput.value;
      markDirty();
    });

    resetNegative.addEventListener('click', function () {
      const formula = currentFormula();
      if (!state.negatives[formula.id]) {
        state.negatives[formula.id] = { zh: formula.negative.zh, en: formula.negative.en };
      }
      state.negatives[formula.id][state.lang] = formula.negative[state.lang];
      syncNegativeInput();
      markDirty();
      toast('负面提示词已恢复默认');
    });

    copyBtn.addEventListener('click', copyPrompt);
    clearBtn.addEventListener('click', clearCurrent);
    saveBtn.addEventListener('click', function () {
      openSaveModal(saveBtn);
    });

    openSavedBtn.addEventListener('click', function () {
      renderSaved();
      openOverlay(savedOverlay, openSavedBtn);
    });

    saveForm.addEventListener('submit', submitSave);
    saveName.addEventListener('input', hideSaveError);

    galleryGrid.addEventListener('click', function (event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const useButton = target.closest('[data-use-formula]');
      if (useButton) {
        const id = useButton.dataset.useFormula;
        closeOverlay(galleryOverlay);
        selectFormula(id, { force: true, scroll: true });
        const formula = formulaMap.get(id);
        if (formula) toast('已切到「' + formula.name + '」');
        return;
      }
      const copyButton = target.closest('[data-copy-example]');
      if (copyButton) {
        const formula = formulaMap.get(copyButton.dataset.copyExample);
        if (!formula) return;
        const sample = Core.buildPrompt(formula, libs, exampleCache.get(formula.id), state.lang);
        copyText(sample.text).then(function (ok) {
          toast(ok ? '示例提示词已复制' : '复制失败，请手动复制');
        });
      }
    });

    savedList.addEventListener('click', function (event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const loadButton = target.closest('[data-load-saved]');
      if (loadButton) {
        const item = state.saved.find(function (entry) { return entry.id === loadButton.dataset.loadSaved; });
        if (item) loadSaved(item);
        return;
      }
      const copyButton = target.closest('[data-copy-saved]');
      if (copyButton) {
        const item = state.saved.find(function (entry) { return entry.id === copyButton.dataset.copySaved; });
        if (item) copySavedPrompt(item);
        return;
      }
      const deleteButton = target.closest('[data-delete-saved]');
      if (deleteButton) deleteSaved(deleteButton.dataset.deleteSaved);
    });
  }

  /* ---------- 启动 ---------- */
  function init() {
    backgroundNodes = [topbar, layout, mobileDock].filter(Boolean);
    renderFormulaList();
    renderSaved();
    syncLangButtons();
    refreshAll();
    initEvents();
    updateCurrentModule();
    setDraftState('saved');
  }

  init();
})();
