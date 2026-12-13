import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { expectId, isId, requireThat, revisionOf, validateProjectFile } from './contract.mjs';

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

  function directory(create = false, segments = ['.agents', 'skills-hub', 'home', 'website', 'changelogs']) {
    requireThat(regularDirectory(info(requested)) && filesystem.realpathSync.native(requested) === root,
      'UNSAFE_HOME', 'Home 根在操作期间发生变化。');
    let current = root;
    for (const segment of segments) {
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

  function projectName(id) {
    expectId(id);
    return id + '.json';
  }

  function read(name, segments) {
    const base = directory(false, segments);
    if (base === null) return null;
    const target = path.join(base, name);
    const entry = info(target);
    if (!entry) return null;
    requireThat(entry.isFile() && !entry.isSymbolicLink(), 'UNSAFE_PATH', name + ' 必须是同仓普通文件。');
    const fd = filesystem.openSync(target, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0));
    try {
      const opened = filesystem.fstatSync(fd);
      requireThat(opened.isFile() && sameFile(opened, entry), 'UNSAFE_PATH', name + ' 已被替换。');
      const bytes = filesystem.readFileSync(fd);
      const current = directory(false, segments) === base && info(target);
      requireThat(current?.isFile() && sameFile(current, opened),
        'READ_CONFLICT', name + ' 在读取期间发生变化。');
      return bytes;
    } finally { filesystem.closeSync(fd); }
  }

  function view(id) {
    const name = projectName(id);
    const bytes = read(name);
    if (bytes === null) return { project: null, previous: null, bytes };
    let data;
    try { data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)); }
    catch { requireThat(false, 'PROJECT_FORMAT', name + ' 无法解析，保留原件。'); }
    const project = validateProjectFile(data, id);
    return { project, previous: project.ranges.at(-1), bytes };
  }

  function putFile(target, bytes) {
    const fd = filesystem.openSync(target, 'wx', 0o600);
    try {
      filesystem.writeFileSync(fd, bytes);
      filesystem.fsyncSync(fd);
    } finally { filesystem.closeSync(fd); }
  }

  function withLock(id, action) {
    expectId(id);
    const base = directory(true);
    const lockName = '.' + id + '.lock';
    const lock = path.join(base, lockName);
    const token = JSON.stringify({ pid: process.pid, host: os.hostname(), startedAt: new Date().toISOString(), token: randomUUID() });
    const stagedLock = path.join(base, '.' + id + '-lock-' + randomUUID() + '.tmp');
    try {
      putFile(stagedLock, token);
      requireThat(directory() === base, 'UNSAFE_PATH', 'Home 日志目录在加锁期间变化。');
      filesystem.linkSync(stagedLock, lock);
    }
    catch (error) {
      if (error.code !== 'EEXIST') throw error;
      const lockBytes = read(lockName);
      let holder;
      try { holder = JSON.parse(lockBytes?.toString('utf8')); } catch { /* A writer may still be writing the lock. */ }
      requireThat(false, 'LOCK_BUSY', '另一写入者占用此项目的短锁，先核实持锁运行。', { lock: holder ?? null });
    }
    finally {
      if (directory() === base && info(stagedLock)?.isFile()) filesystem.unlinkSync(stagedLock);
    }
    try { return action(); }
    finally {
      if (read(lockName)?.toString('utf8') === token) filesystem.unlinkSync(lock);
    }
  }

  function save(id, project, before, segments) {
    const name = projectName(id);
    if (segments === undefined) validateProjectFile(project, id);
    const bytes = Buffer.from(JSON.stringify(project, null, 2) + '\n');
    const base = directory(segments !== undefined, segments);
    requireThat(base, 'UNSAFE_PATH', 'Home 日志目录在更新期间消失。');
    const directoryInfo = info(base);
    const temporary = path.join(base, '.' + id + '-' + randomUUID() + '.tmp');
    const target = path.join(base, name);
    const sameDirectory = () => {
      const current = directory(false, segments) === base && info(base);
      return current && sameFile(current, directoryInfo);
    };
    try {
      putFile(temporary, bytes);
      requireThat(isDeepStrictEqual(read(name, segments), before), 'STALE_CANDIDATE', name + ' 已变化，重新读取后再处理。');
      requireThat(sameDirectory(), 'UNSAFE_PATH', 'Home 日志目录在更新期间变化。');
      if (before === null) {
        // Publishing a hard link to the flushed file cannot overwrite an existing destination.
        try { filesystem.linkSync(temporary, target); }
        catch (error) {
          if (error.code !== 'EEXIST') throw error;
          requireThat(false, 'STALE_CANDIDATE', name + ' 已由另一写入者创建。');
        }
      } else filesystem.renameSync(temporary, target);
      requireThat(isDeepStrictEqual(read(name, segments), bytes), 'READ_CONFLICT', name + ' 写入回读不一致。');
    } finally {
      if (sameDirectory() && info(temporary)?.isFile()) filesystem.unlinkSync(temporary);
    }
  }

  function createProject(project) {
    const id = project?.repoId;
    validateProjectFile(project, id);
    return withLock(id, () => {
      const current = view(id);
      if (current.project !== null) {
        requireThat(isDeepStrictEqual(current.project, project), 'PROJECT_EXISTS', '此项目已有内容，保留当前 JSON。');
        return { status: 'already-saved', project: current.project };
      }
      save(id, project, null);
      return { status: 'saved', project };
    });
  }

  function commit(id, expected, record, { revision = false, displayName } = {}) {
    return withLock(id, () => {
      const current = view(id);
      const prior = current.project?.ranges.find(range => range.rangeId === record.rangeId);
      if (!revision && prior) return { status: 'already-saved', record: prior };
      if (revision && prior?.revisionRequest && prior.revisionRequest === record.revisionRequest
          && isDeepStrictEqual(prior.ledger, record.ledger)) return { status: 'already-saved', record: prior };
      requireThat(revisionOf(current.project) === expected.projectRevision,
        'STALE_CANDIDATE', '项目 JSON 已变化，重读后重新生成。');
      if (revision) requireThat(prior, 'RANGE_NOT_FOUND', '项目中没有该成功区间。');
      const saved = { ...record, savedAt: new Date().toISOString() };
      const project = current.project ?? {
        schemaVersion: 1, repoId: id, initialization: record.initialization, ranges: [],
        ...(displayName === undefined ? {} : { displayName }),
      };
      const ranges = revision ? project.ranges.map(range => range.rangeId === saved.rangeId ? saved : range)
        : [...project.ranges, saved];
      save(id, { ...project, ranges, lastSuccessfulRangeId: ranges.at(-1).rangeId }, current.bytes);
      return { status: 'saved', record: saved };
    });
  }

  function recover(id) {
    expectId(id);
    const { project, previous } = view(id);
    const lock = read('.' + id + '.lock');
    return { status: project === null ? 'missing' : 'no-pending',
      ...(previous ? { record: previous } : {}), ...(lock ? { lockPresent: true } : {}) };
  }

  function list() {
    const base = directory();
    if (base === null) return [];
    return filesystem.readdirSync(base, { withFileTypes: true })
      .filter(entry => entry.isFile() && entry.name.endsWith('.json') && isId(entry.name.slice(0, -5)))
      .map(entry => entry.name.slice(0, -5)).sort();
  }

  function resolveId(query) {
    const tracked = list();
    if (tracked.includes(query)) return query;
    const bytes = read('repos.json', ['.agents', 'skills-hub', 'home']);
    const registry = bytes ? JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes)) : {repos:[]};
    requireThat(Array.isArray(registry.repos), 'INVALID_REGISTRY', 'repos.json 缺少项目登记数组。');
    const registered = new Map(registry.repos.map(repo => [repo.id, repo]));
    if (registered.has(query)) return query;
    const names = new Map(Object.entries(registry.projectNames ?? {}));
    const knownIds = new Set([...tracked, ...registered.keys()]);
    const unchecked = [query, ...[...names].filter(([, name]) => name === query).map(([id]) => id)]
      .filter(id => isId(id) && !knownIds.has(id));
    if (unchecked.length) {
      const config = read('site.config.json', ['.agents', 'skills-hub', 'home', 'website']);
      const bindings = config && JSON.parse(config).overrides;
      for (const id of unchecked) if (registered.has(bindings?.[id]?.submoduleOf)) knownIds.add(id);
      if (knownIds.has(query)) return query;
    }
    const matches = [...knownIds].filter(id => names.get(id) === query || registered.get(id)?.aliases?.includes(query));
    requireThat(matches.length <= 1, 'AMBIGUOUS_PROJECT', '项目名称重名，请使用准确 ID：' + matches.join('、'));
    if (matches.length) return matches[0];
    requireThat(isId(query), 'PROJECT_MISSING', '未找到该名称对应的项目。');
    return query;
  }

  const website = ['.agents', 'skills-hub', 'home', 'website'];
  const contributions = [...website, 'contributions'];
  function activityInputs(id) {
    return { before: read(projectName(id), contributions), config: read('site.config.json', website), log: view(id) };
  }
  function saveActivity(id, data, expected) {
    return withLock(id, () => {
      const current = activityInputs(id);
      requireThat(isDeepStrictEqual(current.config, expected.config) && isDeepStrictEqual(current.log.bytes, expected.log.bytes),
        'STALE_CANDIDATE', '网站设置或日志已变化，重新采集贡献。');
      save(id, data, expected.before, contributions);
    });
  }
  return { root, view, commit, createProject, recover, list, resolveId, activityInputs, saveActivity, show: id => view(id).bytes };
}
