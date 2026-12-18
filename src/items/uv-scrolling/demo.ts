/* UVスクロール。比較の off は「模様が止まっている」、on は「模様が流れて動きになる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createUvScrollingMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "uv-scrolling",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });

    const mat = studio.bind(S.track(createUvScrollingMaterial()));
    // 滝の面(少し手前に傾ける)
    const fall = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.9, 1, 24), mat);
    fall.position.set(-0.75, 1.62, -0.7);
    fall.rotation.x = -0.06;
    S.scene.add(fall);
    // 岩壁
    for (const [x, y, sx, sy] of [[-1.95, 1.5, 0.85, 3.1], [0.42, 1.45, 0.7, 2.9], [-0.75, 3.25, 3.1, 0.55]] as const) {
      const rockWall = S.props.block(sx, sy, 0.7, S.mat.ceramic("stone"));
      rockWall.position.set(x, y - sy / 2, -1.0);
      S.scene.add(rockWall);
    }
    // 地面を進む水の帯(同じマテリアル)
    const stream = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 3.4), mat);
    stream.rotation.x = -Math.PI / 2;
    stream.rotation.z = Math.PI;
    stream.position.set(-0.75, 0.03, 0.85);
    S.scene.add(stream);
    // 泡立つ水たまりと岩
    const pool = new THREE.Mesh(new THREE.CircleGeometry(1.05, 48), S.mat.plastic("#7fd0f0"));
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(1.25, 0.025, 0.55);
    S.scene.add(pool);
    for (const [x, z, r] of [[1.9, -0.5, 0.42], [0.75, 1.35, 0.3], [2.15, 0.9, 0.26]] as const) {
      const rock = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), S.mat.ceramic("stone"));
      rock.scale.y = 0.72;
      rock.position.set(x, r * 0.55, z);
      rock.castShadow = true;
      S.scene.add(rock);
    }
    const pine = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.3, 18), S.mat.ceramic("#2e7d4f"));
    pine.position.set(1.85, 1.15, -0.85);
    pine.castShadow = true;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.55, 12), S.mat.matte("graphite"));
    trunk.position.set(1.85, 0.28, -0.85);
    S.scene.add(pine, trunk);

    S.camera.fov = 36;
    S.camera.position.set(2.1, 2.1, 4.6);
    S.target.set(-0.2, 1.45, -0.4);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(t, on) {
        return {
          tag: on ? "模様が流れて動きになる" : "模様が止まっている",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `流速 ${fmt.num(u.uAmount!.value)} · 2 タイル/4s` : "流速 0 · 模様が止まる",
          ],
        };
      },
      uniforms: [
        { key: "uAmount", label: "流速", min: 0, max: 2, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uAmount!.value = v) },
      ],
    };
  },
};
export default demo;
