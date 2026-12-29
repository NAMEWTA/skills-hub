import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {ffmpeg, fps, parseStory, preflight, subtitles, tick} from './story.mjs';
import {withStage} from './stage.mjs';

async function main() {
  const [input,output] = process.argv.slice(2);
  if (!input || !output || !(/\.mp4$/i.test(output) || output === '--check'))
    throw Error('用法 node render.mjs 分镜.md 成片.mp4 或 node render.mjs 分镜.md --check');
  const story = parseStory(input);
  preflight(story);
  const info = story.scenes.length+' 幕，'+story.width+'×'+story.height+'，'+story.length/1000+' 秒';
  if (output === '--check') {
    await withStage(story, async ({scene,index})=>console.log(index+1,scene.title,scene.words+' 新增词'));
    console.log('通过制作前检查，'+info+'。尚未渲染。');
    return;
  }
  const dest = path.resolve(output), srt = dest.slice(0,-4)+'.srt';
  if (fs.existsSync(dest) || fs.existsSync(srt)) throw Error('成片或字幕已存在，请使用新文件名');
  const dir = fs.mkdtempSync(path.join(path.dirname(dest),'.render-'));
  const temp = path.join(dir,'video.mp4');
  const args = ['-v','error','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0'];
  if (story.voice) args.push('-i',story.voice,'-map','0:v:0','-map','1:a:0','-c:a','aac','-b:a','192k');
  args.push('-c:v','libx264','-threads','4','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',temp);
  const child = spawn(ffmpeg,args,{windowsHide:true,stdio:['pipe','ignore','inherit']});
  const closed = once(child,'close');
  let failure;
  child.stdin.on('error',error=>{failure=error;});
  const send = async bytes=>{
    if (failure || child.stdin.destroyed) throw failure || Error('编码器已退出');
    if (!child.stdin.write(bytes)) await once(child.stdin,'drain');
  };
  try {
    await withStage(story,async ({intro,capture,cue})=>{
      for await (const frame of intro()) await send(frame);
      const still = await capture();
      for (let t=cue.start;t<cue.end;t+=tick) await send(still);
    });
    child.stdin.end();
    const [code] = await closed;
    if (code !== 0 || failure) throw failure || Error('视频编码失败 '+code);
    fs.copyFileSync(temp,dest,fs.constants.COPYFILE_EXCL);
    fs.writeFileSync(srt,subtitles(story),{flag:'wx'});
    console.log(info+'。请运行 verify.mjs 并播放确认。',dest,srt);
  } finally {
    child.stdin.destroy();
    if (child.exitCode === null) child.kill();
    await closed;
    fs.rmSync(temp,{force:true});
    fs.rmdirSync(dir);
  }
}

main().catch(e=>{console.error(e.message);process.exitCode=1;});
