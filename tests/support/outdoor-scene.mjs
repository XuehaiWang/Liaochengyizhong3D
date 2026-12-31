import assert from 'node:assert/strict';
import {outdoorScene} from './create-scene.mjs';

export const campusScene = outdoorScene();
const {setWalk, move, pos} = campusScene;

export function walk(path) {
  const [x,z] = path[0];
  setWalk(x,z);
  for (const [u,v] of path) {
    move(u-pos.x,v-pos.z);
    assert.ok(Math.hypot(pos.x-u,pos.z-v)<1e-6,
      `去 (${u.toFixed(2)}, ${v.toFixed(2)}) 时停在 (${pos.x.toFixed(2)}, ${pos.z.toFixed(2)})`);
  }
}
export function roundTrip(path) {
  walk(path);
  walk([...path].reverse());
}
