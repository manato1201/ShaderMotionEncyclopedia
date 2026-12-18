/* ポータル。比較の off は「石の輪だけ、向こうが見える」、on は「渦巻く膜が開き、光が漏れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createPortalRingMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "portal-ring",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });

    const mat = studio.bind(S.track(createPortalRingMaterial()));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.92, 72), mat);
    disc.position.set(0, 1.45, 0);
    S.scene.add(disc);
    // 石の輪: トーラス + 割れた石ブロックを円周に
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.13, 18, 72), S.mat.ceramic("stone"));
    ring.position.copy(disc.position);
    ring.castShadow = true;
    S.scene.add(ring);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const stone = S.props.block(0.34, 0.26, 0.3, S.mat.ceramic(i % 3 ? "stone" : "bone"));
      stone.position.set(Math.cos(a) * 1.02, 1.45 + Math.sin(a) * 1.02 - 0.13, -0.02);
      stone.rotation.z = a + Math.PI / 2;
      S.scene.add(stone);
    }
    const glowRing = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.022, 10, 96), S.mat.glow("teal", 2.4));
    glowRing.position.copy(disc.position);
    glowRing.position.z = 0.03;
    S.scene.add(glowRing);
    const base = S.props.pedestal(1.25, 0.32, "teal");
    S.scene.add(base);
    S.scene.add(S.props.mark(1.7, "violet"));
    // 吸い込まれる粒子
    const sparks: THREE.Mesh[] = [];
    for (let i = 0; i < 36; i++) {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), S.mat.glow(i % 2 ? "teal" : "violet", 2.2));
      S.scene.add(sp);
      sparks.push(sp);
    }

    S.camera.fov = 36;
    S.camera.position.set(1.6, 1.9, 4.4);
    S.target.set(0, 1.4, 0);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        glowRing.visible = on;
        sparks.forEach((sp, i) => {
          const ph = ((t / LOOP) * 2 + i / sparks.length) % 1;
          const a = i * 2.39996 + t / LOOP * Math.PI * 4;
          const rr = 1.55 * (1 - ph) + 0.15;
          sp.position.set(Math.cos(a) * rr, 1.45 + Math.sin(a) * rr, 0.25 + 0.3 * Math.sin(i * 7.0));
          sp.visible = on;
          const sc = 0.5 + ph;
          sp.scale.setScalar(sc);
        });
      },
      hud(t, on) {
        return {
          tag: on ? "渦巻く膜が開き、光が漏れる" : "石の輪だけ、向こうが見える",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `渦の強さ ${fmt.num(u.uAmount!.value)} · 回転 2 回転/6s` : "膜なし · 向こうが見える",
          ],
        };
      },
      uniforms: [
        { key: "uAmount", label: "渦の強さ", min: 0, max: 2, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uAmount!.value = v) },
      ],
    };
  },
};
export default demo;
