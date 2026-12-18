/* 汚れ。屋外に置かれたドラム缶の汚れ。比較の off は「塗りたてのきれいなドラム缶」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, fract } from "../../kit/math";
import { DIRT_LOOP, createDirtGrimeMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "dirt-grime",
  still: 1.5,
  setup(S) {
    const studio = S.studio({
      floor: "plain", keyAzimuth: -35, keyElevation: 50, keyIntensity: 2.5,
      rim: 0.8, env: 0.3, fogNear: 9, fogFar: 24,
      focus: new THREE.Vector3(0, 0.8, 0),
    });

    // 後ろの壁と地面の染み
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(11, 4.5), S.mat.matte("#4a4d4a"));
    wall.position.set(0, 2.25, -2.2);
    wall.receiveShadow = true;
    S.scene.add(wall);
    const stain = new THREE.Mesh(
      new THREE.CircleGeometry(1.5, 48),
      new THREE.MeshStandardMaterial({ color: "#1c1a17", roughness: 0.25 }),
    );
    stain.rotation.x = -Math.PI / 2;
    stain.position.set(0.2, 0.004, 0.5);
    stain.scale.set(1.3, 0.8, 1);
    stain.receiveShadow = true;
    S.scene.add(stain);

    // 主役のドラム缶(側面が汚れシェーダー)
    const barrelMat = studio.bind(createDirtGrimeMaterial());
    const barrel = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.7, 64, 1, true), barrelMat);
    body.position.y = 0.85;
    body.castShadow = body.receiveShadow = true;
    barrel.add(body);
    const lidMat = S.mat.metal("#5a5e60");
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 64), lidMat);
    lid.position.y = 1.72;
    lid.castShadow = true;
    barrel.add(lid);
    for (const y of [0.45, 1.25]) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.028, 12, 64), lidMat);
      rib.rotation.x = Math.PI / 2;
      rib.position.y = y;
      rib.castShadow = true;
      barrel.add(rib);
    }
    barrel.position.set(-0.5, 0, 0);
    S.scene.add(barrel);

    // 隣の小さい缶と木箱(大きさと置き場の手がかり)
    const canMat = studio.bind(createDirtGrimeMaterial({ paint: "#8e3b2e" }));
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.85, 48, 1, true), canMat);
    can.position.set(0.85, 0.425, 0.25);
    can.castShadow = can.receiveShadow = true;
    const canLid = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 48), lidMat);
    canLid.position.set(0.85, 0.87, 0.25);
    canLid.castShadow = true;
    S.scene.add(can, canLid);
    const crate = S.props.block(0.9, 0.9, 0.9, S.mat.matte("#6e5a42"));
    crate.position.set(1.9, 0, -0.7);
    crate.rotation.y = 0.4;
    S.scene.add(crate);
    const shadow = studio.contactShadow(1.1, 0.5);
    shadow.position.set(-0.5, 0.003, 0);

    S.camera.fov = 36;
    S.camera.position.set(1.6, 1.9, 4.6);
    S.target.set(0, 0.95, 0);
    const basePos = S.camera.position.clone();
    const u = barrelMat.uniforms as Record<string, THREE.IUniform<number>>;
    const u2 = canMat.uniforms as Record<string, THREE.IUniform<number>>;

    return {
      update(t, on) {
        u.uTime!.value = u2.uTime!.value = t;
        u.uOn!.value = u2.uOn!.value = on ? 1 : 0;
        const a = fract(t / DIRT_LOOP) * TAU;
        S.camera.position.set(
          basePos.x + Math.sin(a) * 0.35,
          basePos.y + Math.sin(a * 2) * 0.05,
          basePos.z + Math.cos(a) * 0.15,
        );
      },
      hud(t, on) {
        return {
          tag: on ? "筋と斑点と下部の黒ずみのある汚れ" : "塗りたてのきれいなドラム缶",
          lines: [
            `t ${fmt.sec(fract(t / DIRT_LOOP) * DIRT_LOOP)} / ${DIRT_LOOP}s`,
            on ? `grime ${fmt.num(u.uGrime!.value, 2)} · rust + streaks + bottom` : "grime 0 · clean paint",
          ],
        };
      },
      select: [body],
      uniforms: [
        { key: "uGrime", label: "汚れ量", min: 0, max: 1.6, step: 0.05, value: 1.0, digits: 2,
          apply: (v) => { u.uGrime!.value = v; u2.uGrime!.value = v; } },
      ],
    };
  },
};
export default demo;
