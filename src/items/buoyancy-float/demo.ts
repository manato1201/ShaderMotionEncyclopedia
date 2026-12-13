/* 浮力で浮く: 水槽に箱を落とし、喫水を中心とした減衰の揺れを見せる。
   比較の off は密度比 1 で底まで沈む演出(実際は中立)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { floatLoop, type Buoyancy } from "./three";
import type { Demo } from "../../demos/types";

const ON: Buoyancy = { height: 0.5, densityRatio: 0.6, period: 2, damping: 0.12 };
const OFF: Buoyancy = { ...ON, densityRatio: 1 };
const WATER_Y = 1.05;

const demo: Demo = {
  id: "buoyancy-float",
  still: 1.5,
  setup(S) {
    S.studio({ keyAzimuth: -32, keyElevation: 54, focus: new THREE.Vector3(0, 0.8, 0) });
    // 水槽: 底と半透明の水、強い水面の線
    const tankBase = S.props.block(2.3, 0.14, 1.5, S.mat.matte("graphite"));
    S.scene.add(tankBase, S.props.mark(1.45, "teal"));
    const waterMat = S.track(new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#1d5f63"), transparent: true, opacity: 0.45, roughness: 0.15,
    }));
    const water = new THREE.Mesh(new THREE.BoxGeometry(2.1, WATER_Y - 0.14, 1.3), waterMat);
    water.position.y = 0.14 + (WATER_Y - 0.14) / 2;
    S.scene.add(water);
    const surface = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.018, 1.34), S.mat.glow("teal", 1.5));
    surface.position.y = WATER_Y;
    S.scene.add(surface);
    const box = S.props.block(0.8, ON.height, 0.8, S.mat.ceramic("bone"));
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.07, 0.82), S.mat.ceramic("teal"));
    stripe.position.y = ON.height * 0.4;
    box.add(stripe);
    S.scene.add(box);

    S.camera.fov = 34;
    S.camera.position.set(2.5, 2.1, 4.7);
    S.target.set(0, 0.85, 0);
    return {
      update(t, on) {
        const depth = floatLoop(t, on ? ON : OFF);
        box.position.set(0, WATER_Y - depth, 0);
        box.rotation.z = on ? 0.03 * Math.sin((2 * Math.PI * t) / ON.period) : 0;
      },
      hud(t, on) {
        const b = on ? ON : OFF;
        const depth = floatLoop(t, b);
        return {
          tag: on ? "密度比 0.6 で浮く" : "密度が水と同じ(沈む)",
          lines: [
            `喫水 ${fmt.num(depth)} / 高さ ${fmt.num(b.height)}`,
            on ? `沈む割合 ${fmt.pct(depth / b.height)}` : "浮力と重さが釣り合わない",
          ],
        };
      },
      select: [box],
      backstage: { position: new THREE.Vector3(-4.5, 3.2, 4), target: new THREE.Vector3(0, 0.8, 0) },
    };
  },
};
export default demo;
