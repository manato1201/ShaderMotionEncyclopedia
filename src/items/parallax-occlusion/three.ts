// 視差遮蔽マッピング(Three.js)
// GLSL は shaders/parallax-occlusion.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 接線は PlaneGeometry の uv の向き(物体の +X と +Y)から作るので、板を寝かせるときはジオメトリではなくメッシュを回す
// (geometry.rotateX で回すと物体の軸と uv の向きがずれる)。
import * as THREE from "three";
import source from "../../../shaders/parallax-occlusion.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createParallaxMaterial(
  opts: {
    size?: number;
    stoneA?: THREE.ColorRepresentation;
    stoneB?: THREE.ColorRepresentation;
    grout?: THREE.ColorRepresentation;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uPomOn: { value: 1 },
      uDepth: { value: 0.04 },
      uSize: { value: opts.size ?? 1.8 },
      uScale: { value: 6 },
      uSteps: { value: 24 },
      uStoneA: { value: new THREE.Color(opts.stoneA ?? "#8d939b") },
      uStoneB: { value: new THREE.Color(opts.stoneB ?? "#c9c1b4") },
      uGroutColor: { value: new THREE.Color(opts.grout ?? "#6b6760") },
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

/** 寝かせた石畳の板(一辺 size)。メッシュを回して寝かせる */
export function createParallaxSlab(
  material: THREE.ShaderMaterial,
  size = 1.8,
): THREE.Mesh {
  const slab = new THREE.Mesh(new THREE.PlaneGeometry(size, size), material);
  slab.rotation.x = -Math.PI / 2;
  return slab;
}
