/* トゥーン水。岩と桟橋の杭のある入り江で、段階の色と泡の輪の水を見せる。
   比較の off は「滑らかな色の水面」、on は「段階の色と泡の輪」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { pictureTexture, paintDusk } from "../../kit/scenery";
import { rng } from "../../kit/math";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "toon-water",
  still: 2.0,
  setup(S) {
    S.studio({ floor: "none", keyAzimuth: -30, keyElevation: 42, focus: new THREE.Vector3(0, 0.6, -0.5) });
    const bg = S.track(pictureTexture(paintDusk(), true));
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(9.6, 6.0),
      S.track(new THREE.MeshBasicMaterial({ map: bg })),
    );
    backdrop.position.set(0, 2.6, -3.4);
    S.scene.add(backdrop);

    const mat = S.track(createMaterial());
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const waterGeo = new THREE.PlaneGeometry(7.2, 4.6, 96, 64);
    waterGeo.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(waterGeo, mat);
    water.position.set(0, 0.32, -0.2);
    water.receiveShadow = true;
    S.scene.add(water);

    // 岩(頂点を乱した二十面体)と桟橋の杭
    const rand = rng(90210);
    const rockAt = (x: number, z: number, s: number) => {
      const geo = new THREE.IcosahedronGeometry(s, 2);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const v = new THREE.Vector3().fromBufferAttribute(pos, i);
        const n = 0.82 + rand() * 0.36;
        v.multiplyScalar(n);
        v.y *= 0.72;
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      geo.computeVertexNormals();
      const rock = new THREE.Mesh(geo, S.mat.matte("#5a6068"));
      rock.position.set(x, 0.32, z);
      rock.castShadow = true;
      rock.receiveShadow = true;
      S.scene.add(rock);
    };
    rockAt(-1.55, -0.75, 0.52);
    rockAt(1.35, -1.15, 0.62);
    rockAt(0.35, -1.85, 0.45);
    rockAt(-0.85, 0.55, 0.34);
    rockAt(1.75, 0.35, 0.38);
    for (const [x, z] of [[-2.3, 0.9], [-1.7, 1.15], [2.35, 0.85], [2.85, 0.5]] as const) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 1.15, 20), S.mat.matte("#6e4525"));
      post.position.set(x, 0.62, z);
      post.castShadow = true;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.07, 20), S.mat.matte("#8a5a2e"));
      cap.position.set(x, 1.22, z);
      S.scene.add(post, cap);
    }
    // 手前の岸
    const shore = S.props.block(7.6, 0.34, 1.1, S.mat.matte("#8a7a5e"));
    shore.position.set(0, 0, 2.35);
    S.scene.add(shore);

    S.camera.fov = 36;
    S.camera.position.set(0.9, 2.5, 5.4);
    S.target.set(0, 0.75, -0.7);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "段階の色と泡の輪" : "滑らかな色の水面",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 泡の輪が広がる`,
            on ? `色 ${fmt.num(u.uSteps!.value, 0)} 段階 · 泡 amount ${fmt.num(u.uAmount!.value)}` : "段階なし・泡なし",
          ],
        };
      },
      select: [water],
      uniforms: [
        { key: "uAmount", label: "泡の濃さ", min: 0, max: 1.5, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
        { key: "uSteps", label: "色の段階数", min: 2, max: 8, step: 1, value: 4, digits: 0, apply: (v) => (u.uSteps!.value = v) },
      ],
    };
  },
};
export default demo;
