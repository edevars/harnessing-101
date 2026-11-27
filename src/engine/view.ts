import type { BotView, GameState } from '../contract';

/** Builds what one bot may see. Every object is copied so bots cannot alter the real state. */
export function viewFor(state: GameState, tankId: string): BotView {
  const self = state.tanks.find((tank) => tank.id === tankId);
  if (!self) throw new Error(`Unknown tank ${tankId}`);

  const copy = <T extends { position: { x: number; y: number } }>(tank: T): T => ({
    ...tank,
    position: { ...tank.position },
  });

  return {
    turn: state.turn,
    maxTurns: state.maxTurns,
    width: state.map.width,
    height: state.map.height,
    self: copy(self),
    others: state.tanks.filter((tank) => tank.id !== tankId && tank.hp > 0).map(copy),
    projectiles: state.projectiles.map(copy),
    walls: state.map.walls.map((wall) => ({ ...wall })),
  };
}
