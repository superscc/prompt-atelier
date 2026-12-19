/* Prompt Atelier — 端到端浏览器测试
 * 用真实无头 Edge + Chrome DevTools Protocol，直接以 file:// 打开 index.html。
 * 运行：node tests/browser-e2e.mjs
 * 可用环境变量 EDGE_PATH 指定 Edge/Chrome 路径。
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const edgePath = process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const outDir = path.join(root, 'tests', 'out');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
const pageUrl = pathToFileURL(path.join(root, 'index.html')).href;
const port = 9300 + Math.floor(Math.random() * 500);
const profileDir = mkdtempSync(path.join(root, '.edge-e2e-'));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let child = null;
let ws = null;
let nextId = 0;
const pending = new Map();
const pageErrors = [];
let recording = true;
let stage = 'boot';
let passed = 0;

function check(condition, message) {
  if (!condition) throw new Error('断言失败：' + message);
  passed += 1;
  console.log('  ✓ ' + message);
}

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) {
    const detail = result.exceptionDetails;
    throw new Error('页面脚本出错：' + (detail.exception?.description || detail.text));
  }
  return result.result?.value;
}

async function waitReady(selector) {
  for (let attempt = 0; attempt < 150; attempt += 1) {
    try {
      const ok = await evaluate(`document.readyState === 'complete' && !!document.querySelector(${JSON.stringify(selector)})`);
      if (ok) return;
    } catch {
      /* 导航过程中执行上下文会被重建，继续等 */
    }
    await sleep(100);
  }
  throw new Error('等待页面就绪超时：' + selector);
}

async function reload() {
  await send('Page.reload', { ignoreCache: true });
  await sleep(120);
  await waitReady('.formula-card');
  await sleep(320);
  await evaluate('window.scrollTo(0, 0)');
  await sleep(100);
}

async function setViewport(width, height, mobile = false) {
  await send('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: 1, mobile, screenWidth: width, screenHeight: height
  });
}

async function shot(name) {
  const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
  const file = path.join(outDir, name);
  writeFileSync(file, Buffer.from(result.data, 'base64'));
  return file;
}

async function snapshot() {
  return evaluate(`(() => {
    const $ = (selector) => document.querySelector(selector);
    const active = document.activeElement;
    const text = (selector) => { const el = $(selector); return el ? el.textContent : null; };
    return {
      cards: document.querySelectorAll('.formula-card').length,
      activeCards: document.querySelectorAll('.formula-card.is-active').length,
      activeCard: $('.formula-card.is-active') ? $('.formula-card.is-active').dataset.formula : null,
      modules: document.querySelectorAll('.module').length,
      pills: document.querySelectorAll('.formula-pill').length,
      heroTitle: text('#heroTitle'),
      prompt: text('#promptText'),
      promptEmpty: $('#promptText') ? $('#promptText').dataset.empty : null,
      stats: text('#promptStats'),
      neg: $('#negativeInput') ? $('#negativeInput').value : null,
      draft: text('#draftState'),
      draftMode: $('#draftState') ? $('#draftState').dataset.state : null,
      saved: text('#savedCount'),
      langLabel: text('#previewLangLabel'),
      copyDisabled: $('#copyBtn') ? $('#copyBtn').disabled : null,
      toast: text('.toast-msg') || '',
      galleryHidden: $('#galleryOverlay') ? $('#galleryOverlay').hidden : null,
      savedHidden: $('#savedOverlay') ? $('#savedOverlay').hidden : null,
      saveHidden: $('#saveOverlay') ? $('#saveOverlay').hidden : null,
      savedName: $('#saveName') ? $('#saveName').value : null,
      savedError: $('#saveError') ? $('#saveError').textContent : null,
      savedErrorHidden: $('#saveError') ? $('#saveError').hidden : null,
      activeId: active ? (active.id || '') : '',
      activeTag: active ? active.tagName : '',
      activeInOverlay: !!(active && active.closest('.overlay')),
      activeRole: active ? (active.getAttribute('role') || '') : '',
      activeInDock: !!(active && active.closest('.mobile-dock')),
      bodyOverlay: document.body.classList.contains('is-overlay-open'),
      bodyOverflow: getComputedStyle(document.body).overflow,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      viewport: window.innerWidth + 'x' + window.innerHeight,
      dock: $('.mobile-dock') ? getComputedStyle($('.mobile-dock')).display : 'missing',
      topnav: $('.topnav') ? getComputedStyle($('.topnav')).display : 'missing',
      previewPos: $('.preview') ? getComputedStyle($('.preview')).position : 'missing',
      galleryCards: document.querySelectorAll('#galleryGrid .gallery-card').length,
      savedCards: document.querySelectorAll('#savedList .saved-card').length,
      savedPrompt: text('#savedList .saved-prompt') || '',
      savedNameText: text('#savedList .saved-name') || '',
      savedSub: text('#savedSub') || '',
      emptyState: !!$('#savedList .empty-state'),
      chosenTotal: document.querySelectorAll('#modules .chosen-chip').length,
      selectedTotal: document.querySelectorAll('#modules .chip[aria-pressed="true"]').length,
      moduleOverflow: Array.from(document.querySelectorAll('.module')).some((el) => el.scrollWidth > el.clientWidth + 1),
      cardSlots: Array.from(document.querySelectorAll('.formula-card .slots')).map((el) => Math.round(el.getBoundingClientRect().height * 10) / 10),
      galleryOverflow: Array.from(document.querySelectorAll('#galleryGrid .gallery-card')).some((el) => el.scrollWidth > el.clientWidth + 1),
      drawerOverflow: (() => { const el = $('.drawer'); return el ? el.scrollWidth > el.clientWidth + 1 : null; })()
    };
  })()`);
}

async function moduleInfo(slotId) {
  return evaluate(`(() => {
    const moduleEl = document.getElementById('module-${slotId}');
    if (!moduleEl) return null;
    const unselected = moduleEl.querySelector('.chip[aria-pressed="false"]');
    return {
      selected: moduleEl.querySelectorAll('.chip[aria-pressed="true"]').length,
      chosen: moduleEl.querySelectorAll('.chosen-chip').length,
      chosenOptions: moduleEl.querySelectorAll('.chosen-chip[data-remove-option]').length,
      chosenCustom: moduleEl.querySelectorAll('.chosen-chip--custom').length,
      meta: moduleEl.querySelector('.module-meta') ? moduleEl.querySelector('.module-meta').textContent : '',
      custom: moduleEl.querySelector('.custom-input') ? moduleEl.querySelector('.custom-input').value : null,
      unselectedId: unselected ? unselected.dataset.optionId : null,
      options: moduleEl.querySelectorAll('.chip').length
    };
  })()`);
}

async function click(selector, { index = 0, wait = 120 } = {}) {
  const info = await evaluate(`(() => {
    const nodes = document.querySelectorAll(${JSON.stringify(selector)});
    const el = nodes[${index}];
    if (!el) return { found: false, count: nodes.length };
    el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'auto' });
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const hit = document.elementFromPoint(x, y);
    return {
      found: true, count: nodes.length, x, y,
      w: Math.round(r.width), h: Math.round(r.height),
      visible: r.width > 0 && r.height > 0 && r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0,
      hitOk: !!hit && (hit === el || el.contains(hit) || hit.contains(el)),
      hitTag: hit ? hit.tagName + '.' + String(hit.className) : null
    };
  })()`);
  if (!info.found) throw new Error('找不到点击目标：' + selector + ' #' + index);
  if (!info.visible) throw new Error('点击目标不在视口内：' + selector + ' ' + JSON.stringify(info));
  if (!info.hitOk) throw new Error('点击目标被遮挡：' + selector + ' ' + JSON.stringify(info));
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: info.x, y: info.y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: info.x, y: info.y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: info.x, y: info.y, button: 'left', clickCount: 1 });
  if (wait) await sleep(wait);
}

async function pressKey(key, code, vk, modifiers = 0) {
  await send('Input.dispatchKeyEvent', {
    type: 'keyDown', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers
  });
  await send('Input.dispatchKeyEvent', {
    type: 'keyUp', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers
  });
  await sleep(90);
}

async function selectField(selector) {
  await evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) throw new Error('missing field');
    el.focus();
    if (typeof el.select === 'function') el.select();
    return el.value;
  })()`);
}

async function insertText(text) {
  await send('Input.insertText', { text });
  await sleep(140);
}

async function cleanup() {
  try { ws?.close(); } catch { /* ignore */ }
  if (child && child.pid) {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore', timeout: 6000 });
  }
  /* Edge 子进程退出、释放 profile 文件锁需要一点时间，稍等后重试删除。 */
  for (let attempt = 0; attempt < 20; attempt += 1) {
    await sleep(250);
    try {
      rmSync(profileDir, { recursive: true, force: true });
      return;
    } catch {
      /* 仍被占用则继续等 */
    }
  }
}

async function main() {
  if (!existsSync(edgePath)) throw new Error('找不到浏览器：' + edgePath + '（可用 EDGE_PATH 指定）');

  stage = '启动无头 Edge';
  child = spawn(edgePath, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    '--no-default-browser-check', '--disable-extensions', '--disable-sync',
    '--disable-background-networking', '--mute-audio',
    '--disable-features=Translate,msEdgeFirstRunExperience',
    '--window-size=1440,1000', '--force-device-scale-factor=1',
    '--remote-debugging-port=' + port, '--remote-allow-origins=*',
    '--user-data-dir=' + profileDir, pageUrl
  ], { stdio: 'ignore', windowsHide: true });

  let page = null;
  for (let attempt = 0; attempt < 120 && !page; attempt += 1) {
    try {
      const list = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
      page = list.find((item) => item.type === 'page' && item.url.startsWith('file:')) || null;
    } catch {
      /* CDP 端口还没起来 */
    }
    if (!page) await sleep(150);
  }
  if (!page) throw new Error('未能连接到无头 Edge 的页面目标');
  console.log('\n启动：' + edgePath);
  console.log('页面：' + pageUrl);

  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', () => reject(new Error('WebSocket 连接失败')), { once: true });
  });
  ws.addEventListener('message', (event) => {
    let message;
    try { message = JSON.parse(String(event.data)); } catch { return; }
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error('CDP 命令失败：' + message.error.message));
      else resolve(message.result || {});
      return;
    }
    if (!recording) return;
    if (message.method === 'Runtime.exceptionThrown') {
      const details = message.params.exceptionDetails;
      pageErrors.push('JS 异常：' + (details.exception?.description || details.text || '未知'));
    } else if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      pageErrors.push('console.error：' + message.params.args.map((arg) => arg.value ?? arg.description ?? '').join(' '));
    } else if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') {
      pageErrors.push('日志错误：' + message.params.entry.text + ' [' + (message.params.entry.url || '') + ']');
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await setViewport(1440, 1000, false);
  await waitReady('.formula-card');
  await sleep(450);

  /* ---------- 初始状态 ---------- */
  stage = '初始状态';
  console.log('\n[1] 初始界面');
  let s = await snapshot();
  check(s.cards === 8, '左侧渲染 8 套公式');
  check(s.modules === 8 && s.pills === 8, '默认公式有 8 个模块与 8 个公式条槽位');
  check(s.heroTitle === '写实摄影', '默认进入「写实摄影」');
  check(s.prompt.includes('人像写真') && s.prompt.includes('柯达胶片'), '默认示例提示词包含已选风格');
  check(/8 个模块/.test(s.stats) && /字符/.test(s.stats), '统计显示模块数与中文字符数：' + s.stats);
  check(s.neg.includes('低分辨率'), '负面提示词带默认值');
  check(s.draft === '草稿已保存' && s.draftMode === 'saved', '草稿状态显示已保存');
  check(s.copyDisabled === false && s.langLabel === 'ZH', '复制按钮可用、语言标签为 ZH');
  check(s.overflowX <= 1, '1440 宽无横向滚动（overflowX=' + s.overflowX + '）');
  const gold = await moduleInfo('style');
  check(gold.chosenOptions === 2 && gold.chosen === 2 && gold.chosenCustom === 0, '风格槽默认选中 2 个选项（跨分类）');
  check(gold.meta.includes('已选') && gold.meta.includes('2') && gold.meta.includes('/ 2'), '风格槽计数正确：' + gold.meta.trim());
  const slots = await evaluate(`Array.from(document.querySelectorAll('.formula-card .slots')).map((el) => ({ h: el.getBoundingClientRect().height, text: el.textContent }))`);
  check(slots.length === 8 && slots[0].h <= 20, '公式卡槽位摘要单行显示（高度 ' + slots[0].h + 'px）');
  await shot('desktop-initial.png');

  /* ---------- 选项增删、自定义、上限 ---------- */
  stage = '选项与自定义';
  console.log('\n[2] 选项增删、自定义输入与上限');
  const firstSelected = await evaluate(`(() => { const el = document.querySelector('#module-style .chosen-chip[data-remove-option]'); return el ? el.dataset.removeOption : null; })()`);
  check(!!firstSelected, '能定位到已选风格');
  const promptBeforeRemove = s.prompt;
  await click(`#module-style .chosen-chip[data-remove-option]`, { wait: 150 });
  s = await snapshot();
  let info = await moduleInfo('style');
  check(info.chosenOptions === 1 && info.chosen === 1 && s.prompt !== promptBeforeRemove, '点击已选标签可移除，提示词同步更新');
  check(s.draftMode === 'dirty' || s.draft === '草稿已保存', '修改后进入草稿保存流程');
  check(s.prompt.includes('，') && s.stats !== '等待拼接 · 0 个模块', '移除后仍有内容，提示词结构完整');

  await click('#custom-style', { wait: 80 });
  await insertText('胶片颗粒与手写签名');
  info = await moduleInfo('style');
  s = await snapshot();
  check(info.custom === '胶片颗粒与手写签名', '自定义输入框保留用户输入');
  check(info.chosenOptions === 1 && info.chosenCustom === 1 && info.chosen === 2, '加入自定义后风格槽共 2 项');
  check(info.meta.includes('含自定义'), '槽位计数提示含自定义');
  check(s.prompt.includes('胶片颗粒与手写签名'), '自定义文字即时进入提示词');
  check(s.stats.includes('含自定义') === false, '提示词统计不误显示含自定义');
  check(info.unselectedId !== null, '存在可点击的未选项');
  await click(`#module-style .chip[data-option-id="${info.unselectedId}"]`, { wait: 150 });
  info = await moduleInfo('style');
  s = await snapshot();
  check(info.chosenOptions === 1 && info.chosen === 2, '选满后点击未选项不会超过上限');
  check(s.toast.includes('已选满') && s.toast.includes('风格'), '选满时给出提示：' + s.toast);

  await selectField('#custom-style');
  await pressKey('Backspace', 'Backspace', 8);
  info = await moduleInfo('style');
  s = await snapshot();
  check(info.custom === '' && info.chosenCustom === 0, '清空自定义输入框（真实 Backspace）');
  check(info.chosenOptions === 1 && info.chosen === 1, '清空自定义后已选选项保留');
  check(!info.meta.includes('含自定义') && !s.prompt.includes('胶片颗粒与手写签名'), '清空自定义后提示词与计数同步移除');
  const remainingStyleId = await evaluate(`(() => { const el = document.querySelector('#module-style .chosen-chip[data-remove-option]'); return el ? el.dataset.removeOption : null; })()`);
  check(!!remainingStyleId, '剩余已选风格仍在已选栏');
  const styleEn = await evaluate(`(() => { const el = document.querySelector('#module-style .chosen-chip[data-remove-option]'); return el ? el.textContent : ''; })()`);

  /* ---------- 中英文切换 ---------- */
  stage = '中英文切换';
  console.log('\n[3] 中英文提示词切换');
  const zhPrompt = (await snapshot()).prompt;
  await click('#langToggle [data-lang="en"]', { wait: 200 });
  s = await snapshot();
  check(s.langLabel === 'EN', '预览语言标签切到 EN');
  check(!/[\u4e00-\u9fff]/.test(s.prompt), '英文提示词不含中文字符');
  check(s.prompt.length > 20 && s.stats.includes('词'), '英文提示词有内容且按词统计：' + s.stats);
  check(!/[\u4e00-\u9fff]/.test(s.neg) && s.neg.length > 10, '负面提示词同步切换为英文');
  check(s.prompt !== zhPrompt, '中英文提示词不同');
  await click('#langToggle [data-lang="zh"]', { wait: 200 });
  s = await snapshot();
  check(s.langLabel === 'ZH' && s.prompt === zhPrompt, '切回中文恢复原提示词');
  check(s.neg.includes('低分辨率'), '切回中文恢复中文负面提示词');

  /* ---------- 公式切换、换一组、单槽随机、灵感盲盒 ---------- */
  stage = '公式与随机';
  console.log('\n[4] 公式切换、换一组、槽位随机与灵感盲盒');
  await click('.formula-card[data-formula="cinematic"]', { wait: 650 });
  s = await snapshot();
  check(s.heroTitle === '电影概念' && s.activeCard === 'cinematic' && s.activeCards === 1, '点击左侧公式卡切到「电影概念」，高亮唯一');
  check(s.modules === 8 && s.pills === 8 && s.cards === 8, '新公式仍为 8 模块、8 公式条、8 张卡片');
  check(s.prompt.length > 20 && s.copyDisabled === false, '切换公式后使用该公式自己的示例内容');
  check(s.overflowX <= 1, '切换公式后无横向滚动');
  const cinematicPrompt = s.prompt;
  await click('#remixBtn', { wait: 300 });
  s = await snapshot();
  check(s.prompt !== cinematicPrompt && s.prompt.length > 20, '「换一组搭配」重新生成整组内容');
  check(s.toast.includes('换一组新搭配'), '换一组有反馈：' + s.toast);
  const beforeSlot = s.prompt;
  await click('#modules [data-random-slot]', { wait: 250 });
  s = await snapshot();
  check(s.prompt !== beforeSlot && s.prompt.length > 20, '单槽随机只换该槽位并更新提示词');
  const beforeSurprise = s.heroTitle;
  const beforeSurprisePrompt = s.prompt;
  await click('.topnav [data-action="surprise"]', { wait: 400 });
  s = await snapshot();
  check(s.heroTitle !== beforeSurprise, '灵感盲盒切换到另一套公式：' + beforeSurprise + ' → ' + s.heroTitle);
  check(s.prompt.length > 20 && s.prompt !== beforeSurprisePrompt, '灵感盲盒生成全新提示词');
  check(s.toast.includes('灵感盲盒'), '盲盒有反馈：' + s.toast);
  check(s.activeCards === 1 && s.modules === 8, '盲盒后公式列表与模块一致');

  /* ---------- 配方图鉴 ---------- */
  stage = '配方图鉴';
  console.log('\n[5] 配方图鉴、弹层焦点与复制示例');
  await click('.topnav [data-action="gallery"]', { wait: 300 });
  s = await snapshot();
  check(s.galleryHidden === false && s.galleryCards === 8, '图鉴弹层打开并渲染 8 套公式');
  check(s.bodyOverlay && s.bodyOverflow === 'hidden', '弹层开启时锁定页面滚动');
  check(s.activeInOverlay && s.activeRole === 'dialog', '打开后焦点进入 dialog');
  check(s.galleryOverflow === false, '图鉴卡片无横向溢出');
  await sleep(1800);
  await shot('gallery-desktop.png');
  await pressKey('Tab', 'Tab', 9);
  s = await snapshot();
  check(s.activeInOverlay, 'Tab 后焦点仍在弹层内');
  await pressKey('Tab', 'Tab', 9, 8);
  s = await snapshot();
  check(s.activeInOverlay, 'Shift+Tab 后焦点仍在弹层内');
  const galleryActive = await evaluate(`(() => ({ tag: document.activeElement.tagName, action: document.activeElement.dataset.copyExample || document.activeElement.dataset.useFormula || '', close: document.activeElement.hasAttribute('data-close') }))()`);
  check(galleryActive.tag === 'BUTTON', '焦点陷阱落在可操作按钮上：' + JSON.stringify(galleryActive));
  const copyExample = await evaluate(`(() => { const b = document.querySelector('#galleryGrid [data-copy-example]'); return b ? b.dataset.copyExample : null; })()`);
  await click(`#galleryGrid [data-copy-example="${copyExample}"]`, { wait: 350 });
  s = await snapshot();
  check(s.toast.includes('复制') && (s.toast.includes('示例提示词已复制') || s.toast.includes('复制失败')), '复制示例给出的反馈：' + s.toast);
  await pressKey('Escape', 'Escape', 27);
  await sleep(160);
  s = await snapshot();
  check(s.galleryHidden === true && !s.bodyOverlay && s.bodyOverflow !== 'hidden', 'Escape 关闭图鉴并解除滚动锁定');
  check(s.activeId === '' || s.activeInDock === false, '关闭图鉴后焦点不留在弹层');
  const focusAfterGallery = await evaluate(`(() => ({ action: document.activeElement.dataset.action || '', tag: document.activeElement.tagName }))()`);
  check(focusAfterGallery.action === 'gallery' && focusAfterGallery.tag === 'BUTTON', '关闭图鉴后焦点回到触发按钮');

  await click('.topnav [data-action="gallery"]', { wait: 250 });
  await click('#galleryGrid [data-use-formula="guofeng"]', { wait: 600 });
  s = await snapshot();
  check(s.galleryHidden === true && s.heroTitle === '东方国风', '图鉴「用这套公式」切到「东方国风」并关闭弹层');
  check(s.activeCard === 'guofeng' && s.modules === 8 && s.prompt.length > 20, '切公式后内容与列表一致');
  check(s.toast.includes('已切到') && s.toast.includes('东方国风'), '切公式有反馈：' + s.toast);
  check(s.draftMode === 'dirty' || s.draftMode === 'saved', '切公式进入保存流程');

  /* ---------- 保存、重复、抽屉、载入、持久化 ---------- */
  stage = '保存与收藏';
  console.log('\n[6] 保存配方、重复校验、我的配方与刷新持久化');
  await click('#saveBtn', { wait: 200 });
  s = await snapshot();
  check(s.saveHidden === false && s.bodyOverlay, '保存弹层打开');
  check(s.activeId === 'saveName', '保存弹层打开后焦点在名称输入框');
  check(s.savedName.includes('东方国风'), '默认名称带公式名：' + s.savedName);
  await insertText('我的国风配方');
  s = await snapshot();
  check(s.savedName === '我的国风配方', '名称可用真实输入替换：' + s.savedName);
  await click('#saveForm button[type="submit"]', { wait: 250 });
  s = await snapshot();
  check(s.saveHidden === true && s.saved === '1', '保存后弹层关闭、收藏数变为 1');
  check(s.toast.includes('已保存') && s.toast.includes('我的国风配方'), '保存成功反馈：' + s.toast);
  const savedPrompt = s.prompt;
  const savedNeg = s.neg;

  await click('#saveBtn', { wait: 180 });
  await click('#saveForm button[type="submit"]', { wait: 220 });
  s = await snapshot();
  check(s.saveHidden === true && s.saved === '1', '重复保存不会新增第二条');
  check(s.toast.includes('已经保存过了'), '重复保存给出校验提示：' + s.toast);

  await click('#openSaved', { wait: 220 });
  s = await snapshot();
  check(s.savedHidden === false && s.savedCards === 1, '我的配方抽屉打开且有 1 条收藏');
  check(s.savedNameText === '我的国风配方' && s.savedPrompt === savedPrompt, '收藏卡片名称与提示词正确');
  check(s.savedSub.includes('1 个配方') && s.drawerOverflow === false, '抽屉副标题正确且无横向溢出：' + s.savedSub);
  check(s.activeInOverlay, '抽屉打开后焦点在弹层内');
  await pressKey('Escape', 'Escape', 27);
  await sleep(150);
  s = await snapshot();
  check(s.savedHidden === true && !s.bodyOverlay, 'Escape 关闭抽屉');
  check(s.activeId === 'openSaved', '关闭抽屉后焦点回到「我的配方」');

  await click('#modules .chosen-chip[data-remove-option]', { wait: 180 });
  s = await snapshot();
  check(s.prompt !== savedPrompt, '修改当前搭配后提示词变化');
  await click('#openSaved', { wait: 180 });
  await click('#savedList [data-load-saved]', { wait: 320 });
  s = await snapshot();
  check(s.savedHidden === true && s.prompt === savedPrompt && s.neg === savedNeg, '载入收藏恢复提示词与负面词');
  check(s.heroTitle === '东方国风' && s.toast.includes('已载入') && s.toast.includes('我的国风配方'), '载入反馈与公式正确');
  check(s.activeCard === 'guofeng' && s.activeCards === 1, '载入后左侧高亮对应公式');

  await sleep(650);
  await reload();
  s = await snapshot();
  check(s.heroTitle === '东方国风' && s.activeCard === 'guofeng', '刷新后恢复上次选中的公式');
  check(s.saved === '1', '刷新后收藏数仍为 1');
  check(s.prompt === savedPrompt && s.neg === savedNeg, '刷新后当前草稿提示词与负面词保持');
  check(s.draft === '草稿已保存' && s.langLabel === 'ZH', '刷新后草稿状态与语言保持');
  await click('#openSaved', { wait: 220 });
  s = await snapshot();
  check(s.savedCards === 1 && s.savedPrompt === savedPrompt, '刷新后收藏内容仍完整');
  await click('#savedList [data-delete-saved]', { wait: 220 });
  s = await snapshot();
  check(s.saved === '0' && s.savedCards === 0 && s.emptyState, '删除收藏后显示空状态');
  check(s.toast.includes('已删除') && s.toast.includes('我的国风配方'), '删除有反馈：' + s.toast);
  await click('#savedList .empty-state [data-close]', { wait: 180 });
  s = await snapshot();
  check(s.savedHidden === true && !s.bodyOverlay, '空状态按钮可关闭抽屉');

  /* ---------- 清空、再次换一组、负面词、复制 ---------- */
  stage = '清空与预览操作';
  console.log('\n[7] 清空、重新随机、负面提示词、复制');
  await click('#clearBtn', { wait: 220 });
  s = await snapshot();
  check(s.promptEmpty === 'true' && s.copyDisabled === true, '清空后提示词回到空状态、复制按钮禁用');
  check(s.stats.includes('等待拼接 · 0 个模块'), '清空后统计显示等待拼接');
  check(s.chosenTotal === 0 && s.selectedTotal === 0, '清空后所有槽位已选与选项都清空');
  check(s.toast.includes('已清空当前搭配'), '清空有反馈：' + s.toast);
  check(s.modules === 8, '清空只清内容，不删公式模块');
  await click('#remixBtn', { wait: 300 });
  s = await snapshot();
  check(s.promptEmpty === 'false' && s.copyDisabled === false && s.prompt.length > 20, '空状态下换一组可重新生成完整提示词');
  check(s.toast.includes('换一组新搭配'), '重新生成有反馈');

  const negBefore = s.neg;
  await click('#negativeInput', { wait: 80 });
  await selectField('#negativeInput');
  await insertText('测试负面词，模糊');
  s = await snapshot();
  check(s.neg === '测试负面词，模糊', '负面提示词可编辑');
  await click('#resetNegative', { wait: 200 });
  s = await snapshot();
  check(s.neg === negBefore && s.toast.includes('恢复默认'), '恢复默认负面提示词并给出反馈');

  await sleep(400);
  await click('#copyBtn', { wait: 350 });
  s = await snapshot();
  const copyOk = s.toast.includes('已复制') || s.toast.includes('复制失败');
  check(copyOk, '复制提示词有成功/失败反馈：' + s.toast);
  if (s.toast.includes('复制失败')) console.log('  ! 复制走了失败分支（可能就是无头浏览器剪贴板限制）');

  await click('#saveBtn', { wait: 180 });
  s = await snapshot();
  check(s.saveHidden === false && s.activeId === 'saveName', '再次打开保存弹层并聚焦名称');
  await pressKey('Escape', 'Escape', 27);
  await sleep(150);
  s = await snapshot();
  check(s.saveHidden === true && !s.bodyOverlay && s.activeId === 'saveBtn', 'Escape 关闭保存弹层并把焦点还给保存按钮');

  stage = '检查控制台';
  console.log('\n[8] 运行期控制台');
  check(pageErrors.length === 0, '浏览器控制台与运行期无错误' + (pageErrors.length ? '：' + pageErrors.join(' | ') : ''));

  /* ---------- 响应式 ---------- */
  stage = '响应式 1024';
  console.log('\n[9] 响应式布局（1024 / 900 / 390）');
  await evaluate(`(() => { window.localStorage.removeItem('prompt-atelier.state.v1'); return true; })()`);
  await setViewport(1024, 900, false);
  await reload();
  s = await snapshot();
  check(s.viewport === '1024x900', '视口切到 1024x900');
  check(s.overflowX <= 1 && s.moduleOverflow === false, '1024 宽无横向溢出');
  check(s.dock === 'none' && s.previewPos === 'sticky', '1024 宽仍为三栏桌面布局（dock 隐藏、预览 sticky）');
  check(s.cards === 8 && s.modules === 8 && s.activeCards === 1, '1024 宽下公式与模块完整');
  await shot('desktop-1024.png');

  stage = '响应式 900';
  await setViewport(900, 1000, false);
  await reload();
  s = await snapshot();
  check(s.viewport === '900x1000', '视口切到 900x1000');
  check(s.overflowX <= 1 && s.moduleOverflow === false, '900 宽无横向溢出');
  check(s.dock === 'flex' && s.previewPos === 'static', '≤1020 宽切换为单列布局（显示 dock、预览不再 sticky）');
  check(s.cards === 8 && s.modules === 8, '900 宽下公式与模块完整');
  await shot('tablet-900.png');

  stage = '响应式 390';
  await setViewport(390, 844, true);
  await reload();
  s = await snapshot();
  check(s.viewport === '390x844', '视口切到 390x844');
  check(s.overflowX <= 1 && s.moduleOverflow === false, '390 宽无横向溢出');
  check(s.dock === 'flex' && s.topnav === 'none', '手机宽度隐藏顶部导航、显示底部 dock');
  check(s.cards === 8 && s.activeCards === 1, '手机宽度下公式列表与选中态完整');
  await shot('mobile-initial.png');

  await click('.formula-card[data-formula="cinematic"]', { wait: 750 });
  s = await snapshot();
  check(s.heroTitle === '电影概念' && s.activeCard === 'cinematic', '手机宽度下点击公式卡可切换公式');
  check(s.prompt.length > 20 && s.modules === 8, '手机宽度下切换后内容完整');
  await shot('mobile-stage.png');

  await click('.mobile-dock [data-action="gallery"]', { wait: 320 });
  s = await snapshot();
  check(s.galleryHidden === false && s.galleryCards === 8, '手机 dock 可打开配方图鉴');
  check(s.galleryOverflow === false, '手机宽度下图鉴卡片无横向溢出（overflowX=' + s.overflowX + '）');
  check(s.activeInOverlay, '手机图鉴焦点在弹层内');
  await shot('mobile-gallery.png');
  await pressKey('Escape', 'Escape', 27);
  await sleep(180);
  s = await snapshot();
  check(s.galleryHidden === true && s.activeInDock, '手机图鉴 Escape 关闭且焦点回到 dock');

  stage = '收尾';
  await send('Emulation.clearDeviceMetricsOverride');
  console.log('\n全部通过：' + passed + ' 项断言');
  console.log('截图输出：' + outDir);
}

try {
  await main();
} catch (error) {
  console.error('\n❌ 阶段「' + stage + '」失败：' + error.message);
  try {
    if (ws && ws.readyState === WebSocket.OPEN) {
      const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
      writeFileSync(path.join(outDir, 'failure.png'), Buffer.from(result.data, 'base64'));
      console.error('失败截图：' + path.join(outDir, 'failure.png'));
    }
  } catch { /* ignore */ }
  if (pageErrors.length) console.error('页面错误：\n  ' + pageErrors.join('\n  '));
  process.exitCode = 1;
} finally {
  await cleanup();
}
