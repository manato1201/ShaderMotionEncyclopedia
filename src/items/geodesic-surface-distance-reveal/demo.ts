/* 表面を伝う出現。結び目状の彫刻が光に変わっていくとき、
   表面に沿った距離(on)では光が形を回り込み、直線距離(off)では
   近くの別の輪へ飛び火する。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 6;

const demo: Demo = {
  id: "geodesic-surface-distance-reveal",
  still: 2.05,
  setup(S) {
    const studio = S.studio({
      floor: "plain",
      keyAzimuth: -35,
      keyElevation: 45,
      focus: new THREE.Vector3(0, 1.8, 0),
    });

    const pedestal = S.props.pedestal(1.05, 0.5, "violet");
    S.scene.add(pedestal);

    // 結び目彫刻。uv.x が管に沿った表面距離になる
    const mat = studio.bind(S.track(new THREE.ShaderMaterial({
      uniforms: {
        uThreshold: { value: 0 },
        uOn: { value: 1 },
        uSeed: { value: new THREE.Vector3(1.05, 0, 0) },
        uLightDir: { value: new THREE.Vector3(0, 1, 0) },
        uLightColor: { value: new THREE.Color(1, 1, 1) },
        uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
        uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
        uFogColor: { value: new THREE.Color(0.01, 0.01, 0.01) },
        uFogNear: { value: 9 },
        uFogFar: { value: 30 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vLocal;
        varying float vFogDepth;
        void main() {
          vUv = uv;
          vLocal = position;
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vFogDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uThreshold;
        uniform float uOn;
        uniform vec3 uSeed;
        uniform vec3 uLightDir;
        uniform vec3 uLightColor;
        uniform vec3 uSkyColor;
        uniform vec3 uGroundColor;
        uniform vec3 uFogColor;
        uniform float uFogNear;
        uniform float uFogFar;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vLocal;
        varying float vFogDepth;
        void main() {
          // on: 管に沿った表面距離(uv.x)。off: 種点からの直線距離を同じ尺度へ
          float dSurface = vUv.x;
          float dStraight = clamp(distance(vLocal, uSeed) / 3.4, 0.0, 1.0);
          float d = mix(dStraight, dSurface, uOn);
          float revealed = smoothstep(uThreshold, uThreshold - 0.012, d);
          float front = smoothstep(0.035, 0.0, abs(d - uThreshold));
          vec3 stone = vec3(0.10, 0.12, 0.17);
          vec3 gold = vec3(1.05, 0.66, 0.20);
          vec3 base = mix(stone, gold, revealed);
          vec3 n = normalize(vNormal);
          float diff = max(dot(n, normalize(uLightDir)), 0.0);
          vec3 col = base * (uSkyColor + uGroundColor + uLightColor * diff * 0.55);
          col += gold * revealed * 0.38; // 出現した側は金色に発光する
          col += vec3(0.25, 0.95, 0.85) * front * 2.4; // 伝わる前線の光
          col += vec3(1.0) * smoothstep(0.012, 0.0, abs(d - uThreshold)) * 1.8; // 前線の芯
          float fog = smoothstep(uFogNear, uFogFar, vFogDepth);
          col = mix(col, uFogColor, fog);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })));
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.05, 0.34, 260, 36), mat);
    knot.position.y = 1.95;
    knot.scale.setScalar(1.12);
    knot.castShadow = true;
    S.scene.add(knot);

    // 種点(出現の始まり)の光
    const seed = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), S.mat.glow("teal", 3.4));
    S.scene.add(seed);

    S.camera.fov = 38;
    S.camera.position.set(1.25, 2.6, 6.0);
    S.target.set(0, 1.8, 0);

    // 進行: 0→1 で全体が変わり、最後に少し戻してループへ
    const progressAt = (t: number) => {
      const u = ((t / LOOP) % 1 + 1) % 1;
      if (u < 0.78) return clamp(u / 0.78, 0, 1) * 1.04;
      return 1.04 * (1 - (u - 0.78) / 0.22);
    };

    return {
      update(t, on) {
        const p = progressAt(t);
        mat.uniforms.uThreshold!.value = p;
        mat.uniforms.uOn!.value = on ? 1 : 0;
        knot.rotation.y = Math.sin((t / LOOP) * Math.PI * 2) * 0.35;
        knot.rotation.x = 0.25;
        // 種点は結び目の始点(uv.x=0 付近)に置く
        seed.position.set(1.05, 1.95, 0.34).applyAxisAngle(new THREE.Vector3(0, 1, 0), knot.rotation.y);
        seed.position.y = 1.95;
      },
      hud(t, on) {
        const p = clamp(progressAt(t), 0, 1);
        return {
          tag: on ? "光が表面を伝って回り込む" : "直線距離で別の輪へ飛び火する",
          lines: [
            `出現 ${fmt.pct(p)} · 距離の測り方 ${on ? "表面沿い" : "直線"}`,
            `前線の幅 0.035 · t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [knot],
    };
  },
};
export default demo;
