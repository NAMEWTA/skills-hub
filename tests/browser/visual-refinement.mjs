#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createInstaller, repositoryRoot, regularFiles, isWithin, isMain } from '../../install.mjs';
import { markdownDestinations, localTarget } from '../../scripts/validate.mjs';

const caseIds = Array.from({ length: 10 }, (_, index) => `c${index + 1}`);
const assetPath = 'assets/visual-refinement';
const assetFiles = ['index.html', 'styles.css', 'examples.js', 'workspace.html', 'workspace.css', 'workspace.js'];
const hash = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const errorText = error => error?.stack ?? String(error);
const side = (caseId, name, selector = '') => `#${caseId} [data-side="${name}"] ${selector}`.trim();

// Exported for task-specific trials: each caller supplies its own local root and
// evidence directory. This helper does not load or install a browser implicitly.
export async function openEvidenceBrowser({ siteRoot, outputDir, summary, viewport = { width: 1280, height: 900 } }) {
  fs.mkdirSync(outputDir, { recursive: true });
  summary.screenshots ??= [];
  const prefix = process.env.UI_BROWSER_PREFIX;
  assert.ok(prefix, 'Set UI_BROWSER_PREFIX to the temporary pinned Playwright installation.');
  const playwrightRoot = path.join(prefix, 'node_modules/playwright');
  const { chromium } = await import(pathToFileURL(path.join(playwrightRoot, 'index.mjs')).href);
  const root = fs.realpathSync(siteRoot);
  const server = http.createServer((request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      if (pathname === '/favicon.ico') { response.writeHead(204).end(); return; }
      let file = path.resolve(root, `.${pathname}`);
      if (!isWithin(file, root)) { response.writeHead(403).end(); return; }
      if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      if (!isWithin(fs.realpathSync(file), root)) { response.writeHead(403).end(); return; }
      const type = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.md': 'text/plain', '.svg': 'image/svg+xml' }[path.extname(file)] ?? 'application/octet-stream';
      response.writeHead(200, { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store' });
      response.end(fs.readFileSync(file));
    } catch { response.writeHead(404).end('Not found'); }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const origin = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'zh-CN', timezoneId: 'Asia/Taipei', serviceWorkers: 'block' });
    context.setDefaultTimeout(10000);
    summary.network = { externalRequests: [], failedRequests: [], badResponses: [], consoleErrors: [], pageErrors: [] };
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      const localFile = url.protocol === 'file:' && isWithin(fileURLToPath(url), root);
      if (url.origin === origin || localFile || ['data:', 'blob:'].includes(url.protocol)) await route.continue();
      else { summary.network.externalRequests.push(url.href); await route.abort('blockedbyclient'); }
    });
    context.on('requestfailed', request => summary.network.failedRequests.push({ url: request.url(), error: request.failure()?.errorText }));
    context.on('response', response => { if (response.status() >= 400) summary.network.badResponses.push({ url: response.url(), status: response.status() }); });
    context.on('page', page => {
      page.on('console', message => { if (message.type() === 'error') summary.network.consoleErrors.push({ page: page.url(), text: message.text() }); });
      page.on('pageerror', error => summary.network.pageErrors.push(errorText(error)));
    });
    const page = await context.newPage();
    summary.environment = {
      os: { platform: os.platform(), release: os.release(), arch: os.arch(), distribution: fs.existsSync('/etc/os-release') ? fs.readFileSync('/etc/os-release', 'utf8').trim() : null },
      node: process.version,
      playwright: JSON.parse(fs.readFileSync(path.join(playwrightRoot, 'package.json'), 'utf8')).version,
      browser: browser.version(), executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
      locale: 'zh-CN', timezone: 'Asia/Taipei',
    };
    return {
      browser, context, page, origin,
      async screenshot(name, selector, options = {}) {
        assert.match(name, /^[a-z0-9-]+$/);
        const file = `${name}.png`;
        if (selector) await page.locator(selector).screenshot({ path: path.join(outputDir, file), ...options });
        else await page.screenshot({ path: path.join(outputDir, file), ...options });
        summary.screenshots.push({ file, selector: selector ?? null, viewport: page.viewportSize(), ...await page.evaluate(() => ({ theme: document.documentElement.dataset.theme, rootFontSize: getComputedStyle(document.documentElement).fontSize, dpr: devicePixelRatio, forcedColors: matchMedia('(forced-colors: active)').matches, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches })) });
      },
      async close() { try { await browser.close(); } finally { await new Promise(resolve => server.close(resolve)); } },
    };
  } catch (error) {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
    throw error;
  }
}

export async function samplePlatformFonts(page, selectors) {
  await page.evaluate(() => document.fonts.ready);
  const session = await page.context().newCDPSession(page);
  try {
    await session.send('DOM.enable');
    await session.send('CSS.enable');
    const { root } = await session.send('DOM.getDocument');
    const samples = [];
    for (const selector of selectors) {
      const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector });
      assert.ok(nodeId, `Font sample node missing: ${selector}`);
      const { fonts } = await session.send('CSS.getPlatformFontsForNode', { nodeId });
      assert.ok(fonts.some(font => font.glyphCount > 0), `No rendered font recorded for ${selector}`);
      samples.push({ selector, fonts });
    }
    return samples;
  } finally { await session.detach(); }
}

// Text-range and clipping checks are layout regression evidence, not judgments
// about typography quality. Native single-line inputs deliberately scroll text.
export async function inspectLayout(page) {
  const result = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const issues = [];
    const describe = element => `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''}.${String(element.className).split(/\s+/).slice(0, 2).join('.')}`;
    for (const element of document.querySelectorAll('body *')) {
      if (!(element instanceof HTMLElement) || element.closest('template, [hidden]') || !element.getClientRects().length) continue;
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      if (style.visibility !== 'visible' || element.matches('.skip-link, option')) continue;
      // A screen-reader-only live region has no visible text to measure.
      if (element.matches('[role="status"]') && style.clipPath === 'inset(50%)' && rect.width <= 1 && rect.height <= 1) continue;
      // A named, keyboard-reachable, independently exercised two-dimensional
      // table may extend inside its own scrollport. Check the scrollport itself.
      const scroller = element.closest('#c3 .amount-scroll[role="region"][tabindex="0"]');
      const insideAmountScroll = scroller && scroller !== element && getComputedStyle(scroller).overflowX === 'auto';
      if (!insideAmountScroll && (rect.left < -1 || rect.right > width + 1)) issues.push({ kind: 'element-outside-viewport', element: describe(element), left: rect.left, right: rect.right });
      if (!element.matches('input, select, textarea')) {
        if (['hidden', 'clip'].includes(style.overflowX) && element.scrollWidth > element.clientWidth + 1) issues.push({ kind: 'clipped-width', element: describe(element) });
        if (['hidden', 'clip'].includes(style.overflowY) && element.scrollHeight > element.clientHeight + 1) issues.push({ kind: 'clipped-height', element: describe(element) });
        for (const node of element.childNodes) {
          if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const textRect of range.getClientRects()) {
            if (!insideAmountScroll && textRect.width > 0 && (textRect.left < -1 || textRect.right > width + 1)) issues.push({ kind: 'text-outside-viewport', element: describe(element), text: node.textContent.trim().slice(0, 70) });
          }
        }
      }
    }
    return { viewport: { width: innerWidth, height: innerHeight }, clientWidth: width, scrollWidth: document.documentElement.scrollWidth, rootFontSize: getComputedStyle(document.documentElement).fontSize, issues };
  });
  assert.ok(result.scrollWidth <= result.clientWidth + 1, `Document horizontal overflow: ${JSON.stringify(result)}`);
  assert.deepEqual(result.issues, [], `Visible overflow or clipping: ${JSON.stringify(result.issues)}`);
  return result;
}

async function assertPairs(page, cases = caseIds) {
  for (const caseId of cases) {
    const snapshots = await page.locator(`#${caseId} .sample`).evaluateAll(samples => samples.map(sample => {
      const clone = sample.cloneNode(true);
      // C7 annotates the actual radii. C9 removes only the identified decorative copy.
      clone.querySelectorAll('[data-radius-values], [data-ornament]').forEach(element => element.remove());
      return {
        text: clone.textContent.replace(/\s+/g, ' ').trim(),
        controls: [...sample.querySelectorAll('input, select, button')].map(element => ({ tag: element.tagName, type: element.type, value: element.value, checked: element.checked, disabled: element.disabled, ariaDisabled: element.getAttribute('aria-disabled'), expanded: element.getAttribute('aria-expanded'), pressed: element.getAttribute('aria-pressed'), invalid: element.getAttribute('aria-invalid') })),
        visibility: [...sample.querySelectorAll('[data-preview], [data-document], [data-empty-result], .queue-files li, [data-queue-empty]')].map(element => element.hidden),
      };
    }));
    assert.equal(snapshots.length, 2, `${caseId} must render two specimens`);
    assert.deepEqual(snapshots[0], snapshots[1], `${caseId}: identical content and synchronized control state`);
  }
}

async function allText(page, selector, value) {
  const texts = await page.locator(selector).allTextContents();
  assert.ok(texts.length > 0, `No nodes for ${selector}`);
  for (const text of texts) typeof value === 'string' ? assert.equal(text, value) : assert.match(text, value);
}

async function checkPlaceholderContrast(page) {
  const pair = await page.locator(side('c8', 'after', '[data-file-search]')).evaluate(input => ({ foreground: getComputedStyle(input, '::placeholder').color, background: getComputedStyle(input).backgroundColor, opacity: getComputedStyle(input, '::placeholder').opacity }));
  const luminance = css => { const rgb = css.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/); assert.ok(rgb, `Expected opaque RGB, found ${css}`); const [r,g,b] = rgb.slice(1).map(x => Number(x) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126*r + .7152*g + .0722*b; };
  const [a,b] = [luminance(pair.foreground), luminance(pair.background)].sort((x,y) => y-x); const ratio = (a+.05)/(b+.05);
  assert.equal(pair.opacity, '1'); assert.ok(ratio >= 4.5, `Search placeholder contrast ${ratio}: ${JSON.stringify(pair)}`);
  return { ...pair, ratio };
}

async function waitFeedback(page, value) {
  await page.waitForFunction(expected => [...document.querySelectorAll('[data-save-feedback]')].every(element => element.textContent.includes(expected)), value);
  await assertPairs(page, ['c6']);
}

async function assertSaveState(page, saving, label = saving ? '正在保存…' : '保存更改') {
  const states = await page.locator('[data-save]').evaluateAll(elements => elements.map(element => ({
    nativeDisabled: element.disabled,
    ariaDisabled: element.getAttribute('aria-disabled'),
    busy: element.closest('form').getAttribute('aria-busy'),
    label: element.textContent,
  })));
  assert.deepEqual(states, Array(2).fill({ nativeDisabled: false, ariaDisabled: String(saving), busy: String(saving), label }), 'Both save controls expose unavailability without removing native focusability');
  await assertPairs(page, ['c6']);
}

async function checkFocus(page, selector, evidenceRecord) {
  const result = await page.locator(selector).evaluate(element => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const center = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    const hit = document.elementFromPoint(center.x, center.y);
    return {
      focused: document.activeElement === element, visible: element.matches(':focus-visible'),
      outlineWidth: parseFloat(style.outlineWidth), outlineStyle: style.outlineStyle,
      hit: element === hit || element.contains(hit), hitElement: hit ? { tag: hit.tagName, id: hit.id } : null,
      centerWithinViewport: center.x >= 0 && center.x < innerWidth && center.y >= 0 && center.y < innerHeight,
      rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      viewport: { width: innerWidth, height: innerHeight }, scrollX, scrollY,
      width: rect.width, height: rect.height,
    };
  });
  if (evidenceRecord) Object.assign(evidenceRecord, result);
  const diagnostic = JSON.stringify({ selector, ...result });
  assert.equal(result.focused, true, `Trigger must retain focus: ${diagnostic}`);
  assert.equal(result.visible, true, `Keyboard focus must remain focus-visible: ${diagnostic}`);
  assert.ok(result.outlineWidth >= 1 && result.outlineStyle !== 'none', `Keyboard focus needs a visible outline: ${diagnostic}`);
  assert.equal(result.centerWithinViewport, true, `Focused control center must remain inside the viewport: ${diagnostic}`);
  assert.equal(result.hit, true, `Focused control must not be covered: ${diagnostic}`);
  assert.ok(result.width >= 44 && result.height >= 44, `Interaction target must remain at least 44 × 44 CSS pixels: ${diagnostic}`);
  return result;
}

async function checkQueueRefresh(page) {
  const selector = side('c9', 'after', '[data-refresh]');
  const refresh = page.locator(selector);
  await page.selectOption('#queue-outcome', 'error');
  await page.locator(side('c9', 'after', '[data-pending-only]')).focus();
  await page.keyboard.press('Shift+Tab');
  const start = await checkFocus(page, selector);
  const positions = [start.rect];
  async function checkPosition() {
    const { rect } = await checkFocus(page, selector);
    positions.push(rect);
    for (const key of ['x', 'y', 'width', 'height']) {
      assert.ok(Math.abs(rect[key] - start.rect[key]) <= 1, `C9 shifted ${key}: ${JSON.stringify(positions)}`);
    }
    await assertPairs(page, ['c9']);
  }
  await page.keyboard.press('Enter');
  await allText(page, '[data-refresh-label]', '刷新中');
  assert.equal(await refresh.getAttribute('aria-disabled'), 'true');
  await checkPosition();
  await page.waitForFunction(() => document.querySelector('#queue-notice-after').textContent.includes('刷新失败'));
  await allText(page, '[data-refresh-label]', '重试');
  assert.equal(await refresh.getAttribute('aria-disabled'), 'false');
  await checkPosition();
  return positions;
}

async function checkCodeRow(page, inline) {
  const selector = side('c10', 'after', '[data-generate]');
  const field = page.locator(side('c10', 'after', '[data-code]'));
  assert.ok(await field.evaluate(input => input.readOnly && input.labels[0]?.innerText && input.placeholder));
  await field.focus();
  await page.keyboard.press('Tab');
  const start = await checkFocus(page, selector);
  for (const key of ['Enter', 'Space']) {
    await page.keyboard.press(key);
    const value = await field.inputValue();
    assert.match(value, /^[A-Z2-9]{6}$/);
    assert.ok((await page.locator('#c10 [role="status"]').innerText()).includes(value));
    await assertPairs(page, ['c10']);
    const result = await checkFocus(page, selector);
    assert.deepEqual(result.rect, start.rect, 'C10 generating a code must not shift the action');
  }
  const rows = await page.locator('#c10 .code-row').evaluateAll(nodes => nodes.map(row => {
    const input = row.querySelector('input');
    const button = row.querySelector('button');
    const a = input.getBoundingClientRect();
    const b = button.getBoundingClientRect();
    return {
      width: row.clientWidth, field: a.width, button: b.width, gap: b.left - a.right,
      sameLine: Math.abs((a.top + a.bottom) - (b.top + b.bottom)) <= 2,
      nextLine: b.top >= a.bottom && Math.abs(b.left - a.left) <= 1,
      clipped: input.scrollWidth > input.clientWidth || button.scrollWidth > button.clientWidth || row.scrollWidth > row.clientWidth,
    };
  }));
  const [before, after] = rows;
  assert.ok(before.nextLine, JSON.stringify(before));
  assert.equal(before.clipped || after.clipped, false, JSON.stringify(rows));
  assert.ok(inline ? after.sameLine && after.gap > 0 && after.gap <= 12 : after.nextLine, JSON.stringify(after));
  assert.ok(after.button < after.width, 'Button should use its content width');
  return rows;
}

async function checkDocumentLinks(page, origin) {
  const structure = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map(element => element.id);
    const missingReferences = [];
    for (const element of document.querySelectorAll('[for], [aria-labelledby], [aria-describedby], [aria-controls]')) {
      for (const attribute of ['for', 'aria-labelledby', 'aria-describedby', 'aria-controls']) {
        for (const id of (element.getAttribute(attribute) ?? '').split(/\s+/).filter(Boolean)) if (!document.getElementById(id)) missingReferences.push({ attribute, id });
      }
    }
    return { ids, missingReferences, urls: [...new Set([...document.querySelectorAll('[href], [src]')].map(element => element.getAttribute('href') ?? element.getAttribute('src')))] };
  });
  assert.equal(new Set(structure.ids).size, structure.ids.length, 'Cloned specimens must have unique IDs');
  assert.deepEqual(structure.missingReferences, []);
  const files = new Set();
  for (const value of structure.urls) {
    const url = new URL(value, page.url());
    assert.equal(url.origin, origin, `Demo links/resources must remain local: ${url.href}`);
    if (url.pathname === new URL(page.url()).pathname && url.hash) assert.ok(structure.ids.includes(decodeURIComponent(url.hash.slice(1))), `Missing anchor: ${url.hash}`);
    files.add(`${url.origin}${url.pathname}`);
  }
  for (const url of files) {
    const response = await page.request.get(url);
    assert.equal(response.status(), 200, `Installed resource not reachable: ${url}`);
  }
  return { uniqueIds: structure.ids.length, fetchedLocalResources: [...files] };
}

export async function runVisualRefinement(outputDir = path.join(repositoryRoot, 'temp/skills-hub/dev/ui-micro-aesthetics/browser')) {
  fs.mkdirSync(outputDir, { recursive: true });
  const summary = {
    kind: 'browser-runtime-evidence', status: 'running', startedAt: new Date().toISOString(),
    interpretation: '运行与布局回归证据，不是审美自动评分。截图仍需人工检查上下文、字体、视觉层级与局部调整。',
    humanVisualReview: 'pending',
    limitations: ['Chromium only. See environment.os for platform.', '200% uses the example text-size control, not browser page zoom.', 'Forced colors and reduced motion are emulated media conditions; no screen-reader or complete accessibility audit.'],
    checks: [], screenshots: [], layouts: [],
  };
  let temporary;
  let evidence;
  const check = async (name, run) => {
    try { const details = await run(); summary.checks.push({ name, status: 'passed', ...(details === undefined ? {} : { details }) }); }
    catch (error) {
      summary.checks.push({ name, status: 'failed', error: errorText(error) }); console.error(`FAIL ${name}: ${error.message}`);
      if (evidence) { try { await evidence.screenshot(`check-failure-${summary.checks.length}`); } catch { /* Keep the assertion failure. */ } }
    }
  };
  try {
    try { summary.revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repositoryRoot, encoding: 'utf8' }).trim(); }
    catch { summary.revision = null; }
    summary.githubRun = process.env.GITHUB_RUN_ID ?? null;
    summary.hashes = Object.fromEntries(assetFiles.map(name => [name, hash(path.join(repositoryRoot, 'skills/dev/dev-ui-design', assetPath, name))]));
    summary.hashes['browser-test'] = hash(path.join(repositoryRoot, 'tests/browser/visual-refinement.mjs'));
    temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'skills-hub-ui-browser-'));
    const installer = createInstaller({ repository: repositoryRoot });
    const selected = installer.catalog().filter(skill => skill.name === 'dev-ui-design');
    assert.equal(selected.length, 1);
    installer.apply(selected, temporary);
    const installed = path.join(temporary, '.agents/skills/dev-ui-design');
    await check('single-skill installation: example bytes and package-local Markdown targets', async () => {
      assert.deepEqual(fs.readdirSync(path.join(temporary, '.agents/skills')), ['dev-ui-design']);
      for (const name of assetFiles) assert.equal(hash(path.join(installed, assetPath, name)), summary.hashes[name], `Installed bytes differ: ${name}`);
      let links = 0;
      for (const document of regularFiles(installed).filter(file => file.endsWith('.md'))) {
        for (const destination of markdownDestinations(fs.readFileSync(document, 'utf8'))) {
          const result = localTarget(document, destination, installed);
          assert.equal(result.error, null, `${path.relative(installed, document)}: ${result.error}`);
          if (result.target) links += 1;
        }
      }
      return { installedSkill: 'dev-ui-design', identicalExampleFiles: assetFiles.length, packageLocalLinks: links };
    });
    evidence = await openEvidenceBrowser({ siteRoot: installed, outputDir, summary });
    const { page, context, origin, screenshot } = evidence;
    const url = `${origin}/${assetPath}/index.html`;
    const reset = async () => { await page.goto(url, { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready); await page.locator('#c10 .sample').last().waitFor(); };
    await reset();
    summary.environment.client = await page.evaluate(() => ({ userAgent: navigator.userAgent, platform: navigator.platform, dpr: devicePixelRatio, viewport: { width: innerWidth, height: innerHeight }, rootFontSize: getComputedStyle(document.documentElement).fontSize }));
    await check('installed HTML resources, anchors, labels and cloned IDs', () => checkDocumentLinks(page, origin));
    await check('workspace stages keep the same drafts, records and reversible actions', async () => {
      await page.locator('a[href="workspace.html"]').click();
      const links = await checkDocumentLinks(page, origin);
      const messages = page.locator('#messages .body');
      const original = await messages.allTextContents();
      assert.equal(original.length, 3);
      await page.fill('#draft', '把目录第 16 页改为 18 页。');
      const layouts = [];
      for (const step of [1, 2, 3, 4]) {
        await page.locator(`label:has([name="step"][value="${step}"])`).click();
        assert.equal(await page.inputValue('#draft'), '把目录第 16 页改为 18 页。');
        assert.deepEqual(await messages.allTextContents(), original);
        layouts.push(await page.locator('#messages li').first().evaluate(row => {
          // The initial indent comes from padding. Measure the text, not the outer paragraph.
          const range = document.createRange();
          range.selectNodeContents(row.querySelector('.author'));
          const author = range.getBoundingClientRect();
          range.selectNodeContents(row.querySelector('.body'));
          const body = range.getBoundingClientRect();
          return { indent: body.x - author.x, gap: body.top - author.bottom };
        }));
        await screenshot(`workspace-step-${step}`, null, { fullPage: true });
      }
      assert.ok(layouts[0].gap > layouts[1].gap && layouts[0].indent > layouts[1].indent);
      assert.equal(layouts[1].indent, 0);
      const selector = '#messages li:first-child .resolve';
      await page.focus(selector);
      await page.keyboard.press('Enter');
      await checkFocus(page, selector);
      assert.equal(await page.innerText('.file[aria-pressed="true"] .count'), '1');
      assert.match(await page.innerText('#summary'), /1 条待处理/);
      await page.keyboard.press('Space');
      await checkFocus(page, selector);
      assert.equal(await page.innerText('.file[aria-pressed="true"] .count'), '2');
      assert.deepEqual(await messages.allTextContents(), original);
      return { layouts, links };
    });
    await check('workspace form: simulated composition, failed send, retry and changed file', async () => {
      await page.goto(`${origin}/${assetPath}/workspace.html`);
      const field = page.locator('#draft');
      const send = page.locator('#send');
      const notes = page.locator('#messages .body');
      await page.check('#fail');
      await field.fill('ye');
      // Synthetic composition brackets a real implicit submit. This cannot certify platform IME behavior.
      await field.dispatchEvent('compositionstart');
      await field.press('Enter');
      assert.equal(await send.getAttribute('aria-disabled'), 'false');
      assert.ok(await page.isChecked('#fail'));
      await field.dispatchEvent('compositionend');
      await field.fill('页码需要调整');
      const start = await send.boundingBox();
      await field.press('Enter');
      assert.equal(await send.getAttribute('aria-disabled'), 'true');
      assert.deepEqual(await send.boundingBox(), start);
      await field.press('Enter');
      await page.locator('#feedback.error').waitFor();
      assert.equal(await notes.count(), 3);
      assert.equal(await field.inputValue(), '页码需要调整');
      await checkFocus(page, '#draft');
      await send.click();
      await field.fill('另一条草稿');
      await page.locator('.file').first().click();
      await field.fill('封面草稿');
      await page.waitForFunction(() => document.querySelectorAll('.file .count')[1].textContent === '3');
      assert.equal(await field.inputValue(), '封面草稿');
      assert.equal(await notes.count(), 1);
      assert.equal(await page.innerText('#feedback'), '');
      await page.locator('.file').nth(1).click();
      assert.equal(await field.inputValue(), '另一条草稿');
      assert.equal(await notes.count(), 4);
      assert.equal(await notes.first().innerText(), '页码需要调整');
      assert.match(await page.innerText('#feedback'), /当前草稿未发送/);
    });
    await check('workspace dark and narrow layouts with long mixed input', async () => {
      await page.goto(`${origin}/${assetPath}/workspace.html`);
      await page.check('#dark');
      try {
        await page.setViewportSize({ width: 375, height: 667 });
        await page.fill('#draft', '检查目录中的' + 'proof-2026'.repeat(22));
        await page.locator('#draft').evaluate(node => node.scrollIntoView({ block: 'center' }));
        const start = await checkFocus(page, '#draft');
        await page.keyboard.press('Enter');
        await page.locator('#messages li:nth-child(4)').waitFor();
        const result = await checkFocus(page, '#draft');
        assert.deepEqual(result.rect, start.rect, 'New notes must not displace the editor');
        assert.equal(await page.inputValue('#draft'), '');
        for (const [width, scale] of [[800, 100], [375, 100], [320, 100], [320, 200]]) {
          await page.setViewportSize({ width, height: 900 });
          await page.evaluate(size => { document.documentElement.style.fontSize = size + '%'; }, scale);
          summary.layouts.push({ condition: `workspace-dark-${width}-${scale}`, ...await inspectLayout(page) });
          const targets = await page.locator('.desk button, #draft').evaluateAll(nodes =>
            nodes.map(node => Math.min(node.offsetWidth, node.offsetHeight)));
          assert.ok(targets.every(size => size >= 44));
          if (width === 375) await screenshot('workspace-mobile-dark', null, { fullPage: true });
        }
        // The desktop grid can fit at the original text size but leave almost no room for enlarged text.
        await page.setViewportSize({ width: 865, height: 900 });
        for (const step of [1, 4]) {
          await page.locator(`label:has([name="step"][value="${step}"])`).click();
          assert.ok(await page.locator('.copy').evaluateAll(nodes => nodes.every(node => node.scrollWidth <= node.clientWidth + 1)));
          summary.layouts.push({ condition: `workspace-step-${step}-865-200`, ...await inspectLayout(page) });
        }
      } finally {
        await page.setViewportSize({ width: 1280, height: 900 });
      }
    });
    await reset();
    await check('all pairs share task content and control state', () => assertPairs(page));
    await check('actual rendered Chinese and numeric fonts via CDP', async () => {
      summary.fonts = await samplePlatformFonts(page, ['#c2 [data-side="after"] [data-copy-title]', '#c2 [data-side="after"] [data-copy-body]', '#c3 [data-side="after"] [data-counter]']);
      return summary.fonts;
    });
    await check('C1 native arrow-key selection mirrors both directions without stealing focus', async () => {
      const before = page.locator(side('c1', 'before', 'input[value="team"]'));
      await before.focus(); await before.press('ArrowDown');
      assert.equal(await page.locator(side('c1', 'before', 'input[value="archive"]')).evaluate(element => document.activeElement === element), true);
      await assertPairs(page, ['c1']);
      assert.deepEqual(await page.locator('#c1 .comparison input:checked').evaluateAll(elements => elements.map(element => element.value)), ['archive', 'archive']);
      const after = page.locator(side('c1', 'after', 'input[value="archive"]'));
      await after.focus(); await after.press('ArrowUp');
      assert.equal(await page.locator(side('c1', 'after', 'input[value="team"]')).evaluate(element => document.activeElement === element), true);
      await assertPairs(page, ['c1']);
      await page.locator('#c1 .counterexample summary').click();
      const compact = page.locator('#c1 input[name="compact-kind"]').first();
      await compact.focus(); await compact.press('ArrowDown');
      assert.match(await page.locator('[data-compact-result]').textContent(), /说明文档/);
      assert.deepEqual(await page.locator('#c1 .comparison input:checked').evaluateAll(elements => elements.map(element => element.value)), ['team', 'team']);
    });
    await check('C2 short/long Chinese mixed copy stays identical', async () => {
      await page.selectOption('#copy-length', 'short'); await allText(page, '[data-copy-title]', '登记材料复核'); await assertPairs(page, ['c2']);
      await page.selectOption('#copy-length', 'long'); await allText(page, '[data-copy-file]', /授权范围与API调用说明_v2\.1\.0\.pdf/); await assertPairs(page, ['c2']);
    });
    await check('C3 counter shapes, carry, loading, and zero/negative/missing/long amounts', async () => {
      const label = page.locator(side('c3', 'after', '.counter-line > span:last-child'));
      const positions = [];
      for (const expected of ['1,111', '8,888', '10,000']) {
        await allText(page, '[data-counter]', expected); positions.push(await label.boundingBox());
        await page.locator('[data-action="cycle-count"]').click();
      }
      assert.ok(positions.every(rect => Math.abs(rect.x - positions[0].x) <= 1 && Math.abs(rect.width - positions[0].width) <= 1), 'Reserved numeric slot should keep the desktop label stable');
      await page.locator('[data-action="increment"]').click(); await allText(page, '[data-counter]', '1,112');
      await page.locator('[data-action="loading"]').click(); await allText(page, '[data-counter]', '读取中…');
      assert.deepEqual(await page.locator('.number-example').evaluateAll(elements => elements.map(element => element.getAttribute('aria-busy'))), ['true', 'true']);
      assert.equal(await page.locator('[data-action="loading"]').getAttribute('aria-pressed'), 'true');
      await page.locator('[data-action="increment"]').click(); await allText(page, '[data-counter]', '读取中…');
      await page.locator('[data-action="loading"]').click(); await allText(page, '[data-counter]', '1,113');
      await page.selectOption('#number-set', 'edge');
      for (const [index, value] of ['￥0.00', '−￥12.50', '—'].entries()) await allText(page, `[data-amount="${index}"]`, value);
      assert.equal(await page.locator('[data-amount="2"]').first().getAttribute('aria-label'), '暂无金额');
      await page.selectOption('#number-set', 'long'); await allText(page, '[data-amount="0"]', '￥123,456,789.50');
      assert.equal(await page.locator('[data-amount="2"]').first().getAttribute('aria-label'), null);
      await assertPairs(page, ['c3']); return { desktopNumericLabelBoxes: positions };
    });
    await check('C4 reminder and frequency controls synchronize from either side', async () => {
      await page.locator(side('c4', 'before', '[data-reminders]')).uncheck();
      assert.deepEqual(await page.locator('[data-reminders]').evaluateAll(elements => elements.map(element => element.checked)), [false, false]);
      for (const frequency of ['每周', '关闭', '每天']) { await page.locator(side('c4', 'after', '[data-frequency]')).selectOption(frequency); await assertPairs(page, ['c4']); }
      await page.locator(side('c4', 'after', '[data-reminders]')).check(); await assertPairs(page, ['c4']);
    });
    await check('C5 keyboard preview retains focus, accessible state and 44px target', async () => {
      const selector = side('c5', 'before', '[data-action="preview"]');
      await page.locator(selector).focus(); await page.locator(selector).press('Enter');
      const focus = await checkFocus(page, selector);
      assert.equal(await page.locator('[data-preview]:visible').count(), 2); await assertPairs(page, ['c5']);
      await page.locator(selector).press('Space'); assert.equal(await page.locator('[data-preview]:visible').count(), 0);
      await page.locator(side('c5', 'after', '[data-action="preview"]')).click(); await assertPairs(page, ['c5']);
      await page.locator(side('c5', 'after', '[data-action="preview"]')).click();
      return focus;
    });
    await check('C6 validation, keyboard save focus, guarded repeat activation, failure and retry', async () => {
      const input = page.locator(side('c6', 'before', '[data-display-name]'));
      const save = page.locator(side('c6', 'before', '[data-save]'));
      await input.fill('  '); await input.press('Enter'); await waitFeedback(page, '请输入显示名称');
      assert.equal(await input.evaluate(element => document.activeElement === element), true);
      assert.deepEqual(await page.locator('[data-display-name]').evaluateAll(elements => elements.map(element => element.getAttribute('aria-invalid'))), ['true', 'true']);
      await input.fill('已复核归档'); await input.press('Tab');
      assert.equal(await save.evaluate(element => document.activeElement === element), true, 'Native Tab reaches the submit button');
      const probe = await page.locator(side('c6', 'before', 'form')).evaluateHandle(form => {
        const events = [];
        const listener = event => events.push({ trusted: event.isTrusted, prevented: event.defaultPrevented });
        form.addEventListener('submit', listener);
        return { form, events, listener };
      });
      let nativeSubmissions;
      try {
        await page.keyboard.press('Enter'); await assertSaveState(page, true);
        assert.equal(await save.evaluate(element => document.activeElement === element && element.matches(':focus-visible')), true, 'Loading must retain keyboard focus');
        // A forbidden second operation would capture this changed outcome.
        // Native keyboard activation bypasses Playwright's aria-disabled click
        // guard, so this exercises the application's submit guard itself.
        await page.selectOption('#save-outcome', 'error');
        assert.equal(await save.evaluate(element => document.activeElement === element), true);
        await page.keyboard.press('Enter'); await page.keyboard.press('Space');
        await assertSaveState(page, true);
        nativeSubmissions = await probe.evaluate(value => value.events);
        assert.deepEqual(nativeSubmissions, Array(3).fill({ trusted: true, prevented: true }), 'Initial Enter plus repeated Enter/Space must reach native submit handling');
        // Observe beyond the demo's 800ms delay after the last activation. A
        // restarted or additional save must not replace the original success.
        await page.waitForTimeout(900);
        await waitFeedback(page, '已保存：已复核归档。'); await assertSaveState(page, false);
        assert.equal(await save.evaluate(element => document.activeElement === element && element.matches(':focus-visible')), true, 'Completion must retain the original keyboard focus');
      } finally {
        await probe.evaluate(value => value.form.removeEventListener('submit', value.listener));
        await probe.dispose();
      }
      await page.selectOption('#save-outcome', 'error');
      const other = page.locator(side('c6', 'after', '[data-display-name]'));
      await other.fill('失败后保留输入'); await other.press('Enter'); await assertSaveState(page, true);
      await waitFeedback(page, '暂时无法保存'); await assertSaveState(page, false, '重试保存');
      assert.equal(await other.inputValue(), '失败后保留输入');
      await page.selectOption('#save-outcome', 'success'); await other.focus(); await other.press('Tab');
      const retry = page.locator(side('c6', 'after', '[data-save]'));
      assert.equal(await retry.evaluate(element => document.activeElement === element), true);
      await page.keyboard.press('Enter'); await assertSaveState(page, true);
      await waitFeedback(page, '已保存：失败后保留输入。'); await assertSaveState(page, false);
      assert.equal(await retry.evaluate(element => document.activeElement === element), true);
      return { nativeKeyboardSubmissions: nativeSubmissions, savedResult: 'original success retained despite changed next outcome' };
    });
    await check('C6 edits remain unsaved, reset cancels completion, and intentional blur is preserved', async () => {
      await page.selectOption('#save-outcome', 'success');
      const before = page.locator(side('c6', 'before', '[data-display-name]'));
      const after = page.locator(side('c6', 'after', '[data-display-name]'));
      await before.fill('本次提交'); await before.press('Enter');
      await after.fill('另有修改'); await waitFeedback(page, '已保存：本次提交。当前输入另有未保存的修改。');
      await assertSaveState(page, false);
      assert.equal(await after.evaluate(element => document.activeElement === element), true);
      assert.equal(await before.inputValue(), '另有修改');
      await before.fill('正文点击后完成'); await before.press('Tab'); await page.keyboard.press('Enter');
      await assertSaveState(page, true);
      await page.locator('#c6 .case-header > p').click();
      assert.equal(await page.evaluate(() => document.activeElement === document.body), true, 'Clicking nonfocusable body copy intentionally leaves the submit control');
      await waitFeedback(page, '已保存：正文点击后完成。'); await assertSaveState(page, false);
      assert.equal(await page.evaluate(() => document.activeElement === document.body), true, 'Completion must not reclaim focus after an intentional body click');
      await before.fill('应被取消'); await before.press('Enter');
      await assertSaveState(page, true);
      await page.locator(side('c6', 'after', '[data-action="reset-form"]')).click();
      await waitFeedback(page, '正在进行的保存已取消');
      const restored = await page.locator('[data-save-feedback]').allTextContents();
      // The local demo completes after 800ms; observe beyond that boundary to
      // catch a stale callback overwriting the explicit restore operation.
      await page.waitForTimeout(1100);
      assert.deepEqual(await page.locator('[data-save-feedback]').allTextContents(), restored);
      assert.deepEqual(await page.locator('[data-display-name]').evaluateAll(elements => elements.map(element => element.value)), ['归档助手', '归档助手']);
      await assertSaveState(page, false);
      assert.equal(await page.locator(side('c6', 'after', '[data-action="reset-form"]')).evaluate(element => document.activeElement === element), true);
    });
    await check('C7 actual contours are 24 / 8 / 16 and independent pills retain filter behavior', async () => {
      const geometry = await page.locator('#c7 .sample').evaluateAll(samples => samples.map(sample => {
        const outer = sample.querySelector('.radius-shell'); const inner = sample.querySelector('.radius-inner');
        const a = outer.getBoundingClientRect(); const b = inner.getBoundingClientRect();
        return { outerRadius: parseFloat(getComputedStyle(outer).borderTopLeftRadius), innerRadius: parseFloat(getComputedStyle(inner).borderTopLeftRadius), insets: [b.left - a.left, b.top - a.top, a.right - b.right, a.bottom - b.bottom], pillRadius: parseFloat(getComputedStyle(sample.querySelector('.pill')).borderTopLeftRadius) };
      }));
      assert.equal(geometry[0].innerRadius, 24); assert.equal(geometry[1].innerRadius, 16);
      for (const item of geometry) { assert.equal(item.outerRadius, 24); assert.ok(item.insets.every(value => Math.abs(value - 8) < 0.1)); assert.equal(item.pillRadius, 999); }
      const recent = page.locator(side('c7', 'after', '[data-filter="recent"]'));
      await recent.focus(); await recent.press('Enter'); await allText(page, '[data-filter-result]', '显示最近更新的 1 份材料。'); await assertPairs(page, ['c7']);
      await page.locator(side('c7', 'before', '[data-filter="all"]')).click(); await allText(page, '[data-filter-result]', '显示全部 3 份材料。'); await assertPairs(page, ['c7']);
      return geometry;
    });
    await check('C8 search, empty results and clearing stay synchronized', async () => {
      await page.locator(side('c8', 'before', '[data-file-search]')).fill('授权');
      assert.equal(await page.locator('[data-document]:visible').count(), 2); await assertPairs(page, ['c8']);
      await page.locator(side('c8', 'after', '[data-file-search]')).fill('不存在的文档');
      assert.equal(await page.locator('[data-document]:visible').count(), 0); assert.equal(await page.locator('[data-empty-result]:visible').count(), 2); await assertPairs(page, ['c8']);
      await page.locator(side('c8', 'before', '[data-file-search]')).fill('');
      assert.equal(await page.locator('[data-document]:visible').count(), 4); assert.equal(await page.locator('[data-empty-result]:visible').count(), 0); await assertPairs(page, ['c8']);
    });
    await reset();
    await check('C2 and C9 use one regular text stack and three sizes after refinement', async () => {
      const styles = await page.locator('#c2 .sample--after *, #c9 .sample--after *').evaluateAll(nodes =>
        nodes.filter(node => node.getClientRects().length && node.textContent.trim()).map(node => {
          const { fontFamily, fontWeight, fontSize } = getComputedStyle(node);
          return { fontFamily, fontWeight, fontSize };
        }));
      assert.equal(new Set(styles.map(style => style.fontFamily)).size, 1);
      assert.deepEqual([...new Set(styles.map(style => style.fontWeight))], ['400']);
      assert.deepEqual([...new Set(styles.map(style => style.fontSize))].sort(), ['14px', '16px', '18px']);
      const after = page.locator('#c9 .sample--after');
      assert.ok(await page.locator('#c9 .sample--before [data-ornament]').count() > 0);
      assert.equal(await after.locator('[data-ornament]').count(), 0);
      assert.doesNotMatch(await after.innerText(), /[·→]|REVIEW CENTER|文件列表|轻松管理/);
      assert.equal(await after.getByRole('button', { name: '刷新', exact: true }).count(), 1);
      assert.equal(await after.getByRole('checkbox', { name: '只看待复核' }).count(), 1);
      assert.equal(await page.locator('#c9 [role="status"]').count(), 1);
    });
    await check('C9 refresh keeps the original keyboard target in place', () => checkQueueRefresh(page));
    await check('C9 preserves stale rows and live filters on failure, retry and empty results', async () => {
      const filter = page.locator(side('c9', 'after', '[data-pending-only]'));
      const refresh = page.locator(side('c9', 'before', '[data-refresh]'));
      const rows = page.locator('#c9 .sample--after .queue-files li:visible');
      await filter.check();
      assert.equal(await rows.count(), 1);
      assert.match(await rows.innerText(), /季度归档清单.pdf/);
      await allText(page, '[data-queue-notice]', /刷新失败.*上次结果/);
      await assertPairs(page, ['c9']);
      await screenshot('desktop-c9-error', '#c9');
      await page.selectOption('#queue-outcome', 'complete');
      await refresh.focus();
      await page.keyboard.press('Enter');
      await page.selectOption('#queue-outcome', 'empty');
      assert.equal(await refresh.evaluate(el => document.activeElement === el), true);
      await page.keyboard.press('Enter');
      await filter.uncheck();
      assert.equal(await rows.count(), 2);
      await filter.check();
      await page.waitForFunction(() => document.querySelector('#queue-notice-after').textContent.includes('已刷新'));
      await allText(page, '[data-queue-empty]', /取消筛选/);
      assert.equal(await filter.evaluate(el => document.activeElement === el), true);
      await filter.uncheck();
      assert.equal(await rows.count(), 2);
      await allText(page, '[data-review-state]', '已复核');
      await refresh.click();
      await page.locator('#c9 .sample--after [data-queue-empty]').waitFor();
      await allText(page, '[data-queue-empty]', '暂无文件。');
      assert.equal(await rows.count(), 0);
      await assertPairs(page, ['c9']);
      await page.selectOption('#queue-outcome', 'pending');
      await refresh.click();
      await page.locator('#c9 .sample--after .queue-files').waitFor();
      assert.equal(await rows.count(), 2);
      await filter.check();
      assert.equal(await rows.count(), 1);
      await assertPairs(page, ['c9']);
    });
    await reset();
    await check('C10 starts empty and keeps code and action adjacent after keyboard generation', async () => {
      assert.equal(await page.locator('#c10 [data-code]').last().inputValue(), '');
      await screenshot('desktop-c10-empty', '#c10');
      return checkCodeRow(page, true);
    });
    await check('1280px context and all cases: screenshots and unclipped layout', async () => {
      await page.evaluate(() => scrollTo(0, 0)); await screenshot('desktop-1280-context'); await screenshot('desktop-1280-full', null, { fullPage: true });
      for (const id of caseIds) await screenshot(`desktop-${id}`, `#${id}`);
      summary.layouts.push({ condition: '1280-light-100', ...await inspectLayout(page) }); summary.placeholderContrast = { light: await checkPlaceholderContrast(page) };
    });
    await check('320px sample container is distinct from a 320px viewport', async () => {
      await page.selectOption('#sample-width', 'narrow');
      assert.equal(await page.evaluate(() => innerWidth), 1280);
      assert.ok((await page.locator('.sample').evaluateAll(elements => elements.map(element => element.getBoundingClientRect().width))).every(width => width <= 320.1));
      summary.layouts.push({ condition: '1280-container-320', ...await inspectLayout(page) });
      await page.selectOption('#sample-width', 'fluid');
    });
    await check('C10 reflows by container width at 200% text without changing viewport', async () => {
      await page.selectOption('#text-size', '200');
      try {
        const wide = await checkCodeRow(page, true);
        await page.selectOption('#sample-width', 'narrow');
        const narrow = await checkCodeRow(page, false);
        await screenshot('narrow-c10-large-text', '#c10');
        await page.selectOption('#sample-width', 'fluid');
        assert.deepEqual(await checkCodeRow(page, true), wide);
        return { wide, narrow };
      } finally {
        await page.selectOption('#text-size', '100');
        await page.selectOption('#sample-width', 'fluid');
      }
    });
    await check('dark theme retains controls and paired content', async () => {
      const light = await page.locator('body').evaluate(element => getComputedStyle(element).backgroundColor);
      await page.selectOption('#theme', 'dark');
      assert.notEqual(await page.locator('body').evaluate(element => getComputedStyle(element).backgroundColor), light);
      for (const selector of ['[data-display-name]', '[data-file-search]']) assert.ok(await page.locator(selector).first().evaluate(element => parseFloat(getComputedStyle(element).borderLeftWidth) >= 1 && getComputedStyle(element).borderLeftStyle !== 'none'));
      await assertPairs(page); summary.layouts.push({ condition: '1280-dark-100', ...await inspectLayout(page) }); (summary.placeholderContrast ??= {}).dark = await checkPlaceholderContrast(page);
      await screenshot('dark-c6', '#c6'); await screenshot('dark-c8', '#c8'); await screenshot('dark-c9', '#c9'); await screenshot('dark-c10', '#c10');
    });
    await page.selectOption('#sample-width', 'fluid'); await page.selectOption('#theme', 'light');
    await check('forced colors and reduced motion retain keyboard focus and structural boundaries', async () => {
      await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
      assert.deepEqual(await page.evaluate(() => [matchMedia('(forced-colors: active)').matches, matchMedia('(prefers-reduced-motion: reduce)').matches]), [true, true]);
      const preview = side('c5', 'after', '[data-action="preview"]');
      await page.locator(preview).focus(); await page.locator(preview).press('Enter'); await checkFocus(page, preview);
      const search = page.locator(side('c8', 'after', '[data-file-search]'));
      assert.ok(await search.evaluate(element => parseFloat(getComputedStyle(element).borderLeftWidth) >= 1 && getComputedStyle(element).borderLeftStyle !== 'none'));
      assert.ok(await page.locator(side('c8', 'after', '.media-frame')).evaluate(element => parseFloat(getComputedStyle(element, '::after').borderLeftWidth) >= 1));
      assert.ok(await page.locator(side('c7', 'after', '[aria-pressed="true"]')).evaluate(element => parseFloat(getComputedStyle(element).outlineWidth) >= 1));
      assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
      assert.equal(await page.evaluate(() => document.getAnimations().filter(animation => animation.playState === 'running').length), 0);
      await page.locator(side('c6', 'after', '[data-display-name]')).fill(''); await page.locator(side('c6', 'after', '[data-display-name]')).press('Enter');
      assert.match(await page.locator('[data-save-feedback]').first().evaluate(element => getComputedStyle(element).textDecorationLine), /underline/);
      const systemButtons = await page.locator('#c6 .action-row button').evaluateAll(buttons => buttons.map(button => ({ label: button.textContent, text: getComputedStyle(button).color, face: getComputedStyle(button).backgroundColor, border: getComputedStyle(button).borderTopColor })));
      assert.equal(systemButtons.length, 4); for (const b of systemButtons) { assert.ok(b.label.trim()); assert.notEqual(b.text, b.face); assert.equal(b.text, b.border, 'Forced-color button uses the system text and border pairing'); } summary.forcedColorButtons = systemButtons;
      await screenshot('forced-colors-c5', '#c5'); await screenshot('forced-colors-c6', '#c6'); await screenshot('forced-colors-c8', '#c8'); await screenshot('forced-colors-c9', '#c9');
    });
    await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' });
    await reset(); await page.setViewportSize({ width: 320, height: 900 });
    for (const size of ['100', '200']) {
      await check(`C10 at 320px and ${size}% text: placement, fit and keyboard focus`, async () => {
        await page.selectOption('#text-size', size);
        return checkCodeRow(page, size === '100');
      });
      await check(`actual 320px viewport at ${size}% text: long content, controls and screenshots`, async () => {
        await page.selectOption('#text-size', size); await page.selectOption('#number-set', 'long');
        assert.equal(await page.evaluate(() => innerWidth), 320);
        assert.equal(await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize)), Number(size) * 0.16);
        await page.evaluate(() => scrollTo(0, 0)); await screenshot(`mobile-320-text-${size}-context`);
        if (size === '100') await screenshot('mobile-320-full', null, { fullPage: true });
        for (const caseId of ['c2', 'c3', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10']) await screenshot(`mobile-320-text-${size}-${caseId}`, `#${caseId}`);
        summary.layouts.push({ condition: `320-light-${size}`, ...await inspectLayout(page) });
        for (const variant of ['before', 'after']) {
          const table = page.locator(side('c3', variant, '.amount-scroll'));
          const measured = await table.evaluate(el => {
            const cell = el.querySelector('[data-amount="0"]'); const range = document.createRange(); range.selectNodeContents(cell);
            return { label: el.getAttribute('aria-label'), hint: document.getElementById(el.getAttribute('aria-describedby'))?.innerText, width: el.clientWidth, scrollWidth: el.scrollWidth, value: cell.textContent, lines: new Set([...range.getClientRects()].map(r => Math.round(r.top))).size };
          });
          assert.equal(measured.value, '￥123,456,789.50'); assert.equal(measured.lines, 1, 'Currency and fractional digits must share a line');
          assert.ok(measured.label && /横向滚动/.test(measured.hint));
          if (measured.scrollWidth > measured.width + 1) {
            await table.focus();
            for (let step = 0; step < Math.ceil((measured.scrollWidth - measured.width) / 16) + 2; step++) await page.keyboard.press('ArrowRight');
            await page.waitForFunction(selector => { const el = document.querySelector(selector); return el.scrollLeft >= el.scrollWidth - el.clientWidth - 2; }, side('c3', variant, '.amount-scroll'), { timeout: 3500 });
            const end = await table.evaluate(el => { const range = document.createRange(); range.selectNodeContents(el.querySelector('[data-amount="0"]')); return { valueEnd: range.getBoundingClientRect().right, scrollportEnd: el.getBoundingClientRect().right, scrollLeft: el.scrollLeft, documentX: scrollX }; });
            assert.ok(end.valueEnd <= end.scrollportEnd + 1, 'Final fractional digits must be reachable inside the scrollport'); assert.equal(end.documentX, 0); measured.keyboardEnd = end;
            if (variant === 'after') await screenshot(`mobile-320-text-${size}-c3-table-end`, '#c3');
          }
          (summary.mobileAmounts ??= []).push({ variant, textSize: size, ...measured });
        }
        const preview = side('c5', 'after', '[data-action="preview"]');
        // The preceding screenshots leave the viewport at C10, while focus can
        // still belong to C5 from the previous text-size run. Re-enter through
        // the native tab order before measuring; never scroll or refocus after
        // opening, so synchronized expansion must keep the actual trigger usable.
        await page.locator('#show-icon-guides').focus();
        await page.keyboard.press('Tab');
        assert.equal(await page.locator(side('c5', 'before', '[data-action="preview"]')).evaluate(element => document.activeElement === element), true, 'First native Tab reaches the before preview');
        await page.keyboard.press('Tab');
        const focusEvidence = { condition: `320-light-${size}`, beforeOpen: {}, afterOpen: {}, afterClose: {} };
        (summary.mobilePreviewFocus ??= []).push(focusEvidence);
        await checkFocus(page, preview, focusEvidence.beforeOpen);
        assert.equal(await page.locator(preview).getAttribute('aria-expanded'), 'false');
        await page.keyboard.press('Enter'); await checkFocus(page, preview, focusEvidence.afterOpen);
        assert.equal(await page.locator(preview).getAttribute('aria-expanded'), 'true');
        await page.keyboard.press('Enter'); await checkFocus(page, preview, focusEvidence.afterClose);
        assert.equal(await page.locator(preview).getAttribute('aria-expanded'), 'false');
        for (const state of [focusEvidence.afterOpen, focusEvidence.afterClose]) assert.ok(Math.abs(state.rect.y - focusEvidence.beforeOpen.rect.y) <= 2, 'Mirrored expansion must preserve the active button’s original viewport position');
        await assertPairs(page);
      });
      await check(`C9 stacked refresh at 320px and ${size}% text`, () => checkQueueRefresh(page));
    }
    await check('C6 wrapped feedback in the upper copy does not shift the active save button', async () => {
      const selector = side('c6', 'after', '[data-save]');
      await page.selectOption('#save-outcome', 'error');
      await page.locator(side('c6', 'after', '[data-display-name]')).focus();
      await page.keyboard.press('Tab');
      await page.locator(selector).evaluate(button => button.scrollIntoView({ block: 'center' }));
      const start = await checkFocus(page, selector);
      await page.keyboard.press('Enter');
      await assertSaveState(page, true);
      const busy = await checkFocus(page, selector);
      await waitFeedback(page, '暂时无法保存');
      const failed = await checkFocus(page, selector);
      for (const stage of [busy, failed]) {
        assert.ok(Math.abs(stage.rect.y - start.rect.y) <= 1, `Save button moved from ${start.rect.y} to ${stage.rect.y}`);
      }
      return [start.rect, busy.rect, failed.rect];
    });
    await check('installed file URL works offline without a server', async () => {
      const offline = await context.newPage();
      try {
        await context.setOffline(true);
        await offline.goto(pathToFileURL(path.join(installed, assetPath, 'index.html')).href, { waitUntil: 'load' });
        await offline.locator('#c10 .sample').last().waitFor();
        await assertPairs(offline);
        await offline.locator('[data-action="increment"]').click(); await allText(offline, '[data-counter]', '1,112'); await assertPairs(offline, ['c3']);
        await offline.locator(side('c9', 'before', '[data-pending-only]')).check();
        assert.equal(await offline.locator('#c9 .queue-files li:visible').count(), 2);
        await assertPairs(offline, ['c9']);
        await offline.locator(side('c10', 'before', '[data-generate]')).click();
        assert.match(await offline.locator(side('c10', 'after', '[data-code]')).inputValue(), /^[A-Z2-9]{6}$/);
        await assertPairs(offline, ['c10']);
        await offline.locator('a[href="workspace.html"]').click();
        await offline.locator('.resolve').first().click();
        assert.equal(await offline.innerText('.file[aria-pressed="true"] .count'), '1');
        return { protocol: new URL(offline.url()).protocol, offline: true, pairs: caseIds.length, interaction: 'increment, filter, generate code and resolve a note' };
      } finally { await context.setOffline(false); await offline.close(); }
    });
    await check('no runtime errors, failed local resources or external requests', async () => {
      for (const [name, failures] of Object.entries(summary.network)) assert.deepEqual(failures, [], name);
    });
    summary.status = summary.checks.some(item => item.status === 'failed') ? 'failed' : 'passed';
  } catch (error) {
    summary.status = 'failed'; summary.fatalError = errorText(error);
    console.error(errorText(error));
  } finally {
    if (summary.status === 'failed' && evidence) {
      try { await evidence.screenshot('failure-context'); } catch { /* Preserve the original failure. */ }
    }
    try { if (evidence) await evidence.close(); }
    catch (error) { summary.status = 'failed'; summary.cleanupError = errorText(error); }
    try { if (temporary) fs.rmSync(temporary, { recursive: true, force: true }); }
    catch (error) { summary.status = 'failed'; summary.cleanupError = errorText(error); }
    summary.finishedAt = new Date().toISOString();
    fs.writeFileSync(path.join(outputDir, 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`);
  }
  console.log(`UI browser evidence: ${summary.status}; ${summary.checks.filter(item => item.status === 'passed').length}/${summary.checks.length} checks. ${path.join(outputDir, 'summary.json')}`);
  if (summary.status !== 'passed') process.exitCode = 1;
  return summary;
}

if (isMain(import.meta.url)) await runVisualRefinement();
