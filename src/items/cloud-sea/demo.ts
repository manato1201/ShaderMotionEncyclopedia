/* 雲海。比較の off は「晴れて谷底まで見える」、on は「雲が谷を埋め、峰だけが島になる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createCloudSeaMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "cloud-sea",
  still: 3.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });

    const mat = studio.bind(S.track(createCloudSeaMaterial()));
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.05), mat);
    plate.position.set(0, 2.0, -2.4);
    S.scene.add(plate);
    // 手前の岩場と見上げる人影
    const rock = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 18), S.mat.matte("ink"));
    rock.scale.set(2.6, 0.42, 0.9);
    rock.position.set(-1.9, -0.22, -1.2);
    rock.receiveShadow = true;
    S.scene.add(rock);
    const figure = S.props.figure("bone");
    figure.scale.setScalar(0.85);
    figure.position.set(-1.55, 0.12, -1.15);
    figure.rotation.y = Math.PI;
    S.scene.add(figure);

    S.camera.fov = 34;
    S.camera.position.set(0.3, 2.0, 3.4);
    S.target.set(0, 1.85, -1.2);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(t, on) {
        return {
          tag: on ? "雲が谷を埋め、峰だけが島になる" : "晴れて谷底まで見える",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `雲の厚さ ${fmt.num(u.uAmount!.value)} · 流れ 12s/周期` : "雲なし · 谷底まで見える",
          ],
        };
      },
      uniforms: [
        { key: "uAmount", label: "雲の厚さ", min: 0, max: 2, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uAmount!.value = v) },
      ],
    };
  },
};
export default demo;
