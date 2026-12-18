// 宝石のファセット(Three.js)
// GLSL は shaders/gem-facet.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// uTime を進めると動き、uOn を 0 にすると比較用の「効果なし」になる。光と霧の uniform はデモの舞台と共有する(bind)。
import * as THREE from "three";
import source from "../../../shaders/gem-facet.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const LOOP = 6;

export function createGemMaterial(color = "#1a5fd7"): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: LOOP },
      uOn: { value: 1 },
      uSparkle: { value: 1.3 },
      uGemColor: { value: new THREE.Color(color) },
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

/** 宝石の色を変えて素材を作る */
export function createGemMaterialWith(color: string): THREE.ShaderMaterial {
  const m = createGemMaterial();
  (m.uniforms.uGemColor as THREE.IUniform<THREE.Color>).value = new THREE.Color(color);
  return m;
}

/**
 * ブリリアントカット風の宝石ジオメトリ(8 角形のテーブル+クラウン+パビリオン)。
 * 面ごとに平らな法線になるよう、頂点を共有しない形で組む。
 */
export function createGemGeometry(radius = 0.62): THREE.BufferGeometry {
  const sides = 8;
  const tableR = radius * 0.58;
  const girdleR = radius;
  const crownH = radius * 0.42;
  const pavH = radius * 1.05;
  const ring = (r: number, y: number, rot = 0): THREE.Vector3[] =>
    Array.from({ length: sides }, (_, i) => {
      const a = (i / sides) * Math.PI * 2 + rot;
      return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    });
  const table = ring(tableR, crownH);
  const girdle = ring(girdleR, 0, Math.PI / sides);
  const culet = new THREE.Vector3(0, -pavH, 0);
  const center = new THREE.Vector3(0, crownH, 0);
  const tris: THREE.Vector3[] = [];
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => tris.push(a, b, c);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    tri(center, table[j]!, table[i]!);                    // テーブル(天面)
    tri(table[i]!, table[j]!, girdle[i]!);                // クラウン
    tri(table[j]!, girdle[j]!, girdle[i]!);
    tri(girdle[i]!, girdle[j]!, culet);                   // パビリオン
  }
  const pos = new Float32Array(tris.length * 3);
  tris.forEach((v, i) => pos.set([v.x, v.y, v.z], i * 3));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.computeVertexNormals();   // 頂点を共有しないので面ごとに平らな法線になる
  return geo;
}
