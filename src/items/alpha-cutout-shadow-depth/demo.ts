/* 葉の影を切り抜く。木陰の地面に落ちる影そのものが比較対象。
   葉カードの見た目は off/on 共通で、影深度だけを切り替える:
   off は板全体の四角い影、on はアルファで切り抜いた葉形の影。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, rng } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const LEAVES = 72;

/** 葉の形だけ不透明なテクスチャ(板の四隅は透明) */
function leafTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 128, 128);
  const grad = g.createLinearGradient(0, 128, 0, 0);
  grad.addColorStop(0, "#2e6b34");
  grad.addColorStop(1, "#57a047");
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(64, 4);
  g.bezierCurveTo(112, 34, 108, 92, 64, 124);
  g.bezierCurveTo(20, 92, 16, 34, 64, 4);
  g.fill();
  g.strokeStyle = "rgba(220,255,190,0.55)";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(64, 8);
  g.lineTo(64, 122);
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const demo: Demo = {
  id: "alpha-cutout-shadow-depth",
  still: 2.0,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -28,
      keyElevation: 58,
      keyIntensity: 3.6,
      env: 0.12,
      shadowExtent: 7,
      focus: new THREE.Vector3(0, 1.2, 0),
    });

    // 明るい地面(影の形が読めるよう無地で淡く)
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(7, 48).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#8fa07c", roughness: 1 })),
    );
    ground.position.y = 0.01;
    ground.receiveShadow = true;
    S.scene.add(ground);

    // 幹と枝
    const bark = S.track(new THREE.MeshStandardMaterial({ color: "#5a4230", roughness: 1 }));
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 3.4, 12), bark);
    trunk.position.set(-2.5, 1.7, -0.9);
    trunk.rotation.z = 0.1;
    trunk.castShadow = true;
    S.scene.add(trunk);
    const canopy = new THREE.Group();
    canopy.position.set(-0.4, 3.35, -0.7);
    S.scene.add(canopy);
    for (const [rz, len] of [[-0.9, 2.6], [-0.45, 2.2], [0.15, 1.9]] as const) {
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, len, 8), bark);
      limb.position.set(Math.sin(-rz) * len * 0.32 - 1.4, -len * 0.18, 0);
      limb.rotation.z = rz + Math.PI / 2 - 1.1;
      limb.castShadow = true;
      canopy.add(limb);
    }

    // 葉カード群。影深度マテリアルだけを on/off で差し替える
    const tex = S.track(leafTexture());
    const leafMat = S.track(new THREE.MeshStandardMaterial({
      map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9,
    }));
    // Three.js r187 は影深度の alphaTest・map を「物体のマテリアル」から必ず写すので、
    // customDepthMaterial の差し替えでは on/off が変わらない。影だけを落とす見えない葉(色は書かない)を
    // 2 組持ち、on は葉の形(map + alphaTest)、off は板(map なし)の方を表示して切り替える。
    const shadowCut = S.track(new THREE.MeshBasicMaterial({
      map: tex, alphaTest: 0.5, side: THREE.DoubleSide, colorWrite: false, depthWrite: false,
    }));
    const shadowSolid = S.track(new THREE.MeshBasicMaterial({
      side: THREE.DoubleSide, colorWrite: false, depthWrite: false,
    }));
    const leafGeo = new THREE.PlaneGeometry(0.85, 0.85);
    const rand = rng(18);
    const leaves: THREE.Mesh[] = [];
    const casters: [THREE.Mesh, THREE.Mesh][] = [];
    for (let i = 0; i < LEAVES; i++) {
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      const a = rand() * TAU;
      const r = Math.sqrt(rand()) * 2.1;
      leaf.position.set(Math.cos(a) * r, (rand() - 0.5) * 0.9, Math.sin(a) * r * 0.55);
      leaf.rotation.set(rand() * 1.2 - 0.6, rand() * TAU, rand() * 1.2 - 0.6);
      const casterCut = new THREE.Mesh(leafGeo, shadowCut);
      const casterSolid = new THREE.Mesh(leafGeo, shadowSolid);
      casterCut.castShadow = casterSolid.castShadow = true;
      leaf.add(casterCut, casterSolid);
      casters.push([casterCut, casterSolid]);
      leaves.push(leaf);
      canopy.add(leaf);
    }

    // 木陰に立つ人(影の大きさの目安)
    const figure = S.props.figure("bone");
    figure.position.set(0.9, 0, 0.7);
    figure.rotation.y = -0.6;
    S.scene.add(figure);

    S.camera.fov = 38;
    S.camera.position.set(1.9, 3.9, 7.4);
    S.target.set(-0.2, 1.7, -0.3);

    let swayDeg = 0;
    return {
      update(t, on) {
        // 風で梢が揺れる(2 周期/ループで頭と尻が一致)
        const sway = Math.sin((t / LOOP) * TAU * 2) * 0.035;
        swayDeg = THREE.MathUtils.radToDeg(sway);
        canopy.rotation.z = sway;
        canopy.rotation.x = Math.cos((t / LOOP) * TAU * 2) * 0.02;
        for (const [cut, solid] of casters) {
          cut.visible = on;
          solid.visible = !on;
        }
      },
      hud(t, on) {
        return {
          tag: on ? "葉の形に切り抜いた影" : "四角い板のままの影",
          lines: [
            `葉カード ${LEAVES} 枚 · alphaTest ${on ? "0.50(影深度)" : "なし(影深度)"}`,
            `梢の揺れ ${fmt.num(swayDeg, 1)}° · t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [figure],
    };
  },
};
export default demo;
