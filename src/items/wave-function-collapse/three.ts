// 制約で組み上がるタイル生成・波動関数崩壊 WFC(Three.js)
// 9×9 の島の街がタイルごとに確定していく。on は隣接制約(道路は道路へ、
// 家は陸へ、水は岸へ)を満たす配置で、道路が十字から全部つながる。
// off は同じタイルを無作為に置いた配置で、道路が途切れ家が水に浮く。
import * as THREE from "three";
import { clamp, ease, phase, rng } from "../../kit/math";

export const LOOP = 5;
export const GRID = 9;

/** 制約を満たす配置。~=水 .=砂 g=草 f=森 h=家 -=道(横) |=道(縦) +=十字 */
const MAP = [
  "~~...~~~~",
  "~.gffhg.~",
  ".gfh|fg..",
  "ggh.|.hgg",
  "gg--+--gg",
  "gfh.|.ffg",
  ".ggh|hg..",
  "~.gfffg.~",
  "~~...~~~~",
];
const ROAD = new Set(["-", "|", "+"]);

function shuffledMap(): string[] {
  const tiles = MAP.join("").split("");
  const rand = rng(71);
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j]!, tiles[i]!];
  }
  return Array.from({ length: GRID }, (_, r) => tiles.slice(r * GRID, (r + 1) * GRID).join(""));
}
const MAP_OFF = shuffledMap();

/** 十字路からつながっている道路タイル数 */
export function connectedRoads(on: boolean): { connected: number; total: number } {
  const map = on ? MAP : MAP_OFF;
  let total = 0;
  const seen = new Set<string>();
  const queue: [number, number][] = [];
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      if (ROAD.has(map[r]![c]!)) total++;
      if (map[r]![c] === "+") queue.push([r, c]);
    }
  }
  while (queue.length) {
    const [r, c] = queue.pop()!;
    const key = `${r},${c}`;
    if (seen.has(key)) continue;
    seen.add(key);
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < GRID && nc >= 0 && nc < GRID && ROAD.has(map[nr]![nc]!)) {
        queue.push([nr, nc]);
      }
    }
  }
  return { connected: seen.size, total };
}

const TILE = 0.52;
function buildTown(map: string[]): { group: THREE.Group; tiles: THREE.Group[] } {
  const group = new THREE.Group();
  const tiles: THREE.Group[] = [];
  const mats: Record<string, THREE.Material> = {
    "~": new THREE.MeshStandardMaterial({ color: "#2e6b9e", roughness: 0.25 }),
    ".": new THREE.MeshStandardMaterial({ color: "#e0cf9f", roughness: 0.95 }),
    g: new THREE.MeshStandardMaterial({ color: "#6fa85a", roughness: 0.95 }),
    f: new THREE.MeshStandardMaterial({ color: "#4a7a44", roughness: 0.95 }),
    h: new THREE.MeshStandardMaterial({ color: "#8fbf6f", roughness: 0.95 }),
    "-": new THREE.MeshStandardMaterial({ color: "#7a7f87", roughness: 0.9 }),
    "|": new THREE.MeshStandardMaterial({ color: "#7a7f87", roughness: 0.9 }),
    "+": new THREE.MeshStandardMaterial({ color: "#7a7f87", roughness: 0.9 }),
  };
  const trunkMat = new THREE.MeshStandardMaterial({ color: "#5a4030", roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: "#2e5f3a", roughness: 0.95, flatShading: true });
  const wallMat = new THREE.MeshStandardMaterial({ color: "#efe6d2", roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: "#b5543f", roughness: 0.8, flatShading: true });
  const lineMat = new THREE.MeshStandardMaterial({ color: "#f2efe8", roughness: 0.8 });

  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      const ch = map[r]![c]!;
      const tile = new THREE.Group();
      const x = (c - (GRID - 1) / 2) * TILE;
      const z = (r - (GRID - 1) / 2) * TILE;
      tile.position.set(x, 0, z);
      const baseH = ch === "~" ? 0.1 : 0.2;
      const base = new THREE.Mesh(new THREE.BoxGeometry(TILE * 0.97, baseH, TILE * 0.97), mats[ch]);
      base.position.y = baseH / 2;
      base.castShadow = base.receiveShadow = true;
      tile.add(base);
      if (ch === "f") {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.18, 10), trunkMat);
        trunk.position.y = baseH + 0.09;
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.42, 10), leafMat);
        crown.position.y = baseH + 0.38;
        crown.castShadow = true;
        tile.add(trunk, crown);
      } else if (ch === "h") {
        const house = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.3), wallMat);
        house.position.y = baseH + 0.12;
        house.castShadow = true;
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.2, 4), roofMat);
        roof.rotation.y = Math.PI / 4;
        roof.position.y = baseH + 0.34;
        roof.castShadow = true;
        tile.add(house, roof);
      } else if (ROAD.has(ch)) {
        const strip = (w: number, d: number) => {
          const s = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, d), lineMat);
          s.position.y = baseH + 0.008;
          return s;
        };
        if (ch === "-" || ch === "+") tile.add(strip(TILE * 0.9, 0.045));
        if (ch === "|" || ch === "+") tile.add(strip(0.045, TILE * 0.9));
      }
      group.add(tile);
      tiles.push(tile);
    }
  }
  return { group, tiles };
}

export function createTileTown() {
  const group = new THREE.Group();
  const onTown = buildTown(MAP);
  const offTown = buildTown(MAP_OFF);
  group.add(onTown.group, offTown.group);
  const order = (i: number) => {
    const r = Math.floor(i / GRID), c = i % GRID;
    return Math.hypot(r - 4, c - 4) / 5.7; // 中心から確定が広がる
  };
  return {
    group,
    update(t: number, on: boolean) {
      onTown.group.visible = on;
      offTown.group.visible = !on;
      const lt = phase(t, LOOP) * LOOP;
      const tiles = on ? onTown.tiles : offTown.tiles;
      tiles.forEach((tile, i) => {
        const appear = ease.outBack(clamp((lt - order(i) * 1.9) / 0.45));
        const sink = clamp((lt - 4.25) / 0.65);
        const s = Math.max(0.0001, appear * (1 - sink));
        tile.scale.set(1, s, 1);
        tile.position.y = (1 - Math.min(1, appear)) * -0.15;
      });
      group.rotation.y = Math.sin(phase(t, LOOP) * Math.PI * 2) * 0.14;
    },
  };
}
