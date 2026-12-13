// 透過と厚み(厚い所ほど色が濃い)(Three.js)
// GLSL は shaders/transmission-thickness.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 球の弦の長さを厚みとし、Beer-Lambertの吸収で背景の色を落とす近似。
import * as THREE from "three";
import source from "../../../shaders/transmission-thickness.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** 背景の絵(縦縞と円)。屈折・透過の先に引く一枚の平面として使う */
export function makeBackdropTexture(accent = "#3fd8c7"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 288;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas が使えない");
  const bands = ["#e4dfd6", "#2a2d33", accent, "#e4dfd6", "#8d939b", "#16181c", accent, "#e4dfd6"];
  bands.forEach((col, i) => {
    g.fillStyle = col;
    g.fillRect((i * c.width) / bands.length, 0, c.width / bands.length + 1, c.height);
  });
  g.fillStyle = "#16181c";
  g.beginPath();
  g.arc(150, 92, 44, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#e4dfd6";
  g.beginPath();
  g.arc(382, 198, 34, 0, Math.PI * 2);
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createTransmissionThicknessMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    accent?: THREE.ColorRepresentation;
    texture?: THREE.CanvasTexture;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uOn: { value: 1 },
      uSigma: { value: 2.2 },
      uThicknessScale: { value: 1.0 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#e8a33d") },
      uAccentColor: { value: new THREE.Color(opts.accent ?? "#ffb056") },
      uBackdrop: { value: opts.texture ?? null },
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
