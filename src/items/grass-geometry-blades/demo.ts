/* ジオメトリ草。土の円盤の上に 6,000 枚の葉が立ち、風に揺れる。
   比較の off は「地面に描いた草の絵だけ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { hash1, mod, rng } from "../../kit/math";
import {
  LOOP, bladeGeometry, createGrassGeometryBladesMaterial, grassGroundTexture,
  rockGeometry, skyDome,
} from "./three";
import type { Demo } from "../../demos/types";
import { flowerGeometry } from "../../kit/nature";

const BLADES = 6000;
const RADIUS = 2.65;

const demo: Demo = {
  id: "grass-geometry-blades",
  still: 1.3,
  setup(S) {
    const studio = S.studio({ floor: "none", keyAzimuth: -48, keyElevation: 44, env: 0.28, fogNear: 10, fogFar: 28, focus: new THREE.Vector3(0, 0.3, 0) });
    S.scene.add(S.track(skyDome("#6aa6cf", "#e8f2e2")));
    S.scene.fog = new THREE.Fog("#dcead8", 10, 28);
    // 土の円盤と木の縁
    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(RADIUS + 0.16, RADIUS + 0.3, 0.34, 56),
      S.mat.matte("#4a3826"),
    );
    soil.position.y = 0.17;
    soil.castShadow = soil.receiveShadow = true;
    S.scene.add(soil);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(RADIUS + 0.14, 0.055, 10, 72), S.mat.matte("#6b5138"));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.36;
    rim.castShadow = true;
    S.scene.add(rim);
    const groundTex = S.track(grassGroundTexture());
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(RADIUS + 0.1, 56).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 })),
    );
    ground.position.y = 0.345;
    ground.receiveShadow = true;
    S.scene.add(ground);
    studio.contactShadow(RADIUS + 0.5, 0.45);
    // 葉のインスタンス
    const mat = studio.bind(S.track(createGrassGeometryBladesMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const geo = S.track(bladeGeometry());
    const blades = new THREE.InstancedMesh(geo, mat, BLADES);
    S.track(blades);
    const rands = new Float32Array(BLADES);
    const rand = rng(9909);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < BLADES; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * (RADIUS - 0.08);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const h = 0.36 + rand() * 0.32;
      e.set((rand() - 0.5) * 0.3, rand() * Math.PI, (rand() - 0.5) * 0.3);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3(x, 0.345, z), q, new THREE.Vector3(1, h, 1));
      blades.setMatrixAt(i, m4);
      rands[i] = rand();
    }
    geo.setAttribute("aRand", new THREE.InstancedBufferAttribute(rands, 1));
    blades.frustumCulled = false;
    S.scene.add(blades);
    // 花と石と朝露
    const flowerGeo = flowerGeometry().scale(0.068, 0.068, 0.068);
    flowerGeo.translate(0, 0.3, 0);
    const flowers = new THREE.InstancedMesh(flowerGeo, S.track(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5 })), 90);
    S.track(flowers);
    const col = new THREE.Color();
    for (let i = 0; i < 90; i++) {
      const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * (RADIUS - 0.25);
      e.set((rand() - 0.5) * 0.4, 0, (rand() - 0.5) * 0.4);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3(Math.cos(a) * r, 0.345, Math.sin(a) * r), q, new THREE.Vector3(1, 0.8 + rand() * 0.5, 1));
      flowers.setMatrixAt(i, m4);
      flowers.setColorAt(i, col.setHSL([0.13, 0.93, 0.75, 0.0][i % 4]!, 0.8, 0.64));
    }
    S.scene.add(flowers);
    for (let i = 0; i < 5; i++) {
      const rock = new THREE.Mesh(S.track(rockGeometry(50 + i)), S.track(new THREE.MeshStandardMaterial({ color: "#7c766b", roughness: 0.95, flatShading: true })));
      const a = hash1(i, 121) * Math.PI * 2, r = 1.5 + hash1(i, 122) * 0.9;
      const s = 0.13 + hash1(i, 123) * 0.16;
      rock.scale.set(s, s * 0.72, s);
      rock.position.set(Math.cos(a) * r, 0.36 + s * 0.3, Math.sin(a) * r);
      rock.rotation.y = hash1(i, 124) * 6.28;
      rock.castShadow = rock.receiveShadow = true;
      S.scene.add(rock);
    }
    const dewPos = new Float32Array(240 * 3);
    for (let i = 0; i < 240; i++) {
      const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * (RADIUS - 0.15);
      dewPos.set([Math.cos(a) * r, 0.55 + rand() * 0.3, Math.sin(a) * r], i * 3);
    }
    const dewGeo = new THREE.BufferGeometry();
    dewGeo.setAttribute("position", new THREE.BufferAttribute(dewPos, 3));
    const dew = new THREE.Points(dewGeo, new THREE.PointsMaterial({
      color: "#eaf6ff", size: 0.022, transparent: true, opacity: 0.85, depthWrite: false,
    }));
    S.scene.add(dew);
    // 蝶
    const butterfly = new THREE.Group();
    const wingMat = S.mat.plastic("#f2f0e8");
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.CircleGeometry(0.075, 10), wingMat);
      wing.scale.set(1, 0.72, 1);
      wing.position.x = s * 0.07;
      wing.rotation.x = -Math.PI / 2;
      wing.name = s < 0 ? "wl" : "wr";
      butterfly.add(wing);
    }
    S.scene.add(butterfly);
    S.camera.fov = 37;
    S.camera.position.set(2.9, 2.3, 4.9);
    S.target.set(0, 0.42, 0);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        flowers.visible = dew.visible = on;
        const a = (t / LOOP) * Math.PI * 2 * 2;
        butterfly.position.set(Math.cos(a) * 1.5, 1.05 + Math.sin(a * 3) * 0.14, Math.sin(a) * 1.5);
        butterfly.rotation.y = -a;
        const flap = Math.sin(t * 20) * 0.85;
        butterfly.children.forEach((w) => { w.rotation.z = (w.name === "wl" ? 1 : -1) * flap; });
      },
      hud(t, on) {
        return {
          tag: on ? "葉が立って風に揺れる" : "地面の絵だけ(平ら)",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 葉 ${BLADES.toLocaleString()} 枚`,
            on ? `bend ${fmt.num(u.uBend!.value)} · height ${fmt.num(u.uHeight!.value)}` : "ジオメトリなし",
          ],
        };
      },
      select: [ground],
      uniforms: [
        { key: "uBend", label: "風で曲げる強さ", min: 0, max: 1.6, step: 0.05, value: 0.7, digits: 2, apply: (v) => (u.uBend!.value = v) },
        { key: "uHeight", label: "葉の高さの倍率", min: 0.4, max: 1.8, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uHeight!.value = v) },
      ],
    };
  },
};
export default demo;
