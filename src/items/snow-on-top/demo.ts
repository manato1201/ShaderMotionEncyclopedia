/* 上向きの面に積もる雪。比較の off は「雪なし」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { rng } from "../../kit/math";
import { createSnowOnTopMaterial } from "./three";
import { lantern } from "../../kit/dressing";
import { rockGeometry } from "../../kit/nature";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "snow-on-top",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "teal");
    S.scene.add(ped, S.props.mark(1.3, "teal"));
    const top = ped.userData.top as number;
    const mat = studio.bind(createSnowOnTopMaterial());
    // 雪の境目が分かる形: 岩と石灯籠と倒木
    // なめらかな法線にして、雪の境目が面ごとに割れないようにする
    const stone = rockGeometry(7, 2);
    stone.deleteAttribute("normal");
    stone.deleteAttribute("uv");
    const smooth = mergeVertices(stone);
    smooth.computeVertexNormals();
    const hero = new THREE.Mesh(smooth, mat);
    hero.scale.set(0.62, 0.48, 0.56);
    hero.position.set(-0.36, top + 0.3, 0.12);
    const lamp = lantern(mat);
    lamp.position.set(0.5, top, -0.12);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.85, 28, 6), mat);
    trunk.rotation.set(0, 0.35, Math.PI / 2);
    trunk.position.set(0.28, top + 0.15, 0.48);
    for (const m of [hero, trunk]) m.castShadow = m.receiveShadow = true;
    S.scene.add(hero, lamp, trunk);

    // snowfall: 固定シードの粒を時間で落とす(同じ t なら同じ絵)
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
      color: "#ffffff", size: 0.02, transparent: true, opacity: 0.75, depthWrite: false,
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
          const fall = (base[i * 3 + 1]! + t * 1 / 6) % 1;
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
          tag: on ? "上向きの所だけ白い" : "雪なし",
          lines: [`threshold ${fmt.num(u.uThreshold!.value)} · t ${fmt.sec(t)}`],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uThreshold", label: "しきい値", min: 0, max: 1, step: 0.05, value: 0.55, digits: 2, apply: (v) => (u.uThreshold!.value = v) },
      ],
    };
  },
};
export default demo;
