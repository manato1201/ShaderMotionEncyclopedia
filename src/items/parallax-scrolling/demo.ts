/* パララックススクロール。山・木・柵の層が速さを変えて流れる。比較の off は「全ての層が同じ速さ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { LOOP, offsetAt, speedOf } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "parallax-scrolling",
  still: 2.0,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -30, keyElevation: 52, focus: new THREE.Vector3(0, 1.0, -1) });
    // 空の板と太陽
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), S.mat.matte("#9fc8e8"));
    sky.position.set(0, 2.2, -4.6);
    S.scene.add(sky);
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 18), S.mat.glow("#ffd98a", 2.2));
    sun.position.set(2.6, 2.9, -4.4);
    S.scene.add(sun);
    type Item = { obj: THREE.Object3D; baseX: number; period: number; layer: "far" | "mid" | "near" };
    const items: Item[] = [];
    const addLayer = (layer: Item["layer"], period: number, count: number, make: (i: number) => THREE.Object3D) => {
      for (let i = 0; i < count; i++) {
        const obj = make(i);
        const baseX = -period * count * 0.5 + i * period;
        obj.position.x = baseX;
        S.scene.add(obj);
        items.push({ obj, baseX, period, layer });
      }
    };
    // 遠: 山
    addLayer("far", 2.4, 7, (i) => {
      const g = new THREE.Group();
      const m = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.9 + (i % 3) * 0.35, 5), S.mat.matte("#5d7d99"));
      m.position.y = 0.95;
      m.castShadow = true;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.55, 5), S.mat.ceramic("bone"));
      cap.position.y = 1.72 + (i % 3) * 0.35;
      g.add(m, cap);
      g.position.z = -3.4;
      return g;
    });
    // 中: 木
    addLayer("mid", 1.6, 9, (i) => {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.55, 10), S.mat.matte("#4a3826"));
      trunk.position.y = 0.27;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.15, 12), S.mat.matte(i % 2 ? "#2e5238" : "#38663f"));
      crown.position.y = 1.05;
      crown.castShadow = true;
      g.add(trunk, crown);
      g.position.z = -1.9;
      return g;
    });
    // 近: 柵と茂み
    addLayer("near", 1.2, 11, () => {
      const g = new THREE.Group();
      const post = S.props.block(0.09, 0.62, 0.09, S.mat.matte("#7a5c3d"));
      const rail = S.props.block(1.2, 0.07, 0.05, S.mat.matte("#8a6a45"));
      rail.position.set(0.6, 0.42, 0);
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), S.mat.matte("#3d7048"));
      bush.scale.y = 0.72;
      bush.position.set(0.55, 0.18, 0.22);
      bush.castShadow = true;
      g.add(post, rail, bush);
      g.position.z = 0.55;
      return g;
    });
    // 中央で走る人(基準点)
    const runner = S.props.figure("bone");
    runner.rotation.y = Math.PI / 2;
    runner.position.set(0, 0, -0.5);
    S.scene.add(runner, S.props.mark(0.5, "teal").translateZ(-0.5));
    S.camera.fov = 36;
    S.camera.position.set(0, 1.8, 5.4);
    S.target.set(0, 1.05, -1.2);
    return {
      update(t, on) {
        for (const item of items) {
          const moved = item.baseX - offsetAt(item.layer, t, on);
          const range = item.period * (item.layer === "far" ? 7 : item.layer === "mid" ? 9 : 11);
          const min = -range / 2;
          item.obj.position.x = min + ((((moved - min) % range) + range) % range);
        }
        runner.position.y = Math.abs(Math.sin((t / LOOP) * TAU * 8)) * 0.09;
        runner.rotation.z = 0.06 * Math.sin((t / LOOP) * TAU * 8);
      },
      hud(_t, on) {
        return {
          tag: on ? "遠い層は遅く、近い層は速く" : "全ての層が同じ速さ",
          lines: [
            `速さ 遠 ${fmt.num(speedOf("far", on))} / 中 ${fmt.num(speedOf("mid", on))} / 近 ${fmt.num(speedOf("near", on))} /s`,
            `loop ${LOOP}s · 継ぎ目なし`,
          ],
        };
      },
      select: [runner],
    };
  },
};
export default demo;
