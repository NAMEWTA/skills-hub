import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

export const fps = 25;
export const tick = 1000 / fps;
export const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
export const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';
export function command(tool, args, options = {}) {
  const r = spawnSync(tool, args, {windowsHide:true, encoding:'utf8', ...options});
  if (r.error || r.status !== 0) throw Error(tool + ' 无法执行，请检查路径和输入。' +
    (r.error?.message || String(r.stderr).slice(-1200)));
  return r.stdout;
}

export function probe(file) {
  return JSON.parse(command(ffprobe, ['-v','error','-show_streams','-show_format','-of','json',path.resolve(file)]));
}

function media(dir, name, pattern) {
  if (!pattern.test(name) || path.isAbsolute(name) || /:|(^|[\\/])\.\.([\\/]|$)/.test(name)) throw Error('素材不能越出分镜目录，请使用本地素材副本 ' + name);
  const file = fs.realpathSync(path.resolve(dir,name));
  const rel = path.relative(dir,file);
  if (path.isAbsolute(rel) || rel.split(path.sep)[0] === '..' || !fs.statSync(file).isFile())
    throw Error('素材不能越出分镜目录 ' + name);
  return file;
}

const segmenter = new Intl.Segmenter('zh', {granularity:'word'});
const words = str => Array.from(segmenter.segment(str)).filter(w => w.isWordLike).map(w => w.segment);
function added(text, last) {
  const pool = words(last);
  return words(text).filter(w => {
    const i = pool.indexOf(w);
    if (i < 0) return true;
    pool.splice(i,1);
    return false;
  }).length;
}

function duration(value) {
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 0 || n % tick) throw Error('时间须为非负的 40 毫秒整数倍 ' + value);
  return n;
}

// 只读数据。代码块按纯文本显示，分镜不能注入脚本或远程资源。
export function parseStory(file) {
  const dir = path.dirname(fs.realpathSync(file));
  const doc = {scenes:[]};
  let target = doc, code;
  for (const raw of fs.readFileSync(file,'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (code) {
      if (line === '```') { target.代码 = code.join('\n'); code = null; }
      else code.push(raw);
      continue;
    }
    if (!line) continue;
    if (line.startsWith('# ') && !doc.title && target === doc) {doc.title = line.slice(2); continue;}
    if (line.startsWith('## ')) {
      target = {title:line.slice(3), cues:[]};
      doc.scenes.push(target);
      continue;
    }
    if (target !== doc && /^```[\w+-]*$/.test(line) && !target.代码) {code=[];continue;}
    const [,key,value] = line.match(/^(\S+)\s+(.+)$/) || [];
    if (key === '字幕' && target !== doc) {
      const [,start,text] = value.match(/^(?:(\d+)\s+)?(.+)$/);
      target.cues.push({offset:duration(start || 0), text});
      continue;
    }
    const allowed = target === doc ? ['用途','画幅','配音'] : ['要点','章节','依据','停留','素材','标注','图解','聚焦','旁白','新增词'];
    if (!allowed.includes(key) || Object.hasOwn(target,key)) throw Error('分镜字段无效或重复 ' + line);
    target[key] = value;
  }
  if (code || !doc.title || !doc.scenes.length) throw Error('检查片名、分幕和代码块结束行');
  if (!['宣讲','宣传','教学','汇报','进展'].includes(doc.用途)) throw Error('缺少有效用途');
  if (!['16:9','9:16'].includes(doc.画幅)) throw Error('画幅须为 16:9 或 9:16');
  const progress = doc.用途 === '进展';
  if (progress && doc.scenes.length > 10) throw Error('进展短片最多 10 幕');
  [doc.width,doc.height] = doc.画幅 === '16:9' ? [1920,1080] : [1080,1920];
  if (doc.配音) doc.voice = media(dir, doc.配音, /\.(wav|mp3|m4a|flac|aac)$/i);
  let last = '', now = 0;
  for (const [index,s] of doc.scenes.entries()) {
    const fail = message => {throw Error('第 ' + (index+1) + ' 幕 ' + s.title + '，' + message);};
    if (!s.要点 || !s.依据 || s.cues[0]?.offset !== 0) fail('需有要点、依据与首句字幕');
    if (progress && s.cues.length !== 1) fail('进展短片每幕一条短字幕');
    if ([s.素材,s.图解,s.代码].filter(Boolean).length !== 1) fail('选择一种画面素材、图解或代码');
    if (s.素材) s.image = media(dir, s.素材, /\.(png|jpe?g|webp|svg)$/i);
    if (s.标注) {
      s.pin = s.标注.split(/\s+/).map(Number);
      if (!s.image || s.pin.length !== 2 || s.pin.some(x=>!Number.isFinite(x) || x<0 || x>100))
        fail('标注应为图片内横纵位置的两个百分数');
    }
    if (s.图解) {
      s.nodes = s.图解.split('|').map(t=>t.trim());
      if (s.nodes.length < 2 || s.nodes.length > 5 || s.nodes.some(t=>!t)) fail('图解需要 2 至 5 个相连的节点');
    }
    s.focus = Number(s.聚焦 || 1);
    const count = s.nodes?.length || s.代码?.split('\n').length || 0;
    if (s.聚焦 && (!Number.isInteger(s.focus) || s.focus < 1 || s.focus > count)) fail('聚焦超出范围');
    const text = [s.章节 || doc.title,doc.用途,s.title,s.要点,s.图解,s.代码,...s.cues.map(c=>c.text)].filter(Boolean).join(' ');
    s.words = s.新增词 === undefined ? added(text,last) : Number(s.新增词);
    if (!Number.isSafeInteger(s.words) || s.words < 0 || (progress && !s.words)) fail('请核定新增词数');
    last = text;
    s.transition = index ? 400 : 0;
    s.start = now + s.transition;
    s.hold = duration(s.停留);
    if (s.hold < 1000 || (progress && s.hold * 3 < s.words * 1000)) fail('稳定阅读时间不足，新增词数 ' + s.words);
    now = s.start + s.hold;
    for (const [j,c] of s.cues.entries()) {
      c.start = s.start + c.offset;
      c.end = s.start + (s.cues[j+1]?.offset ?? s.hold);
      if (c.end - c.start < 1000) fail('字幕须顺序排列且每句至少停留 1 秒');
    }
  }
  doc.length = now;
  return doc;
}

export function preflight(story) {
  command(ffmpeg,['-version']);
  command(ffprobe,['-version']);
  if (!story.voice) return;
  const result = probe(story.voice);
  const audio = result.streams.find(s=>s.codec_type === 'audio');
  const ms = Number(audio?.duration || result.format.duration) * 1000;
  if (!audio || !Number.isFinite(ms) || ms > story.length + tick)
    throw Error('检查实际配音时长和音轨，尾句不能截断。当前音频毫秒数 ' + ms);
}

export function subtitles(story) {
  const time = ms => new Date(ms).toISOString().slice(11,23).replace('.',',');
  return story.scenes.flatMap(s=>s.cues).map((cue,i)=>
    (i+1) + '\n' + time(cue.start) + ' --> ' + time(cue.end) + '\n' + cue.text + '\n').join('\n');
}
