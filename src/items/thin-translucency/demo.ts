/* 薄い葉の透過光。枝の葉が太陽を背にして黄緑に透け、風で揺れる。
   比較の off は「表から見た暗い葉」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { THIN_TRANSLUCENCY_LOOP, createThinTranslucencyMaterial } from "./three";
import type { Demo } from "../../demos/types";

function leafGeometry(w: number, h: number): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -h / 2);
  shape.bezierCurveTo(w / 2, -h * 0.18, w / 2, h * 0.22, 0, h / 2);
  shape.bezierCurveTo(-w / 2, h * 0.22, -w / 2, -h * 0.18, 0, -h / 2);
  const geo = new THREE.ShapeGeometry(shape, 24);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = pos.getX(i) / w + 0.5;
    uv[i * 2 + 1] = pos.getY(i) / h + 0.5;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
}

const demo: Demo = {
  id: "thin-translucency",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: 150, keyElevation: 38, keyIntensity: 1.1, env: 0.15, fogNear: 9, fogFar: 26, focus: new THREE.Vector3(0, 1.7, -0.6) });
    // 空と太陽
    const skyCanvas = document.createElement("canvas");
    skyCanvas.width = 16; skyCanvas.height = 256;
    const g = skyCanvas.getContext("2d")!;
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#8fb8d8");
    grad.addColorStop(0.55, "#cfe3d8");
    grad.addColorStop(1, "#e8e4c8");
    g.fillStyle = grad;
    g.fillRect(0, 0, 16, 256);
    const skyTex = S.track(new THREE.CanvasTexture(skyCanvas));
    skyTex.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(10, 5.4), new THREE.MeshBasicMaterial({ map: skyTex }));
    sky.position.set(0, 2.1, -3.0);
    S.scene.add(sky);
    const sun = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), S.mat.glow("#fff2c0", 3.4));
    sun.position.set(0, 2.55, -2.9);
    S.scene.add(sun);
    const sunHalo = new THREE.Mesh(new THREE.CircleGeometry(0.85, 40),
      new THREE.MeshBasicMaterial({ color: "#ffedb5", transparent: true, opacity: 0.28, depthWrite: false }));
    sunHalo.position.set(0, 2.55, -2.92);
    S.scene.add(sunHalo);
    // 枝と葉
    const leafMat = studio.bind(createThinTranslucencyMaterial());
    leafMat.side = THREE.DoubleSide;
    const branchMat = S.mat.matte("#4a3826");
    const leaves: { mesh: THREE.Mesh; baseRot: number; phase: number }[] = [];
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 3.6, 10), branchMat);
    branch.position.set(-0.4, 2.5, -0.9);
    branch.rotation.z = 1.15;
    S.scene.add(branch);
    const spots: [number, number, number, number, number][] = [
      [-1.15, 2.15, -0.75, 0.95, 0.5], [-0.45, 2.5, -0.85, 1.15, -0.25], [0.35, 2.3, -0.8, 1.3, 0.3],
      [1.1, 2.6, -0.9, 1.0, -0.5], [-0.85, 1.45, -0.65, 1.05, 0.85], [0.05, 1.6, -0.7, 1.35, -0.1],
      [0.95, 1.5, -0.75, 1.1, 0.55], [1.65, 1.95, -0.85, 0.85, -0.8], [-1.7, 1.8, -0.8, 0.8, 0.2],
    ];
    spots.forEach(([x, y, z, s, r], i) => {
      const leaf = new THREE.Mesh(leafGeometry(0.62 * s, 1.05 * s), leafMat);
      leaf.position.set(x, y, z);
      leaf.rotation.z = r;
      leaf.castShadow = true;
      S.scene.add(leaf);
      leaves.push({ mesh: leaf, baseRot: r, phase: i * 1.37 });
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.4, 8), branchMat);
      stem.position.set(x - Math.sin(r) * 0.55 * s, y + Math.cos(r) * 0.55 * s, z - 0.02);
      stem.rotation.z = r;
      S.scene.add(stem);
    });
    S.camera.fov = 37;
    S.camera.position.set(0.3, 1.95, 4.0);
    S.target.set(0, 2.0, -0.8);
    const u = leafMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const ang = (t / THIN_TRANSLUCENCY_LOOP) * TAU;
        for (const leaf of leaves) {
          leaf.mesh.rotation.z = leaf.baseRot + Math.sin(ang * 2 + leaf.phase) * 0.045;
          leaf.mesh.rotation.y = Math.sin(ang + leaf.phase) * 0.10;
        }
        sun.position.x = Math.sin(ang) * 1.1;
        sunHalo.position.x = sun.position.x;
      },
      hud(t, on) {
        const ang = ((t % THIN_TRANSLUCENCY_LOOP) / THIN_TRANSLUCENCY_LOOP) * TAU;
        return {
          tag: on ? "透けて光る葉" : "表から見た暗い葉",
          lines: [
            `t ${fmt.sec(t % THIN_TRANSLUCENCY_LOOP)} / ${THIN_TRANSLUCENCY_LOOP}s · 太陽 x ${fmt.num(Math.sin(ang) * 1.1)}`,
            on ? `transAmt ${fmt.num(u.uTransAmt!.value)} · veinAmt ${fmt.num(u.uVeinAmt!.value)}` : "透過なし・深緑のまま",
          ],
        };
      },
      select: leaves.slice(2, 5).map((l) => l.mesh),
      uniforms: [
        { key: "uTransAmt", label: "透過の強さ", min: 0, max: 1.5, step: 0.05, value: 0.9, digits: 2, apply: (v) => (u.uTransAmt!.value = v) },
        { key: "uVeinAmt", label: "葉脈の濃さ", min: 0, max: 1, step: 0.05, value: 0.7, digits: 2, apply: (v) => (u.uVeinAmt!.value = v) },
      ],
    };
  },
};
export default demo;
