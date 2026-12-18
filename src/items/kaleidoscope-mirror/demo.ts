/* 万華鏡。夕景の絵を鏡のくさびで折り返し、丸い万華鏡の筒で見せる。
   比較の off は「元の夕景を円く切り抜く」、on は「鏡で折り返した対称模様」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { pictureTexture, paintDusk } from "../../kit/scenery";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "kaleidoscope-mirror",
  still: 3.0,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.4, focus: new THREE.Vector3(0, 1.7, 0) });
    const picture = S.track(pictureTexture(paintDusk(), false));
    const mat = S.track(createMaterial(picture));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const tube = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.55, 128), mat);
    disc.position.y = 1.85;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.57, 0.09, 24, 128), S.mat.metal("#c9a24d"));
    rim.position.y = 1.85;
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(1.62, 1.62, 0.5, 96, 1, true),
      S.mat.ceramic("#3a2a5e"),
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 1.85, -0.28);
    tube.add(disc, rim, barrel);
    // 枠の宝石と脚
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.07),
        S.mat.glow(i % 3 === 0 ? "coral" : i % 3 === 1 ? "teal" : "amber", 1.6),
      );
      gem.position.set(Math.cos(a) * 1.57, 1.85 + Math.sin(a) * 1.57, 0.09);
      tube.add(gem);
    }
    for (const sx of [-1, 1]) {
      const leg = S.props.block(0.12, 0.55, 0.5, S.mat.metal("graphite"));
      leg.position.set(sx * 0.95, 0, -0.1);
      leg.rotation.z = sx * 0.18;
      tube.add(leg);
    }
    S.scene.add(tube, S.props.mark(1.3, "violet"));

    S.camera.fov = 34;
    S.camera.position.set(1.1, 2.1, 4.9);
    S.target.set(0, 1.8, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        tube.rotation.y = Math.sin((t / LOOP) * Math.PI * 2) * 0.08;
      },
      hud(t, on) {
        return {
          tag: on ? "鏡で折り返した対称模様" : "元の夕景を円く切り抜く",
          lines: [
            `回転 ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `くさび ${fmt.num(u.uSegments!.value, 0)} 枚 · 鏡像の繰り返し` : "折り返しなし",
          ],
        };
      },
      select: [disc],
      uniforms: [
        { key: "uAmount", label: "写す範囲の広さ", min: 0.4, max: 1.8, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
        { key: "uSegments", label: "くさびの枚数", min: 4, max: 24, step: 2, value: 12, digits: 0, apply: (v) => (u.uSegments!.value = v) },
      ],
    };
  },
};
export default demo;
