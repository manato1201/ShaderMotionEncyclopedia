/* 少しずつ姿を変えるタイル床=パーケット変形(Three.js)
   床に敷き詰めたタイルが、左から右へ少しずつ回転し、色も移り変わっていく。
   隙間なく敷き詰めたまま模様だけが別の模様へ姿を変えるのがパーケット変形。
   on では変形の波が床を横切って進み、off は一様な市松のまま。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const LOOP = 5;
const COLS = 15;
const ROWS = 9;
const TILE = 0.42;

export type Parquet = {
  group: THREE.Group;
  state: { waveX: number };
  update(t: number, on: boolean): void;
};

export function createParquet(): Parquet {
  const group = new THREE.Group();
  const state = { waveX: 0 };
  const geo = new RoundedBoxGeometry(TILE * 0.94, 0.05, TILE * 0.94, 2, 0.015);
  const tiles: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; cx: number; cz: number; checker: number }[] = [];
  const colA = new THREE.Color("#e8dfca"); // 生成りのタイル
  const colB = new THREE.Color("#33555e"); // 深緑のタイル
  const colC = new THREE.Color("#c96f3b"); // 変形後の煉瓦色
  const colD = new THREE.Color("#e8b64c"); // 変形後の山吹色
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const mat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.55 });
      const mesh = new THREE.Mesh(geo, mat);
      const cx = (c - (COLS - 1) / 2) * TILE;
      const cz = (r - (ROWS - 1) / 2) * TILE;
      mesh.position.set(cx, 0.025, cz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      tiles.push({ mesh, mat, cx, cz, checker: (r + c) % 2 });
    }
  }
  // 床の縁の枠
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(COLS * TILE + 0.24, 0.07, ROWS * TILE + 0.24),
    new THREE.MeshStandardMaterial({ color: "#2c2f36", roughness: 0.85 }),
  );
  frame.position.y = -0.015;
  frame.receiveShadow = true;
  group.add(frame);

  const tmp = new THREE.Color();
  return {
    group,
    state,
    update(t, on) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      // 変形の波は左端から右端へ進み、後半で戻る(頭と尻は一様な市松)
      const wave = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2); // 0→1→0
      const waveX = -COLS * TILE * 0.62 + wave * COLS * TILE * 1.24;
      state.waveX = waveX;
      for (const tile of tiles) {
        // 波の位置に対する進み具合(場所ごとに少しずつ姿が変わる)
        const local = on
          ? Math.min(1, Math.max(0, (waveX - tile.cx) / (TILE * 3.2) + 0.5))
          : 0;
        const eased = local * local * (3 - 2 * local);
        // 回転: 市松(0°)から菱形(45°)へ。市松の色で回す向きを変えると模様が編まれる
        tile.mesh.rotation.y = eased * Math.PI * 0.25 * (tile.checker === 0 ? 1 : -1);
        tile.mesh.position.y = 0.025 + Math.sin(eased * Math.PI) * 0.035;
        const from = tile.checker === 0 ? colA : colB;
        const to = tile.checker === 0 ? colC : colD;
        tmp.copy(from).lerp(to, eased);
        tile.mat.color.copy(tmp);
      }
    },
  };
}
