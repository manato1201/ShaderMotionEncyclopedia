// 風の揺れ(Three.js)
// GLSL は shaders/wind-sway.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 1 枚の細い板を InstancedMesh で数千本描く。根元の位置・高さ・向きはシェーダーが gl_InstanceID から決めるので、
// インスタンスの行列は書き換えない(メッシュは原点に置いたまま。modelMatrix も使わない)。
import * as THREE from "three";
import source from "../../../shaders/wind-sway.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createWindMaterial(opts: {
  loop: number;
  grid: number;
  spacing: number;
  radius: number;
}): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: opts.loop },
      uGusts: { value: 2 },
      uGrid: { value: opts.grid },
      uSpacing: { value: opts.spacing },
      uRadius: { value: opts.radius },
      uStrength: { value: 0.7 },
      uWave: { value: 2.4 },
      uJitter: { value: 1.6 },
      uSwayOn: { value: 1 },
      uWindDir: { value: new THREE.Vector2(0.94, -0.34).normalize() },
      uRootColor: { value: new THREE.Color("#2a2d33") },
      uTipColor: { value: new THREE.Color("#c9c4b6") },
      uGustColor: { value: new THREE.Color("#3fd8c7") },
      // 光と霧(舞台に合わせて差し替える)
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(2.6, 2.5, 2.4) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
      uFogColor: { value: new THREE.Color(0.005, 0.006, 0.008) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}

/** 草の 1 枚(幅 w の細い板が先で尖る)。x = 幅、y = 0..1 の高さの割合。segments 段に分けて曲げられるようにする */
export function bladeGeometry(w = 0.035, segments = 6): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < segments; i++) {
    const y = i / segments;
    const half = (w / 2) * Math.pow(1 - y, 0.7);
    pos.push(-half, y, 0, half, y, 0);
  }
  pos.push(0, 1, 0); // 先
  for (let i = 0; i < segments - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const last = (segments - 1) * 2;
  idx.push(last, last + 1, segments * 2);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      new Array(pos.length).fill(0).map((_, k) => (k % 3 === 2 ? 1 : 0)),
      3,
    ),
  );
  g.setIndex(idx);
  return g;
}

/** 草むら: 一辺 grid 本の格子(円の外の株は長さ 0 になる) */
export function createGrass(
  material: THREE.ShaderMaterial,
  grid: number,
): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(bladeGeometry(), material, grid * grid);
  mesh.frustumCulled = false; // 位置はシェーダーで決まるので、元の形の範囲で切らない
  return mesh;
}
