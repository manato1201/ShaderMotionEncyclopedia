/* 濡れた表面。比較の off は「乾いた面」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { rng } from "../../kit/math";
import { createWetSurfaceMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "wet-surface",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "teal");
    S.scene.add(ped, S.props.mark(1.3, "teal"));
    const top = ped.userData.top as number;
    const mat = studio.bind(createWetSurfaceMaterial());
    const hero = new THREE.Mesh(new THREE.SphereGeometry(0.58, 128, 96), mat);
    hero.position.set(-0.35, top + 0.62, 0);
    const slab = S.props.block(1.1, 0.28, 0.9, mat);
    slab.position.set(0.55, top, 0.1);
    slab.rotation.y = -0.35;
    S.scene.add(hero, slab);

    // rain: 固定シードの粒を時間で落とす(同じ t なら同じ絵)
    const COUNT = 260;
    const rand = rng(1234);
    const base = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      base[i * 3] = (rand() - 0.5) * 3.4;
      base[i * 3 + 1] = rand();
      base[i * 3 + 2] = (rand() - 0.5) * 3.4;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
    const points = new THREE.Points(pGeo, S.track(new THREE.PointsMaterial({
      color: "#9fd8ff", size: 0.012, transparent: true, opacity: 0.75, depthWrite: false,
    })));
    S.scene.add(points);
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

        const pos = pGeo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < COUNT; i++) {
          const fall = (base[i * 3 + 1]! + t * 2 / 6) % 1;
          pos.setXYZ(i, base[i * 3]!, top + 2.2 - fall * 2.2, base[i * 3 + 2]!);
        }
        pos.needsUpdate = true;
        points.visible = on;
        const sway = Math.sin(a) * 0.1;
        S.camera.position.set(
          basePos.x * Math.cos(sway) - basePos.z * Math.sin(sway),
          basePos.y,
          basePos.x * Math.sin(sway) + basePos.z * Math.cos(sway),
        );
      },
      hud(t, on) {
        return {
          tag: on ? "暗く、鏡面が鋭い" : "乾いた面",
          lines: [`wetness ${fmt.num(u.uWetness!.value)} · t ${fmt.sec(t)}`],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uWetness", label: "濡れ具合", min: 0, max: 1, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uWetness!.value = v) },
      ],
    };
  },
};
export default demo;
