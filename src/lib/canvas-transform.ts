export type TransformHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

export interface TransformRect {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export function calculateResizeTransform(
  startRect: TransformRect,
  handle: TransformHandle,
  deltaX: number,
  deltaY: number,
  minWidth = 100,
  minHeight = 80,
  preserveAspect = false
): TransformRect {
  const rad = (startRect.rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  // Project global pointer delta onto the rotated element's local axes
  const localDx = deltaX * cos + deltaY * sin;
  const localDy = -deltaX * sin + deltaY * cos;

  let newW = startRect.width;
  let newH = startRect.height;
  let shiftLocalX = 0;
  let shiftLocalY = 0;

  if (handle.includes('e')) {
    newW = Math.max(minWidth, startRect.width + localDx);
    shiftLocalX = (newW - startRect.width) / 2;
  } else if (handle.includes('w')) {
    newW = Math.max(minWidth, startRect.width - localDx);
    shiftLocalX = -(newW - startRect.width) / 2;
  }

  if (handle.includes('s')) {
    newH = Math.max(minHeight, startRect.height + localDy);
    shiftLocalY = (newH - startRect.height) / 2;
  } else if (handle.includes('n')) {
    newH = Math.max(minHeight, startRect.height - localDy);
    shiftLocalY = -(newH - startRect.height) / 2;
  }

  if (preserveAspect && startRect.height > 0 && handle.length === 2) {
    const aspect = startRect.width / startRect.height;
    if (Math.abs(newW - startRect.width) >= Math.abs(newH - startRect.height)) {
      newH = Math.max(minHeight, newW / aspect);
    } else {
      newW = Math.max(minWidth, newH * aspect);
    }
    shiftLocalX = handle.includes('e')
      ? (newW - startRect.width) / 2
      : -(newW - startRect.width) / 2;
    shiftLocalY = handle.includes('s')
      ? (newH - startRect.height) / 2
      : -(newH - startRect.height) / 2;
  }

  const startCx = startRect.x + startRect.width / 2;
  const startCy = startRect.y + startRect.height / 2;

  const newCx = startCx + shiftLocalX * cos - shiftLocalY * sin;
  const newCy = startCy + shiftLocalX * sin + shiftLocalY * cos;

  return {
    x: newCx - newW / 2,
    y: newCy - newH / 2,
    width: newW,
    height: newH,
    rotation: startRect.rotation,
  };
}

export function calculateRotationAngle(
  centerX: number,
  centerY: number,
  pointerX: number,
  pointerY: number,
  snapStrength = 4
): number {
  const rad = Math.atan2(pointerY - centerY, pointerX - centerX);
  let deg = (rad * 180) / Math.PI + 90;
  while (deg > 180) deg -= 360;
  while (deg < -180) deg += 360;

  const snaps = [-180, -135, -90, -45, 0, 45, 90, 135, 180];
  for (const s of snaps) {
    if (Math.abs(deg - s) <= snapStrength) {
      return s === -180 ? 180 : s;
    }
  }
  return Math.round(deg * 10) / 10;
}

const BASE_ANGLES: Record<TransformHandle, number> = {
  n: 0,
  ne: 45,
  e: 90,
  se: 135,
  s: 180,
  sw: 225,
  w: 270,
  nw: 315,
};

export function getRotatedCursor(handle: TransformHandle, rotation = 0): string {
  const angle = (((BASE_ANGLES[handle] + (rotation || 0)) % 180) + 180) % 180;
  if (angle < 22.5 || angle >= 157.5) return 'ns-resize';
  if (angle < 67.5) return 'nesw-resize';
  if (angle < 112.5) return 'ew-resize';
  return 'nwse-resize';
}
