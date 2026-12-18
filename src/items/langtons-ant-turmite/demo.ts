/* ラングトンの蟻。床のタイルの上を蟻が走り、通ったマスの色が反転して
   模様が育ち、やがて周期的な帯を伸ばし始める。
   比較の off は「白いタイルの面のまま」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, phase, smoothstep } from "../../kit/math";
import { COLS, LANGTON_LOOP, MAX_STEPS, ROWS, simulateAnt } from "./three";
import type { Demo } from "../../demos/types";

const TILE = 0.105;
const demo: Demo = {
  id: "langtons-ant-turmite",
  still: 3.6,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.6, env: 0.15, focus: new THREE.Vector3(0, 0.4, 0) });
    const run = simulateAnt();
    const board = S.props.block(COLS * TILE + 0.3, 0.12, ROWS * TILE + 0.3, S.mat.matte("graphite"));
    board.position.y = -0.12;
    S.scene.add(board);

    const tileGeo = new THREE.PlaneGeometry(TILE * 0.92, TILE * 0.92);
    tileGeo.rotateX(-Math.PI / 2);
    const tiles = new THREE.InstancedMesh(tileGeo, new THREE.MeshStandardMaterial({ roughness: 0.85 }), COLS * ROWS);
    S.track(tiles); // InstancedMesh の行列バッファはビューアが拾わないので登録する
    tiles.receiveShadow = true;
    const dummy = new THREE.Object3D();
    const white = new THREE.Color("#e8e2d4");
    const black = new THREE.Color("#173f3a");
    const state = new Uint8Array(COLS * ROWS);
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const i = y * COLS + x;
        dummy.position.set((x - COLS / 2 + 0.5) * TILE, 0.012, (y - ROWS / 2 + 0.5) * TILE);
        dummy.updateMatrix();
        tiles.setMatrixAt(i, dummy.matrix);
        tiles.setColorAt(i, white);
      }
    }
    S.scene.add(tiles);

    // 蟻: 光る体と頭
    const ant = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), S.mat.glow("coral", 2.2));
    body.scale.set(1, 0.75, 1.35);
    body.position.y = 0.07;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), S.mat.glow("amber", 2.2));
    head.position.set(0, 0.08, -0.11);
    ant.add(body, head);
    S.scene.add(ant);

    S.camera.fov = 40;
    S.camera.position.set(0, 5.6, 4.6);
    S.target.set(0, 0, 0.2);

    let shownStep = 0;
    let blackCount = 0;
    const applyStep = (target: number) => {
      if (target === shownStep) return;
      if (target > shownStep) {
        for (let s = shownStep; s < target; s++) {
          const idx = run.flips[s]!;
          state[idx] = state[idx] === 0 ? 1 : 0;
          blackCount += state[idx] === 1 ? 1 : -1;
          tiles.setColorAt(idx, state[idx] === 1 ? black : white);
        }
      } else {
        for (let s = shownStep - 1; s >= target; s--) {
          const idx = run.flips[s]!;
          state[idx] = state[idx] === 0 ? 1 : 0;
          blackCount += state[idx] === 1 ? 1 : -1;
          tiles.setColorAt(idx, state[idx] === 1 ? black : white);
        }
      }
      shownStep = target;
      if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
    };

    return {
      update(t, on) {
        const u = phase(t, LANGTON_LOOP);
        // 前半で模様が育ち、最後に巻き戻してループへ戻る
        const grow = smoothstep(0, 0.78, u);
        const rewind = smoothstep(0.9, 1.0, u);
        const step = on ? Math.floor(MAX_STEPS * grow * (1 - rewind)) : 0;
        applyStep(clamp(step, 0, MAX_STEPS));
        const s = Math.max(0, shownStep - 1);
        const ax = run.ant[s * 3]!;
        const ay = run.ant[s * 3 + 1]!;
        const dir = run.ant[s * 3 + 2]!;
        ant.position.set((ax - COLS / 2 + 0.5) * TILE, 0.02, (ay - ROWS / 2 + 0.5) * TILE);
        ant.rotation.y = -dir * Math.PI / 2;
        ant.visible = on;
      },
      hud(t, on) {
        return {
          tag: on ? "蟻の軌跡が模様を育てる" : "白いタイルの面",
          lines: [
            `t ${fmt.sec(phase(t, LANGTON_LOOP) * LANGTON_LOOP)} / ${LANGTON_LOOP}s`,
            `step ${shownStep} · black ${blackCount}`,
          ],
        };
      },
      select: [ant],
    };
  },
};
export default demo;
