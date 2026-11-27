import { bots as registry } from '../../bots';
import type { Action, Bot } from '../contract';
import { canvasSize, drawFrame } from '../render/draw';
import type { Frame } from '../render/frames';
import { tankColor } from '../render/theme';
import { createSession, type Session } from './session';

/**
 * Live play: you drive one tank, the rest are bots.
 * Query string: ?bots=hunter,hunter,hunter,hunter&you=0&seed=1&turns=200
 */

const KEYS: Record<string, Action> = {
  ArrowUp: { type: 'move' },
  w: { type: 'move' },
  ArrowLeft: { type: 'turn', dir: 'left' },
  a: { type: 'turn', dir: 'left' },
  ArrowRight: { type: 'turn', dir: 'right' },
  d: { type: 'turn', dir: 'right' },
  ' ': { type: 'wait' },
  ArrowDown: { type: 'wait' },
  s: { type: 'wait' },
};

const params = new URLSearchParams(location.search);
const names = (params.get('bots') ?? 'hunter,hunter,hunter,hunter').split(',');
const youIndex = Number(params.get('you') ?? 0);
const seed = Number(params.get('seed') ?? Date.now() % 100000);
const maxTurns = Number(params.get('turns') ?? 200);

const lineup: Bot[] = names.map((name, index) => {
  if (index === youIndex) return { name: 'you', act: () => ({ type: 'wait' }) };
  const bot = registry[name];
  if (!bot) throw new Error(`Unknown bot "${name}"`);
  return bot;
});

const canvas = document.getElementById('arena') as HTMLCanvasElement;
const status = document.getElementById('status') as HTMLDivElement;
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('Canvas 2D is not available');

let session: Session = createSession(lineup, youIndex, seed, maxTurns);
const size = canvasSize(session.state.map);
canvas.width = size.width;
canvas.height = size.height;

function frameOf(current: Session): Frame {
  const ended = current.events.find((e) => e.type === 'GameEnded');
  return {
    turn: current.state.turn,
    tanks: current.state.tanks,
    events: current.events,
    result: ended?.type === 'GameEnded' ? { winnerId: ended.winnerId, reason: ended.reason } : null,
  };
}

function show(): void {
  drawFrame(ctx as CanvasRenderingContext2D, session.state.map, frameOf(session));
  const color = tankColor(youIndex);
  status.innerHTML = `<span style="color:${color}">■</span> You are tank ${youIndex + 1} · seed ${seed} · ` +
    (session.state.over ? 'Game over — press R to restart' : '↑/W move · ←/→ (A/D) turn · Space wait');
}

window.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 'r') {
    session = createSession(lineup, youIndex, seed, maxTurns);
    return show();
  }
  const action = KEYS[event.key.length === 1 ? event.key.toLowerCase() : event.key];
  if (!action) return;
  event.preventDefault();
  session.play(action);
  show();
});

show();
