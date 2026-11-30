/* 放射状のぼかし。両脇に箱の並ぶ通路を、箱がカメラへ向かって流れてくる。通路の奥を向いたカメラの絵に、
   放射状のぼかしを掛けて門形の枠に吊った板へ映す。比較の off は「ぼかしなし」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { fract, rng } from "../../kit/math";
import { attachFeed, createFeedTarget, createRadialBlurMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;
const CYCLES = 2; // ループの間に箱の列が 1 周する回数
const COUNT = 28;
const NEAR = 1.6; // 箱がいちばん手前に来る z
const LENGTH = 15; // 通路の長さ
const PANEL_W = 2.4;
const PANEL_H = 1.5;

const demo: Demo = {
  id: "radial-blur",
  still: 0.9,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 46, focus: new THREE.Vector3(-1, 0.8, -2) });

    // 通路と、流れてくる箱(固定シードで大きさ・高さを決める)
    const lane = new THREE.Group();
    lane.position.x = -2.3;
    const rand = rng(7);
    const glow = S.mat.glow("amber", 2.6);
    const boxes = Array.from({ length: COUNT }, (_, i) => {
      const s = 0.22 + rand() * 0.3;
      const side = i % 2 === 0 ? -1 : 1;
      const m = i % 4 === 1 ? glow : S.mat.ceramic(i % 3 === 0 ? "stone" : "bone");
      const b = S.props.block(s, s * (1 + rand()), s, m);
      b.position.x = side * (0.75 + rand() * 0.35);
      b.position.y = rand() < 0.3 ? 1.2 + rand() * 0.4 : 0;
      b.rotation.y = rand() * 0.6;
      lane.add(b);
      return { b, offset: i / COUNT };
    });
    S.scene.add(lane);

    // 通路の手前で奥を向くカメラ(小道具)と、その位置の撮影用カメラ
    const camPos = new THREE.Vector3(-2.3, 0.85, 2.4);
    const feedCam = new THREE.PerspectiveCamera(48, PANEL_W / PANEL_H, 0.1, 40);
    feedCam.position.copy(camPos);
    feedCam.lookAt(-2.3, 0.85, -10);
    const rig = new THREE.Group();
    rig.position.copy(camPos);
    rig.lookAt(-2.3, 0.85, 10); // 小道具のレンズの向き(+z の側にレンズを付けるので反対を向かせる)
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.26), S.mat.matte("ink"));
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.12, 32), S.mat.metal("graphite"));
    lens.rotation.x = Math.PI / 2;
    lens.position.z = -0.18;
    rig.add(body, lens);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, camPos.y - 0.1, 12), S.mat.metal("graphite"));
    pole.position.set(camPos.x, (camPos.y - 0.1) / 2, camPos.z);
    S.scene.add(rig, pole);

    // 枠に吊った板(ここにぼかした絵が映る)
    const target = S.track(createFeedTarget(320, 200));
    const mat = S.track(createRadialBlurMaterial(target));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const gantry = S.props.gantry(PANEL_W + 0.5, 2.55, "amber");
    gantry.position.set(1.0, 0, -0.4);
    gantry.rotation.y = -0.25;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(PANEL_W, PANEL_H), mat);
    panel.position.set(0, 1.5, 0.02);
    const back = S.props.block(PANEL_W + 0.08, PANEL_H + 0.08, 0.03, S.mat.matte("ink"));
    back.position.set(0, 1.5 - (PANEL_H + 0.08) / 2, -0.01);
    gantry.add(panel, back);
    S.scene.add(gantry);
    attachFeed(panel, { camera: feedCam, target, hide: [panel, rig] });

    S.camera.fov = 36;
    S.camera.position.set(1.4, 1.9, 6.0);
    S.target.set(-0.4, 1.1, -1.0);

    return {
      update(t, on) {
        for (const { b, offset } of boxes) b.position.z = NEAR - LENGTH + fract((t / LOOP) * CYCLES + offset) * LENGTH;
        u.uBlurOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "中心へ向かって読んで平均" : "ぼかしなし",
          lines: [
            on ? `strength ${fmt.num(u.uStrength!.value, 2)} · samples ${fmt.num(u.uSamples!.value, 0)}` : "1 点だけ読む",
            `箱 ${((LENGTH * CYCLES) / LOOP).toFixed(1)} m/s · 絵 320 × 200`,
          ],
        };
      },
      select: [panel],
      uniforms: [
        { key: "uStrength", label: "ぼかしの長さ", min: 0, max: 0.6, step: 0.01, value: 0.3, digits: 2, apply: (v) => (u.uStrength!.value = v) },
        { key: "uSamples", label: "読む点の数", min: 2, max: 32, step: 1, value: 16, digits: 0, apply: (v) => (u.uSamples!.value = v) },
      ],
    };
  },
};
export default demo;
