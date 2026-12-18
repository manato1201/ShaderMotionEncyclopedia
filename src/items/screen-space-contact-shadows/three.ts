/* 接触影(スクリーンスペース・コンタクトシャドウ, Three.js)
   シャドウマップでは潰れてしまう足元や接地部の細かい影を補う。
   接点に近いほど濃く、離れるほど薄くなる短い影で、物が地面に「置かれて」見える。 */
import * as THREE from "three";

export const CONTACT_LOOP = 6;
/** 接触影が届く距離の目安 [m] */
export const CONTACT_RANGE = 0.35;

/** 接点から光と反対側へ伸びる、柔らかい影の板 */
export function contactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas が使えない");
  const grad = g.createRadialGradient(128, 128, 6, 128, 128, 126);
  grad.addColorStop(0, "rgba(0,0,0,0.92)");
  grad.addColorStop(0.45, "rgba(0,0,0,0.55)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
