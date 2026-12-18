/* 2Dメタボール。ガラスの水槽の中で、色の雫が融合と分離を繰り返す。
   比較の off は「ただの円の集まり」、on は「場のしきい値で融合する」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "metaballs-2d",
  still: 2.5,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.3, focus: new THREE.Vector3(0, 1.7, 0) });
    const mat = S.track(createMaterial());
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    // 水槽: ガラスの箱と台
    const tank = new THREE.Group();
    const water = new THREE.Mesh(new THREE.PlaneGeometry(4.35, 3.0), mat);
    water.position.set(0, 1.85, 0);
    const glassMat = S.track(new THREE.MeshPhysicalMaterial({
      color: 0xbfe4f2, transparent: true, opacity: 0.10, roughness: 0.08, metalness: 0,
    }));
    const glass = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.14, 0.55), glassMat);
    glass.position.set(0, 1.85, 0.02);
    const frameTop = S.props.block(4.66, 0.12, 0.72, S.mat.metal("graphite"));
    frameTop.position.set(0, 3.42, 0.02);
    const frameBottom = S.props.block(4.66, 0.16, 0.72, S.mat.metal("graphite"));
    frameBottom.position.set(0, 0.2, 0.02);
    const stand = S.props.block(3.6, 0.22, 0.9, S.mat.matte("graphite"));
    stand.position.set(0, 0, 0.02);
    tank.add(water, glass, frameTop, frameBottom, stand);
    S.scene.add(tank, S.props.mark(1.5, "teal").translateZ(0.4));

    S.camera.fov = 34;
    S.camera.position.set(0.9, 2.1, 5.7);
    S.target.set(0, 1.8, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "場のしきい値で融合する" : "ただの円の集まり",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 球 6 個`,
            on ? `場 r²/d² の和 · しきい値 ${fmt.num(u.uThreshold!.value)}` : "場を使わない円",
          ],
        };
      },
      uniforms: [
        { key: "uAmount", label: "光沢の強さ", min: 0, max: 2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
        { key: "uThreshold", label: "しきい値", min: 0.5, max: 1.8, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uThreshold!.value = v) },
      ],
    };
  },
};
export default demo;
