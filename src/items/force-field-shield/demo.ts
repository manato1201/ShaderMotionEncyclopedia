
/* シールドバリア。人物を包む球面に光弾が当たり波紋が広がる。off は弾が届く。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp } from "../../kit/math";
import { SHIELD_LOOP, createShieldMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "force-field-shield",
  still: 1.15,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 46, env: 0.3, focus: new THREE.Vector3(0, 1.1, 0) });
    const pedestal = S.props.pedestal(1.15, 0.22, "teal");
    S.scene.add(pedestal);
    const figure = S.props.figure("bone");
    figure.position.y = 0.23;
    S.scene.add(figure);
    const shieldMat = studio.bind(createShieldMaterial());
    const shield = new THREE.Mesh(new THREE.SphereGeometry(1.35, 64, 40), shieldMat);
    shield.position.y = 1.15;
    S.scene.add(shield);
    // 敵の砲台と光弾2発
    const turrets: THREE.Group[] = [];
    const bolts: THREE.Mesh[] = [];
    const starts = [new THREE.Vector3(3.4, 1.75, 1.6), new THREE.Vector3(-3.2, 2.1, 1.9)];
    const hits = [new THREE.Vector3(0.95, 1.55, 0.62), new THREE.Vector3(-0.82, 1.8, 0.68)];
    for (let i = 0; i < 2; i++) {
      const g = new THREE.Group();
      const base = S.props.block(0.55, 0.8, 0.55, S.mat.metal("graphite"));
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.8, 16), S.mat.metal("stone"));
      barrel.rotation.z = Math.PI / 2.4;
      barrel.position.set(i === 0 ? -0.3 : 0.3, 1.0, 0);
      barrel.castShadow = true;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), S.mat.glow("coral", 3));
      eye.position.y = 0.95;
      g.add(base, barrel, eye);
      g.position.set(starts[i]!.x, 0, starts[i]!.z);
      turrets.push(g);
      S.scene.add(g);
      const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), S.mat.glow("#ff8a5c", 4));
      bolt.scale.set(2.2, 0.7, 0.7);
      bolts.push(bolt);
      S.scene.add(bolt);
    }
    S.camera.fov = 38;
    S.camera.position.set(0.6, 2.0, 6.0);
    S.target.set(0, 1.2, 0);
    const u = shieldMat.uniforms as Record<string, THREE.IUniform<number>>;
    let rippleAge = 9;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        shield.visible = on;
        const tt = ((t % SHIELD_LOOP) + SHIELD_LOOP) % SHIELD_LOOP;
        rippleAge = Math.min((tt - 0.9 + SHIELD_LOOP) % SHIELD_LOOP, (tt - 2.9 + SHIELD_LOOP) % SHIELD_LOOP);
        for (let i = 0; i < 2; i++) {
          const fire = i === 0 ? 0.2 : 2.2;
          const hitT = fire + 0.7;
          const end = on ? hits[i]! : new THREE.Vector3(0, 1.25, 0.2);
          const bolt = bolts[i]!;
          if (tt >= fire && tt < hitT) {
            const k = (tt - fire) / 0.7;
            bolt.visible = true;
            bolt.position.lerpVectors(starts[i]!, end, k * k * 0.4 + k * 0.6);
            bolt.lookAt(end);
          } else if (!on && tt >= hitT && tt < hitT + 0.25) {
            bolt.visible = true;
            bolt.position.copy(end);
            figure.rotation.z = Math.sin((tt - hitT) / 0.25 * Math.PI) * 0.12 * (i === 0 ? -1 : 1);
          } else {
            bolt.visible = false;
            if (on) figure.rotation.z = 0;
          }
        }
        figure.position.y = 0.23 + Math.sin(tt / SHIELD_LOOP * Math.PI * 4) * 0.012;
      },
      hud(t, on) {
        const tt = ((t % SHIELD_LOOP) + SHIELD_LOOP) % SHIELD_LOOP;
        return {
          tag: on ? "バリアが弾を受け止める" : "バリアなし(弾が届く)",
          lines: [
            `t ${fmt.sec(tt)} / ${SHIELD_LOOP}s`,
            on ? `波紋 age ${fmt.num(clamp(rippleAge, 0, 9))}s · 半径 1.35` : "shield off",
          ],
        };
      },
      select: [shield],
      uniforms: [
        { key: "uIntensity", label: "バリアの明るさ", min: 0.3, max: 2.2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uIntensity!.value = v) },
      ],
    };
  },
};
export default demo;
