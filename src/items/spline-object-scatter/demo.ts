/* スプライン沿いの配置。うねる道に沿って柵とランタンが並び、荷車が進む。
   比較の off は「パラメータ等分で道の真ん中に置く」(曲がりで詰まる)。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { hash1, mod, rng } from "../../kit/math";
import {
  LOOP, createSplineObjectScatterMaterial, fbm2, pineGeometries, ribbonGeometry,
  skyDome, terrainGeometry,
} from "./three";
import type { Demo } from "../../demos/types";

function height(x: number, z: number): number {
  const fall = Math.max(0, 1 - Math.max(Math.abs(x) / 6.0, Math.abs(z) / 4.3) ** 3);
  return fbm2(x * 0.32 + 2, z * 0.32 + 8, 4) * 1.1 * fall;
}
const CURVE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-5.8, 0, 2.9),
  new THREE.Vector3(-3.4, 0, 0.7),
  new THREE.Vector3(-1.1, 0, 1.7),
  new THREE.Vector3(1.1, 0, -0.7),
  new THREE.Vector3(3.3, 0, 0.5),
  new THREE.Vector3(5.9, 0, -2.0),
]);

const demo: Demo = {
  id: "spline-object-scatter",
  still: 1.8,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -44, keyElevation: 42, env: 0.22, fogNear: 13, fogFar: 34, focus: new THREE.Vector3(0, 0.4, 0) });
    S.scene.add(S.track(skyDome("#7d9fc4", "#f0e2cc")));
    S.scene.fog = new THREE.Fog("#e3d9c4", 13, 34);
    // 草原の地形(色は頂点カラーでまだらに)
    const terrainGeo = S.track(terrainGeometry(12, 8.6, 150, 108, height));
    const pos = terrainGeo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const cA = new THREE.Color("#3a6630"), cB = new THREE.Color("#668544"), cTmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      cTmp.copy(cA).lerp(cB, fbm2(x * 0.55 + 4, z * 0.55, 3));
      colors.set([cTmp.r, cTmp.g, cTmp.b], i * 3);
    }
    terrainGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const terrain = new THREE.Mesh(terrainGeo, S.track(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 })));
    terrain.castShadow = terrain.receiveShadow = true;
    S.scene.add(terrain);
    studio.contactShadow(6.0, 0.38);
    // 道のリボン(主役のシェーダー)
    const mat = studio.bind(S.track(createSplineObjectScatterMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const road = new THREE.Mesh(S.track(ribbonGeometry(CURVE, 1.25, 140, height)), mat);
    road.receiveShadow = true;
    road.renderOrder = 1;
    S.scene.add(road);
    // 柵とランタン: ルール版(弧長・横ずれ・接線向き)と素朴版(t 等分・道の真ん中)
    const woodMat = S.mat.matte("#6b5138");
    const darkWood = S.mat.matte("#4c3826");
    const lampMat = S.mat.glow("#ffb056", 2.6);
    const postGeo = new THREE.CylinderGeometry(0.04, 0.055, 0.78, 7);
    postGeo.translate(0, 0.39, 0);
    const length = CURVE.getLength();
    const buildSet = (proper: boolean): THREE.Group => {
      const g = new THREE.Group();
      const spacing = 1.1;
      const count = Math.floor(length / spacing);
      const posts = new THREE.InstancedMesh(postGeo, woodMat, count * 2);
      S.track(posts);
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      let pi = 0;
      for (let i = 0; i <= count; i++) {
        const uArc = i / count;
        const p = proper ? CURVE.getPointAt(uArc) : CURVE.getPoint(uArc);
        const tan = proper ? CURVE.getTangentAt(uArc) : CURVE.getTangent(uArc);
        const side = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
        for (const s of [-1, 1]) {
          const off = proper ? s * 0.88 : 0;
          const x = p.x + side.x * off, z = p.z + side.z * off;
          e.set(proper ? (hash1(i * 2 + s, 3) - 0.5) * 0.06 : 0, proper ? Math.atan2(tan.x, tan.z) : 0, 0);
          q.setFromEuler(e);
          m4.compose(new THREE.Vector3(x, height(x, z) - 0.02, z), q, new THREE.Vector3(1, 1, 1));
          posts.setMatrixAt(pi++, m4);
        }
        // ランタン: 3 本に 1 本、左右交互
        if (i % 3 === 0) {
          const s = i % 6 === 0 ? -1 : 1;
          const off = proper ? s * 0.95 : 0;
          const x = p.x + side.x * off, z = p.z + side.z * off;
          const lantern = new THREE.Group();
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.55, 7), darkWood);
          pole.position.y = 0.78;
          pole.castShadow = true;
          const lamp = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.26, 0.2, 2, 0.03), lampMat);
          lamp.position.y = 1.62;
          const cap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.14, 4), darkWood);
          cap.position.y = 1.83;
          cap.rotation.y = Math.PI / 4;
          lantern.add(pole, lamp, cap);
          lantern.position.set(x, height(x, z) - 0.02, z);
          if (proper) lantern.rotation.y = Math.atan2(tan.x, tan.z);
          g.add(lantern);
        }
      }
      posts.count = pi;
      posts.castShadow = true;
      g.add(posts);
      // 横木: 隣の柱をつなぐ(ルール版のみ。素朴版は柱だけ)
      if (proper) {
        for (const s of [-1, 1]) {
          for (let i = 0; i < count; i++) {
            const pa = CURVE.getPointAt(i / count), pb = CURVE.getPointAt((i + 1) / count);
            const ta = CURVE.getTangentAt(i / count), tb = CURVE.getTangentAt((i + 1) / count);
            const a = new THREE.Vector3(pa.x - ta.z * s * 0.88, 0, pa.z + ta.x * s * 0.88);
            const b = new THREE.Vector3(pb.x - tb.z * s * 0.88, 0, pb.z + tb.x * s * 0.88);
            a.y = height(a.x, a.z) + 0.58;
            b.y = height(b.x, b.z) + 0.58;
            const mid = a.clone().add(b).multiplyScalar(0.5);
            const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, a.distanceTo(b), 6), woodMat);
            rail.position.copy(mid);
            rail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
            rail.castShadow = true;
            g.add(rail);
          }
        }
      }
      return g;
    };
    const properSet = buildSet(true);
    const naiveSet = buildSet(false);
    S.scene.add(properSet, naiveSet);
    // 荷車
    const cart = new THREE.Group();
    const bed = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.16, 1.05, 2, 0.03), woodMat);
    bed.position.y = 0.52;
    bed.castShadow = true;
    cart.add(bed);
    for (const s of [-1, 1]) {
      const sidePanel = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.3, 1.05, 2, 0.02), darkWood);
      sidePanel.position.set(s * 0.34, 0.72, 0);
      sidePanel.castShadow = true;
      cart.add(sidePanel);
      const wheel = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.035, 8, 24), darkWood);
      rim.castShadow = true;
      wheel.add(rim);
      for (let k = 0; k < 4; k++) {
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.58, 5), woodMat);
        spoke.rotation.z = (k / 4) * Math.PI;
        wheel.add(spoke);
      }
      wheel.position.set(s * 0.42, 0.32, -0.08);
      wheel.rotation.y = Math.PI / 2;
      wheel.name = "wheel";
      cart.add(wheel);
    }
    const crate = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.42, 0.5, 2, 0.03), S.mat.matte("#8a6b48"));
    crate.position.set(0, 0.82, -0.18);
    crate.castShadow = true;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.44, 14), S.mat.matte("#71563c"));
    barrel.position.set(0.05, 0.83, 0.32);
    barrel.castShadow = true;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.95, 6), darkWood);
    shaft.rotation.x = Math.PI / 2.6;
    shaft.position.set(0, 0.42, 0.85);
    cart.add(crate, barrel, shaft);
    S.scene.add(cart);
    // 松と岩
    const pine = pineGeometries();
    const rand = rng(4404);
    const trunks = new THREE.InstancedMesh(S.track(pine.trunk), darkWood, 9);
    S.track(trunks);
    const crowns = new THREE.InstancedMesh(
      S.track(pine.foliage),
      S.track(new THREE.MeshStandardMaterial({ color: "#2c5527", roughness: 0.92, flatShading: true })),
      9,
    );
    S.track(crowns);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    let placed = 0, guard = 0;
    while (placed < 9 && guard++ < 2000) {
      const x = (rand() - 0.5) * 10.8, z = (rand() - 0.5) * 7.4;
      let nearPath = false;
      for (let k = 0; k <= 20; k++) {
        const p = CURVE.getPointAt(k / 20);
        if (Math.hypot(p.x - x, p.z - z) < 1.5) { nearPath = true; break; }
      }
      if (nearPath) continue;
      const s = 0.8 + rand() * 0.6;
      e.set(0, rand() * 6.28, 0);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3(x, height(x, z) - 0.03, z), q, new THREE.Vector3(s, s, s));
      trunks.setMatrixAt(placed, m4);
      crowns.setMatrixAt(placed, m4);
      placed++;
    }
    trunks.count = crowns.count = placed;
    trunks.castShadow = crowns.castShadow = true;
    S.scene.add(trunks, crowns);
    S.camera.fov = 37;
    S.camera.position.set(4.7, 3.3, 7.0);
    S.target.set(-0.3, 0.35, 0.1);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        properSet.visible = on;
        naiveSet.visible = !on;
        const uu = mod(t / LOOP, 1);
        const p = on ? CURVE.getPointAt(uu) : CURVE.getPoint(uu);
        const tan = on ? CURVE.getTangentAt(uu) : CURVE.getTangent(uu);
        cart.position.set(p.x, height(p.x, p.z) + 0.02, p.z);
        cart.rotation.y = Math.atan2(tan.x, tan.z);
        cart.rotation.z = Math.sin(t * 7) * 0.012;
        cart.children.forEach((c) => {
          if (c.name === "wheel") c.rotation.x = (uu * length) / 0.30;
        });
      },
      hud(t, on) {
        return {
          tag: on ? "弧長で等間隔・道の脇に並ぶ" : "曲がりで詰まり、道の真ん中に立つ",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 道の長さ ${fmt.num(length, 1)}m`,
            on ? `間隔 1.1m · 横ずれ ±0.88m · rut ${fmt.num(u.uRut!.value)}` : "t 等分・横ずれ 0",
          ],
        };
      },
      select: [road],
      backstage: { position: new THREE.Vector3(-12.5, 10.0, 14.0), target: new THREE.Vector3(0, 0.3, 0) },
      uniforms: [
        { key: "uRut", label: "轍の濃さ", min: 0, max: 1.4, step: 0.05, value: 0.7, digits: 2, apply: (v) => (u.uRut!.value = v) },
        { key: "uEdgeFade", label: "道の縁のぼかし", min: 0.02, max: 0.45, step: 0.01, value: 0.16, digits: 2, apply: (v) => (u.uEdgeFade!.value = v) },
      ],
    };
  },
};
export default demo;
