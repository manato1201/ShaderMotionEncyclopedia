/* 調光レンズ。屋外の強い日差しでサングラスのように暗くなり、
   室内へ戻るとゆっくり透明に戻る。比較の off は「光によらず透明なまま」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { lerp, phase } from "../../kit/math";
import { CLEAR_TRANSMITTANCE, DARK_TRANSMITTANCE, PHOTOCHROMIC_LOOP, lensDarkness, uvLevel } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "photochromism-uv",
  still: 1.8,
  setup(S) {
    const studio = S.studio({ keyAzimuth: 30, keyElevation: 55, keyIntensity: 2.4, env: 0.3, focus: new THREE.Vector3(0, 1.6, 0) });
    const pedestal = S.props.pedestal(1.25, 0.5, "amber");
    S.scene.add(pedestal);
    // 顔のマネキンに掛ける
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 48, 34), S.mat.ceramic("#e0b48f"));
    head.scale.set(0.86, 1.08, 0.94);
    head.position.y = 1.72;
    head.castShadow = true;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.6, 24), S.mat.ceramic("#e0b48f"));
    neck.position.y = 0.98;
    S.scene.add(head, neck);
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), S.mat.plastic("ink"));
      eye.position.set(side * 0.21, 1.82, 0.55);
      S.scene.add(eye);
    }

    // 眼鏡: リム・ブリッジ・テンプルと、暗さが変わるレンズ
    const glasses = new THREE.Group();
    const frameMat = S.mat.plastic("graphite");
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: "#2a2f38", transparent: true, opacity: 0.08, roughness: 0.08, metalness: 0,
    });
    for (const side of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.028, 14, 44), frameMat);
      rim.scale.set(1.18, 0.92, 1);
      rim.position.set(side * 0.34, 1.84, 0.56);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.265, 40), lensMat);
      lens.scale.set(1.18, 0.92, 1);
      lens.position.set(side * 0.34, 1.84, 0.555);
      const temple = S.props.block(0.05, 0.05, 0.95, frameMat);
      temple.position.set(side * 0.66, 1.98, 0.1);
      glasses.add(rim, lens, temple);
    }
    const bridge = S.props.block(0.24, 0.05, 0.05, frameMat);
    bridge.position.set(0, 1.94, 0.56);
    glasses.add(bridge);
    S.scene.add(glasses);

    // 太陽(紫外線の源)。屋外では高く明るく、室内では消える
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 20), S.mat.glow("#ffd76a", 3));
    S.scene.add(sun);
    // 背景: 屋外の青空と室内の壁が入れ替わる板
    const skyMat = new THREE.MeshBasicMaterial({ color: "#8fc3e8" });
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), skyMat);
    sky.position.set(0, 2.4, -3.2);
    S.scene.add(sky);

    S.camera.fov = 36;
    S.camera.position.set(0.6, 2.0, 4.7);
    S.target.set(0, 1.65, 0);

    let darkness = 0;
    let uv = 0;
    const skyOut = new THREE.Color("#8fc3e8");
    const skyIn = new THREE.Color("#4a443c");
    return {
      update(t, on) {
        const u = phase(t, PHOTOCHROMIC_LOOP);
        uv = uvLevel(u);
        darkness = on ? lensDarkness(u) : 0;
        lensMat.opacity = lerp(0.08, 0.88, darkness);
        sun.position.set(2.6, 1.2 + uv * 2.6, -2.4);
        sun.visible = uv > 0.06;
        (sun.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.4 + uv * 3;
        skyMat.color.lerpColors(skyIn, skyOut, uv);
        studio.key.intensity = 0.7 + uv * 2.0;
        head.rotation.y = Math.sin(u * Math.PI * 2) * 0.18;
        glasses.rotation.y = head.rotation.y;
      },
      hud(t, on) {
        const transmittance = lerp(CLEAR_TRANSMITTANCE, DARK_TRANSMITTANCE, darkness);
        return {
          tag: on ? (darkness > 0.5 ? "紫外線で暗くなった" : "室内で透明へ戻る") : "光によらず透明",
          lines: [
            `t ${fmt.sec(phase(t, PHOTOCHROMIC_LOOP) * PHOTOCHROMIC_LOOP)} / ${PHOTOCHROMIC_LOOP}s`,
            `UV ${fmt.num(uv * 10, 1)} · transmittance ${fmt.pct(transmittance)}`,
          ],
        };
      },
      select: [glasses],
    };
  },
};
export default demo;
