import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// 滚动和 resize 只排入下一帧，旧列表全 ready 并不能证明新视口已经挂载。
export async function waitForPreviews(page, { first = false } = {}) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await page.waitForFunction(expectFirst => {
    const target = expectFirst ? '#list > article:first-child iframe.ready' : '#list iframe.ready';
    return !!document.querySelector(target) && !document.querySelector('iframe:not(.ready)');
  }, first, { timeout: 6000 });
}

// 不把临时目录、查询参数、外部地址、内联数据或控制台正文写入上传的制品。
function resourceName(value) {
  if (!URL.canParse(value)) return 'unknown';
  const { protocol, pathname } = new URL(value);
  if (protocol !== 'file:') return protocol;
  return pathname.match(/\/(?:components\/[a-z-]+\/|(?=gallery\/))([a-z0-9-]+\/[a-z0-9.-]+)$/)?.[1] ?? 'file:';
}

const failureCode = text => /^net::ERR_[A-Z0-9_]+$/.test(text) ? text : 'failed';
const errorType = error => error instanceof assert.AssertionError ? 'AssertionError' :
  error?.name === 'TimeoutError' ? 'TimeoutError' : 'Error';

function networkReport(network) {
  return {
    externalRequests: network.externalRequests.map(resourceName),
    failedRequests: network.failedRequests.map(({url, error}) => ({resource: resourceName(url), error: failureCode(error)})),
    badResponses: network.badResponses.map(({url, status}) => ({resource: resourceName(url), status})),
    consoleErrors: network.consoleErrors.map(({page}) => ({page: resourceName(page)})),
    pageErrors: network.pageErrors.map(() => 'pageerror')
  };
}

// 只在测试中按观测顺序关联操作和请求。相同地址的重挂载各有帧号，销毁后不重查归属。
export async function observeGallery(page, events) {
  const frames = new WeakMap(), requests = new WeakMap();
  let gallery = 0, frameId = 0, requestId = 0, step = 0;
  const record = (event, data = {}) => events.push({
    seq: events.length + 1, ms: Math.round(performance.now()), gallery, step, event, ...data
  });
  const inGallery = () => page.url().includes('/gallery/index.html');
  page.on('framenavigated', frame => {
    if (frame !== page.mainFrame()) return;
    if (inGallery()) {
      gallery++;
      record('gallery', { viewport: page.viewportSize() });
    } else if (gallery && frame.url() === 'about:blank') record('leave');
  });
  const actions = new Set(['input', 'click', 'category', 'scroll', 'resize', 'load']);
  await page.exposeBinding('__motionAction', ({ frame }, action) => {
    if (frame !== page.mainFrame() || !inGallery() || !actions.has(action)) return;
    step++;
    record(action);
  });
  await page.addInitScript(() => {
    if (window !== top || !location.pathname.endsWith('/gallery/index.html')) return;
    for (const type of ['input', 'click', 'scroll', 'resize', 'load']) {
      addEventListener(type, e => {
        const action = type === 'click' && e.target.closest?.('nav') ? 'category' : type;
        void window.__motionAction(action);
      }, { capture: type === 'click' || type === 'input', passive: true });
    }
  });
  await page.exposeBinding('__motionPreview', ({ frame }, id, state) => {
    if (frame !== page.mainFrame() || !Number.isSafeInteger(id) || id < 1 || id > frameId) return;
    if (['card', 'detail', 'preview-ready'].includes(state)) record(state, { frame: id });
  });
  page.on('frameattached', async frame => {
    if (!inGallery()) return;
    const owner = { frame: ++frameId, gallery };
    frames.set(frame, owner);
    record('mount', owner);
    // 观察画廊采纳的 ready 标记，未就绪、过期或来源不符的消息不能冒充当前预览。
    try {
      const element = await frame.frameElement();
      try {
        await element.evaluate((el, id) => {
          const report = state => void window.__motionPreview(id, state);
          report(el.closest('dialog') ? 'detail' : 'card');
          const observer = new MutationObserver(() => {
            if (!el.classList.contains('ready')) return;
            observer.disconnect();
            report('preview-ready');
          });
          if (el.classList.contains('ready')) report('preview-ready');
          else observer.observe(el, {attributes: true, attributeFilter: ['class']});
        }, owner.frame);
      } finally { await element.dispose(); }
    } catch {
      record('frame-observation-unavailable', owner);
    }
  });
  page.on('framedetached', frame => {
    if (frames.has(frame)) record('detach', frames.get(frame));
  });
  page.on('request', request => {
    if (!inGallery()) return;
    let owner;
    try { owner = frames.get(request.frame()); } catch { /* 导航请求可能早于帧建立。 */ }
    const resource = resourceName(request.url());
    const data = { gallery, frame: null, ...owner, request: ++requestId, resource };
    requests.set(request, data);
    record('request', data);
  });
  for (const event of ['requestfinished', 'requestfailed']) {
    page.on(event, request => {
      const data = requests.get(request);
      if (data) record(event, { ...data, error: event === 'requestfailed' ? failureCode(request.failure()?.errorText) : undefined });
    });
  }
  return (event = 'wait-passed') => record(event, { frames: page.frames().map(f => frames.get(f)?.frame).filter(Boolean) });
}

// 关闭时仍可能产生请求失败。保留原始故障，等事件收齐、摘要落盘后再决定退出结果。
export async function finishMotion({ evidence, summary, events, outputDir, failure, cleanup }) {
  const errors = [];
  const report = { ...summary, network: undefined, errors: [] };
  const remember = (stage, error) => {
    errors.push(error);
    report.errors.push({ stage, type: errorType(error), after: summary.checks.at(-1) });
  };
  const boundary = event => {
    const counts = Object.entries(summary.network ?? {}).map(([name, items]) => [name, items.length]);
    events.push({ seq: events.length + 1, ms: Math.round(performance.now()), event, counts: Object.fromEntries(counts) });
  };
  if (failure) remember('test', failure);
  boundary('before-close');
  try { await evidence?.close(); } catch (error) { remember('close', error); }
  boundary('after-close');
  if (!summary.network && !failure) remember('network', new Error('Missing browser evidence'));
  if (summary.network) {
    try {
      report.network = networkReport(summary.network);
      assert.deepEqual(report.network, {
        externalRequests: [], failedRequests: [], badResponses: [], consoleErrors: [], pageErrors: []
      });
    } catch (error) { remember('network', error); }
  }
  try { cleanup?.(); } catch (error) { remember('cleanup', error); }
  try {
    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(path.join(outputDir, 'gallery-events.json'), JSON.stringify(events));
  } catch (error) { remember('events', error); }
  report.passed = errors.length === 0;
  const label = 'no external network requests or script errors';
  if (report.passed) report.checks.push(label);
  try {
    fs.writeFileSync(path.join(outputDir, 'summary.json'), JSON.stringify(report, null, 2));
  } catch (error) { remember('summary', error); }
  if (errors.length === 1) throw errors[0];
  if (errors.length) throw new AggregateError(errors, 'UI motion verification failed');
  console.log('PASS', label);
}
