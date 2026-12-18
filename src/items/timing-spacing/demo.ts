/* タイミングとスペーシング。比較の off は「等速で等間隔に進む」、on は「両端で詰まり、中間で広がる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { positionAt, velocityAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "timing-spacing",
  still: 0.8,
  setup(S) {
    S.studio({ keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.0, 0) });

    // レールと両端の柱
    const rail = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.06, 0.3), S.mat.matte("graphite"));
    rail.position.set(0, 0.55, 0);
    S.scene.add(rail);
    for (const sx of [-1, 1]) {
      const post = S.props.column(1.5, 0.11);
      post.position.set(sx * 1.55, 0, -0.35);
      S.scene.add(post);
      const flag = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 4), S.mat.glow(sx < 0 ? "teal" : "amber", 1.8));
      flag.position.set(sx * 1.55, 1.72, -0.35);
      flag.rotation.z = sx * Math.PI / 2;
      S.scene.add(flag);
    }
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.26, 40, 30), S.mat.ceramic("coral"));
    ball.castShadow = true;
    S.scene.add(ball);
    // 残像(等時間間隔の過去位置)
    const ghosts: THREE.Mesh[] = [];
    const ghostMats: THREE.MeshBasicMaterial[] = [];
    for (let i = 0; i < 9; i++) {
      const gm = new THREE.MeshBasicMaterial({ color: "#ffb056", transparent: true, opacity: 0.30 - i * 0.03, depthWrite: false });
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.24, 28, 20), gm);
      S.scene.add(g);
      ghosts.push(g);
      ghostMats.push(gm);
    }
    const base = S.props.pedestal(1.9, 0.22, "amber");
    base.scale.z = 0.55;
    S.scene.add(base);

    S.camera.fov = 38;
    S.camera.position.set(1.6, 1.9, 4.8);
    S.target.set(0, 0.95, 0);
    return {
      update(t, on) {
        const x = positionAt(t, on);
        const arc = Math.sin(((x / 2.6) + 0.5) * Math.PI) * 0.30;
        ball.position.set(x, 0.88 + arc, 0);
        const squash = 1 - Math.min(0.22, Math.abs(velocityAt(t, on)) * 0.06);
        ball.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
        ghosts.forEach((g, i) => {
          const gt = t - (i + 1) * 0.22;
          const gx = positionAt(gt, on);
          const garc = Math.sin(((gx / 2.6) + 0.5) * Math.PI) * 0.30;
          g.position.set(gx, 0.88 + garc, 0);
        });
      },
      hud(t, on) {
        const v = velocityAt(t, on);
        return {
          tag: on ? "両端で詰まり、中間で広がる" : "等速で等間隔に進む",
          lines: [
            `位置 ${fmt.num(positionAt(t, on))}m · 速度 ${fmt.num(Math.abs(v))}m/s`,
            on ? "残像 0.22s 刻み · 間隔が速度を表す" : "残像 0.22s 刻み · 間隔は一定",
          ],
        };
      },
    };
  },
};
export default demo;
