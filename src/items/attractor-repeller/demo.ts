/* アトラクターとリペラー。300 個の粒子が渦を巻いて中心へ吸い寄せられ、一気に外へ弾き飛ばされる。
   比較の off は「格子に並んで止まる粒子」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, hash1, mod } from "../../kit/math";
import { LOOP, PARTICLES, attractorState, particlePos } from "./three";
import { createSprites } from "../../kit/sprites";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "attractor-repeller",
  still: 0.6,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.4, 0) });
    // 進む向きに尾を引く光の粒
    const particles = createSprites(PARTICLES, "streak", { additive: true });
    S.track(particles);
    S.scene.add(particles);
    const colors = Array.from({ length: PARTICLES }, (_, i) => new THREE.Color().setHSL(0.52 - hash1(i, 71) * 0.42, 0.85, 0.6).multiplyScalar(1.7));
    // 中心のアトラクター(光る球)と反発の輪
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 20), S.mat.glow("#7ae8ff", 3));
    core.position.set(0, 1.45, 0);
    const coreLight = new THREE.PointLight("#6fd8ff", 12, 9, 1.7);
    coreLight.position.copy(core.position);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 10, 80),
      new THREE.MeshBasicMaterial({ color: "#ffb056", transparent: true, opacity: 0 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 1.45, 0);
    S.scene.add(core, coreLight, ring);
    // 台座と柱
    const pedestal = S.props.pedestal(0.55, 0.5, "teal");
    S.scene.add(pedestal);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 10), S.mat.metal("graphite"));
    pole.position.set(0, 0.98, 0);
    S.scene.add(pole);
    for (const [x, z] of [[-3.1, -2.2], [3.1, -2.2]] as const) {
      const col = S.props.column(3.0, 0.2);
      col.position.set(x, 0, z);
      S.scene.add(col);
    }
    S.camera.fov = 38;
    S.camera.position.set(2.8, 2.5, 5.4);
    S.target.set(0, 1.35, 0);
    const dir = new THREE.Vector3();
    return {
      update(t, on) {
        for (let i = 0; i < PARTICLES; i++) {
          const p = particlePos(i, t, on);
          dir.copy(particlePos(i, t - 0.05, on)).sub(p).multiplyScalar(-1);
          const speed = dir.length() / 0.05;
          const size = 0.03 + 0.028 * hash1(i, 72);
          particles.put(i, p, size, colors[i]!, 1, 0, speed > 0.01 ? dir.normalize() : dir.set(0, 1, 0), 1 + Math.min(speed * 2.2, 6));
        }
        particles.done();
        const s = attractorState(t, on);
        // 引き寄せのとき中心が強く光り、反発のとき輪が広がる
        const pull = on ? 1 - Math.min(s.radiusScale, 1) : 0;
        core.scale.setScalar(1 + pull * 0.7 + Math.sin((t / LOOP) * TAU * 6) * 0.05);
        coreLight.intensity = on ? 8 + pull * 22 : 3;
        const repel = on && s.mode === "弾き飛ばす" ? (s.radiusScale - 0.32) / 1.33 : 0;
        ring.scale.setScalar(0.4 + repel * 3.2);
        (ring.material as THREE.MeshBasicMaterial).opacity = repel > 0 ? 0.75 * (1 - repel) : 0;
      },
      hud(t, on) {
        const s = attractorState(t, on);
        let radiusSum = 0;
        for (let i = 0; i < PARTICLES; i += 10) {
          const p = particlePos(i, t, on);
          radiusSum += Math.hypot(p.x, p.z);
        }
        const meanR = radiusSum / (PARTICLES / 10);
        return {
          tag: on ? "吸い寄せて弾き飛ばす粒子" : "格子で静止する粒子",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · ${s.mode}`,
            `粒子 ${PARTICLES} · 半径倍率 ${fmt.num(s.radiusScale)} · 平均半径 ${fmt.num(meanR)}`,
          ],
        };
      },
      select: [core],
    };
  },
};
export default demo;
