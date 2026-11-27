import type { Action, GameEvent, GameState, Position, Tank } from '../contract';
import { checkEnd } from './ending';
import { findTankCollisions, type Trajectory } from './collisions';
import { planMove, type MovePlan } from './move';
import { turnFacing } from './turn';

/**
 * Orchestrates one turn. Every bot has already declared its action; here they all
 * resolve at once, so nothing below may depend on the order of `state.tanks`.
 *
 *   1. Each tank turns, waits, or plans a move against the terrain.
 *   2. Moves are checked against each other (`collisions.ts`).
 *   3. Events are emitted sorted by tank id, then `TurnEnded`, then maybe `GameEnded`.
 */

export interface StepResult {
  state: GameState;
  events: GameEvent[];
}

/** One tank's decision for this turn, before collisions. */
interface Intent {
  tank: Tank;
  error: string | undefined;
  action: Action;
  plan: MovePlan | null;
}

/**
 * Pure: never mutates `state`.
 * `actions` is keyed by tank id (a missing entry means `wait`).
 * `errors` is keyed by tank id for bots that threw or returned garbage; those tanks wait.
 */
export function step(
  state: GameState,
  actions: Record<string, Action>,
  errors: Record<string, string> = {},
): StepResult {
  if (state.over) throw new Error('Cannot step a finished game');

  const turn = state.turn;
  const events: GameEvent[] = [];

  const intents: Intent[] = [...state.tanks]
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .map((tank) => {
      const error = errors[tank.id];
      const action: Action = error === undefined ? (actions[tank.id] ?? { type: 'wait' }) : { type: 'wait' };
      return { tank, error, action, plan: action.type === 'move' ? planMove(tank, state.map) : null };
    });

  const trajectories: Trajectory[] = intents.map(({ tank, plan }) => ({
    tankId: tank.id,
    from: tank.position,
    to: plan?.kind === 'advance' ? plan.to : tank.position,
  }));
  const blockedByTanks = findTankCollisions(trajectories);

  const next = new Map<string, Tank>();
  for (const { tank, error, action, plan } of intents) {
    let updated = tank;

    if (error !== undefined) {
      events.push({ type: 'BotErrored', turn, tankId: tank.id, message: error });
    } else if (action.type === 'turn') {
      const facing = turnFacing(tank.facing, action.dir);
      updated = { ...tank, facing };
      events.push({ type: 'TankTurned', turn, tankId: tank.id, from: tank.facing, to: facing });
    } else if (plan?.kind === 'blocked') {
      events.push({ type: 'TankBlocked', turn, tankId: tank.id, reason: plan.reason, target: plan.target });
    } else if (plan?.kind === 'advance') {
      if (blockedByTanks.has(tank.id)) {
        events.push({ type: 'TankBlocked', turn, tankId: tank.id, reason: 'tank', target: plan.to });
      } else {
        updated = { ...tank, position: copyPosition(plan.to) };
        events.push({ type: 'TankMoved', turn, tankId: tank.id, from: plan.from, to: plan.to });
      }
    }
    next.set(tank.id, updated);
  }

  const tanks = state.tanks.map((tank) => next.get(tank.id) ?? tank);
  events.push({ type: 'TurnEnded', turn });

  const outcome = checkEnd(tanks, turn + 1, state.maxTurns);
  if (outcome) events.push({ type: 'GameEnded', turn, ...outcome });

  return { state: { ...state, turn: turn + 1, tanks, over: outcome !== null }, events };
}

function copyPosition(position: Position): Position {
  return { x: position.x, y: position.y };
}
