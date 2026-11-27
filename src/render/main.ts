import type { Replay } from '../contract';
import exampleReplay from '../../replays/example.json';
import { canvasSize, drawFrame } from './draw';
import { buildFrames, type Frame } from './frames';
import { theme } from './theme';

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Missing #${id}`);
  return found as T;
}

const canvas = element<HTMLCanvasElement>('arena');
const playButton = element<HTMLButtonElement>('play');
const scrub = element<HTMLInputElement>('scrub');
const speedSelect = element<HTMLSelectElement>('speed');
const status = element<HTMLDivElement>('status');
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('Canvas 2D is not available');

let replay = exampleReplay as unknown as Replay;
let frames: Frame[] = [];
let index = 0;
let timer: number | undefined;

/** Set while sliding from one frame to the next during playback. */
let slide: { from: Frame; startedAt: number } | undefined;

function paint(): void {
  const frame = frames[index];
  if (!frame) return;
  const t = slide ? Math.min((performance.now() - slide.startedAt) / stepDuration(), 1) : 1;
  drawFrame(ctx as CanvasRenderingContext2D, replay.map, frame, slide?.from, t);
}

function stepDuration(): number {
  return theme.turnDurationMs / Number(speedSelect.value);
}

function show(): void {
  paint();
  const frame = frames[index];
  if (!frame) return;
  scrub.value = String(index);
  const errors = frame.events.filter((e) => e.type === 'BotErrored').length;
  status.textContent = `seed ${replay.seed} · turn ${frame.turn}/${frames.length - 1}${errors ? ` · ${errors} bot error(s)` : ''}`;
}

function go(next: number, animated = false): void {
  slide = animated && frames[index] ? { from: frames[index] as Frame, startedAt: performance.now() } : undefined;
  index = Math.min(Math.max(next, 0), frames.length - 1);
  if (index === frames.length - 1) pause();
  show();
}

function tick(): void {
  if (index >= frames.length - 1) return pause();
  go(index + 1, true);
  if (timer !== undefined) timer = window.setTimeout(tick, stepDuration());
}

function play(): void {
  if (index >= frames.length - 1) index = 0;
  playButton.textContent = 'Pause';
  timer = window.setTimeout(tick, 0);
}

function pause(): void {
  window.clearTimeout(timer);
  timer = undefined;
  playButton.textContent = 'Play';
}

function load(next: Replay): void {
  pause();
  replay = next;
  frames = buildFrames(replay);
  const size = canvasSize(replay.map);
  canvas.width = size.width;
  canvas.height = size.height;
  scrub.max = String(frames.length - 1);
  index = 0;
  show();
}

playButton.onclick = () => (timer === undefined ? play() : pause());
element('next').onclick = () => (pause(), go(index + 1));
element('prev').onclick = () => (pause(), go(index - 1));
element('restart').onclick = () => (pause(), go(0));
scrub.oninput = () => (pause(), go(Number(scrub.value)));
element<HTMLInputElement>('file').onchange = async (event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (file) load(JSON.parse(await file.text()) as Replay);
};

function animate(): void {
  if (slide) paint();
  requestAnimationFrame(animate);
}

load(replay);
animate();
