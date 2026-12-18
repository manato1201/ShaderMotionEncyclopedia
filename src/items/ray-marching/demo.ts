/* レイマーチング。右の画面では距離関数の立体が影を持って回り、
   左手前のカメラから表面へ向かう光線が、面に近づくほど小さな刻み
   (半透明の球)で進んで到達点で光る。刻みの球は「距離関数の値だけ
   安全に進める」ことの実景表示で、シェーダー内の歩そのものではない。
   比較の off は「影のない平たい形」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { RAY_MARCHING_LOOP, createRayMarchingMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "ray-marching",
  still: 0.4,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 45, keyIntensity: 1.3, env: 0.18, focus: new THREE.Vector3(0.4, 1.7, -0.8) });
    const screenMat = studio.bind(createRayMarchingMaterial());
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(5.7, 3.2), screenMat);
    screen.position.set(0.95, 1.98, -1.7);
    S.scene.add(screen);

    // カメラの実物(左手前)。レンズから立体の表面へ光線が伸びる
    const cam = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.5, 0.42), S.mat.matte("graphite"));
    body.castShadow = true;
    cam.add(body);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.56, 0.46), S.mat.rubber());
    grip.position.set(-0.42, -0.03, 0);
    cam.add(grip);
    const hump = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.34), S.mat.matte("graphite"));
    hump.position.set(0, 0.33, 0);
    cam.add(hump);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.42, 32), S.mat.metal("stone"));
    lens.rotation.z = Math.PI / 2;
    lens.position.set(0.55, 0.02, 0);
    lens.castShadow = true;
    cam.add(lens);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.155, 32), S.mat.glow("amber", 1.8));
    glass.rotation.y = Math.PI / 2;
    glass.position.set(0.77, 0.02, 0);
    cam.add(glass);
    const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.05, 12), S.mat.metal("stone"));
    tripod.position.set(0, -0.78, 0);
    cam.add(tripod);
    for (let i = 0; i < 3; i++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.95, 8), S.mat.metal("stone"));
      const a = (i / 3) * Math.PI * 2 + 0.5;
      leg.position.set(Math.cos(a) * 0.24, -1.18, Math.sin(a) * 0.24);
      leg.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
      cam.add(leg);
    }
    cam.position.set(-2.35, 1.62, 0.95);
    cam.rotation.y = 0.42;   // レンズ先端が光線の始点に一致する向き
    S.scene.add(cam);

    // 光線: レンズ先端から立体の表面(画面上の到達点)へ。
    // 刻みの球は面に近づくほど小さくなる(距離関数の値が小さくなる)
    const rayStart = new THREE.Vector3(-1.68, 1.68, 0.66);
    const rayHit = new THREE.Vector3(0.35, 2.32, -1.66);
    const rayDir = rayHit.clone().sub(rayStart);
    const rayLen = rayDir.length();
    const rayMat = S.track(new THREE.MeshBasicMaterial({
      color: "#ffb056", transparent: true, opacity: 0.75, depthWrite: false,
    }));
    const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, rayLen, 10), rayMat);
    ray.position.copy(rayStart).add(rayHit).multiplyScalar(0.5);
    ray.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), rayDir.clone().normalize());
    S.scene.add(ray);

    const stepFrac = [0.1, 0.34, 0.55, 0.72, 0.85, 0.94];
    const stepRadii = [0.42, 0.36, 0.29, 0.22, 0.15, 0.09];
    const steps: THREE.Mesh[] = [];
    const stepMats: THREE.MeshBasicMaterial[] = [];
    stepFrac.forEach((f, i) => {
      const m = S.track(new THREE.MeshBasicMaterial({
        color: "#ffb056", transparent: true, opacity: 0.16, depthWrite: false,
      }));
      const ball = new THREE.Mesh(new THREE.SphereGeometry(stepRadii[i]!, 28, 20), m);
      ball.position.copy(rayStart).lerp(rayHit, f);
      const wire = new THREE.Mesh(
        new THREE.SphereGeometry(stepRadii[i]!, 14, 10),
        S.track(new THREE.MeshBasicMaterial({
          color: "#ffd9a0", wireframe: true, transparent: true, opacity: 0.35, depthWrite: false,
        })),
      );
      ball.add(wire);
      steps.push(ball);
      stepMats.push(m);
      S.scene.add(ball);
    });
    // 到達点の閃光(星型に伸びる2枚の板+芯)
    const hitGroup = new THREE.Group();
    hitGroup.position.copy(rayHit);
    const hitCore = new THREE.Mesh(new THREE.SphereGeometry(0.055, 18, 14), S.mat.glow("amber", 3.2));
    hitGroup.add(hitCore);
    for (const rot of [0, Math.PI / 2]) {
      const spike = new THREE.Mesh(
        new THREE.PlaneGeometry(0.62, 0.07),
        S.track(new THREE.MeshBasicMaterial({
          color: "#ffe2b0", transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide,
        })),
      );
      spike.rotation.z = rot;
      hitGroup.add(spike);
    }
    S.scene.add(hitGroup);
    // 進む光の玉(刻みを順にたどる)
    const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 14), S.mat.glow("amber", 3));
    S.scene.add(pulse);

    S.camera.fov = 38;
    S.camera.position.set(-0.35, 2.05, 5.6);
    S.target.set(0.15, 1.8, -0.6);
    const u = screenMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        // 2秒で1巡の刻み巡り(10秒ループに5周期で頭尾がつながる)
        const cyc = (((t % 2) + 2) % 2) / 2;
        pulse.position.copy(rayStart).lerp(rayHit, Math.min(cyc * 1.12, 1));
        steps.forEach((ball, i) => {
          const lit = cyc >= stepFrac[i]! - 0.04;
          stepMats[i]!.opacity = lit ? 0.3 : 0.12;
          ball.scale.setScalar(lit ? 1.06 : 1);
        });
        hitGroup.scale.setScalar(cyc > 0.9 ? 1 + (cyc - 0.9) * 4 : 1);
        rayMat.opacity = on ? 0.8 : 0.45;
      },
      hud(t, on) {
        const deg = ((t % RAY_MARCHING_LOOP) / RAY_MARCHING_LOOP) * 360;
        return {
          tag: on ? "影のある立体" : "影のない平たい形",
          lines: [
            `t ${fmt.sec(t % RAY_MARCHING_LOOP)} / ${RAY_MARCHING_LOOP}s · カメラ ${fmt.deg(deg)}`,
            `stepCount ${fmt.num(u.uStepCount!.value, 0)} · shadowSoft ${fmt.num(u.uShadowSoft!.value)} · 刻みは面へ近づくほど小さい`,
          ],
        };
      },
      select: [screen],
      uniforms: [
        { key: "uStepCount", label: "マーチの歩数", min: 16, max: 80, step: 4, value: 48, digits: 0, apply: (v) => (u.uStepCount!.value = v) },
        { key: "uShadowSoft", label: "影の柔らかさ", min: 0, max: 1, step: 0.05, value: 0.6, digits: 2, apply: (v) => (u.uShadowSoft!.value = v) },
      ],
    };
  },
};
export default demo;
