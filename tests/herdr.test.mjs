import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => fs.readFileSync(path.resolve(root, name), 'utf8');
const guide = read('docs/usage/herdr-coordination.md');

for (const [kind, key, address] of [
  ['herdr', 'pane_id', 'pane:7'],
  ['herdr-core', 'terminal_address', 'build/t7'],
]) {
  test(`${kind} uses its own dispatch identity and resolves the published attachment URI`, t => {
    const folder = 'skills/tools/tools-' + kind;
    const historical = kind === 'herdr';
    const asset = name => read(folder + '/assets/' + name);
    const record = '.agents/skills-hub/tools/' + kind;
    const runtime = 'temp/skills-hub/tools/' + kind;
    if (historical) assert.ok(!fs.existsSync(path.join(root, folder)));
    else {
      const skill = read(folder + '/SKILL.md');
      assert.ok(skill.includes(record + '/YYYY-MM-DD-topic_name/'));
      assert.ok(asset('topic.md').includes(record + '/'));
      assert.ok(asset('task.md').includes(runtime + '/'));
      assert.ok(asset('report.md').includes(key));
    }
    assert.ok(!fs.existsSync(path.join(root, 'skills/system/system-' + kind)));

    const project = fs.mkdtempSync(path.join(os.tmpdir(), 'hub herdr-'));
    t.after(() => fs.rmSync(project, { recursive: true, force: true }));
    const topic = '2026-12-14-review';
    const directory = encodeURIComponent(address);
    const shared = path.join(project, record, topic);
    const worker = path.join(shared, directory);
    const receipt = path.join(worker, 'report01.md');
    const file = path.join(project, runtime, topic, directory, 'task01', 'run-01', 'install log.txt');
    fs.mkdirSync(worker, { recursive: true });
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const header = historical ? 'pane_id\ttask\tstatus' : asset('manifest.tsv').trimEnd();
    assert.equal(header, key + '\ttask\tstatus');
    const manifest = path.join(shared, 'manifest.tsv');
    fs.writeFileSync(manifest, header + '\n' + address + '\ttask01.md\tactive\n');
    const [, row] = read(manifest).trimEnd().split('\n');
    assert.deepEqual(row.split('\t'), [address, 'task01.md', 'active']);
    const identity = [shared, address, 'task01.md'].join('\n');
    fs.writeFileSync(path.join(worker, 'task01.md'), identity);
    const example = guide.split('`').find(uri => uri.startsWith('../') && uri.includes(runtime + '/'));
    assert.ok(example, 'the guide must supply a concrete URI for this protocol');
    fs.writeFileSync(receipt, identity + '\n[附件](' + example + ')', { flag: 'wx' });
    const [recorded, link] = read(receipt).split('\n[附件]');
    assert.equal(recorded, read(path.join(worker, 'task01.md')));
    const target = fileURLToPath(new URL(link.slice(1, -1), pathToFileURL(receipt)));
    assert.equal(target, file);
    assert.throws(() => read(target), { code: 'ENOENT' });
    fs.writeFileSync(file, address);
    assert.equal(read(target), address);
    assert.throws(() => fs.writeFileSync(receipt, 'retry', { flag: 'wx' }), { code: 'EEXIST' });
  });
}
