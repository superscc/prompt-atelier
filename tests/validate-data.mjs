#!/usr/bin/env node
/* 数据与核心逻辑校验：node tests/validate-data.mjs */
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = require(path.join(rootDir, 'data.js'));
const Core = require(path.join(rootDir, 'core.js'));

let checks = 0;
function ok(value, message) {
  assert.ok(value, message);
  checks += 1;
}
function eq(actual, expected, message) {
  assert.deepEqual(actual, expected, message);
  checks += 1;
}
function seeded(seed) {
  let state = seed >>> 0;
  return function () {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

try {
  const libs = Core.buildLibraries(DATA);
  const formulaIds = DATA.formulas.map((formula) => formula.id);

  /* ---------- 公式与分组 ---------- */
  eq(DATA.formulas.length, 8, '应有 8 套公式');
  eq(new Set(formulaIds).size, 8, '公式 id 应唯一');
  const grouped = DATA.meta.groups.flatMap((group) => group.formulas);
  eq(grouped.slice().sort(), formulaIds.slice().sort(), '分组应完整覆盖 8 套公式');
  DATA.formulas.forEach((formula, order) => {
    eq(formula.index, order + 1, `${formula.id} 的 index 应连续`);
    ok(formula.name && formula.alias && formula.nameEn && formula.tagline, `${formula.id} 文案字段完整`);
    ok(DATA.meta.groups.some((group) => group.formulas.includes(formula.id) && group.label === formula.group), `${formula.id} 分组与 meta 一致`);
    ok(formula.negative && formula.negative.zh.trim() && formula.negative.en.trim(), `${formula.id} 有中英负面词`);
    eq(formula.slots.length, 8, `${formula.id} 应有 8 个槽位`);
    eq(new Set(formula.slots.map((slot) => slot.id)).size, 8, `${formula.id} 槽位 id 唯一`);
    formula.slots.forEach((slot) => {
      ok(libs[slot.lib], `${formula.id}.${slot.id} 引用了存在的库 ${slot.lib}`);
      ok(Number.isInteger(slot.max) && slot.max >= 1 && slot.max <= 2, `${formula.id}.${slot.id} max 应为 1 或 2`);
      ok(slot.label && slot.en && slot.hint, `${formula.id}.${slot.id} 应有双语标签与提示`);
      ok(libs[slot.lib].categories.length >= 2, `${formula.id}.${slot.id} 的库至少 2 个分类`);
    });
    const exampleKeys = Object.keys(formula.example || {});
    exampleKeys.forEach((key) => {
      ok(formula.slots.some((slot) => slot.id === key), `${formula.id}.example 引用了未知槽位 ${key}`);
    });
    formula.slots.forEach((slot) => {
      const labels = (formula.example && formula.example[slot.id]) || [];
      ok(Array.isArray(labels) && labels.length >= 1, `${formula.id}.${slot.id} 应有示例选择`);
      ok(labels.length <= slot.max, `${formula.id}.${slot.id} 示例数量不超过 max`);
      labels.forEach((label) => {
        ok(Core.resolveOptionByLabel(libs[slot.lib], label), `${formula.id}.${slot.id} 示例标签「${label}」可解析`);
      });
    });
  });

  /* ---------- 库与选项 ---------- */
  Object.keys(DATA.libraries).forEach((libId) => {
    const lib = libs[libId];
    ok(lib.categories.length >= 2, `${libId} 至少 2 个分类`);
    const labels = new Set();
    lib.categories.forEach((category) => {
      ok(category.label && category.en, `${libId} 分类缺少双语标题`);
      ok(category.options.length >= 5, `${libId}/${category.label} 选项不少于 5 个`);
      category.options.forEach((option) => {
        ok(option.id && option.label && option.en, `${libId} 选项字段完整`);
        ok(!labels.has(option.label), `${libId} 选项标签重复：${option.label}`);
        labels.add(option.label);
      });
    });
    eq(lib.options.length, new Set(lib.options.map((option) => option.id)).size, `${libId} 选项 id 唯一`);
  });

  /* ---------- 默认内容与提示词拼接 ---------- */
  const sep = { zh: '，', en: ', ' };
  DATA.formulas.forEach((formula) => {
    const content = Core.createContentFromExample(DATA, libs, formula);
    ['zh', 'en'].forEach((lang) => {
      const result = Core.buildPrompt(formula, libs, content, lang);
      ok(!result.empty, `${formula.id} ${lang} 示例提示词非空`);
      ok(result.text.length > 40, `${formula.id} ${lang} 示例提示词足够丰富`);
      eq(result.moduleCount, 8, `${formula.id} ${lang} 示例应覆盖 8 个模块`);
      eq(result.text, result.segments.map((segment) => segment.text).join(sep[lang]), `${formula.id} ${lang} 分隔符正确`);
      eq(result.segments.length, Object.values(content.selections).reduce((sum, list) => sum + list.length, 0), `${formula.id} ${lang} 片段数量正确`);
      result.segments.forEach((segment) => {
        ok(segment.text.trim().length > 0, `${formula.id} ${lang} 片段非空`);
        ok(segment.slotLabel && segment.slotId, `${formula.id} ${lang} 片段带槽位信息`);
      });
      ok(!/，，|，, |, ，/.test(result.text), `${formula.id} ${lang} 没有重复分隔符`);
      const stats = Core.countStats(result.text, lang);
      ok(stats.value > 0, `${formula.id} ${lang} 统计值为正`);
    });

    // 槽位顺序：每个槽只取示例里的第一个词，结果顺序应与 slots 一致
    const ordered = Core.createEmptyContent(formula, libs);
    formula.slots.forEach((slot) => {
      const labels = formula.example[slot.id];
      const resolved = Core.resolveOptionByLabel(libs[slot.lib], labels[0]);
      ordered.selections[slot.id] = [resolved.option.id];
    });
    const orderedResult = Core.buildPrompt(formula, libs, ordered, 'en');
    eq(
      orderedResult.segments.map((segment) => segment.slotId),
      formula.slots.map((slot) => slot.id),
      `${formula.id} 按槽位顺序拼接`
    );
    eq(
      orderedResult.segments.map((segment) => segment.text),
      formula.slots.map((slot) => Core.resolveOptionByLabel(libs[slot.lib], formula.example[slot.id][0]).option.en),
      `${formula.id} 英文模式使用英文选项`
    );

    // 自定义内容：占名额、按槽位顺序输出、原样保留
    const actionSlot = formula.slots[3];
    const withCustom = {
      selections: JSON.parse(JSON.stringify(ordered.selections)),
      customs: { [actionSlot.id]: '  自定义的动作  ' },
      cats: JSON.parse(JSON.stringify(ordered.cats))
    };
    const customZh = Core.buildPrompt(formula, libs, withCustom, 'zh');
    const actionSegments = customZh.segments.filter((segment) => segment.slotId === actionSlot.id);
    const expectedActionCount = Math.min(actionSlot.max, 2);
    eq(actionSegments.length, expectedActionCount, `${formula.id} 自定义内容占用名额并替换超出的选项`);
    eq(actionSegments[actionSegments.length - 1].kind, 'custom', `${formula.id} 自定义片段标记正确`);
    eq(actionSegments[actionSegments.length - 1].text, '自定义的动作', `${formula.id} 自定义内容去除首尾空白后进入提示词`);
    const normalizedWithCustom = Core.normalizeContent(formula, libs, withCustom);
    eq(Core.slotValueCount(normalizedWithCustom, actionSlot.id), expectedActionCount, `${formula.id} 自定义计入已选数量`);
  });

  /* ---------- 清洗与上限 ---------- */
  const photo = DATA.formulas[0];
  const lib = libs.photoSubject;
  const firstTwo = lib.options.slice(0, 3).map((option) => option.id);
  const styleOptionId = libs.photoStyle.options[0].id;
  const dirty = {
    selections: {
      style: [styleOptionId, styleOptionId, 'not-an-option'],
      subject: [firstTwo[0], firstTwo[1], firstTwo[2]],
      composition: ['bogus'],
      scene: [libs.photoScene.options[0].id]
    },
    customs: { action: 'A'.repeat(Core.CUSTOM_MAX + 30), scene: '   ' },
    cats: { style: 99, subject: 1, unknownSlot: 0 }
  };
  const cleaned = Core.normalizeContent(photo, libs, dirty);
  eq(cleaned.selections.style, [styleOptionId], '重复与无效 id 被丢弃');
  eq(cleaned.selections.subject, [firstTwo[0], firstTwo[1]], '超过 max 的选项被截断');
  eq(cleaned.selections.composition, [], '无效 id 全部过滤');
  eq(cleaned.customs.action.length, Core.CUSTOM_MAX, '自定义内容按上限截断');
  eq(cleaned.customs.scene, '   ', '空白自定义不占名额但原样保留');
  eq(cleaned.selections.scene.length, 1, '空白自定义不影响选项数量');
  eq(cleaned.cats.style, 0, '越界分类回退到 0');
  eq(cleaned.cats.subject, 1, '合法分类保留');
  const customFull = {
    selections: { subject: [firstTwo[0], firstTwo[1]] },
    customs: { subject: '我自己的主体' },
    cats: {}
  };
  const customCleaned = Core.normalizeContent(photo, libs, customFull);
  eq(customCleaned.selections.subject, [firstTwo[0]], '自定义内容挤占一个名额');
  const capPrompt = Core.buildPrompt(photo, libs, customFull, 'zh');
  eq(capPrompt.segments.filter((segment) => segment.slotId === 'subject').length, 2, '主体模块最终不超过 max 个片段');

  /* ---------- 随机内容 ---------- */
  DATA.formulas.forEach((formula, index) => {
    const rng = seeded(1000 + index * 37);
    for (let round = 0; round < 120; round++) {
      const content = Core.randomContent(formula, libs, rng);
      formula.slots.forEach((slot) => {
        const selected = content.selections[slot.id];
        ok(selected.length >= 1 && selected.length <= slot.max, `${formula.id}.${slot.id} 随机数量合法`);
        selected.forEach((id) => ok(libs[slot.lib].optionMap.has(id), `${formula.id}.${slot.id} 随机 id 合法`));
        eq(new Set(selected).size, selected.length, `${formula.id}.${slot.id} 随机结果不重复`);
        ok(content.cats[slot.id] >= 0 && content.cats[slot.id] < libs[slot.lib].categories.length, `${formula.id}.${slot.id} 随机分类合法`);
        ok(Core.slotValueCount(content, slot.id) <= slot.max, `${formula.id}.${slot.id} 随机总数不超上限`);
      });
      const zh = Core.buildPrompt(formula, libs, content, 'zh');
      const en = Core.buildPrompt(formula, libs, content, 'en');
      ok(!zh.empty && !en.empty, `${formula.id} 随机提示词双语非空`);
      eq(zh.moduleCount, 8, `${formula.id} 随机结果覆盖所有模块`);
    }
  });
  const picked = Core.randomFormula(DATA, 'photo', seeded(7));
  ok(picked.id !== 'photo', '随机公式会避开当前公式');

  /* ---------- 收藏签名 ---------- */
  const sigContent = Core.createContentFromExample(DATA, libs, photo);
  const sigA = Core.recipeSignature('photo', sigContent, photo.negative, 'zh');
  const sigB = Core.recipeSignature('photo', sigContent, photo.negative, 'zh');
  const sigC = Core.recipeSignature('photo', sigContent, photo.negative, 'en');
  const sigD = Core.recipeSignature('photo', sigContent, { zh: '不同的负面词', en: photo.negative.en }, 'zh');
  eq(sigA, sigB, '相同配方签名一致');
  ok(sigA !== sigC, '语言不同签名不同');
  ok(sigA !== sigD, '负面词不同签名不同');

  const slotTotal = DATA.formulas.reduce((sum, formula) => sum + formula.slots.length, 0);
  const libraryTotal = Object.keys(libs).length;
  const optionTotal = Object.values(libs).reduce((sum, item) => sum + item.options.length, 0);
  console.log(`PASS  ${checks} 项检查通过`);
  console.log(`      8 套公式 · ${slotTotal} 个槽位 · ${libraryTotal} 个选项库 · ${optionTotal} 个双语选项`);
  console.log(`      每套公式示例均可生成中英提示词，随机拼接 960 轮全部合法。`);
} catch (error) {
  console.error('FAILED:', error.message);
  if (error.actual !== undefined) {
    console.error('  actual  :', JSON.stringify(error.actual));
    console.error('  expected:', JSON.stringify(error.expected));
  }
  process.exitCode = 1;
}
