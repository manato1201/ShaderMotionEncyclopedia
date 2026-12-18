/* 風の力と抵抗: 帆の車を風で押し、終端速度へ近づく様子と風の筋を見せる。
   比較の off は抵抗なしで加速し続ける。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { windLoop, type WindPush } from "./three";
import { sail } from "../../kit/dressing";
import { createSprites } from "../../kit/sprites";
import { hash1 } from "../../kit/math";
import type { Demo } from "../../demos/types";

const ON: WindPush = { force: 2.4, mass: 2, drag: 1.2 };
const OFF: WindPush = { ...ON, drag: 0 };
const X0 = -1.75;
const STREAKS = 14;

const demo: Demo = {
  id: "wind-force-push",
  still: 1.8,
  setup(S) {
    S.studio({ keyAzimuth: -35, keyElevation: 54, focus: new THREE.Vector3(0, 0.6, 0) });
    // 板張りの走路
    for (let i = 0; i < 20; i++) {
      const plank = S.props.block(0.225, 0.14, 0.95, S.mat.matte(i % 3 === 0 ? "#5a4230" : i % 3 === 1 ? "#4e3929" : "#644a35"));
      plank.position.x += -2.2 + i * 0.232;
      S.scene.add(plank);
    }
    for (const z of [-0.5, 0.5]) {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.07, 0.05), S.mat.metal("graphite"));
      edge.position.set(0, 0.17, z);
      S.scene.add(edge);
    }
    S.scene.add(S.props.mark(0.5, "teal"));
    // 帆の車
    const cart = new THREE.Group();
    // 舟形の車体と、輻のある車輪
    const side = new THREE.Shape();
    side.moveTo(-0.34, 0.12);
    side.quadraticCurveTo(-0.3, -0.02, -0.12, -0.02);
    side.lineTo(0.18, -0.02);
    side.quadraticCurveTo(0.36, 0.0, 0.46, 0.16);
    side.lineTo(-0.34, 0.12);
    const hullGeo = new THREE.ExtrudeGeometry(side, { depth: 0.34, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.02, bevelSegments: 2 });
    hullGeo.translate(0, 0.1, -0.17);
    const hull = new THREE.Mesh(hullGeo, S.mat.matte("#8a5a34"));
    hull.castShadow = true;
    cart.add(hull);
    for (const [wx, wz] of [[-0.22, 0.24], [0.22, 0.24], [-0.22, -0.24], [0.22, -0.24]] as const) {
      const wheel = new THREE.Group();
      wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 10, 28), S.mat.rubber()));
      for (let i = 0; i < 4; i++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.014, 0.014), S.mat.metal("stone"));
        spoke.rotation.z = (i * Math.PI) / 4;
        wheel.add(spoke);
      }
      wheel.position.set(wx, 0.107, wz);
      cart.add(wheel);
    }
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 12), S.mat.metal("stone"));
    mast.position.set(-0.05, 0.75, 0);
    cart.add(mast);
    const cloth = sail(0.82, 0.68, "#e6dcc4");
    cloth.mesh.position.set(-0.02, 0.8, 0);
    const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.72, 8), S.mat.matte("#5a3a22"));
    yard.rotation.x = Math.PI / 2;
    yard.position.set(-0.03, 0.39, 0);
    cart.add(cloth.mesh, yard);
    S.scene.add(cart);
    // 風の筋
    const streaks = createSprites(STREAKS * 4, "streak", { additive: true });
    S.track(streaks);
    S.scene.add(streaks);
    const air = new THREE.Color("#7fe8da");
    const along = new THREE.Vector3(1, 0, 0);
    const at = new THREE.Vector3();

    S.camera.fov = 34;
    S.camera.position.set(0.5, 2.0, 5.5);
    S.target.set(0, 0.7, 0);
    return {
      update(t, on) {
        const s = windLoop(t, on ? ON : OFF);
        cart.position.set(X0 + s.x, 0.16, 0);
        cloth.mesh.rotation.y = 0.12 * Math.sin((4 * Math.PI * t) / 5); // ループ 5s で 2 周期
        cloth.fill(on ? 0.22 : 0.05, (16 * Math.PI * t) / 5);
        // 風の筋: 車との相対速度で流れる(終端速度に近づくとゆっくりになる)
        const rel = Math.max(2.6 - s.v, 0.25);
        for (let k = 0; k < STREAKS * 4; k++) {
          const lane = k % 4;
          const phase = ((k * 0.37 + 0.6 * t - 0.18 * s.x) % 1 + 1) % 1; // 速さは相対速度に比例し、頭尾で一致
          at.set(-2.3 + phase * 4.6, 0.45 + lane * 0.3 + 0.04 * Math.sin(phase * 12 + k), -0.7 + hash1(k, 9) * 1.4);
          streaks.put(k, at, 0.008 + 0.012 * hash1(k, 11), air, Math.sin(Math.PI * phase) * (0.35 + 0.65 * hash1(k, 13)), 0, along, 14 + rel * 12);
        }
        streaks.done();
      },
      hud(t, on) {
        const w = on ? ON : OFF;
        const s = windLoop(t, w);
        return {
          tag: on ? "抵抗あり(終端速度へ)" : "抵抗なし(加速し続ける)",
          lines: [
            `進んだ距離 ${fmt.num(s.x)} · 速さ ${fmt.num(s.v)}`,
            on ? `終端速度 ${fmt.num(ON.force / ON.drag)} · 抵抗 ${fmt.num(ON.drag * s.v)}` : `加速度 ${fmt.num(ON.force / ON.mass)}(一定)`,
          ],
        };
      },
      select: [cart],
      backstage: { position: new THREE.Vector3(-4.5, 3.2, 4), target: new THREE.Vector3(0, 0.6, 0) },
    };
  },
};
export default demo;
