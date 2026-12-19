import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { materialTree, materialBlobs } from '../scripts/materials-manifest.mjs';

function fixture(bytes, algorithm = 'sha1') {
  const size = bytes.length;
  const blob = createHash(algorithm).update(`blob ${size}\0`).update(bytes).digest('hex');
  const wire = Buffer.concat([Buffer.from(`${blob} blob ${size}\n`), bytes, Buffer.from('\n')]);
  return { blob, size, bytes, wire };
}

test('one batch reads ten objects including empty, binary and repeated blobs in tree order', () => {
  const empty = fixture(Buffer.alloc(0));
  const binary = fixture(Buffer.from([0, 10, 13, 255]));
  const objects = Array.from({ length: 10 }, (_, i) => i % 2 ? empty : binary);
  const tree = materialTree(Buffer.from(objects.map(({ blob, size }, i) =>
    `100755 blob ${blob}       ${size}\t中文 文件 ${i}\0`).join('')));
  let calls = 0;
  const results = [...materialBlobs(tree, input => {
    calls++;
    assert.equal(input, objects.map(o => o.blob + '\n').join(''));
    return Buffer.concat(objects.map(o => o.wire));
  })];
  assert.equal(calls, 1);
  for (const [i, result] of results.entries()) {
    assert.equal(result.mode, '100755');
    assert.equal(result.path, `中文 文件 ${i}`);
    assert.ok(result.bytes.equals(objects[i].bytes));
  }
  assert.deepEqual([...materialBlobs(materialTree(Buffer.alloc(0)), () => assert.fail())], []);
});

test('oversized blobs get a separate batch and support SHA-256 trees', () => {
  const a = fixture(Buffer.from('hello'), 'sha256');
  const b = fixture(Buffer.alloc(8 * 1024 * 1024 + 1), 'sha256');
  const order = [a, a, b, a];
  const tree = materialTree(Buffer.from(order.map(({ blob, size }, i) =>
    `100644 blob ${blob} ${size}\t${i}\0`).join('')));
  let calls = 0;
  const results = [...materialBlobs(tree, () => [Buffer.concat([a.wire, a.wire]), b.wire, a.wire][calls++])];
  assert.equal(calls, 3);
  assert.equal(results.length, 4);
  assert.ok(results[2].bytes.equals(b.bytes));
});

test('malformed trees, missing blobs, altered bytes and broken batch framing fail closed', () => {
  const { blob, wire } = fixture(Buffer.from('test'));
  const row = `100644 blob ${blob} 4\tname`;
  for (const invalid of [row, row.replace('100644', '120000') + '\0', row.replace(' 4', ' -') + '\0']) {
    assert.throws(() => materialTree(Buffer.from(invalid)), /Git/);
  }
  const tree = materialTree(Buffer.from(row + '\0'));
  for (const data of [
    `${blob} missing\n`, wire.subarray(0, -1), wire.subarray(0, -3), wire + '\n',
    wire.toString().replace('blob', 'tree'), wire.toString().replace('test', 'fake'),
    wire.toString().replace(blob, '0'.repeat(40)), `${blob} blob 3\ntes\n`
  ]) assert.throws(() => [...materialBlobs(tree, () => Buffer.from(data))], /Git blob/);
});
