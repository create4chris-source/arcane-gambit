import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { UciEngine } from './uciEngine';

/** Runs the exact engine build that ships with the app under Node. Tests and scripts only. */
export function startStockfishForNode(): UciEngine {
  const script = fileURLToPath(new URL('../../public/engine/stockfish-19-lite-single.js', import.meta.url));
  // public/engine/package.json marks the script as CommonJS so Node can run it directly.
  const child = spawn(process.execPath, [script], { stdio: ['pipe', 'pipe', 'ignore'] });
  return new UciEngine({
    post: (command) => child.stdin.write(`${command}\n`),
    onLine: (handler) => {
      let buffer = '';
      child.stdout.on('data', (chunk) => {
        buffer += String(chunk);
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';
        for (const line of lines) handler(line.trim());
      });
    },
    terminate: () => child.kill(),
  });
}
