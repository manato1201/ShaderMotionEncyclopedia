/* 布の光沢(逆フレネル)。比較の off は「拡散だけ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createFabricSheenMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "fabric-sheen",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "teal");
    S.scene.add(ped, S.props.mark(1.3, "teal"));
    const top = ped.userData.top as number;
    const mat = studio.bind(createFabricSheenMaterial());
    const hero = new THREE.Mesh(new THREE.TorusKnotGeometry(0.42, 0.17, 220, 36), mat);
    hero.position.y = top + 0.72;
    S.scene.add(hero);

    const shadow = studio.contactShadow(0.8, 0.6);
    shadow.position.y = top + 0.004;
    S.camera.fov = 30;
    S.camera.position.set(2.7, 2.2, 3.6);
    S.target.set(0, top + 0.62, 0);
    const basePos = S.camera.position.clone();
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const a = (t / 6) * TAU;
        hero.rotation.y = a;

        const sway = Math.sin(a) * 0.1;
        S.camera.position.set(
          basePos.x * Math.cos(sway) - basePos.z * Math.sin(sway),
          basePos.y,
          basePos.x * Math.sin(sway) + basePos.z * Math.cos(sway),
        );
      },
      hud(t, on) {
        return {
          tag: on ? "縁ほど白っぽく光る" : "拡散だけ",
          lines: [`sheen ${fmt.num(u.uSheenAmount!.value)} · t ${fmt.sec(t)}`],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uSheenAmount", label: "光沢の強さ", min: 0, max: 2, step: 0.05, value: 0.9, digits: 2, apply: (v) => (u.uSheenAmount!.value = v) },
      ],
    };
  },
};
export default demo;
