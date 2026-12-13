// FilmGrain(Three.js)
// 描き終えた画面をテクスチャとして受け取り、粒を足す素材を返す。uTime は秒で渡す。
// GLSL は shaders/film-grain.glsl をそのまま読み込み、見出しで 2 段に分けて渡す。
import * as THREE from "three";
import source from "../../../shaders/film-grain.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createFilmGrainMaterial(
  sceneTexture: THREE.Texture,
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      tScene: { value: sceneTexture },
      uTime: { value: 0 },
      uAmount: { value: 0.14 },
      uFps: { value: 24 },
      uLoop: { value: 6 },
      uOn: { value: 1 },
    },
  });
}
