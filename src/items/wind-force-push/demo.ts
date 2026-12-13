/* 風の力と抵抗: 帆の車を風で押し、終端速度へ近づく様子と風の筋を見せる。
   比較の off は抵抗なしで加速し続ける。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { windLoop, type WindPush } from "./three";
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
    const rail = S.props.block(4.6, 0.16, 0.9, S.mat.matte("graphite"));
    S.scene.add(rail, S.props.mark(0.5, "teal"));
    // 帆の車
    const cart = new THREE.Group();
    const hull = S.props.block(0.62, 0.22, 0.44, S.mat.ceramic("bone"));
    hull.position.y = 0.12;
    cart.add(hull);
    for (const [wx, wz] of [[-0.22, 0.24], [0.22, 0.24], [-0.22, -0.24], [0.22, -0.24]] as const) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 24), S.mat.rubber());
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.09, wz);
      cart.add(wheel);
    }
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 12), S.mat.metal("stone"));
    mast.position.set(-0.05, 0.75, 0);
    cart.add(mast);
    const sail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.78, 0.62), S.mat.ceramic("teal"));
    sail.position.set(0.02, 0.8, 0);
    sail.castShadow = true;
    cart.add(sail);
    S.scene.add(cart);
    // 風の筋
    const streaks: THREE.Mesh[] = [];
    for (let k = 0; k < STREAKS; k++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.016, 0.016), S.mat.glow("teal", 1.4));
      S.scene.add(s);
      streaks.push(s);
    }

    S.camera.fov = 34;
    S.camera.position.set(0.5, 2.0, 5.5);
    S.target.set(0, 0.7, 0);
    return {
      update(t, on) {
        const s = windLoop(t, on ? ON : OFF);
        cart.position.set(X0 + s.x, 0.16, 0);
        sail.rotation.y = 0.12 * Math.sin((4 * Math.PI * t) / 5); // ループ 5s で 2 周期
        // 風の筋: 車との相対速度で流れる(終端速度に近づくとゆっくりになる)
        const rel = Math.max(2.6 - s.v, 0.25);
        streaks.forEach((st, k) => {
          const lane = k % 4;
          const phase = ((k * 0.37 + 0.6 * t - 0.18 * s.x) % 1 + 1) % 1; // 速さは相対速度に比例し、頭尾で一致
          st.position.set(-2.3 + phase * 4.6, 0.45 + lane * 0.3, -0.55 + (k % 3) * 0.5);
          st.scale.x = 0.5 + rel * 0.35;
        });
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
