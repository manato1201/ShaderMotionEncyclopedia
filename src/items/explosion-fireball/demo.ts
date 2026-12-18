/* 爆発の火球。置き場のドラム缶と木箱の向こうで火球が膨らみ、煙が立ち上がる。
   比較の off は「爆発前の静かな置き場」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { EXPLOSION_FIREBALL_LOOP, createExplosionFireballMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "explosion-fireball",
  still: 1.2,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 42, keyIntensity: 1.6, env: 0.2, fogNear: 9, fogFar: 26, focus: new THREE.Vector3(0, 1.2, -1) });
    const skyMat = studio.bind(createExplosionFireballMaterial());
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 4.6), skyMat);
    plate.position.set(0, 2.0, -2.9);
    S.scene.add(plate);
    // ドラム缶と木箱(手前の影)
    const barrelMat = S.mat.metal("#7a4a30");
    for (const [x, z] of [[-1.9, -0.5], [-1.45, -0.85], [2.0, -0.7]] as const) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.88, 28), barrelMat);
      barrel.position.set(x, 0.44, z);
      barrel.castShadow = true;
      S.scene.add(barrel);
      for (const y of [0.22, 0.66]) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.018, 8, 36), S.mat.metal("graphite"));
        rib.position.set(x, y, z);
        rib.rotation.x = Math.PI / 2;
        S.scene.add(rib);
      }
    }
    for (const [x, y, z, s, r] of [[1.35, 0.32, -0.3, 0.64, 0.2], [1.42, 0.92, -0.35, 0.52, -0.15], [-2.55, 0.28, -0.2, 0.56, 0.35]] as const) {
      const crate = S.props.block(s, s, s, S.mat.matte("#8a6a44"));
      crate.position.set(x, y - s / 2, z);
      crate.rotation.y = r;
      S.scene.add(crate);
    }
    const blastLight = new THREE.PointLight("#ffb056", 0, 12, 1.6);
    blastLight.position.set(0, 1.6, -1.2);
    S.scene.add(blastLight);

    S.camera.fov = 37;
    S.camera.position.set(0.3, 1.7, 4.5);
    S.target.set(0, 1.55, -1.2);
    const u = skyMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const ph = ((t % EXPLOSION_FIREBALL_LOOP) + EXPLOSION_FIREBALL_LOOP) % EXPLOSION_FIREBALL_LOOP / EXPLOSION_FIREBALL_LOOP;
        const age = Math.min(1, Math.max(0, (ph - 0.08) / 0.8));
        blastLight.intensity = on ? 60 * Math.exp(-age * 4.5) * (ph > 0.06 && ph < 0.95 ? 1 : 0) : 0;
      },
      hud(t, on) {
        const ph = ((t % EXPLOSION_FIREBALL_LOOP) + EXPLOSION_FIREBALL_LOOP) % EXPLOSION_FIREBALL_LOOP / EXPLOSION_FIREBALL_LOOP;
        const age = Math.min(1, Math.max(0, (ph - 0.08) / 0.8));
        const radius = u.uBlastSize!.value * 0.34 * (1 - Math.exp(-age * 5));
        const phaseName = !on ? "静かな置き場" : ph < 0.08 ? "爆発前" : age < 0.25 ? "閃光と膨張" : age < 0.7 ? "火球と煙" : "煙が消えていく";
        return {
          tag: on ? "膨らむ火球と煙" : "爆発前の静かな置き場",
          lines: [
            `t ${fmt.sec(t % EXPLOSION_FIREBALL_LOOP)} / ${EXPLOSION_FIREBALL_LOOP}s · ${phaseName}`,
            on ? `blastSize ${fmt.num(u.uBlastSize!.value)} · 火球の半径 ${fmt.num(radius)} · smoke ${fmt.pct(u.uSmokeAmt!.value)}` : "ドラム缶と木箱だけ",
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uBlastSize", label: "火球の大きさ", min: 0.5, max: 1.6, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uBlastSize!.value = v) },
        { key: "uSmokeAmt", label: "煙の濃さ", min: 0, max: 1, step: 0.05, value: 0.8, digits: 2, apply: (v) => (u.uSmokeAmt!.value = v) },
      ],
    };
  },
};
export default demo;
