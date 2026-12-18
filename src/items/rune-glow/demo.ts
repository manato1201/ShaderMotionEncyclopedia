/* ルーン文字の発光。森の遺跡の石碑に刻まれたルーンが、光の波で順に青白く光る。
   比較の off は「刻みだけの石碑」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, hash1, mod } from "../../kit/math";
import { LOOP, createRuneMaterial } from "./three";
import type { Demo } from "../../demos/types";

const MOTES = 90;
const demo: Demo = {
  id: "rune-glow",
  still: 1.2,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 46, keyIntensity: 1.1, rim: 0.8, env: 0.12, fogNear: 7, fogFar: 20, focus: new THREE.Vector3(0, 1.4, 0) });
    // 石碑(本体+正面の板)
    const slab = S.props.block(2.3, 2.9, 0.34, S.mat.matte("#3a3f46"));
    slab.position.set(0, 0.12, -0.2);
    slab.rotation.z = 0.02;
    const faceMat = studio.bind(createRuneMaterial());
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.8), faceMat);
    face.position.set(0.03, 1.57, -0.02);
    face.rotation.z = 0.02;
    const base = S.props.block(2.9, 0.24, 1.1, S.mat.matte("#2c3036"));
    base.position.set(0, 0, -0.1);
    S.scene.add(slab, face, base);
    // 倒れた石柱と苔むした岩
    const fallen = S.props.column(2.4, 0.24);
    fallen.rotation.z = Math.PI / 2 - 0.06;
    fallen.position.set(-2.5, 0.28, 0.5);
    S.scene.add(fallen);
    for (const [x, z, s] of [[2.2, 0.4, 0.5], [1.7, -0.8, 0.35], [-1.8, -1.0, 0.42]] as const) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), S.mat.matte("#46503f"));
      rock.position.set(x, s * 0.5, z);
      rock.rotation.set(x, z, 0.3);
      rock.castShadow = true;
      rock.receiveShadow = true;
      S.scene.add(rock);
    }
    // 松の影
    for (const [x, z, s] of [[-3.4, -2.2, 1.5], [3.5, -2.4, 1.7], [2.6, -3.0, 1.2]] as const) {
      const pine = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.7, 10), S.mat.matte("#2e2620"));
      trunk.position.y = 0.35;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.9, 14), S.mat.matte("#1e3327"));
      crown.position.y = 1.55;
      crown.castShadow = true;
      pine.add(trunk, crown);
      pine.position.set(x, 0, z);
      pine.scale.setScalar(s);
      S.scene.add(pine);
    }
    // 石碑の光が周囲を照らす
    const runeLight = new THREE.PointLight("#4fd8ff", 0, 7, 1.7);
    runeLight.position.set(0, 1.6, 1.1);
    S.scene.add(runeLight);
    // 漂う光の粒
    const motePos = new Float32Array(MOTES * 3);
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({
      color: "#8fe8ff", size: 0.035, transparent: true, opacity: 0.85, depthWrite: false,
    }));
    motes.frustumCulled = false;
    S.scene.add(motes);
    S.camera.fov = 37;
    S.camera.position.set(1.1, 1.9, 5.2);
    S.target.set(0, 1.45, -0.1);
    const u = faceMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const phase = (t / LOOP) * TAU;
        const pulse = 0.85 + 0.15 * Math.sin(phase * 4);
        runeLight.intensity = on ? 9 * u.uGlow!.value * pulse : 0;
        motes.visible = on;
        if (on) {
          for (let i = 0; i < MOTES; i++) {
            const a = hash1(i, 31) * TAU + phase * (1 + (i % 3));
            const r = 0.7 + hash1(i, 32) * 1.5;
            motePos.set([
              Math.cos(a) * r,
              0.25 + mod(hash1(i, 33) * 3 + t * 0.5, 3),
              0.5 + Math.sin(a) * r * 0.5,
            ], i * 3);
          }
          moteGeo.attributes.position!.needsUpdate = true;
        }
      },
      hud(t, on) {
        const wave = 0.5 + 0.5 * Math.sin((t / LOOP) * TAU);
        return {
          tag: on ? "光るルーン文字" : "刻みだけの石碑",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s`,
            on ? `glow ${fmt.num(u.uGlow!.value, 2)} · 光の波 ${fmt.pct(wave)} · 文字 20` : "発光なし",
          ],
        };
      },
      select: [face],
      uniforms: [
        { key: "uGlow", label: "発光の強さ", min: 0, max: 2.5, step: 0.05, value: 1.2, digits: 2, apply: (v) => (u.uGlow!.value = v) },
      ],
    };
  },
};
export default demo;
