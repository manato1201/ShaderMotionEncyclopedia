/* 薄膜の虹色。比較の off は「単色のまま」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createIridescentFilmMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "iridescent-film",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "teal");
    S.scene.add(ped, S.props.mark(1.3, "teal"));
    const top = ped.userData.top as number;
    const mat = studio.bind(createIridescentFilmMaterial());
    const hero = new THREE.Mesh(new THREE.SphereGeometry(0.62, 128, 96), mat);
    hero.position.y = top + 0.78;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.012, 12, 128), S.mat.chrome());
    ring.rotation.x = Math.PI / 2.4;
    ring.position.copy(hero.position);
    S.scene.add(hero, ring);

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
          tag: on ? "角度で色が変わる" : "単色のまま",
          lines: [`thickness ${fmt.num(u.uThickness!.value, 1)} · t ${fmt.sec(t)}`],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uThickness", label: "膜の厚さ", min: 0.5, max: 5, step: 0.1, value: 2.4, digits: 1, apply: (v) => (u.uThickness!.value = v) },
      ],
    };
  },
};
export default demo;
