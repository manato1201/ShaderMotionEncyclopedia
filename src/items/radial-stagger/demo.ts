/* 中心から広がる時間差。9×9 の球が同じ上下動をし、遅れだけが中心からの距離に比例する。
   比較の off は「一斉」(全員が同じ位相)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import {
  RADIAL_STAGGER,
  applyRadialStagger,
  delayForDistance,
  liftAt,
  radialPositions,
} from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "radial-stagger",
  still: 1.2,
  setup(S) {
    S.studio({
      keyAzimuth: -40,
      keyElevation: 46,
      fogNear: 12,
      fogFar: 30,
      shadowExtent: 4.5,
      focus: new THREE.Vector3(0, 0, 0),
    });

    // 波紋の広がる範囲の目印
    S.scene.add(S.props.mark(2.95, "teal"));

    const radius = 0.15;
    const geo = new THREE.SphereGeometry(radius, 28, 20);
    const bone = S.mat.ceramic("bone");
    const accent = S.mat.glow("teal", 1.6);
    const items: { object: THREE.Object3D; dist: number; baseY: number }[] =
      [];
    let center: THREE.Mesh | null = null;
    let maxDist = 0;
    for (const pos of radialPositions()) {
      const isCenter = pos.dist < 1e-6;
      const mesh = new THREE.Mesh(geo, isCenter ? accent : bone);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.position.set(pos.x, radius, pos.z);
      S.scene.add(mesh);
      items.push({ object: mesh, dist: pos.dist, baseY: radius });
      if (isCenter) center = mesh;
      if (pos.dist > maxDist) maxDist = pos.dist;
    }

    S.camera.position.set(4.6, 3.8, 5.4);
    S.camera.fov = 40;
    S.target.set(0, 0.3, 0);
    applyRadialStagger(items, 0, true);

    return {
      update(t, on) {
        applyRadialStagger(items, t, on);
      },
      hud(t, on) {
        const maxDelay = on ? delayForDistance(maxDist) : 0;
        return {
          tag: on ? "中心からの距離で遅れる" : "一斉(遅れなし)",
          lines: [
            `遅れ ${fmt.num(on ? RADIAL_STAGGER.delayPerUnit : 0)}s/単位 · 最大遅れ ${fmt.num(maxDelay)}s`,
            `中心の高さ ${fmt.num(liftAt(t, 0, on))} · 周期 ${fmt.num(RADIAL_STAGGER.loop, 1)}s`,
          ],
        };
      },
      select: center ? [center] : [],
      backstage: {
        position: new THREE.Vector3(-6.5, 5.5, 6.5),
        target: new THREE.Vector3(0, 0.3, 0),
      },
    };
  },
};
export default demo;
