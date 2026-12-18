
/* セルオートマトン。B3/S23 で世代交代する格子。off は初期配置で停止。 */
import * as THREE from "three";
import { CELL_GENERATIONS, CELL_GENS, CELL_H, CELL_W, cellGenerationAt, liveCells } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = {
  id: "cellular-automata", still: 2.0,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.4, 0) });
    const data = new Uint8Array(CELL_W * CELL_H * 4);
    const tex = S.track(new THREE.DataTexture(data, CELL_W, CELL_H));
    tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    const drawGen = (gen: number) => {
      const g = CELL_GENERATIONS[gen]!;
      const prev = CELL_GENERATIONS[Math.max(0, gen - 1)]!;
      for (let i = 0; i < CELL_W * CELL_H; i++) {
        const alive = g[i] === 1;
        const newborn = alive && prev[i] !== 1 && gen > 0;
        data[i * 4] = alive ? (newborn ? 255 : 63) : 26;
        data[i * 4 + 1] = alive ? (newborn ? 176 : 232) : 42;
        data[i * 4 + 2] = alive ? (newborn ? 86 : 214) : 54;
        data[i * 4 + 3] = 255;
      }
      tex.needsUpdate = true;
    };
    drawGen(0);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 3.0),
      S.track(new THREE.MeshBasicMaterial({ map: tex })));
    board.position.set(0, 1.72, -0.5); S.scene.add(board);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(4.72, 3.22, 0.09), S.mat.matte("graphite"));
    frame.position.set(0, 1.72, -0.57); frame.castShadow = true; S.scene.add(frame);
    const stand = S.props.block(0.18, 0.45, 0.18, S.mat.metal("stone"));
    stand.position.set(0, 0, -0.55); S.scene.add(stand);
    const base = S.props.block(1.6, 0.08, 0.7, S.mat.matte("graphite"));
    base.position.set(0, 0, -0.45); S.scene.add(base);
    S.camera.fov = 36; S.camera.position.set(0.9, 1.95, 4.55); S.target.set(0, 1.68, -0.45);
    let lastGen = -1;
    return {
      update(t, on) {
        const gen = cellGenerationAt(t, on);
        if (gen !== lastGen) { lastGen = gen; drawGen(gen); }
      },
      hud(t, on) {
        const gen = cellGenerationAt(t, on);
        return { tag: on ? "規則で世代交代するセル" : "初期配置で止まったセル",
          lines: [`世代 ${gen} / ${CELL_GENS - 1} · 生存 ${liveCells(gen)} セル`, "規則 B3/S23 · 格子 48×32"] };
      },
      select: [board],
    };
  },
};
export default demo;
