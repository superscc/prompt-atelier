/* Prompt Atelier — 纯逻辑核心（浏览器与 Node 通用）
 * 不依赖 DOM，不依赖框架，方便测试与复用。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PromptAtelierCore = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const CUSTOM_MAX = 120;

  function isBlank(value) {
    return !value || String(value).replace(/\s+/g, '') === '';
  }

  /** 把 data.libraries 编译成带稳定 id 的索引结构。 */
  function buildLibraries(data) {
    const libs = Object.create(null);
    Object.keys(data.libraries).forEach(function (libId) {
      const source = data.libraries[libId];
      const categories = source.categories.map(function (category, ci) {
        const options = category.options.map(function (option, oi) {
          const pair = Array.isArray(option) ? option : [option.label, option.en || option.label];
          return Object.freeze({
            id: libId + '-c' + ci + '-o' + oi,
            label: pair[0],
            en: pair[1],
            categoryIndex: ci
          });
        });
        return { index: ci, label: category.label, en: category.en, options: options };
      });
      const optionMap = new Map();
      const all = [];
      categories.forEach(function (category) {
        category.options.forEach(function (option) {
          optionMap.set(option.id, option);
          all.push(option);
        });
      });
      libs[libId] = {
        id: libId,
        categories: categories,
        options: all,
        optionMap: optionMap,
        getOption: function (optionId) {
          return optionMap.get(optionId) || null;
        }
      };
    });
    return libs;
  }

  /** 按中文标签查找选项（忽略首尾空白）。找不到返回 null。 */
  function resolveOptionByLabel(lib, label) {
    if (!lib || typeof label !== 'string') return null;
    const target = label.trim();
    for (let ci = 0; ci < lib.categories.length; ci++) {
      const category = lib.categories[ci];
      for (let oi = 0; oi < category.options.length; oi++) {
        const option = category.options[oi];
        if (option.label === target || option.en === target) {
          return { option: option, categoryIndex: ci };
        }
      }
    }
    return null;
  }

  function emptyRaw() {
    return { selections: {}, customs: {}, cats: {} };
  }

  /** 清洗内容：丢弃无效 id、去重、遵守数量上限（自定义内容也占一个名额）。 */
  function normalizeContent(formula, libs, raw) {
    const source = raw && typeof raw === 'object' ? raw : {};
    const sourceSelections = source.selections && typeof source.selections === 'object' ? source.selections : {};
    const sourceCustoms = source.customs && typeof source.customs === 'object' ? source.customs : {};
    const sourceCats = source.cats && typeof source.cats === 'object' ? source.cats : {};
    const out = emptyRaw();
    formula.slots.forEach(function (slot) {
      const lib = libs[slot.lib];
      const rawSelected = Array.isArray(sourceSelections[slot.id]) ? sourceSelections[slot.id] : [];
      const customRaw = typeof sourceCustoms[slot.id] === 'string' ? sourceCustoms[slot.id] : '';
      const custom = customRaw.slice(0, CUSTOM_MAX);
      const hasCustom = !isBlank(custom);
      const limit = Math.max(0, slot.max - (hasCustom ? 1 : 0));
      const selected = [];
      rawSelected.forEach(function (id) {
        if (selected.length >= limit) return;
        if (typeof id !== 'string' || !lib.optionMap.has(id) || selected.indexOf(id) !== -1) return;
        selected.push(id);
      });
      out.selections[slot.id] = selected;
      out.customs[slot.id] = custom;
      let cat = Number(sourceCats[slot.id]);
      if (!Number.isInteger(cat) || cat < 0 || cat >= lib.categories.length) cat = 0;
      out.cats[slot.id] = cat;
    });
    return out;
  }

  function createEmptyContent(formula, libs) {
    return normalizeContent(formula, libs, emptyRaw());
  }

  /** 用公式的 example（中文标签）初始化内容。 */
  function createContentFromExample(data, libs, formula) {
    const raw = emptyRaw();
    formula.slots.forEach(function (slot) {
      const lib = libs[slot.lib];
      const labels = formula.example && Array.isArray(formula.example[slot.id]) ? formula.example[slot.id] : [];
      raw.selections[slot.id] = [];
      raw.customs[slot.id] = '';
      raw.cats[slot.id] = 0;
      labels.forEach(function (label) {
        const resolved = resolveOptionByLabel(lib, label);
        if (!resolved) return;
        if (raw.selections[slot.id].length === 0) raw.cats[slot.id] = resolved.categoryIndex;
        raw.selections[slot.id].push(resolved.option.id);
      });
    });
    return normalizeContent(formula, libs, raw);
  }

  /** 随机一个槽位：max>1 时有 45% 概率选两个，并尽量来自不同分类。 */
  function randomSlot(slot, lib, rng) {
    const random = typeof rng === 'function' ? rng : Math.random;
    const usable = lib.categories
      .map(function (category, index) {
        return { category: category, index: index };
      })
      .filter(function (entry) {
        return entry.category.options.length > 0;
      });
    if (usable.length === 0) return { ids: [], cat: 0 };

    function pick(category) {
      const index = Math.min(category.options.length - 1, Math.floor(random() * category.options.length));
      return category.options[index];
    }

    const firstEntry = usable[Math.min(usable.length - 1, Math.floor(random() * usable.length))];
    const first = pick(firstEntry.category);
    const ids = [first.id];

    if (slot.max >= 2 && random() < 0.45) {
      const others = usable.filter(function (entry) {
        return entry.index !== firstEntry.index && entry.category.options.length > 0;
      });
      const pool = others.length > 0 ? others : usable;
      const secondEntry = pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
      let second = pick(secondEntry.category);
      if (second.id === first.id) {
        const alternatives = lib.options.filter(function (option) {
          return option.id !== first.id;
        });
        if (alternatives.length > 0) {
          second = alternatives[Math.min(alternatives.length - 1, Math.floor(random() * alternatives.length))];
        }
      }
      if (second && second.id !== first.id) ids.push(second.id);
    }

    return { ids: ids, cat: firstEntry.index };
  }

  function randomContent(formula, libs, rng) {
    const raw = emptyRaw();
    formula.slots.forEach(function (slot) {
      const result = randomSlot(slot, libs[slot.lib], rng);
      raw.selections[slot.id] = result.ids;
      raw.customs[slot.id] = '';
      raw.cats[slot.id] = result.cat;
    });
    return normalizeContent(formula, libs, raw);
  }

  function randomFormula(data, excludeId, rng) {
    const random = typeof rng === 'function' ? rng : Math.random;
    let pool = data.formulas.filter(function (formula) {
      return formula.id !== excludeId;
    });
    if (pool.length === 0) pool = data.formulas.slice();
    return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
  }

  /** 按槽位顺序拼出提示词。中文用「，」，英文用 ", "。 */
  function buildPrompt(formula, libs, content, lang) {
    const language = lang === 'en' ? 'en' : 'zh';
    const normalized = normalizeContent(formula, libs, content);
    const segments = [];
    let moduleCount = 0;
    formula.slots.forEach(function (slot) {
      const lib = libs[slot.lib];
      const parts = [];
      normalized.selections[slot.id].forEach(function (id) {
        const option = lib.optionMap.get(id);
        if (!option) return;
        parts.push({ kind: 'option', optionId: id, text: language === 'zh' ? option.label : option.en });
      });
      const custom = normalized.customs[slot.id].trim();
      if (custom !== '') parts.push({ kind: 'custom', text: custom });
      if (parts.length > 0) moduleCount += 1;
      parts.forEach(function (part) {
        segments.push({
          slotId: slot.id,
          slotLabel: language === 'zh' ? slot.label : slot.en,
          kind: part.kind,
          optionId: part.optionId || null,
          text: part.text
        });
      });
    });
    const separator = language === 'zh' ? '，' : ', ';
    const text = segments
      .map(function (segment) {
        return segment.text;
      })
      .join(separator);
    return {
      text: text,
      segments: segments,
      moduleCount: moduleCount,
      empty: text === '',
      lang: language
    };
  }

  function countStats(text, lang) {
    const source = String(text || '');
    if (lang === 'en') {
      const words = source.trim() === '' ? 0 : source.trim().split(/\s+/).length;
      return { value: words, unit: '词', characters: source.length };
    }
    const characters = Array.from(source.replace(/\s+/g, '')).length;
    return { value: characters, unit: '字', characters: characters };
  }

  /** 收藏去重签名：同一公式、同一语言、同一选择/自定义/负面词，视为同一配方。 */
  function recipeSignature(formulaId, content, negatives, lang) {
    const normalized = content && typeof content === 'object' ? content : {};
    const selections = normalized.selections && typeof normalized.selections === 'object' ? normalized.selections : {};
    const customs = normalized.customs && typeof normalized.customs === 'object' ? normalized.customs : {};
    const neg = negatives && typeof negatives === 'object' ? negatives : {};
    return JSON.stringify([
      formulaId,
      lang === 'en' ? 'en' : 'zh',
      selections,
      customs,
      { zh: neg.zh || '', en: neg.en || '' }
    ]);
  }

  function slotValueCount(content, slotId) {
    if (!content) return 0;
    const selected = content.selections && Array.isArray(content.selections[slotId]) ? content.selections[slotId] : [];
    const custom = content.customs && typeof content.customs[slotId] === 'string' ? content.customs[slotId] : '';
    return selected.length + (isBlank(custom) ? 0 : 1);
  }

  return Object.freeze({
    CUSTOM_MAX: CUSTOM_MAX,
    isBlank: isBlank,
    buildLibraries: buildLibraries,
    resolveOptionByLabel: resolveOptionByLabel,
    normalizeContent: normalizeContent,
    createEmptyContent: createEmptyContent,
    createContentFromExample: createContentFromExample,
    randomSlot: randomSlot,
    randomContent: randomContent,
    randomFormula: randomFormula,
    buildPrompt: buildPrompt,
    countStats: countStats,
    recipeSignature: recipeSignature,
    slotValueCount: slotValueCount
  });
});
