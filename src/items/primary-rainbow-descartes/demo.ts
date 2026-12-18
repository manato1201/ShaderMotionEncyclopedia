/* 虹。雨上がりの空に、色の順序が正しい主虹の弧がかかる(on)。
   off は色が散らばって弧にならない。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, rng } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 5;

const demo: Demo = {
  id: "primary-rainbow-descartes",
  still: 1.6,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: 160,
      keyElevation: 30,
      keyIntensity: 2.2,
      env: 0.4,
      fogNear: 14,
      fogFar: 40,
      focus: new THREE.Vector3(0, 2.0, -2),
    });

    // 雨雲の残る空の背景
    const skyC = document.createElement("canvas");
    skyC.width = 16;
    skyC.height = 256;
    const sg = skyC.getContext("2d")!;
    const skyGrad = sg.createLinearGradient(0, 0, 0, 256);
    skyGrad.addColorStop(0, "#4a5d75");
    skyGrad.addColorStop(0.55, "#7d94a8");
    skyGrad.addColorStop(1, "#c8cfc0");
    sg.fillStyle = skyGrad;
    sg.fillRect(0, 0, 16, 256);
    const skyTex = S.track(new THREE.CanvasTexture(skyC));
    skyTex.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 15),
      S.track(new THREE.MeshBasicMaterial({ map: skyTex, fog: false })),
    );
    sky.position.set(0, 5.2, -13);
    S.scene.add(sky);

    // 丘と濡れた地面・木立
    const hillMat = S.track(new THREE.MeshStandardMaterial({ color: "#46624a", roughness: 1 }));
    for (const [x, z, s] of [[-4.2, -5.5, 3.4], [4.0, -6, 3.8], [0, -7.5, 4.4]] as const) {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 22), hillMat);
      hill.scale.set(s, s * 0.4, s * 0.7);
      hill.position.set(x, -0.2, z);
      hill.receiveShadow = true;
      S.scene.add(hill);
    }
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(12, 48).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#5d7d58", roughness: 0.55 })),
    );
    ground.position.y = 0.01;
    ground.receiveShadow = true;
    S.scene.add(ground);
    const trunkMat = S.track(new THREE.MeshStandardMaterial({ color: "#4c3826", roughness: 1 }));
    const leafMat = S.track(new THREE.MeshStandardMaterial({ color: "#2f5d3a", roughness: 1 }));
    for (const [x, z, s] of [[-3.6, -2.2, 1.2], [3.8, -2.6, 1.35], [-2.2, -3.4, 0.95], [2.4, -3.8, 1.05]] as const) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.3, 10), trunkMat);
      trunk.position.set(x, 0.65 * s, z);
      trunk.scale.setScalar(s);
      trunk.castShadow = true;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.1, 14), leafMat);
      crown.position.set(x, 2.2 * s, z);
      crown.scale.setScalar(s);
      crown.castShadow = true;
      S.scene.add(trunk, crown);
    }
    const figure = S.props.figure("bone");
    figure.position.set(1.1, 0, 0.9);
    figure.rotation.y = Math.PI + 0.3;
    S.scene.add(figure);

    // 虹: 半径方向の色帯シェーダー(外側が赤、内側が紫)
    const rainbowMat = S.track(new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { uOn: { value: 1 }, uTime: { value: 0 }, uInner: { value: 3.55 }, uWidth: { value: 0.95 }, uFlip: { value: 0 } },
      vertexShader: /* glsl */ `
        varying vec2 vLocal;
        void main() {
          vLocal = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOn;
        uniform float uTime;
        uniform float uInner;
        uniform float uWidth;
        uniform float uFlip;
        varying vec2 vLocal;
        vec3 spectral(float k) {
          // k=0 内側(紫) → 1 外側(赤)
          vec3 c1 = vec3(0.45, 0.25, 0.85);
          vec3 c2 = vec3(0.20, 0.45, 0.95);
          vec3 c3 = vec3(0.20, 0.85, 0.45);
          vec3 c4 = vec3(0.98, 0.85, 0.20);
          vec3 c5 = vec3(0.98, 0.45, 0.15);
          vec3 c6 = vec3(0.92, 0.18, 0.18);
          vec3 col = mix(c1, c2, smoothstep(0.0, 0.2, k));
          col = mix(col, c3, smoothstep(0.2, 0.42, k));
          col = mix(col, c4, smoothstep(0.42, 0.62, k));
          col = mix(col, c5, smoothstep(0.62, 0.82, k));
          col = mix(col, c6, smoothstep(0.82, 1.0, k));
          return col;
        }
        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }
        void main() {
          float r = length(vLocal);
          float k = clamp((r - uInner) / uWidth, 0.0, 1.0);
          k = mix(k, 1.0 - k, uFlip);
          vec3 col = spectral(k);
          float band = smoothstep(0.0, 0.12, k) * smoothstep(1.0, 0.88, k);
          // off: 色が粒になって散らばり、弧として集まらない
          float grain = step(0.55, hash(floor(vLocal * 9.0) + floor(uTime * 2.0)));
          float alpha = mix(band * grain * 0.35, band * 0.82, uOn);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    }));
    const rainbow = new THREE.Mesh(
      new THREE.RingGeometry(3.55, 4.5, 128, 1, 0, Math.PI),
      rainbowMat,
    );
    rainbow.position.set(0, 0.15, -6.5);
    rainbow.renderOrder = 3;
    S.scene.add(rainbow);
    // 副虹(外側に薄く、色順が逆)
    const secondaryMat = rainbowMat.clone();
    secondaryMat.uniforms.uInner!.value = 5.15;
    secondaryMat.uniforms.uWidth!.value = 0.6;
    secondaryMat.uniforms.uFlip!.value = 1;
    S.track(secondaryMat);
    const secondary = new THREE.Mesh(
      new THREE.RingGeometry(5.15, 5.75, 128, 1, 0, Math.PI),
      secondaryMat,
    );
    secondary.position.copy(rainbow.position);
    secondary.renderOrder = 3;
    secondary.scale.setScalar(1.0);
    S.scene.add(secondary);

    // 残る雨粒
    const rand = rng(23);
    const rainGeo = new THREE.BufferGeometry();
    const rainCount = 420;
    const rainPos = new Float32Array(rainCount * 3);
    const rainSeed: [number, number, number][] = [];
    for (let i = 0; i < rainCount; i++) {
      rainSeed.push([(rand() - 0.5) * 13, rand() * 6.5, -rand() * 7 + 1.5]);
    }
    rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
    const rain = new THREE.Points(rainGeo, S.track(new THREE.PointsMaterial({
      color: "#cfe4f2", size: 0.045, transparent: true, opacity: 0.65,
    })));
    S.scene.add(rain);

    S.camera.fov = 42;
    S.camera.position.set(0.4, 2.4, 6.8);
    S.target.set(0, 2.3, -3);

    return {
      update(t, on) {
        rainbowMat.uniforms.uOn!.value = on ? 1 : 0;
        rainbowMat.uniforms.uTime!.value = t;
        secondaryMat.uniforms.uOn!.value = on ? 1 : 0;
        secondaryMat.uniforms.uTime!.value = t;
        secondary.visible = on;
        // 虹はわずかに濃淡が揺れる(雨の量の変化)
        rainbowMat.opacity = 1;
        const posAttr = rainGeo.getAttribute("position");
        for (let i = 0; i < rainCount; i++) {
          const [x, y0, z] = rainSeed[i]!;
          const y = 6.5 - (((y0 + t * 2.6) % 6.5) + 6.5) % 6.5;
          posAttr.setXYZ(i, x + Math.sin(t * 0.9 + i) * 0.05, y, z);
        }
        posAttr.needsUpdate = true;
        void TAU;
      },
      hud(t, on) {
        return {
          tag: on ? "主虹の弧(外が赤・内が紫)" : "色が散らばって弧にならない",
          lines: [
            `主虹の半径角 42° · 副虹 51° · 雨粒 ${rainCount}`,
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [rainbow],
    };
  },
};
export default demo;
