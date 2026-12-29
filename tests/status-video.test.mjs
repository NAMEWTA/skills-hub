import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import {test} from 'node:test';
import {temporary,write} from './helpers.mjs';
import {parseStory,subtitles} from '../skills/offices/offices-status-video/scripts/story.mjs';

function read(t, text) {
  const f = path.join(temporary(t),'分镜.md');
  fs.writeFileSync(f,text);
  return parseStory(f);
}
const page = '\n## 对比\n要点 实际结果\n图解 之前 | 之后\n字幕 测量范围已标出\n依据 本地样例\n新增词 12\n停留 4000\n';
const short = '# 测量\n用途 进展\n画幅 16:9\n';

test('稳定区间不含入场，字幕与时间轴使用同一时钟', t=>{
  const story = read(t,short+page+page);
  assert.equal(story.length,8400);
  assert.deepEqual(story.scenes.map(s=>s.start),[0,4400]);
  assert.match(subtitles(story),/00:00:04,400 --> 00:00:08,400/);
  assert.throws(()=>read(t,short+page+page.replace('4000','3960')),/阅读时间不足/);
  assert.throws(()=>read(t,short+page.repeat(11)),/最多 10 幕/);
  assert.equal(read(t,short.replace('进展','教学')+page.repeat(11)).scenes.length,11);
});

test('显式时间按幕内偏移计算，错误字幕或聚焦被拒绝',t=>{
  const story = short.replace('进展','教学').replace('16:9','9:16')+page.replace('字幕 测量范围已标出','字幕 0 问题\n字幕 2000 答案');
  const parsed=read(t,story);
  assert.equal(parsed.width,1080);
  assert.equal(parsed.scenes[0].cues[1].end,4000);
  assert.throws(()=>read(t,story.replace('2000','400')),/字幕须顺序/);
  assert.throws(()=>read(t,story.replace('2000','2001')),/40 毫秒/);
  assert.throws(()=>read(t,story+'聚焦 3\n'),/聚焦超出/);
  assert.throws(()=>read(t,short+page+'字幕 2520 答案\n'),/一条短字幕/);
});

test('分镜不加载远程地址、目录外文件或执行代码块',t=>{
  const root=temporary(t);
  const file=path.join(root,'素材','片.md');
  write(path.join(root,'外部.png'),'abc');
  write(file,short+page.replace('图解 之前 | 之后','素材 ../外部.png'));
  assert.throws(()=>parseStory(file),/不能越出/);
  assert.throws(()=>read(t,short+page.replace('图解 之前 | 之后','素材 https://example.invalid/图.png')),/ENOENT|素材/);
  const script = 'throw Error("仅展示")';
  const code = page.replace('图解 之前 | 之后','```js\n'+script+'\n```');
  assert.equal(read(t,short+code).scenes[0].代码,script);
});

test('随包样例包含三幕与可导出的末句',()=>{
  const story=parseStory(new URL('../skills/offices/offices-status-video/assets/storyboard.md',import.meta.url));
  assert.equal(story.scenes.length,3);
  assert.match(subtitles(story),/00:00:24,400\n就会向地面落下。/);
});
