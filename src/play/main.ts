import { bots as registry } from '../../bots';
import { DEFAULT_MAP, maps } from '../maps';
import type { Action, Bot } from '../contract';
import { canvasSize, drawFrame } from '../render/draw';
import type { Frame } from '../render/frames';
import { tankColor } from '../render/theme';
import { createSession, type Session } from './session';

/**
 * Real-time play: the engine ticks every TICK_MS and reads whatever you are pressing at that moment.
 * Query string: ?bots=hunter,hunter,hunter,hunter&you=0&seed=1&turns=2000&map=arena-30
 */

const TICK_MS = 220;
const HUMAN_NAME = 'you'; // hunters go after the tank with this name

/** Keys that fire an action once per press. Holding them does nothing more. */
const TAP_KEYS: Record<string, Action> = {
  ArrowLeft: { type: 'turn', dir: 'left' },
  a: { type: 'turn', dir: 'left' },
  ArrowRight: { type: 'turn', dir: 'right' },
  d: { type: 'turn', dir: 'right' },
};
/** Keys that act on every tick while held. Fire wins over move. */
const HOLD_KEYS: Record<string, Action> = {
  ' ': { type: 'fire' },
  ArrowUp: { type: 'move' },
  w: { type: 'move' },
};

const params = new URLSearchParams(location.search);
const names = (params.get('bots') ?? 'hunter,hunter,hunter,hunter').split(',');
const youIndex = Number(params.get('you') ?? 0);
const seed = Number(params.get('seed') ?? Date.now() % 100000);
const maxTurns = Number(params.get('turns') ?? 3000);
const map = maps[params.get('map') ?? DEFAULT_MAP];
if (!map) throw new Error(`Unknown map. Available: ${Object.keys(maps).join(', ')}`);

const lineup: Bot[] = names.map((name, index) => {
  if (index === youIndex) return { name: HUMAN_NAME, act: () => ({ type: 'wait' }) };
  const bot = registry[name];
  if (!bot) throw new Error(`Unknown bot "${name}"`);
  return bot;
});

const canvas = document.getElementById('arena') as HTMLCanvasElement;
const status = document.getElementById('status') as HTMLDivElement;
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('Canvas 2D is not available');

let session: Session = createSession(lineup, youIndex, seed, maxTurns, map);
const size = canvasSize(session.state.map);
canvas.width = size.width;
canvas.height = size.height;

const held: string[] = []; // in press order
const taps: Action[] = [];

function normalize(key: string): string {
  return key.length === 1 ? key.toLowerCase() : key;
}

function nextAction(): Action {
  const tap = taps.shift();
  if (tap) return tap;
  const fire = held.find((key) => HOLD_KEYS[key]?.type === 'fire');
  const any = fire ?? held.find((key) => HOLD_KEYS[key]);
  return (any && HOLD_KEYS[any]) || { type: 'wait' };
}

function frameOf(current: Session): Frame {
  const ended = current.events.find((e) => e.type === 'GameEnded');
  return {
    turn: current.state.turn,
    tanks: current.state.tanks,
    projectiles: current.state.projectiles,
    events: current.events,
    result: ended?.type === 'GameEnded' ? { winnerId: ended.winnerId, reason: ended.reason } : null,
  };
}

let previous: Frame | undefined;
let lastTickAt = performance.now();

/** Draws the current state, sliding from the previous tick so motion looks smooth. */
function paint(): void {
  const t = Math.min((performance.now() - lastTickAt) / TICK_MS, 1);
  drawFrame(ctx as CanvasRenderingContext2D, session.state.map, frameOf(session), previous, t);
}

function show(): void {
  paint();
  const me = session.state.tanks[youIndex];
  const color = tankColor(youIndex);
  const hint = '↑/W move · ←/→ (A/D) turn · Space fire · R restart';
  let message = hint;
  if (me && me.hp <= 0) message = 'You were destroyed — press R to restart';
  else if (session.state.over) message = 'You win! Press R to restart';
  status.innerHTML = `<span style="color:${color}">■</span> You: ${'♥'.repeat(Math.max(me?.hp ?? 0, 0))} · ${message}`;
}

function finished(): boolean {
  const me = session.state.tanks[youIndex];
  return session.state.over || (me?.hp ?? 0) <= 0;
}

function restart(): void {
  session = createSession(lineup, youIndex, seed, maxTurns, map);
  previous = undefined;
  taps.length = 0;
  show();
}

window.addEventListener('keydown', (event) => {
  const key = normalize(event.key);
  if (key === 'r') return restart();
  if (!TAP_KEYS[key] && !HOLD_KEYS[key]) return;
  event.preventDefault();
  if (event.repeat) return;
  const tap = TAP_KEYS[key];
  if (tap && taps.length < 2) taps.push(tap);
  if (HOLD_KEYS[key] && !held.includes(key)) held.push(key);
});

window.addEventListener('keyup', (event) => {
  const index = held.indexOf(normalize(event.key));
  if (index >= 0) held.splice(index, 1);
});

window.addEventListener('blur', () => (held.length = 0));

window.setInterval(() => {
  if (finished()) return;
  previous = frameOf(session);
  session.play(nextAction());
  lastTickAt = performance.now();
  show();
}, TICK_MS);

function animate(): void {
  paint();
  requestAnimationFrame(animate);
}

show();
animate();
