import fs from 'node:fs';
import path from 'node:path';
import {command,ffmpeg,fps,parseStory,preflight,probe,tick} from './story.mjs';
import {withStage} from './stage.mjs';

// 对照原始排版逐帧计算误差，分开比较字幕区与主体。转场不计入阅读。
function verifyFrame(actual, expected, split) {
  let area = 0, caption = 0, large = 0;
  for (let i=0;i<expected.length;i++) {
    const d = Math.abs(actual[i]-expected[i]);
    if (i<split) area += d;
    else caption += d;
    if (d>38) large++;
  }
  return area/split < 6 && caption/(expected.length-split) < 6 && large/expected.length < 0.003;
}

async function main() {
  const [input,output,frames] = process.argv.slice(2);
  if (!input || !output) throw Error('用法 node verify.mjs 分镜.md 成片.mp4 [新建抽帧目录]');
  const story = parseStory(input);
  preflight(story);
  const file = path.resolve(output);
  const result = probe(file);
  const video = result.streams.find(s=>s.codec_type==='video');
  const audio = result.streams.find(s=>s.codec_type==='audio');
  if (!video || video.width!==story.width || video.height!==story.height ||
      video.codec_name!=='h264' || Number(video.nb_frames)!==story.length/tick ||
      video.avg_frame_rate !== fps+'/1' || Math.abs(Number(video.duration)*1000-story.length)>tick)
    throw Error('视频流、画幅、解码帧数或时长与分镜不符');
  if (Boolean(audio)!==Boolean(story.voice)) throw Error('音轨与分镜不符');
  if (audio) {
    const src = probe(story.voice);
    const seconds = Number(src.streams.find(s=>s.codec_type==='audio').duration || src.format.duration);
    if (!Number.isFinite(Number(audio.duration)) || Math.abs(Number(audio.duration)-seconds)>0.12)
      throw Error('音轨与原录音时长不符，核查尾音');
    command(ffmpeg,['-v','error','-xerror','-i',file,'-map','0:a:0','-f','null','-']);
  }
  const [w,h] = story.width > story.height ? [160,90] : [90,160];
  const bytes = w*h*3;
  const scale = ['-vf','scale='+w+':'+h+':flags=area','-pix_fmt','rgb24','-f','rawvideo','pipe:1'];
  if (frames) fs.mkdirSync(frames);
  let n=0;
  await withStage(story,async ({scene,cue,index,capture,transition})=>{
    const expected = command(ffmpeg,['-v','error','-i','pipe:0',...scale],{input:await capture(),encoding:null});
    if (expected.length!==bytes) throw Error('无法创建单帧对照');
    let stable = 0;
    const from = cue.start-transition;
    // 按十秒分块解码，长讲解也无需把全片装入内存。
    for (let t=from;t<cue.end;t+=10000) {
      const limit = Math.min(cue.end-t,10000)/tick;
      const actual = command(ffmpeg,['-v','error','-xerror','-ss',String(t/1000),'-i',file,
        '-frames:v',String(limit),'-vsync','0',...scale],{encoding:null,maxBuffer:bytes*(limit+1)});
      if (actual.length!==limit*bytes) throw Error('解码丢帧，毫秒位置 '+t);
      for (let j=0;j<limit;j++) {
        const pos = t+j*tick;
        if (pos<cue.start) continue;
        if (!verifyFrame(actual.subarray(j*bytes,(j+1)*bytes),expected,Math.floor(h*0.85)*w*3))
          throw Error('第 '+(index+1)+' 幕画面或字幕不匹配，毫秒位置 '+pos);
        stable+=tick;
      }
    }
    if (story.用途==='进展' && stable*3<scene.words*1000) throw Error('实测阅读时间不足');
    console.log(++n,scene.title,'字幕',cue.text,'起止',cue.start,cue.end,'稳定',stable,'毫秒，本幕新增词',scene.words);
    if (frames) {
      const save = (ms,label) => command(ffmpeg,['-v','error','-ss',String(ms/1000),'-i',file,
        '-frames:v','1',path.resolve(frames,String(n).padStart(3,'0')+'-'+label+'.png')]);
      save(cue.start,'stable');
      if (transition) save(cue.start-transition/2,'transition');
      if (cue.end===story.length) save(cue.end-tick,'last');
    }
  });
  console.log('媒体和稳定区间检查通过。请另行观看画面、转场、字幕并听核有声音轨。');
}

main().catch(e=>{console.error(e.message);process.exitCode=1;});
