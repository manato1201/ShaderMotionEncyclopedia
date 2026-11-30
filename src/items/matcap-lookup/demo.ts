/* マットキャップ。台座の上で回るねじれた輪と、脇の柱に、1 枚の球の絵(右の円盤)で質感を乗せる。
   比較の off は「舞台の光での拡散だけ」、on は「マットキャップ」。カメラが少し回り込んでも、絵の光はカメラに付いてくる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createMatcapMaterial, makeMatcapTexture } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "matcap-lookup",
  still: 1.2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const tex = S.track(makeMatcapTexture(256));
    const mat = studio.bind(S.track(createMatcapMaterial(tex, "#8d939b")));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    // 主役: 台座の上のねじれた輪
    const ped = S.props.pedestal(0.62, 0.5, "violet");
    const top = ped.userData.top as number;
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.3, 0.1, 260, 36, 2, 3), mat);
    knot.position.y = top + 0.62;
    knot.castShadow = true;
    S.scene.add(ped, knot);

    // 脇役: 柱(素材を全部マットキャップにする)
    const col = S.props.column(2.1, 0.17);
    col.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.material = mat;
    });
    col.position.set(-1.25, 0, -0.45);
    S.scene.add(col);

    // 右: 使っている球の絵そのもの(円盤の UV がそのまま絵の座標になる)
    const swatch = new THREE.Mesh(
      new THREE.CircleGeometry(0.26, 96),
      S.track(new THREE.MeshBasicMaterial({ map: tex })),
    );
    swatch.position.set(1.2, 1.05, 0.1);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.272, 0.282, 96), S.mat.glow("violet", 1.4));
    ring.position.copy(swatch.position);
    const stem = S.props.block(0.04, 0.78, 0.04, S.mat.metal("graphite"));
    stem.position.set(1.2, 0, 0.1);
    S.scene.add(swatch, ring, stem);

    S.camera.fov = 30;
    const base = new THREE.Vector3(0.3, 1.55, 4.4);
    S.camera.position.copy(base);
    S.target.set(0, 0.95, 0);
    swatch.lookAt(base);
    ring.lookAt(base);
    const shadow = studio.contactShadow(0.5, 0.4);
    shadow.position.y = top + 0.003;

    return {
      update(t, on) {
        const a = (t / 8) * TAU; // 8 秒で 1 周
        knot.rotation.set(0.35, a, 0);
        u.uMatcapOn!.value = on ? 1 : 0;
        // カメラは左右に 16° 回り込む(マットキャップの光がカメラに付いてくるのが分かる)
        const sway = Math.sin(a) * 0.28;
        S.camera.position.set(
          base.x * Math.cos(sway) + base.z * Math.sin(sway),
          base.y,
          -base.x * Math.sin(sway) + base.z * Math.cos(sway),
        );
      },
      hud(t, on) {
        const sway = Math.sin((t / 8) * TAU) * 16;
        return {
          tag: on ? "視点空間の法線 xy で球の絵を引く" : "舞台の光での拡散だけ",
          lines: [
            on ? `uv = n.xy × 0.495 + 0.5 · mix ${fmt.num(u.uMix!.value)} · fix ${fmt.num(u.uViewFix!.value)}` : "diffuse = N·L(キーライト)",
            `camera ${fmt.deg(sway)} · knot 8s / 1 周`,
          ],
        };
      },
      select: [knot],
      uniforms: [
        { key: "uMix", label: "混ぜる割合", min: 0, max: 1, step: 0.01, value: 1, digits: 2, apply: (v) => (u.uMix!.value = v) },
        { key: "uGain", label: "絵の明るさ", min: 0.4, max: 2, step: 0.01, value: 1, digits: 2, apply: (v) => (u.uGain!.value = v) },
        { key: "uViewFix", label: "視線の補正", min: 0, max: 1, step: 0.01, value: 1, digits: 2, apply: (v) => (u.uViewFix!.value = v) },
      ],
    };
  },
};
export default demo;
