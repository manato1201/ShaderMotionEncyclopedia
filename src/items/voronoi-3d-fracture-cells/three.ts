/* ボロノイ破砕(Three.js)
   立体の内部に種点を置き、各点に最も近い種点の領域で切り分けて破片を作る。
   衝撃点の近くに種点を集めると細かく、遠くは大きく割れる。 */
import { rng } from "../../kit/math";

export const VORONOI_LOOP = 4;
export const CHUNK_COUNT = 30;

export type Chunk = {
  home: [number, number, number];
  size: [number, number, number];
  vel: [number, number, number];
  spin: [number, number, number];
  delay: number;
};

/** 石像の塊を種点ごとの破片に分ける。衝撃は右上から入る */
export function buildChunks(): Chunk[] {
  const rand = rng(555);
  const chunks: Chunk[] = [];
  const impact: [number, number, number] = [0.75, 1.85, 0.3];
  // 種点を格子状にばらして、塊(幅1.5×高さ2.1×奥行き1.1)を埋める
  const cols = 3;
  const rows = 5;
  const layers = 2;
  for (let ix = 0; ix < cols; ix++) {
    for (let iy = 0; iy < rows; iy++) {
      for (let iz = 0; iz < layers; iz++) {
        const x = -0.5 + ix * 0.5 + (rand() - 0.5) * 0.14;
        const y = 0.28 + iy * 0.42 + (rand() - 0.5) * 0.1;
        const z = -0.28 + iz * 0.56 + (rand() - 0.5) * 0.12;
        const d = Math.hypot(x - impact[0], y - impact[1], z - impact[2]);
        const speed = 2.6 - Math.min(1.8, d * 0.85);
        chunks.push({
          home: [x, y, z],
          size: [0.44 + rand() * 0.14, 0.36 + rand() * 0.13, 0.48 + rand() * 0.14],
          vel: [
            (x - impact[0]) * speed * 0.85 + (rand() - 0.5) * 0.7,
            (y - impact[1]) * speed * 0.55 + 1.15,
            (z - impact[2]) * speed * 0.8 + 0.9 + rand() * 0.8,
          ],
          spin: [(rand() - 0.5) * 8, (rand() - 0.5) * 8, (rand() - 0.5) * 8],
          delay: d * 0.07,
        });
      }
    }
  }
  return chunks;
}
