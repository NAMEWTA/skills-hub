import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import {
  documentStamp, expectId, hasOwn, isId, requireThat, revisionOf, sameStamp, validateState,
} from './contract.mjs';

const stateName = 'state.json';
const lockName = '.state.lock';
const emptyState = () => ({ formatVersion: 1, projects: {} });

function sameFile(first, second) {
  // Node 22 on Windows may report dev=0 when looking up the same file by path.
  const sameDevice = first.dev === second.dev || process.platform === 'win32' && (!first.dev || !second.dev);
  return first.ino === second.ino && sameDevice;
}

export function openStore(home, filesystem = fs) {
  requireThat(typeof home === 'string' && home.length > 0, 'ARGUMENT', '显式传入 Home 根目录。');
  const requested = path.resolve(home);
  const info = filename => filesystem.lstatSync(filename, { throwIfNoEntry: false });
  const regularDirectory = entry => entry?.isDirectory() && !entry.isSymbolicLink();
  requireThat(regularDirectory(info(requested)), 'UNSAFE_HOME', 'Home 根必须是已有普通目录。');
  const root = filesystem.realpathSync.native(requested);

  function directory(create = false) {
    requireThat(regularDirectory(info(requested)) && filesystem.realpathSync.native(requested) === root,
      'UNSAFE_HOME', 'Home 根在操作期间发生变化。');
    let current = root;
    for (const segment of ['.agents', 'home', 'changelogs']) {
      current = path.join(current, segment);
      let entry = info(current);
      if (!entry) {
        if (!create) return null;
        try { filesystem.mkdirSync(current, { mode: 0o700 }); }
        catch (error) { if (error.code !== 'EEXIST') throw error; }
        entry = info(current);
      }
      requireThat(regularDirectory(entry), 'UNSAFE_PATH', 'Home 日志的父路径须是同仓普通目录。');
    }
    return current;
  }

  function filename(name) {
    const base = directory();
    return base === null ? null : path.join(base, name);
  }

  function read(name) {
    const target = filename(name);
    const entry = target === null ? null : info(target);
    if (!entry) return null;
    requireThat(entry.isFile() && !entry.isSymbolicLink(), 'UNSAFE_PATH', `${name} 必须是同仓普通文件。`);
    const fd = filesystem.openSync(target, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0));
    try {
      const opened = filesystem.fstatSync(fd);
      requireThat(opened.isFile() && sameFile(opened, entry),
        'UNSAFE_PATH', `${name} 已被替换。`);
      const bytes = filesystem.readFileSync(fd);
      const current = filename(name) === target && info(target);
      requireThat(current?.isFile() && sameFile(current, opened),
        'READ_CONFLICT', `${name} 在读取期间发生变化。`);
      return bytes;
    } finally { filesystem.closeSync(fd); }
  }

  function readState() {
    const bytes = read(stateName);
    if (bytes === null) return { state: emptyState(), bytes };
    let state;
    try { state = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)); }
    catch { requireThat(false, 'STATE_FORMAT', 'state.json 无法解析，保留现场并暂停写入。'); }
    return { state: validateState(state), bytes };
  }

  function documentName(id) {
    expectId(id);
    return `${id}.md`;
  }

  function view(id) {
    const doc = documentName(id);
    const { state, bytes } = readState();
    const project = hasOwn(state.projects, id) ? state.projects[id] : null;
    return { state, stateBytes: bytes, project, previous: project?.ranges.at(-1) ?? null, document: read(doc) };
  }

  function putFile(target, bytes) {
    const fd = filesystem.openSync(target, 'wx', 0o600);
    try {
      filesystem.writeFileSync(fd, bytes);
      filesystem.fsyncSync(fd);
    } finally { filesystem.closeSync(fd); }
  }

  function withLock(action) {
    const base = directory(true);
    const lock = path.join(base, lockName);
    const token = JSON.stringify({ pid: process.pid, host: os.hostname(), startedAt: new Date().toISOString(), token: randomUUID() });
    try { putFile(lock, token); }
    catch (error) {
      if (error.code !== 'EEXIST') throw error;
      const lockBytes = read(lockName);
      let holder;
      try { holder = JSON.parse(lockBytes?.toString('utf8')); } catch { /* An in-flight or interrupted lock can be empty. */ }
      requireThat(false, 'LOCK_BUSY', '另一写入者占用 Home 日志短锁，先核实持锁运行。', { lock: holder ?? null });
    }
    try { return action(); }
    finally {
      if (read(lockName)?.toString('utf8') === token) filesystem.unlinkSync(lock);
    }
  }

  function replace(name, bytes, expected, code, check) {
    const base = directory();
    requireThat(base, 'UNSAFE_PATH', 'Home 日志目录在更新期间消失。');
    const temporary = path.join(base, `.changelog-${randomUUID()}.tmp`);
    try {
      putFile(temporary, bytes);
      requireThat(sameStamp(documentStamp(read(name)), expected), code, `${name} 已变化，重新读取后再处理。`);
      check?.();
      requireThat(directory() === base, 'UNSAFE_PATH', 'Home 日志目录在更新期间变化。');
      filesystem.renameSync(temporary, path.join(base, name));
    } finally {
      if (directory() === base && info(temporary)?.isFile()) filesystem.unlinkSync(temporary);
    }
  }

  function saveState(state, before, check) {
    validateState(state);
    const bytes = Buffer.from(`${JSON.stringify(state, null, 2)}\n`);
    replace(stateName, bytes, documentStamp(before), 'STATE_CHANGED', check);
    requireThat(sameStamp(documentStamp(read(stateName)), documentStamp(bytes)), 'STATE_CHANGED', 'state.json 写入回读不一致。');
    return bytes;
  }

  function confirm(id, state, stateBytes, project, record) {
    const { pending, ...success } = project;
    const saved = { ...record, savedAt: new Date().toISOString() };
    const ranges = pending.operation === 'revision'
      ? success.ranges.map(range => range.rangeId === saved.rangeId ? saved : range)
      : [...success.ranges, saved];
    const next = { ...success, ranges, lastSuccessfulRangeId: ranges.at(-1).rangeId };
    const hasExpectedDocument = () => requireThat(sameStamp(documentStamp(read(documentName(id))), pending.afterDocument),
      'DOCUMENT_CHANGED', 'Markdown 在最终确认前已变化，保留 pending。');
    saveState({ ...state, projects: { ...state.projects, [id]: next } }, stateBytes, hasExpectedDocument);
    const result = view(id);
    const persisted = result.project?.ranges.find(range => range.rangeId === saved.rangeId);
    requireThat(isDeepStrictEqual(persisted, saved) && !result.project.pending
      && sameStamp(documentStamp(result.document), pending.afterDocument), 'READ_CONFLICT', '成功记录或 Markdown 回读不一致。');
    return persisted;
  }

  function commit(id, expected, record, document, { revision = false } = {}) {
    return withLock(() => {
      const current = view(id);
      requireThat(!current.project?.pending, 'PENDING', '该项目存在待恢复写入，先执行 recover。');
      const prior = current.project?.ranges.find(range => range.rangeId === record.rangeId);
      if (revision && prior && prior.revisionRequest === record.revisionRequest
          && sameStamp(documentStamp(current.document), documentStamp(document))) {
        return { status: 'already-saved', record: prior };
      }
      if (!revision && current.previous?.rangeId === record.rangeId) {
        requireThat(current.document !== null, 'DOCUMENT_MISSING', '成功记录对应的 Markdown 丢失，先恢复正文。');
        return { status: 'already-saved', record: current.previous };
      }
      requireThat(revisionOf(current.project) === expected.projectRevision
        && sameStamp(documentStamp(current.document), expected.document), 'STALE_CANDIDATE', '项目状态或 Markdown 已变化，重读后重新生成。');
      if (revision && prior && prior.firstCommitAt === record.firstCommitAt
          && isDeepStrictEqual(prior.displayDates, record.displayDates) && isDeepStrictEqual(prior.ledger, record.ledger)
          && sameStamp(expected.document, documentStamp(document))) {
        return { status: 'already-saved', record: prior };
      }
      const pending = {
        transactionId: randomUUID(), rangeId: record.rangeId, expectedProjectRevision: expected.projectRevision,
        beforeDocument: expected.document, afterDocument: documentStamp(document), nextRecord: record,
        ...(revision ? { operation: 'revision' } : {}),
      };
      const project = {
        ...(current.project ?? { initialization: record.initialization, ranges: [], lastSuccessfulRangeId: null }), pending,
      };
      const state = { ...current.state, projects: { ...current.state.projects, [id]: project } };
      const intentBytes = saveState(state, current.stateBytes);
      if (!sameStamp(pending.beforeDocument, pending.afterDocument)) {
        replace(documentName(id), document, pending.beforeDocument, 'DOCUMENT_CHANGED');
      }
      requireThat(sameStamp(documentStamp(read(documentName(id))), pending.afterDocument), 'DOCUMENT_CHANGED', 'Markdown 写入回读不一致，保留 pending。');
      return { status: 'saved', record: confirm(id, state, intentBytes, project, record) };
    });
  }

  function recover(id) {
    expectId(id);
    if (!view(id).project?.pending) return { status: 'no-pending' };
    return withLock(() => {
      const { state, stateBytes, project, previous, document } = view(id);
      if (!project?.pending) return { status: 'no-pending' };
      const { pending, ...success } = project;
      const stamp = documentStamp(document);
      if (sameStamp(stamp, pending.afterDocument)) {
        return { status: 'confirmed', record: confirm(id, state, stateBytes, project, pending.nextRecord) };
      }
      requireThat(sameStamp(stamp, pending.beforeDocument), 'RECOVERY_CONFLICT', 'Markdown 与写入前后摘要均不同，保留正文和 pending。');
      const projects = { ...state.projects };
      if (previous) projects[id] = success;
      else delete projects[id];
      saveState({ ...state, projects }, stateBytes, () => requireThat(
        sameStamp(documentStamp(read(documentName(id))), pending.beforeDocument), 'RECOVERY_CONFLICT', 'Markdown 在恢复时发生变化，保留 pending。',
      ));
      return { status: 'cleared', record: previous };
    });
  }

  function list() {
    const base = directory();
    if (base === null) return [];
    return filesystem.readdirSync(base, { withFileTypes: true })
      .filter(entry => entry.isFile() && entry.name.endsWith('.md') && isId(entry.name.slice(0, -3)))
      .map(entry => entry.name.slice(0, -3)).sort();
  }

  return { root, view, commit, recover, list, show: id => read(documentName(id)) };
}
