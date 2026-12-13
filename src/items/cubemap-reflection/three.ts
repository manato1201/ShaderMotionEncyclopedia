// キューブマップ反射(環境を映す金属)(Three.js)
// GLSL は shaders/cubemap-reflection.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 6面のキャンバスから作ったキューブマップを反射ベクトルで引き、粗さでミップをぼかす。
import * as THREE from "three";
import source from "../../../shaders/cubemap-reflection.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** 環境の絵(6面)。窓のような明るい矩形と差し色の帯を描き、キューブマップにする */
export function makeEnvCubeTexture(accent = "#3fd8c7"): THREE.CubeTexture {
  const faces: HTMLCanvasElement[] = [];
  for (let f = 0; f < 6; f++) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    if (!g) throw new Error("2D canvas が使えない");
    const grad = g.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, f === 2 ? "#dfe9f2" : "#5b6b7a");
    grad.addColorStop(0.55, "#23282e");
    grad.addColorStop(1, f === 3 ? "#0c0e11" : "#14171b");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    if (f !== 3) {
      g.fillStyle = "#fff6e8";
      g.fillRect(18 + f * 9, 16, 34, 52);
      g.fillStyle = accent;
      g.fillRect(0, 86 + (f % 3) * 8, 128, 10);
    }
    faces.push(c);
  }
  const tex = new THREE.CubeTexture(faces);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

export function createCubemapReflectionMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    accent?: THREE.ColorRepresentation;
    texture?: THREE.CubeTexture;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uOn: { value: 1 },
      uRoughness: { value: 0.12 },
      uReflection: { value: 1.0 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#c8ccd2") },
      uAccentColor: { value: new THREE.Color(opts.accent ?? "#3fd8c7") },
      uEnv: { value: opts.texture ?? null },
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
