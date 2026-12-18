// 継ぎ目のないタイル模様・周期ノイズ(Three.js)
// 石材の壁面に同じ模様を繰り返し貼る。on は格子の周期をそろえた周期ノイズで、
// タイル境界をまたいでも模様が連続する。off は周期のないノイズで、
// 繰り返すたびに継ぎ目の線がはっきり見える。模様は横へ 1 タイル分流れて戻る。
import * as THREE from "three";
import { hash1, phase } from "../../kit/math";

export const LOOP = 4;
export const REPEAT_X = 3;
export const REPEAT_Y = 2;

function lattice(ix: number, iy: number, period: number): number {
  const x = period > 0 ? ((ix % period) + period) % period : ix;
  const y = period > 0 ? ((iy % period) + period) % period : iy;
  return hash1(x * 374761 + y * 668265, 97);
}
function valueNoise(x: number, y: number, period: number): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = lattice(ix, iy, period), b = lattice(ix + 1, iy, period);
  const c = lattice(ix, iy + 1, period), d = lattice(ix + 1, iy + 1, period);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

/** 石模様のタイル 1 枚。periodic=true で左右・上下の端が一致する */
export function tileTexture(periodic: boolean): { tex: THREE.CanvasTexture; seam: number } {
  const n = 256;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d")!;
  const img = g.createImageData(n, n);
  const basePeriod = 4;
  const field = new Float32Array(n * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let v = 0, amp = 0.55, fr = basePeriod;
      for (let o = 0; o < 4; o++) {
        v += amp * valueNoise((x / n) * fr, (y / n) * fr, periodic ? fr : 0);
        fr *= 2;
        amp *= 0.5;
      }
      field[y * n + x] = v;
    }
  }
  // 継ぎ目の差(左端と右端の平均絶対差)
  let seam = 0;
  for (let y = 0; y < n; y++) seam += Math.abs(field[y * n]! - field[y * n + n - 1]!);
  seam /= n;
  const ramp = (v: number): [number, number, number] => {
    const t = Math.min(1, Math.max(0, (v - 0.18) / 0.75));
    // 深い青緑 → 青磁 → 生成り
    const stops: [number, number, number][] = [[24, 62, 66], [74, 140, 138], [196, 216, 196], [238, 232, 214]];
    const k = t * (stops.length - 1);
    const lo = Math.floor(k);
    const a = stops[lo]!, b = stops[Math.min(lo + 1, stops.length - 1)]!;
    const f = k - lo;
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  };
  for (let i = 0; i < n * n; i++) {
    const [r, gg, b] = ramp(field[i]!);
    img.data[i * 4] = r; img.data[i * 4 + 1] = gg; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(REPEAT_X, REPEAT_Y);
  tex.anisotropy = 8;
  return { tex, seam };
}

export function createTiledWall() {
  const group = new THREE.Group();
  const onTile = tileTexture(true);
  const offTile = tileTexture(false);
  const wallMat = new THREE.MeshStandardMaterial({ map: onTile.tex, roughness: 0.55 });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(5.4, 3.0, 0.18), wallMat);
  wall.position.y = 1.62;
  wall.castShadow = wall.receiveShadow = true;
  group.add(wall);
  // 壁の前のベンチと植木鉢(大きさの目安)
  const benchMat = new THREE.MeshStandardMaterial({ color: "#6b4a33", roughness: 0.8 });
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.55), benchMat);
  bench.position.set(0, 0.48, 1.0);
  bench.castShadow = true;
  group.add(bench);
  for (const x of [-1.1, 1.1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.45), benchMat);
    leg.position.set(x, 0.24, 1.0);
    group.add(leg);
  }
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.45, 28),
    new THREE.MeshStandardMaterial({ color: "#b5543f", roughness: 0.85 }));
  pot.position.set(2.05, 0.23, 0.85);
  pot.castShadow = true;
  group.add(pot);
  const plant = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1),
    new THREE.MeshStandardMaterial({ color: "#3a6b4a", roughness: 0.95, flatShading: true }));
  plant.position.set(2.05, 0.85, 0.85);
  plant.castShadow = true;
  group.add(plant);

  return {
    group,
    seamOn: onTile.seam,
    seamOff: offTile.seam,
    update(t: number, on: boolean) {
      wallMat.map = on ? onTile.tex : offTile.tex;
      // 横へちょうど 1 タイル分流れて戻る(ループ一致)
      const off = phase(t, LOOP) / REPEAT_X;
      onTile.tex.offset.x = off;
      offTile.tex.offset.x = off;
    },
  };
}
