/* 葉の透過光と AO。夕日の逆光に枝葉が透けて光る。
   比較の off は「逆光の黒いシルエット」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { hash1, mod, rng } from "../../kit/math";
import {
  LOOP, createLeafTranslucencyAoMaterial, leafGeometry, skyDome,
} from "./three";
import type { Demo } from "../../demos/types";

const LEAVES = 340;

const demo: Demo = {
  id: "leaf-translucency-ao",
  still: 1.6,
  setup(S) {
    // キーライトを奥(カメラの向かい側)に置いて逆光にする
    const studio = S.studio({ floor: "none", keyAzimuth: 168, keyElevation: 26, keyIntensity: 3.0, rim: 0.4, env: 0.12, fogNear: 11, fogFar: 30, focus: new THREE.Vector3(0, 1.7, 0) });
    S.scene.add(S.track(skyDome("#7d94b8", "#f6d9a8")));
    S.scene.fog = new THREE.Fog("#e8d3ac", 11, 30);
    // 地面(夕方の草地、暗め)
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(11, 48).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#3d5230", roughness: 1 })),
    );
    ground.receiveShadow = true;
    S.scene.add(ground);
    studio.contactShadow(2.6, 0.5).position.set(0.4, 0.01, 0.3);
    // 幹と枝(チューブ)
    const barkMat = S.mat.matte("#4a3826");
    const branchEnds: THREE.Vector3[] = [];
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.55, 0, 0.25),
      new THREE.Vector3(-0.42, 1.1, 0.12),
      new THREE.Vector3(-0.18, 2.1, 0.0),
      new THREE.Vector3(0.15, 2.9, -0.1),
    ]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 20, 0.13, 8), barkMat);
    trunk.castShadow = true;
    S.scene.add(trunk);
    const rand = rng(8808);
    for (let i = 0; i < 7; i++) {
      const t0 = 0.45 + i * 0.08;
      const start = trunkCurve.getPoint(t0);
      const dir = new THREE.Vector3((rand() - 0.35) * 1.6, 0.55 + rand() * 0.5, (rand() - 0.5) * 1.1).normalize();
      const end = start.clone().addScaledVector(dir, 1.15 + rand() * 0.7);
      const mid = start.clone().addScaledVector(dir, 0.55).add(new THREE.Vector3(0, 0.14, 0));
      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const branch = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.045, 7), barkMat);
      branch.castShadow = true;
      S.scene.add(branch);
      branchEnds.push(end, mid.clone().add(new THREE.Vector3(0, 0.25, 0)));
    }
    // 葉のインスタンス(枝先に群れ、奥ほど AO が強い)
    const mat = studio.bind(S.track(createLeafTranslucencyAoMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const geo = S.track(leafGeometry());
    const leaves = new THREE.InstancedMesh(geo, mat, LEAVES);
    S.track(leaves);
    const rands = new Float32Array(LEAVES);
    const aos = new Float32Array(LEAVES);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < LEAVES; i++) {
      const center = branchEnds[i % branchEnds.length]!;
      const off = new THREE.Vector3((rand() - 0.5) * 1.15, (rand() - 0.5) * 0.85, (rand() - 0.5) * 0.9);
      const p = center.clone().add(off);
      e.set((rand() - 0.5) * 1.7 - 0.5, rand() * Math.PI * 2, (rand() - 0.5) * 1.4);
      q.setFromEuler(e);
      const s = 0.30 + rand() * 0.26;
      m4.compose(p, q, new THREE.Vector3(s, s, s));
      leaves.setMatrixAt(i, m4);
      rands[i] = rand();
      aos[i] = Math.min(1, Math.max(0, 0.55 - off.z * 0.7 + (rand() - 0.5) * 0.3));
    }
    geo.setAttribute("aRand", new THREE.InstancedBufferAttribute(rands, 1));
    geo.setAttribute("aAO", new THREE.InstancedBufferAttribute(aos, 1));
    leaves.frustumCulled = false;
    S.scene.add(leaves);
    // 太陽のグローとボケ
    const glowTex = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const g = c.getContext("2d")!;
      const grad = g.createRadialGradient(64, 64, 2, 64, 64, 64);
      grad.addColorStop(0, "rgba(255,244,214,1)");
      grad.addColorStop(0.25, "rgba(255,214,150,0.55)");
      grad.addColorStop(1, "rgba(255,190,120,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return S.track(tex);
    })();
    const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, fog: false }));
    sun.scale.set(6.5, 6.5, 1);
    sun.position.set(-1.7, 3.1, -6.5);
    S.scene.add(sun);
    for (let i = 0; i < 9; i++) {
      const bokeh = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.16, depthWrite: false, fog: false }));
      const s = 0.7 + hash1(i, 111) * 1.3;
      bokeh.scale.set(s, s, 1);
      bokeh.position.set(-4.5 + hash1(i, 112) * 9, 0.8 + hash1(i, 113) * 3.4, -4.5 - hash1(i, 114) * 2);
      S.scene.add(bokeh);
    }
    S.camera.fov = 38;
    S.camera.position.set(1.9, 2.3, 7.1);
    S.target.set(0.05, 1.95, 0);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const pulse = 1 + Math.sin((t / LOOP) * Math.PI * 2 * 2) * 0.05;
        sun.scale.set(6.5 * pulse, 6.5 * pulse, 1);
      },
      hud(t, on) {
        return {
          tag: on ? "葉が透けて緑に光る" : "逆光で黒いシルエット",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 葉 ${LEAVES} 枚`,
            on ? `translucency ${fmt.num(u.uTranslucency!.value)} · AO ${fmt.num(u.uAO!.value)}` : "透過なし・AO なし",
          ],
        };
      },
      select: [leaves],
      uniforms: [
        { key: "uTranslucency", label: "透過光の強さ", min: 0, max: 2.4, step: 0.05, value: 1.2, digits: 2, apply: (v) => (u.uTranslucency!.value = v) },
        { key: "uAO", label: "AO の強さ", min: 0, max: 1.4, step: 0.05, value: 0.7, digits: 2, apply: (v) => (u.uAO!.value = v) },
      ],
    };
  },
};
export default demo;
