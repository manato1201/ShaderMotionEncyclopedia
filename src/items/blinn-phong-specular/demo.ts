/* 鏡面反射(Phong と Blinn-Phong)。回る結び目に、ハーフベクトルのハイライトが滑る。比較の off は「拡散だけ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createBlinnPhongMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "blinn-phong-specular",
  still: 1.2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -45, keyElevation: 50, focus: new THREE.Vector3(0, 1.2, 0) });
    const ped = S.props.pedestal(0.8, 0.55, "teal");
    S.scene.add(ped, S.props.mark(1.25, "teal"));
    const top = ped.userData.top as number;

    const mat = studio.bind(createBlinnPhongMaterial({ base: "#7fb2c9" }));
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.42, 0.15, 220, 36), mat);
    knot.position.y = top + 0.72;
    S.scene.add(knot);

    const shadow = studio.contactShadow(0.7, 0.55);
    shadow.position.y = top + 0.004;

    S.camera.fov = 30;
    S.camera.position.set(2.5, 2.2, 4.1);
    S.target.set(0, top + 0.68, 0);

    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uOn!.value = on ? 1 : 0;
        const a = (t / 6) * TAU; // 6 秒で 1 周(ループの頭と尻で一致)
        knot.rotation.set(a * 0.5, a, 0);
      },
      hud(_t, on) {
        return {
          tag: on ? "ハーフベクトルの鏡面を足す" : "拡散だけ(つやなし)",
          lines: [`shininess ${fmt.num(u.uShininess!.value, 0)} · spec ${fmt.num(u.uSpecStrength!.value)}`],
        };
      },
      select: [knot],
      uniforms: [
        { key: "uShininess", label: "光沢の指数", min: 4, max: 256, step: 1, value: 64, digits: 0, apply: (v) => (u.uShininess!.value = v) },
        { key: "uSpecStrength", label: "鏡面の強さ", min: 0, max: 1.5, step: 0.05, value: 0.55, digits: 2, apply: (v) => (u.uSpecStrength!.value = v) },
      ],
    };
  },
};
export default demo;
