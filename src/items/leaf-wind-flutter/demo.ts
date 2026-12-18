/* 葉のはためき。1 本の木の樹冠が風に揺れ、地面に木漏れ日が動く。
   比較の off は「葉が固まって静止する」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { hash1, mod, rng } from "../../kit/math";
import {
  LOOP, createLeafWindFlutterMaterial, leafGeometry, rockGeometry, skyDome,
} from "./three";
import type { Demo } from "../../demos/types";

const LEAVES = 520;

/** 木漏れ日の絵(光の斑点) */
function dappleTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#557a44";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const x = hash1(i, 131) * 512, y = hash1(i, 132) * 512;
    g.fillStyle = `hsl(${95 + hash1(i, 133) * 30} 42% ${20 + hash1(i, 134) * 18}%)`;
    g.fillRect(x, y, 3, 2);
  }
  for (let i = 0; i < 90; i++) {
    const x = 60 + hash1(i, 135) * 392, y = 60 + hash1(i, 136) * 392;
    const r = 12 + hash1(i, 137) * 34;
    const grad = g.createRadialGradient(x, y, 1, x, y, r);
    grad.addColorStop(0, "rgba(255,246,200,0.5)");
    grad.addColorStop(1, "rgba(255,246,200,0)");
    g.fillStyle = grad;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

const demo: Demo = {
  id: "leaf-wind-flutter",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ floor: "none", keyAzimuth: -46, keyElevation: 50, env: 0.3, fogNear: 11, fogFar: 30, focus: new THREE.Vector3(0, 1.8, 0) });
    S.scene.add(S.track(skyDome("#63a3d2", "#eaf3e4")));
    S.scene.fog = new THREE.Fog("#dcead8", 11, 30);
    // 地面(木漏れ日)
    const dapple = S.track(dappleTexture());
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(9, 48).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ map: dapple, roughness: 1 })),
    );
    ground.receiveShadow = true;
    S.scene.add(ground);
    studio.contactShadow(2.4, 0.5).position.set(0.3, 0.01, 0.2);
    // 幹と枝
    const barkMat = S.mat.matte("#503b28");
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.08, 1.0, 0.05),
      new THREE.Vector3(0.02, 1.9, 0),
      new THREE.Vector3(0.22, 2.7, -0.08),
    ]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 18, 0.16, 9), barkMat);
    trunk.castShadow = true;
    S.scene.add(trunk);
    const rand = rng(10110);
    const crownCenters: THREE.Vector3[] = [new THREE.Vector3(0.25, 3.15, 0)];
    for (let i = 0; i < 8; i++) {
      const t0 = 0.5 + i * 0.062;
      const start = trunkCurve.getPoint(t0);
      const a = (i / 8) * Math.PI * 2 + rand() * 0.6;
      const dir = new THREE.Vector3(Math.cos(a) * (0.75 + rand() * 0.4), 0.5 + rand() * 0.45, Math.sin(a) * (0.75 + rand() * 0.4)).normalize();
      const end = start.clone().addScaledVector(dir, 1.25 + rand() * 0.6);
      const mid = start.clone().addScaledVector(dir, 0.6).add(new THREE.Vector3(0, 0.16, 0));
      const branch = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([start, mid, end]), 12, 0.05, 7), barkMat);
      branch.castShadow = true;
      S.scene.add(branch);
      crownCenters.push(end, mid.clone().add(new THREE.Vector3(0, 0.3, 0)));
    }
    // 葉のインスタンス(樹冠の殻に分布)
    const mat = studio.bind(S.track(createLeafWindFlutterMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const geo = S.track(leafGeometry());
    const leaves = new THREE.InstancedMesh(geo, mat, LEAVES);
    S.track(leaves);
    const rands = new Float32Array(LEAVES);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < LEAVES; i++) {
      const center = crownCenters[i % crownCenters.length]!;
      const off = new THREE.Vector3((rand() - 0.5) * 1.5, (rand() - 0.5) * 1.05, (rand() - 0.5) * 1.5);
      const p = center.clone().add(off);
      e.set((rand() - 0.5) * 2.0, rand() * Math.PI * 2, (rand() - 0.5) * 1.6);
      q.setFromEuler(e);
      const s = 0.42 + rand() * 0.36;
      m4.compose(p, q, new THREE.Vector3(s, s, s));
      leaves.setMatrixAt(i, m4);
      rands[i] = rand();
    }
    geo.setAttribute("aRand", new THREE.InstancedBufferAttribute(rands, 1));
    leaves.frustumCulled = false;
    leaves.castShadow = true;
    S.scene.add(leaves);
    // 落ち葉(渦を巻いて落ちる)
    const falling = new THREE.InstancedMesh(geo, S.track(new THREE.MeshStandardMaterial({
      color: "#7a9a3a", roughness: 0.9, side: THREE.DoubleSide,
    })), 26);
    S.track(falling);
    falling.frustumCulled = false;
    S.scene.add(falling);
    // 石と茂み
    for (let i = 0; i < 4; i++) {
      const rock = new THREE.Mesh(S.track(rockGeometry(60 + i)), S.track(new THREE.MeshStandardMaterial({ color: "#7c766b", roughness: 0.95, flatShading: true })));
      const s = 0.16 + hash1(i, 141) * 0.2;
      rock.scale.set(s, s * 0.7, s);
      rock.position.set(-2.4 + i * 1.5, s * 0.35, 1.9 - (i % 2) * 0.7);
      rock.castShadow = rock.receiveShadow = true;
      S.scene.add(rock);
    }
    S.camera.fov = 38;
    S.camera.position.set(3.4, 2.6, 6.2);
    S.target.set(0.1, 1.95, 0);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        dapple.offset.set(on ? Math.sin((t / LOOP) * Math.PI * 2) * 0.02 : 0, on ? Math.cos((t / LOOP) * Math.PI * 2) * 0.015 : 0);
        falling.visible = on;
        if (on) {
          for (let i = 0; i < 26; i++) {
            const age = mod(t / LOOP + hash1(i, 151), 1);
            const a = age * Math.PI * 5 + hash1(i, 152) * 6.28;
            const r = 0.7 + hash1(i, 153) * 1.5;
            e.set(age * 9 + i, a, age * 7);
            q.setFromEuler(e);
            m4.compose(
              new THREE.Vector3(Math.cos(a) * r + age * 1.3, 3.3 - age * 3.1, Math.sin(a) * r),
              q, new THREE.Vector3(0.3, 0.3, 0.3),
            );
            falling.setMatrixAt(i, m4);
          }
          falling.instanceMatrix.needsUpdate = true;
        }
      },
      hud(t, on) {
        return {
          tag: on ? "枝の揺れ+葉のはためき" : "葉が固まって静止する",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 葉 ${LEAVES} 枚`,
            on ? `flutter ${fmt.num(u.uFlutter!.value)} · ${fmt.num(u.uFreq!.value, 0)} 回/loop` : "揺れなし",
          ],
        };
      },
      select: [leaves],
      uniforms: [
        { key: "uFlutter", label: "はためきの強さ", min: 0, max: 2, step: 0.05, value: 0.9, digits: 2, apply: (v) => (u.uFlutter!.value = v) },
        { key: "uFreq", label: "はためき回数/loop", min: 1, max: 6, step: 1, value: 3, digits: 0, apply: (v) => (u.uFreq!.value = v) },
      ],
    };
  },
};
export default demo;
