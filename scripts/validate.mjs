#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { isIP } from 'node:net';
import {
  repositoryRoot, licenseBundleFiles, catalog, promptCatalog, regularFiles, readUtf8,
  isWithin, isMain, frontmatterPattern, promptNamePattern, reservedPromptNames,
  promptNumber, parsePromptFrontmatter, retiredPromptDirectory,
} from '../install.mjs';
import { entryIssues } from './check-skill-quality.mjs';
import { createHash } from 'node:crypto';
import { resolveMaterialPath } from './materials-manifest.mjs';

const provenance = /deepseek|matt[ -]?pocock|mattpocock|ask-matt|cursor\/plugins|pstack|poteto|elayadesign|\belaya\b|ai-design-skills|speculo|leonxlnx|taste-skill|dsh-[a-z]|upstream|lauren tan|humanlayer|dex[ -]?horthy/i;
const webUrl = /\b(?:https?|ftp):\/\/(?:\[[0-9a-fA-F:.]+\]|[^\s<>"')`\]]+)[^\s<>"')`\]]*/gi;
const ignoredDirectories = new Set(['.git', '.agents', '__pycache__', 'node_modules']);
const entities = {
  amp: '&', AMP: '&', lt: '<', LT: '<', gt: '>', GT: '>', quot: '"', QUOT: '"', apos: "'",
  colon: ':', sol: '/', bsol: '\\', num: '#', percnt: '%', period: '.', quest: '?', equals: '=',
  commat: '@', semi: ';', lpar: '(', rpar: ')', lsqb: '[', rsqb: ']', lbrack: '[', rbrack: ']',
  Tab: '\t', NewLine: '\n', nbsp: '\u00a0', lowbar: '_', hyphen: '\u2010', plus: '+', comma: ',',
};

export function unescapeHtml(text) {
  return text.replace(/&(#(?:x[0-9a-f]+|\d+)|[a-z][a-z0-9]+);?/gi, (whole, entity) => {
    if (!entity.startsWith('#')) return entities[entity] ?? whole;
    const number = /^#x/i.test(entity) ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    return number > 0 && number <= 0x10ffff && !(number >= 0xd800 && number <= 0xdfff) ? String.fromCodePoint(number) : '\ufffd';
  });
}

export function outsideFences(text) {
  const output = [];
  let marker = null;
  let length = 0;
  for (const line of text.split(/\r?\n/)) {
    const fence = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (fence) {
      const token = fence[1][0];
      if (marker === null) { marker = token; length = fence[1].length; }
      else if (marker === token && fence[1].length >= length && !fence[2].trim()) marker = null;
      continue;
    }
    if (marker === null) output.push(line);
  }
  return output.join('\n');
}

export function markdownDestinations(text) {
  const unfenced = outsideFences(text);
  // Inline code is an example, not a link dependency (including HTML snippets).
  const runs = [...unfenced.matchAll(/`+/g)];
  let prose = ''; let cursor = 0;
  for (let index = 0; index < runs.length; index += 1) {
    const opening = runs[index];
    const closingIndex = runs.findIndex((run, position) => position > index && run[0].length === opening[0].length);
    if (closingIndex < 0) continue;
    const closing = runs[closingIndex];
    prose += unfenced.slice(cursor, opening.index);
    prose += unfenced.slice(opening.index, closing.index + closing[0].length).replace(/[^\n]/g, ' ');
    cursor = closing.index + closing[0].length;
    index = closingIndex;
  }
  prose += unfenced.slice(cursor);
  const destinations = [];
  for (const match of prose.matchAll(/!?\[[^\]\n]*\]\(([^)\n]+)\)/g)) {
    destinations.push(match[1].trim().split(' "', 1)[0].split(" '", 1)[0].replace(/^[<>]+|[<>]+$/g, ''));
  }
  for (const match of prose.matchAll(/^\s{0,3}\[[^\]\n]+\]:\s*(<[^>]+>|\S+)/gm)) destinations.push(match[1].replace(/^[<>]+|[<>]+$/g, ''));
  for (const match of prose.matchAll(/<(https?:\/\/[^>\n]+)>/g)) destinations.push(match[1]);
  const html = prose.replace(/<!--[\s\S]*?-->/g, '');
  for (const tag of html.matchAll(/<[a-z][^<>]*>/gi)) {
    for (const match of tag[0].matchAll(/\b(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
      const value = match[1] ?? match[2] ?? match[3];
      if (value) destinations.push(value);
    }
  }
  return destinations.map(unescapeHtml);
}

function urlParts(destination) {
  const cleaned = destination.replace(/[\t\r\n]/g, '').replace(/^[\x00-\x20]+/, '');
  const scheme = /^[a-z][a-z\d+.-]*:/i.test(cleaned);
  const authority = cleaned.startsWith('//');
  if (scheme || authority) {
    const parsed = new URL(authority ? `https:${cleaned}` : cleaned);
    return { external: true, path: parsed.pathname };
  }
  return { external: false, path: cleaned.split(/[?#]/, 1)[0] };
}

export function operationalExample(url) {
  let hostname;
  try { hostname = new URL(url).hostname.toLowerCase().replace(/^\[|\]$/g, ''); }
  catch { return false; }
  if (hostname === 'localhost' || ['.localhost', '.invalid', '.example'].some((ending) => hostname.endsWith(ending))) return true;
  if (['example.com', 'example.org', 'example.net'].includes(hostname)) return true;
  if (isIP(hostname) === 4) return hostname.startsWith('127.');
  return isIP(hostname) === 6 && (hostname === '::1' || hostname === '0:0:0:0:0:0:0:1');
}

function npmTarballs(text) {
  const result = new Set();
  let lock;
  try { lock = JSON.parse(text); } catch { return result; }
  if (lock?.lockfileVersion !== 3 || !lock.packages || typeof lock.packages !== 'object') return result;
  for (const [key, info] of Object.entries(lock.packages)) {
    if (!key.startsWith('node_modules/') || !info || !/^sha512-[A-Za-z0-9+/]{86}==$/u.test(info.integrity || '')) continue;
    const name = key.split('node_modules/').at(-1);
    if (!/^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]+$/u.test(name) || !/^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$/u.test(info.version || '')) continue;
    const canonical = 'https://registry.npmjs.org/'+name+'/-/'+name.split('/').at(-1)+'-'+info.version+'.tgz';
    if (info.resolved === canonical) result.add(canonical);
  }
  return result;
}

// 这是 Lean 已校验的可运行组件地址，安装说明中的实际取件命令需要它。
const leanExtractorUrl = 'https://raw.githubusercontent.com/cursor/plugins/2c2c4f1991c216e7e861971c072ce52c1fb5a8e0/harness/pstack/claude-code/skills/statechart/scripts/lean/Extract.lean';

export function runtimeIssues(text, { allowServicePrefixes = false, clashOverride = false, npmLockfile = false, doctorLauncher = false, promptInventory = false, leanToolGuide = false, officeGuide = '' } = {}) {
  const failures = [];
  let attribution = leanToolGuide ? text.replaceAll(leanExtractorUrl, '') : text;
  // 盘点器必须能精确排除独立中文运行包的目录，避免把它当成项目自有技能。
  if (promptInventory) attribution = attribution.replace('|upstream-skills|', '|');
  const source = attribution.match(provenance);
  if (source) failures.push(`source attribution/name belongs outside skills: ${source[0]}`);
  const tarballs = npmLockfile ? npmTarballs(text) : new Set();
  // SVG 根命名空间标识元素类型。仅忽略声明本身，同一 URI 用作链接时仍需检查。
  const urlText = officeGuide === 'offices-status-video/assets/water.svg'
    ? text.replace(/^<svg\s+xmlns="http:\/\/www\.w3\.org\/2000\/svg"(?=\s|>)/, '<svg')
    : text;
  for (const url of new Set(unescapeHtml(urlText).match(webUrl) ?? [])) {
    if (/^offices-(?:docx|pptx|xlsx)\/(?:scripts\/(?:office\/schemas|templates)|templates)\/.+\.(?:xsd|xml|rels)$/.test(officeGuide)) {
      if (/^http:\/\/(?:schemas\.microsoft\.com|schemas\.openxmlformats\.org|www\.w3\.org|purl\.org|dublincore\.org)\//.test(url)) continue;
      if (officeGuide.endsWith('/mce/mc.xsd') && url === 'https://github.com/plutext/docx4j/blob/master/xsd/mce/markup-compatibility-2006-MINIMAL.xsd') continue;
    }
    if (officeGuide === 'offices-ocr/references/cloud-glm.md' && url === 'https://open.bigmodel.cn/api/paas/v4/layout_parsing') continue;
    if (['offices-xlsx/references/create.md', 'offices-xlsx/references/ooxml-reference.md'].includes(officeGuide)
      && ['http://schemas.openxmlformats.org/spreadsheetml/2006/main', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'].includes(url)) continue;
    const servicePrefix = allowServicePrefixes && (url === 'https://github.com/' || url.startsWith('https://github.com/${'));
    const clashEndpoint = clashOverride && ['https://1.1.1.1/dns-query', 'https://www.gstatic.com/generate_204'].includes(url);
    const pinnedExtractor = leanToolGuide && url === leanExtractorUrl;
    if (doctorLauncher && url === 'https://registry.npmjs.org') continue;
    if (!operationalExample(url) && !servicePrefix && !clashEndpoint && !pinnedExtractor && !tarballs.has(url)) failures.push(`external URL in runtime package: ${url}`);
  }
  for (const destination of markdownDestinations(text)) {
    try {
      if (urlParts(destination).external && !operationalExample(destination)) failures.push(`resource link must be package-relative: ${destination}`);
    } catch { failures.push(`invalid link: ${destination}`); }
  }
  return failures;
}

function canonicalPath(filename) {
  try { return fs.realpathSync(filename); }
  catch (error) {
    if (!['ENOENT', 'ENOTDIR'].includes(error.code)) throw error;
    const parent = path.dirname(filename);
    if (parent === filename) return filename;
    return path.join(canonicalPath(parent), path.basename(filename));
  }
}

export function localTarget(document, destination, boundary) {
  let parts;
  try { parts = urlParts(destination); }
  catch { return { target: null, error: `invalid link: ${destination}` }; }
  if (parts.external || !parts.path) return { target: null, error: null };
  if (/^[/\\]/.test(parts.path)) return { target: null, error: `use a relative package link: ${destination}` };
  let decoded;
  try { decoded = decodeURIComponent(parts.path).replaceAll('\\', '/'); }
  catch { return { target: null, error: `invalid link encoding: ${destination}` }; }
  const target = canonicalPath(path.resolve(path.dirname(document), decoded));
  if (!isWithin(target, canonicalPath(path.resolve(boundary)))) return { target, error: `link escapes its package: ${destination}` };
  if (!fs.existsSync(target)) return { target, error: `missing link target: ${destination}` };
  return { target, error: null };
}

function filesUnder(directory, { repository = false } = {}) {
  const files = [];
  const materials = path.join(directory, 'materials');
  function visit(parent) {
    for (const entry of fs.readdirSync(parent, { withFileTypes: true })) {
      if (ignoredDirectories.has(entry.name)) continue;
      if (repository && entry.isDirectory()) {
        if (parent === directory && entry.name === 'temp') continue;
        if (entry.name === retiredPromptDirectory && parent === path.join(directory, 'prompts')) continue;
        // 这两棵资料树由材料校验器核对。保留根资料导航与技能内同名目录。
        if ((entry.name === 'upstream' || entry.name === 'zh') && path.dirname(parent) === materials) continue;
      }
      const filename = path.join(parent, entry.name);
      if (entry.isDirectory()) visit(filename);
      else if (entry.isFile()) files.push(filename);
    }
  }
  visit(directory);
  return files.sort();
}

// 运行版工具包含本地改动，校验其自身摘要，不拿厂商的 Git blob 冒充运行版指纹。
export function officeResourceCheck(root) {
  let hashes;
  return relative => {
    if (!/^skills\/offices\/offices-[a-z]+\/scripts\/.+\.(?:py|sh)$/.test(relative)) return false;
    if (!hashes) {
      const file = 'scripts/offices-tools.sha256';
      if (!fs.existsSync(path.join(root, file))) return false;
      hashes = new Map(readUtf8(resolveMaterialPath(root, file)).trim().split(/\r?\n/).map(line => {
        const [digest, resource] = line.split('  ');
        return ['skills/offices/' + resource, digest];
      }));
    }
    if (!hashes.has(relative)) return false;
    const data = fs.readFileSync(resolveMaterialPath(root, relative));
    return createHash('sha256').update(data).digest('hex') === hashes.get(relative);
  };
}

export function checkScriptFormats(root = repositoryRoot, originalOfficeResource = officeResourceCheck(root)) {
  return scriptFormatIssues(root, originalOfficeResource, filesUnder(root, { repository: true }));
}

function scriptFormatIssues(root, originalOfficeResource, files) {
  const failures = [];
  for (const filename of files) {
    const relative = path.relative(root, filename).split(path.sep).join('/');
    if (relative.startsWith('materials/') || relative.startsWith('licenses/') || relative.startsWith('upstream-skills/')) continue;
    const disallowedExtension = /\.(?:py|sh|bash|ts|tsx|cjs|ps1|bat|cmd)$/i.test(filename);
    const descriptor = fs.openSync(filename, 'r');
    const prefix = Buffer.alloc(256);
    let count;
    try { count = fs.readSync(descriptor, prefix, 0, prefix.length, 0); }
    finally { fs.closeSync(descriptor); }
    const firstLine = prefix.subarray(0, count).toString('utf8').split('\n', 1)[0];
    const hasShebang = firstLine.startsWith('#!');
    const nodeShebang = /^#![ \t]*(?:\/\S*\/node|\/usr\/bin\/env[ \t]+(?:-S[ \t]+)?node)(?:[ \t][^\r\n]*)?\r?$/.test(firstLine);
    const fixedHook = relative === '.githooks/pre-commit' || relative === '.githooks/pre-push';
    if (disallowedExtension || (hasShebang && (!nodeShebang || (!/\.(?:mjs|js)$/.test(filename) && !fixedHook)))) {
      if (/\.(py|sh)$/.test(relative) && originalOfficeResource(relative)) continue;
      failures.push(`${relative}: executable repository scripts must use .mjs or .js with Node.js; only fixed Git hook names may omit the extension; keep source originals only as material data`);
    }
  }
  return failures;
}

export function checkSkillMetadata(skill, root = repositoryRoot) {
  const failures = [];
  const manifest = path.join(skill.source, 'SKILL.md');
  const content = readUtf8(manifest);
  const header = content.match(frontmatterPattern)?.[1];
  const relative = path.relative(root, manifest);
  if (header === undefined) return [`${relative}: missing frontmatter`];
  const imported = skill.domain === 'upstream-skills';
  const fields = new Map();
  for (const line of header.split(/\r?\n/)) {
    if (!line.trim()) continue;
    // Imported packages retain upstream metadata such as license and nested version/author.
    if (imported && /^\s/.test(line)) continue;
    const match = line.match(imported ? /^([a-z][a-z0-9_-]*):\s*(.*)$/ : /^([a-z_]+):\s*(.+)$/);
    if (!match) { failures.push(`${relative}: use simple name/description scalar metadata`); continue; }
    if (fields.has(match[1])) failures.push(`${relative}: duplicate metadata field ${match[1]}`);
    fields.set(match[1], match[2]);
  }
  if ((!imported && fields.size !== 2) || !fields.has('name') || !fields.has('description')) failures.push(`${relative}: expected name and description`);
  const description = (fields.get('description') ?? '').trim().replace(/^["']+|["']+$/g, '');
  if (!description || Array.from(description).length > 1024 || /[<>]/.test(description)) failures.push(`${relative}: missing or invalid description`);
  if (imported && !/[\u3400-\u9fff]/u.test(description)) failures.push(`${relative}: expected Chinese description`);
  if (!imported) failures.push(...entryIssues(relative.split(path.sep).join('/'), content));
  if (!/[\u3400-\u9fff]/u.test(content)) failures.push(`${relative}: expected Chinese skill content`);
  const metadata = path.join(skill.source, 'agents', 'openai.yaml');
  if (fs.existsSync(metadata) && !readUtf8(metadata).includes(`$${skill.name}`)) failures.push(`${path.relative(root, metadata)}: default prompt must name the skill`);
  return failures;
}

export function unreachableMarkdown(root, graph) {
  const visited = new Set();
  const pending = [canonicalPath(path.join(root, 'SKILL.md'))];
  while (pending.length) {
    const document = pending.pop();
    if (visited.has(document)) continue;
    visited.add(document);
    pending.push(...(graph.get(document) ?? []));
  }
  return new Set(filesUnder(root).filter((filename) => filename.endsWith('.md')).map(canonicalPath).filter((filename) => !visited.has(filename)));
}

export function duplicateResourceIssues(skills) {
  return developmentDuplicates(skills, regularFiles);
}

const developmentSkill = ({ domain }) => domain === 'dev' || domain === 'tech';

function developmentDuplicates(skills, filesFor) {
  const seen = new Map();
  const failures = [];
  for (const skill of skills.filter(developmentSkill)) {
    for (const filename of filesFor(skill.source)) {
      if (!/\.(?:md|mjs|js)$/.test(filename) || path.basename(filename) === 'SKILL.md') continue;
      const content = readUtf8(filename).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ').trim();
      if (content.length < 300) continue;
      if (seen.has(content)) failures.push(`${filename}: duplicate development resource; keep one owner and call it: ${seen.get(content)}`);
      else seen.set(content, filename);
    }
  }
  return failures;
}

export function checkPrompts(root = repositoryRoot) {
  const failures = [];
  const prompts = [];
  const promptRoot = path.join(root, 'prompts');
  const rootStat = fs.lstatSync(promptRoot, { throwIfNoEntry: false });
  if (!rootStat) return { prompts, failures };
  if (rootStat.isSymbolicLink() || !rootStat.isDirectory()) {
    return { prompts, failures: ['prompts/: 必须是常规目录，不得为符号链接'] };
  }
  const seenNumbers = new Map();
  for (const entry of fs.readdirSync(promptRoot).sort()) {
    const filename = path.join(promptRoot, entry);
    const relative = `prompts/${entry}`;
    const stat = fs.lstatSync(filename);
    if (stat.isSymbolicLink()) {
      failures.push(`${relative}: prompts/ 不得包含符号链接`);
      continue;
    }
    if (entry === retiredPromptDirectory && stat.isDirectory()) continue;
    if (!stat.isFile()) {
      failures.push(`${relative}: prompts/ 除 retired/ 外仅允许单层存放独立 .md 文件，禁止子目录或特殊文件`);
      continue;
    }
    if (!entry.endsWith('.md')) {
      failures.push(`${relative}: prompts/ 仅允许小写 .md 文件`);
      continue;
    }
    const stem = entry.slice(0, -3);
    if (reservedPromptNames.has(stem.toLowerCase())) {
      failures.push(`${relative}: prompts/ 禁止使用保留文件名 ${entry}`);
      continue;
    }
    if (!promptNamePattern.test(stem) || stem.length > 64) {
      failures.push(`${relative}: 文件名必须采用两位序号加小写连字符形式（如 01-example.md，且去后缀不超过 64 字符）`);
      continue;
    }
    const number = promptNumber(stem);
    if (seenNumbers.has(number)) {
      failures.push(`${relative}: 序号前缀 ${String(number).padStart(2, '0')} 与 ${seenNumbers.get(number)} 重复`);
    } else {
      seenNumbers.set(number, relative);
    }
    let content;
    try { content = readUtf8(filename); }
    catch (error) {
      if (error.code === 'ERR_ENCODING_INVALID_ENCODED_DATA') {
        failures.push(`${relative}: 提示词文件必须是合法 UTF-8 编码`);
        continue;
      }
      throw error;
    }
    const parsed = parsePromptFrontmatter(content, relative, stem);
    failures.push(...parsed.errors);
    for (const destination of markdownDestinations(content)) {
      let parts;
      try { parts = urlParts(destination); }
      catch { failures.push(`${relative}: invalid link: ${destination}`); continue; }
      if (!parts.external && parts.path) {
        failures.push(`${relative}: 独立提示词必须单文件自包含，禁止包含本地文件链接：${destination}`);
      }
    }
    prompts.push({ name: stem, file: entry, source: filename, description: parsed.description });
  }
  return { prompts, failures };
}

export function check(root = repositoryRoot, { output = console.log } = {}) {
  const failures = [];
  let skills;
  const licenseRoot = path.join(root, 'licenses');
  try { skills = catalog(root); regularFiles(licenseRoot); }
  catch (error) { return [error.message]; }
  const promptResult = checkPrompts(root);
  failures.push(...promptResult.failures);
  if (!promptResult.failures.length) {
    try { promptCatalog(root); }
    catch (error) { failures.push(error.message); }
  }
  const skillNames = new Set(skills.map(skill => skill.name));
  for (const prompt of promptResult.prompts) {
    if (skillNames.has(prompt.name)) failures.push(`prompts/${prompt.file}: 提示词名称与已有技能重名：${prompt.name}`);
  }
  for (const name of licenseBundleFiles) {
    if (!fs.statSync(path.join(licenseRoot, name), { throwIfNoEntry: false })?.isFile()) failures.push(`licenses: missing ${name}`);
  }
  const projectLicense = path.join(licenseRoot, 'PROJECT-LICENSE.txt');
  if (fs.existsSync(projectLicense) && !fs.readFileSync(projectLicense).equals(fs.readFileSync(path.join(root, 'LICENSE')))) {
    failures.push('licenses/PROJECT-LICENSE.txt must preserve the root project license');
  }
  const originalOfficeResource = officeResourceCheck(root);
  const repositoryFiles = filesUnder(root, { repository: true });
  const devFiles = new Map(skills.filter(developmentSkill)
    .map(skill => [skill.source, regularFiles(skill.source)]));
  failures.push(...scriptFormatIssues(root, originalOfficeResource, repositoryFiles),
    ...developmentDuplicates(skills, source => devFiles.get(source)));
  for (const skill of skills) {
    failures.push(...checkSkillMetadata(skill, root));
    // Standalone upstream packages keep their own legal files, tools and source URLs.
    if (skill.domain === 'upstream-skills') continue;
    for (const filename of devFiles.get(skill.source) ?? regularFiles(skill.source)) {
      const relative = path.relative(root, filename);
      const posix = relative.split(path.sep).join('/');
      if (skill.domain === 'offices' && /\/(?:licenses\/|UPSTREAM\.json$)/i.test(posix)) {
        failures.push(relative + ': office provenance and licenses belong outside the runtime package');
      }
      if (originalOfficeResource(posix)) continue;
      const officeGuide = skill.domain === 'offices' ? posix.slice('skills/offices/'.length) : '';
      if (path.basename(filename).startsWith('LICENSE') || path.basename(filename) === 'NOTICE.md') failures.push(`${relative}: keep legal notices in the companion license bundle`);
      let content;
      try { content = readUtf8(filename); }
      catch (error) { if (error.code === 'ERR_ENCODING_INVALID_ENCODED_DATA') continue; throw error; }
      const options = {
        officeGuide,
        allowServicePrefixes: ['.js', '.mjs'].includes(path.extname(filename)),
        clashOverride: posix === 'skills/system/system-clash-proxy-config/assets/clash-override.js',
        npmLockfile: path.basename(filename) === 'package-lock.json',
        doctorLauncher: posix === 'skills/tools/tools-doctor/scripts/run.mjs',
        promptInventory: posix === 'skills/tools/tools-prompt-audit/scripts/inspect.mjs',
        leanToolGuide: posix === 'skills/dev/dev-statechart/references/runtime.md',
      };
      for (const issue of runtimeIssues(content, options)) failures.push(`${relative}: ${issue}`);
    }
  }
  let checkedLinks = 0;
  const graph = new Map();
  const promptRoot = path.join(root, 'prompts');
  const markdown = repositoryFiles.filter(filename => filename.endsWith('.md'));
  for (const document of markdown) {
    if (isWithin(document, promptRoot)) continue;
    const content = readUtf8(document);
    const skillRoot = skills.find((skill) => isWithin(document, skill.source))?.source;
    const destinations = new Set();
    graph.set(canonicalPath(document), destinations);
    for (const destination of markdownDestinations(content)) {
      const { target, error } = localTarget(document, destination, skillRoot ?? root);
      if (error) failures.push(`${path.relative(root, document)}: ${error}`);
      if (target !== null) { checkedLinks += 1; destinations.add(target); }
    }
  }
  for (const skill of skills) {
    // Upstream guides may be selected by CLI/guide ID rather than static Markdown links.
    // Their complete file inventory and per-file adoption are checked by materials manifests.
    if (skill.domain === 'upstream-skills') continue;
    for (const filename of [...unreachableMarkdown(skill.source, graph)].sort()) failures.push(`${path.relative(root, filename)}: no local link path from this skill's SKILL.md`);
  }
  output(`Checked ${skills.length} skills, ${promptResult.prompts.length} prompts, ${markdown.length} Markdown files, ${checkedLinks} local links.`);
  return failures;
}

export function main(argv = process.argv.slice(2)) {
  let root = repositoryRoot;
  if (argv.length === 2 && argv[0] === '--root') root = path.resolve(argv[1]);
  else if (argv.length) { console.error('Usage: node scripts/validate.mjs [--root DIRECTORY]'); return 2; }
  try {
    const failures = check(root);
    for (const failure of failures) console.error(`ERROR: ${failure}`);
    if (!failures.length) console.log('Skill packages, unique methods, local resources and license bundle passed.');
    return Number(failures.length > 0);
  } catch (error) { console.error(`ERROR: ${error.message}`); return 1; }
}

if (isMain(import.meta.url)) process.exitCode = main();
