/* スポットライトの円錐(内角と外角)。比較の off は「円錐なし(点光源)」、on は「内角 18°・外角 32° の円錐」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createSpotLightConeMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "spot-light-cone",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 48, keyIntensity: 0.6, rim: 0.0, env: 0.05, focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(
      S.track(createSpotLightConeMaterial({ base: "#d9d3c8", accent: "#ffb056" })),
    );
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const uv = mat.uniforms as unknown as Record<
      string,
      THREE.IUniform<THREE.Vector3>
    >;

    const stage = new THREE.Group();
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 4.4), mat);
    wall.position.set(0, 1.7, -1.15);
    stage.add(wall);
    const hero = S.props.figure();
    hero.position.set(0, 0, 0.1);
    const ballL = new THREE.Mesh(new THREE.SphereGeometry(0.34, 48, 36), mat);
    ballL.position.set(-1.35, 0.42, 0.15);
    ballL.castShadow = true;
    const ballR = new THREE.Mesh(new THREE.SphereGeometry(0.34, 48, 36), mat);
    ballR.position.set(1.35, 0.42, 0.15);
    ballR.castShadow = true;
    stage.add(hero, ballL, ballR);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 32, 24), S.mat.glow("amber", 3.2));
    orb.position.set(0, 1.7, 1.3);
    stage.add(orb);
    S.scene.add(stage);
    const coneGeo = new THREE.ConeGeometry(1.55, 2.9, 48, 1, true);
    coneGeo.translate(0, -1.45, 0);
    const coneMat = S.track(new THREE.MeshBasicMaterial({
      color: "#ffb056", transparent: true, opacity: 0.07,
      depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    }));
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.copy(orb.position);
    stage.add(cone);
    const spotTarget = new THREE.Vector3(0, 0.95, -1.15);
    const downAxis = new THREE.Vector3(0, -1, 0);

    S.camera.fov = 34;
    S.camera.position.set(0, 1.7, 5.4);
    S.target.set(0, 1.15, -0.3);

    return {
      update(t, on) {
        const a = (t / 8) * TAU;
        // 舞台は止め、光や遮蔽物を動かす
        u.uOn!.value = on ? 1 : 0;
        const lx = Math.sin(a) * 0.8;
        orb.position.set(lx, 2.6, 1.5);
        cone.visible = on;
        cone.position.copy(orb.position);
        cone.quaternion.setFromUnitVectors(
          downAxis,
          spotTarget.clone().sub(orb.position).normalize(),
        );
        uv.uLightPos!.value.set(lx, 2.6, 1.5);
      },
      hud(_t, on) {
        return {
          tag: on ? "円錐の内側だけを照らす" : "円錐なし(点光源)",
          lines: [
            `inner ${fmt.deg(u.uInnerDeg!.value)} · outer ${fmt.deg(u.uOuterDeg!.value)}`,
            `intensity ${fmt.num(u.uIntensity!.value, 1)}`,
          ],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uInnerDeg", label: "内角(度)", min: 5.0, max: 40.0, step: 1.0, value: 18.0, digits: 0, apply: (v) => (u.uInnerDeg!.value = v) },
        { key: "uOuterDeg", label: "外角(度)", min: 10.0, max: 60.0, step: 1.0, value: 32.0, digits: 0, apply: (v) => (u.uOuterDeg!.value = v) },
        { key: "uIntensity", label: "光源の強さ", min: 1.0, max: 10.0, step: 0.5, value: 5.0, digits: 1, apply: (v) => (u.uIntensity!.value = v) },
      ],
    };
  },
};
export default demo;
