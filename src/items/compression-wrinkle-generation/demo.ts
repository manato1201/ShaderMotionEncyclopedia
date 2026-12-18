/* 関節の皺。肘を曲げると内側の布・皮膚が圧縮され、圧縮と直交する皺が寄る(on)。
   off は曲げても内側が滑らかなまま。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, lerp } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 4;

const demo: Demo = {
  id: "compression-wrinkle-generation",
  still: 1.4,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -35,
      keyElevation: 42,
      focus: new THREE.Vector3(0, 1.6, 0),
    });

    const sleeveMat = S.track(new THREE.MeshStandardMaterial({ color: "#7a86a8", roughness: 0.95 }));
    const skinMat = S.track(new THREE.MeshStandardMaterial({ color: "#e8bfa5", roughness: 0.65 }));

    // 上腕(肩から肘へ、固定)
    const shoulder = new THREE.Group();
    shoulder.position.set(-1.7, 2.5, 0);
    shoulder.rotation.z = 0.5;
    S.scene.add(shoulder);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.5, 10, 28), sleeveMat);
    upper.position.y = -0.85;
    upper.castShadow = true;
    shoulder.add(upper);
    const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 20), sleeveMat);
    shoulderBall.castShadow = true;
    shoulder.add(shoulderBall);
    // 胴の一部
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.0, 10, 28), S.mat.ceramic("#4a6b7a"));
    torso.position.set(-2.55, 1.55, -0.4);
    torso.castShadow = true;
    S.scene.add(torso);

    // 肘の支点。前腕はここから回る
    const elbowPos = new THREE.Vector3(-0.85, 1.05, 0);
    const elbow = new THREE.Group();
    elbow.position.copy(elbowPos);
    S.scene.add(elbow);
    const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.33, 28, 20), sleeveMat);
    elbowBall.castShadow = true;
    elbow.add(elbowBall);
    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 1.35, 10, 28), sleeveMat);
    fore.position.y = -0.8;
    fore.castShadow = true;
    elbow.add(fore);
    // 手
    const hand = new THREE.Group();
    hand.position.y = -1.75;
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 18), skinMat);
    palm.scale.set(0.85, 1.15, 0.45);
    palm.castShadow = true;
    hand.add(palm);
    for (let i = 0; i < 4; i++) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.3, 6, 12), skinMat);
      finger.position.set(-0.14 + i * 0.095, -0.42, 0);
      finger.castShadow = true;
      hand.add(finger);
    }
    elbow.add(hand);

    // 肘内側の皺パッチ: 曲面グリッドの頂点を、圧縮量に応じて波打たせる
    const SEG = 36;
    const patchGeo = new THREE.PlaneGeometry(0.8, 0.95, SEG, SEG);
    const patchBase = patchGeo.getAttribute("position").array.slice();
    // 縁が袖へ溶けるよう放射状のアルファでぼかす
    const alphaC = document.createElement("canvas");
    alphaC.width = alphaC.height = 128;
    const ag = alphaC.getContext("2d")!;
    const aGrad = ag.createRadialGradient(64, 64, 18, 64, 64, 64);
    aGrad.addColorStop(0, "#ffffff");
    aGrad.addColorStop(0.72, "#ffffff");
    aGrad.addColorStop(1, "#000000");
    ag.fillStyle = aGrad;
    ag.fillRect(0, 0, 128, 128);
    const patch = new THREE.Mesh(patchGeo, S.track(new THREE.MeshStandardMaterial({
      color: "#7a86a8", roughness: 0.95, side: THREE.DoubleSide,
      alphaMap: S.track(new THREE.CanvasTexture(alphaC)), transparent: true,
    })));
    patch.castShadow = true;
    patch.receiveShadow = true;
    // 内側(曲がる側=カメラ寄り・上腕と前腕の間)に置く
    patch.position.set(elbowPos.x + 0.24, elbowPos.y + 0.28, 0.2);
    patch.rotation.set(-0.2, 0.15, 0.42);
    S.scene.add(patch);

    S.camera.fov = 38;
    S.camera.position.set(0.6, 2.1, 5.6);
    S.target.set(-0.7, 1.65, 0);

    // 曲げ角: 伸ばした状態から深く曲げる往復(1 周期/ループ)
    const bendAt = (t: number) => {
      const u = ((t / LOOP) % 1 + 1) % 1;
      const k = 0.5 - 0.5 * Math.cos(u * TAU); // 0→1→0
      return lerp(0.25, 2.15, k); // rad
    };

    return {
      update(t, on) {
        const bend = bendAt(t);
        elbow.rotation.z = bend + 0.25; // 伸展で上腕と一直線、曲げると手が肩へ寄る
        // 圧縮量は曲げ角に比例。皺は圧縮方向(縦)と直交する横の隆起
        const compression = clamp((bend - 0.25) / 1.9, 0, 1);
        const amp = on ? compression * 0.075 : 0;
        const posAttr = patchGeo.getAttribute("position");
        for (let i = 0; i < posAttr.count; i++) {
          const x = patchBase[i * 3]!;
          const y = patchBase[i * 3 + 1]!;
          const fall = Math.cos(clamp(x / 0.48, -1, 1) * Math.PI * 0.5)
            * Math.cos(clamp(y / 0.58, -1, 1) * Math.PI * 0.5);
          const wrinkle = Math.sin(y * 26 + Math.sin(x * 5) * 0.8) * amp * fall;
          const bulge = -0.42 * x * x - 0.14 * y * y + compression * 0.05 * fall;
          posAttr.setZ(i, wrinkle + bulge);
        }
        posAttr.needsUpdate = true;
        patchGeo.computeVertexNormals();
        patch.rotation.z = 0.42 - compression * 0.38;
        patch.position.y = elbowPos.y + 0.32 - compression * 0.1;
      },
      hud(t, on) {
        const bend = bendAt(t);
        const compression = clamp((bend - 0.25) / 1.9, 0, 1);
        return {
          tag: on ? "肘の内側に皺が寄る" : "曲げても内側は滑らか",
          lines: [
            `肘の曲げ ${fmt.deg(THREE.MathUtils.radToDeg(bend))} · 圧縮 ${fmt.pct(compression)}`,
            `皺の深さ ${fmt.num(on ? compression * 7.5 : 0, 1)} mm相当 · 皺 5 本`,
          ],
        };
      },
      select: [hand],
    };
  },
};
export default demo;
