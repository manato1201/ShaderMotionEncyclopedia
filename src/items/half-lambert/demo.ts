/* ハーフランバート。台座の上のマネキンが回り、影の側へ光が回り込む様子を見る。比較の off は「N·L のまま」。 */
import * as THREE from "three";
import { TAU } from "../../kit/math";
import { createHalfLambertMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "half-lambert",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -55, keyElevation: 42, focus: new THREE.Vector3(0, 1.1, 0) });
    const ped = S.props.pedestal(0.8, 0.55, "amber");
    S.scene.add(ped, S.props.mark(1.25, "amber"));
    const top = ped.userData.top as number;

    const mat = studio.bind(createHalfLambertMaterial({ base: "#e4dfd6" }));
    const figure = S.props.figure("bone");
    figure.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) (c as THREE.Mesh).material = mat;
    });
    figure.position.y = top;
    S.scene.add(figure);

    const shadow = studio.contactShadow(0.7, 0.55);
    shadow.position.y = top + 0.004;

    S.camera.fov = 30;
    S.camera.position.set(2.4, 2.1, 4.2);
    S.target.set(0, top + 0.85, 0);

    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uOn!.value = on ? 1 : 0;
        figure.rotation.y = (t / 6) * TAU; // 6 秒で 1 周(ループの頭と尻で一致)
      },
      hud(_t, on) {
        return {
          tag: on ? "(N·L×0.5+0.5)² で回り込む" : "N·L のまま(境目で落ちる)",
          lines: [on ? "境目 N·L=0 で 0.25" : "境目 N·L=0 で 0"],
        };
      },
      select: [figure],
    };
  },
};
export default demo;
