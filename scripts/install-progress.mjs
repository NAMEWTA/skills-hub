import { Worker } from 'node:worker_threads';
import stringWidth from 'string-width';
import pc from 'picocolors';

function fit(text, width) {
  if (stringWidth(text) <= width) return text;
  let result = '';
  for (const char of text) {
    if (stringWidth(result + char) >= width) break;
    result += char;
  }
  return result + '…';
}

export function statusLine(event, elapsed, idle, columns) {
  const { phase, item, done, total, retry, delay, code } = event;
  const count = total > 0 && Number.isInteger(done) ? `${done}/${total}` : '';
  const time = `${Math.floor(elapsed / 1000)}秒`;
  const wait = idle >= 5000 ? `已等待${Math.floor(idle / 1000)}秒${idle >= 30000 ? '，仍在等待返回' : ''}` : '';
  const retrying = retry ? `${code ?? ''} ${delay}毫秒后第${retry}次重试` : '';
  const bar = count && columns >= 60 && !wait && !retrying
    ? '█'.repeat(Math.floor(12 * done / total)).padEnd(12, '░') : '';
  const suffix = [count, retrying, wait || time].filter(Boolean).join(' ');
  const room = Math.max(1, columns - stringWidth(suffix) - 2);
  const label = [phase, bar, item].filter(Boolean).join('  ');
  return fit(fit(label, room) + '  ' + suffix, columns);
}

// 主线程按自己的时钟刷新。只用执行线程的事件更新完成量和最后进展时间。
export function displayProgress(phase, output, now = () => performance.now()) {
  const start = now();
  const inline = output.isTTY;
  let event = { phase }, changed = start, last = -Infinity, previous = '', threshold = 0;
  // 只用回车和空格擦除旧内容，Windows 终端不必支持 ANSI 清行。
  let disconnected = false;
  const disconnect = () => { disconnected = true; };
  output.on?.('error', disconnect);
  function send(text) {
    if (disconnected || output.destroyed) return;
    try { output.write(text); }
    catch { disconnect(); }
  }
  function write(line) {
    const padding = ' '.repeat(Math.max(0, stringWidth(previous) - stringWidth(line)));
    send(inline ? '\r' + pc.cyan('│  ') + line + padding : line + '\n');
  }
  function render(force = false) {
    const time = now();
    const idle = time - changed;
    const level = idle >= 30000 ? 2 : idle >= 5000 ? 1 : 0;
    if (output.writableNeedDrain || (!force && (inline ? time - last < 95 : level <= threshold))) return;
    const line = statusLine(event, time - start, idle, Math.max(1, (output.columns || 80) - 4));
    if (line === previous) return;
    write(line);
    previous = line;
    last = time;
    threshold = level;
  }
  render(true);
  const timer = setInterval(render, 100);
  return {
    update(next) {
      const force = Boolean(next.retry) || threshold > 0 ||
        (next.phase !== event.phase && (next.done === undefined || next.done === 0));
      event = next;
      changed = now();
      if (force) render(true);
    },
    stop() {
      clearInterval(timer);
      if (inline) send('\r' + ' '.repeat(stringWidth(previous) + 3) + '\r');
      output.off?.('error', disconnect);
    },
  };
}

export function installSession(project, output, entry = new URL('./install-worker.mjs', import.meta.url)) {
  const cancel = new Int32Array(new SharedArrayBuffer(4));
  const worker = new Worker(entry, { workerData: { project, cancel }, execArgv: [] });
  let active, failure;
  const exited = new Promise(resolve => worker.once('exit', code => {
    failure ??= new Error('安装线程退出，状态码 ' + code);
    active?.reject(failure);
    resolve();
  }));
  worker.on('error', error => { failure = error; });
  worker.on('message', message => {
    if (!active) return;
    if (message.progress) active.progress(message.progress);
    else if (message.error !== undefined) active.reject(new Error(message.error));
    else active.resolve(message.result);
  });
  return {
    async run(request, phase) {
      if (failure) throw failure;
      const view = output && displayProgress(phase, output);
      const interrupt = () => {
        Atomics.store(cancel, 0, 1);
        view?.update({ phase: '已请求取消，等待安全收尾' });
      };
      process.on('SIGINT', interrupt);
      try {
        const result = await new Promise((resolve, reject) => {
          active = { resolve, reject, progress: event => view?.update(event) };
          worker.postMessage(request);
        });
        if (request.task !== 'run' && Atomics.load(cancel, 0)) throw new Error('已取消，未修改文件。');
        return result;
      } catch (error) {
        if (request.task !== 'run' || request.command.includes('--dry-run')) throw error;
        throw new Error(`安装结果未确认，请检查项目中的安装锁和 temp/skills-hub/backups/，保留备份。\n${error.message}`);
      } finally {
        active = undefined;
        process.off('SIGINT', interrupt);
        view?.stop();
      }
    },
    async close() {
      worker.postMessage({ task: 'close' });
      await exited;
    },
  };
}
