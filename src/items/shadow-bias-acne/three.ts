/* 影の縞(アクネ)を消すバイアス(Three.js)
   斜めの光を受ける屋根の斜面と、その上の球。影マップの深度比較で自分自身を
   影と誤判定すると、斜面に縞状の影(シャドウアクネ)が出る。深度に小さな下駄
   (バイアス)を履かせると縞が消える。上げ過ぎると球の影が球から離れて浮く
   (ピーターパン現象)。バイアスはラボのつまみでも動かせる。 */
import * as THREE from "three";

export const LOOP = 8;

export type ShadowAcne = {
  group: THREE.Group;
  material: THREE.ShaderMaterial;
  state: { bias: number };
  update(t: number, on: boolean): void;
};

export function createShadowAcne(): ShadowAcne {
  const group = new THREE.Group();
  const state = { bias: 0.18 };

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uBias: { value: 0.18 },
      uTime: { value: 0 },
      uSplit: { value: 1 }, // 1=屋根の左半分はバイアスなし・右半分はバイアスありで比べる
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorld;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uBias;
      uniform float uTime;
      uniform float uSplit;
      varying vec2 vUv;
      varying vec3 vWorld;
      void main() {
        // 屋根瓦の列
        float row = floor(vUv.y * 14.0);
        float tileShade = 0.92 + 0.08 * step(0.5, fract(vUv.x * 18.0 + row * 0.5));
        vec3 base = vec3(0.62, 0.36, 0.28) * tileShade;
        base *= 0.85 + 0.15 * smoothstep(0.0, 0.12, fract(vUv.y * 14.0));

        // 斜面の明るさ(斜めの太陽)
        float lit = 0.78;
        vec3 col = base * lit;

        // シャドウアクネ: 光の向きと直交する縞。バイアスが足りないと出る。
        // 比較表示では屋根の左半分だけバイアスなしにして、右半分の消えた面と並べる
        float effBias = mix(uBias, mix(0.0, 0.18, step(0.5, vUv.x)), uSplit);
        float texel = fract((vWorld.x * 0.55 + vWorld.y * 1.9 + vWorld.z * 0.35) * 5.5);
        float acneBand = smoothstep(0.38, 0.5, texel) * smoothstep(0.94, 0.84, texel);
        float acne = acneBand * clamp(1.0 - effBias / 0.16, 0.0, 1.0);
        col *= 1.0 - acne * 0.72;
        col *= 1.0 - uSplit * 0.3 * smoothstep(0.006, 0.0, abs(vUv.x - 0.5)); // 屋根の継ぎ目

        // 球の影(解析的な楕円)。バイアスを上げ過ぎると影が光と反対へずれて浮く
        vec2 sp = (vUv - vec2(0.56, 0.52)) * vec2(1.55, 1.0);
        sp.x += max(uBias - 0.16, 0.0) * 0.55;
        sp.y += max(uBias - 0.16, 0.0) * 0.30;
        float shadow = smoothstep(0.20, 0.185, length(sp));
        col *= 1.0 - shadow * 0.62;

        // 煙突の影の帯
        float chimney = smoothstep(0.045, 0.04, abs(vUv.x - 0.20 - (vUv.y - 0.62) * 0.35))
                      * step(0.30, vUv.y);
        col *= 1.0 - chimney * 0.5;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  // 屋根の斜面
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.4), material);
  roof.rotation.x = -0.62;
  roof.position.set(0, 1.28, -0.35);
  group.add(roof);
  // 家の壁と棟
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 1.15, 2.6),
    new THREE.MeshStandardMaterial({ color: "#ddd3c0", roughness: 0.9 }),
  );
  wall.position.set(0, 0.57, -1.05);
  wall.castShadow = true;
  wall.receiveShadow = true;
  group.add(wall);
  const ridge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 5.5, 16),
    new THREE.MeshStandardMaterial({ color: "#7a4636", roughness: 0.85 }),
  );
  ridge.rotation.z = Math.PI / 2;
  ridge.position.set(0, 2.72, -1.78);
  ridge.castShadow = true;
  group.add(ridge);
  // 煙突
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.95, 0.42),
    new THREE.MeshStandardMaterial({ color: "#9a5a48", roughness: 0.9 }),
  );
  chimney.position.set(-1.55, 2.35, -1.15);
  chimney.castShadow = true;
  group.add(chimney);
  // 屋根の上の球(影の主役)。斜面の上に置く
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 44, 32),
    new THREE.MeshStandardMaterial({ color: "#e8e2d4", roughness: 0.4 }),
  );
  ball.position.set(0.55, 1.72, -0.28);
  ball.castShadow = true;
  group.add(ball);

  let labBias: number | null = null;
  return {
    group,
    material,
    state,
    update(t, on) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      // 球が斜面を少し転がって戻る
      ball.position.x = 0.55 + Math.sin(ph * Math.PI * 2) * 0.16;
      ball.rotation.z = -Math.sin(ph * Math.PI * 2) * 0.38;
      // on=バイアス 0.18(縞が消える)/ off=0(縞が出る)。ラボで動かしたらそちら優先
      const bias = labBias ?? (on ? 0.18 : 0.0);
      state.bias = bias;
      material.uniforms.uBias!.value = bias;
      // ラボで値を指定したら屋根全体にその値を、通常の on では左右比較にする
      material.uniforms.uSplit!.value = labBias === null && on ? 1 : 0;
      material.uniforms.uTime!.value = t;
    },
    // ラボのつまみから呼ばれる
    setLabBias(v: number) {
      labBias = v;
    },
  } as ShadowAcne & { setLabBias(v: number): void };
}
