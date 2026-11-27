import type { GameMap } from '../contract';
import type { Frame } from './frames';
import { projectilePoint, tankPose } from './motion';
import { tankColor, theme } from './theme';

/** Pure drawing: given a map and a frame, paints the canvas. No game rules here. */

export function canvasSize(map: GameMap): { width: number; height: number } {
  return { width: map.width * theme.cellSize, height: map.height * theme.cellSize + theme.hud.height };
}

/**
 * Paints `frame`. If `previous` is given, tanks and projectiles are drawn `t` of the
 * way (0..1) from where they were in `previous` to where they are in `frame`.
 */
export function drawFrame(
  ctx: CanvasRenderingContext2D,
  map: GameMap,
  frame: Frame,
  previous?: Frame,
  t = 1,
): void {
  const { cellSize, colors } = theme;
  const size = canvasSize(map);

  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, size.width, size.height);
  ctx.fillStyle = colors.floor;
  ctx.fillRect(0, 0, map.width * cellSize, map.height * cellSize);

  ctx.strokeStyle = colors.grid;
  ctx.lineWidth = 1;
  for (let i = 0; i <= map.width; i++) line(ctx, i * cellSize, 0, i * cellSize, map.height * cellSize);
  for (let j = 0; j <= map.height; j++) line(ctx, 0, j * cellSize, map.width * cellSize, j * cellSize);

  for (const wall of map.walls) {
    ctx.fillStyle = colors.wall;
    ctx.fillRect(wall.x * cellSize, wall.y * cellSize, cellSize, cellSize);
    ctx.strokeStyle = colors.wallEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(wall.x * cellSize + 1, wall.y * cellSize + 1, cellSize - 2, cellSize - 2);
  }

  frame.projectiles.forEach((projectile) => {
    const owner = frame.tanks.findIndex((t) => t.id === projectile.ownerId);
    ctx.fillStyle = tankColor(owner);
    ctx.strokeStyle = theme.projectile.outline;
    ctx.lineWidth = theme.projectile.outlineWidth;
    const point = projectilePoint(projectile, previous, t);
    ctx.beginPath();
    ctx.arc((point.x + 0.5) * cellSize, (point.y + 0.5) * cellSize, cellSize * theme.projectile.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  const hitIds = new Set(frame.events.flatMap((e) => (e.type === 'TankHit' ? [e.tankId] : [])));
  const blockedIds = new Set(frame.events.flatMap((e) => (e.type === 'TankBlocked' ? [e.tankId] : [])));
  frame.tanks.forEach((tank, index) => {
    if (tank.hp <= 0) return;
    const pose = tankPose(tank, previous?.tanks[index], t);
    const cx = (pose.x + 0.5) * cellSize;
    const cy = (pose.y + 0.5) * cellSize;
    const body = cellSize * theme.tank.bodyScale;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(pose.angle);
    ctx.fillStyle = tankColor(index);
    ctx.strokeStyle = theme.tank.outline;
    ctx.lineWidth = theme.tank.outlineWidth;
    ctx.fillRect(-body / 2, -body / 2, body, body);
    ctx.strokeRect(-body / 2, -body / 2, body, body);
    ctx.fillRect(0, (-cellSize * theme.tank.barrelWidth) / 2, cellSize * theme.tank.barrelLength, cellSize * theme.tank.barrelWidth);
    ctx.strokeRect(0, (-cellSize * theme.tank.barrelWidth) / 2, cellSize * theme.tank.barrelLength, cellSize * theme.tank.barrelWidth);
    ctx.restore();

    if (hitIds.has(tank.id)) {
      ctx.strokeStyle = theme.hitRing.color;
      ctx.lineWidth = theme.hitRing.width;
      ctx.beginPath();
      ctx.arc(cx, cy, cellSize * theme.hitRing.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (blockedIds.has(tank.id)) {
      const r = cellSize * theme.blockedMark.size;
      ctx.strokeStyle = colors.blocked;
      ctx.lineWidth = theme.blockedMark.width;
      line(ctx, cx - r, cy - r, cx + r, cy + r);
      line(ctx, cx - r, cy + r, cx + r, cy - r);
    }
  });

  drawHud(ctx, map, frame);
  if (frame.result) drawBanner(ctx, map, frame);
}

function drawHud(ctx: CanvasRenderingContext2D, map: GameMap, frame: Frame): void {
  const y = map.height * theme.cellSize + theme.hud.height / 2;
  ctx.font = theme.hud.font;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = theme.colors.text;
  ctx.textAlign = 'left';
  ctx.fillText(`Turn ${frame.turn}`, 8, y);

  const slot = (map.width * theme.cellSize - 120) / Math.max(frame.tanks.length, 1);
  frame.tanks.forEach((tank, index) => {
    const x = 120 + index * slot;
    ctx.fillStyle = tankColor(index);
    ctx.beginPath();
    ctx.arc(x, y, theme.hud.pipRadius * 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = theme.colors.text;
    ctx.fillText(`${tank.botName} ${tank.hp > 0 ? '♥'.repeat(tank.hp) : '☠'}`, x + 16, y);
  });
}

function drawBanner(ctx: CanvasRenderingContext2D, map: GameMap, frame: Frame): void {
  const result = frame.result;
  if (!result) return;
  const index = frame.tanks.findIndex((t) => t.id === result.winnerId);
  const winner = frame.tanks[index];
  const text = winner ? `${winner.botName} (${winner.id}) wins!` : 'Draw!';
  const w = map.width * theme.cellSize;
  const h = map.height * theme.cellSize;

  ctx.fillStyle = theme.banner.background;
  ctx.fillRect(0, h / 2 - 50, w, 100);
  ctx.font = theme.banner.font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = winner ? tankColor(index) : theme.colors.text;
  ctx.fillText(text, w / 2, h / 2);
}

function line(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number): void {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
