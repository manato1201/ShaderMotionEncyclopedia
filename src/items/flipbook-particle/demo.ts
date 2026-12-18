/* フリップブック粒子。焚き火の煙がコマ送りで育って消える。
   比較の off は「同じ煙の絵の繰り返し」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { hash1, mod, rng } from "../../kit/math";
import {
  LOOP, billboardGeometry, createFlipbookParticleMaterial, flipbookTexture,
  rockGeometry, skyDome,
} from "./three";
import type { Demo } from "../../demos/types";

const PARTICLES = 90;

const demo: Demo = {
  id: "flipbook-particle",
  still: 1.8,
  setup(S) {
    const studio = S.studio({ floor: "none", keyAzimuth: -50, keyElevation: 30, keyIntensity: 1.1, env: 0.1, fogNear: 11, fogFar: 30, focus: new THREE.Vector3(0, 1.0, 0) });
    S.scene.add(S.track(skyDome("#2e3d5c", "#c98a5e")));
    S.scene.fog = new THREE.Fog("#8a6a58", 11, 30);
    // 地面
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(10, 48).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#3a4632", roughness: 1 })),
    );
    ground.receiveShadow = true;
    S.scene.add(ground);
    studio.contactShadow(1.5, 0.55);
    // 石の輪と薪
    const rand = rng(13130);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      const rock = new THREE.Mesh(S.track(rockGeometry(80 + i)), S.track(new THREE.MeshStandardMaterial({ color: "#6e6a63", roughness: 0.95, flatShading: true })));
      const s = 0.16 + hash1(i, 171) * 0.12;
      rock.scale.set(s, s * 0.75, s);
      rock.position.set(Math.cos(a) * 0.78, s * 0.4, Math.sin(a) * 0.78);
      rock.rotation.y = hash1(i, 172) * 6.28;
      rock.castShadow = rock.receiveShadow = true;
      S.scene.add(rock);
    }
    const logMat = S.mat.matte("#4c3520");
    const emberMat = S.mat.glow("#ff6a26", 2.2);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.95, 8), i % 2 ? emberMat : logMat);
      log.position.set(Math.cos(a) * 0.22, 0.16, Math.sin(a) * 0.22);
      log.rotation.z = Math.cos(a) * 1.05;
      log.rotation.x = -Math.sin(a) * 1.05;
      log.castShadow = true;
      S.scene.add(log);
    }
    // 炎(涙型を重ねて揺らす)
    const flameProfile = [[0.001, 0], [0.20, 0.08], [0.24, 0.30], [0.15, 0.58], [0.05, 0.85], [0.001, 1.05]]
      .map(([r, y]) => new THREE.Vector2(r, y));
    const flames: THREE.Mesh[] = [];
    const flameMats = [
      S.track(new THREE.MeshStandardMaterial({ color: "#3a1402", emissive: "#ff7a26", emissiveIntensity: 2.6, transparent: true, opacity: 0.92 })),
      S.track(new THREE.MeshStandardMaterial({ color: "#3a2402", emissive: "#ffb84e", emissiveIntensity: 3.0, transparent: true, opacity: 0.95 })),
      S.track(new THREE.MeshStandardMaterial({ color: "#3a2c02", emissive: "#ffe9a8", emissiveIntensity: 3.4, transparent: true, opacity: 0.97 })),
    ];
    flameMats.forEach((m, i) => {
      const flame = new THREE.Mesh(new THREE.LatheGeometry(flameProfile, 20), m);
      const s = 1 - i * 0.3;
      flame.scale.set(s, s, s);
      flame.position.y = 0.14;
      flames.push(flame);
      S.scene.add(flame);
    });
    const fireLight = new THREE.PointLight("#ff9a4e", 14, 9, 1.8);
    fireLight.position.set(0, 0.85, 0.3);
    S.scene.add(fireLight);
    // 火の粉
    const emberPos = new Float32Array(70 * 3);
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPos, 3));
    const embers = new THREE.Points(emberGeo, new THREE.PointsMaterial({
      color: "#ffb056", size: 0.035, transparent: true, opacity: 0.95, depthWrite: false,
    }));
    embers.frustumCulled = false;
    S.scene.add(embers);
    // 煙の粒子(主役)
    const atlas = S.track(flipbookTexture());
    const mat = studio.bind(S.track(createFlipbookParticleMaterial()));
    (mat.uniforms.uAtlas as THREE.IUniform<THREE.Texture>).value = atlas;
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const geo = S.track(billboardGeometry());
    const smoke = new THREE.InstancedMesh(geo, mat, PARTICLES);
    S.track(smoke);
    const bases = new Float32Array(PARTICLES * 3);
    const rands = new Float32Array(PARTICLES);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < PARTICLES; i++) {
      bases.set([(rand() - 0.5) * 0.34, 0.72 + rand() * 0.15, (rand() - 0.5) * 0.34], i * 3);
      rands[i] = rand();
      m4.identity();
      smoke.setMatrixAt(i, m4);
    }
    geo.setAttribute("aBase", new THREE.InstancedBufferAttribute(bases, 3));
    geo.setAttribute("aRand", new THREE.InstancedBufferAttribute(rands, 1));
    smoke.frustumCulled = false;
    smoke.renderOrder = 5;
    S.scene.add(smoke);
    // テントと丸太の椅子、松の影
    const tent = new THREE.Group();
    const tentMat = S.mat.matte("#b8642e");
    for (const s of [-1, 1]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.05, 1.55), tentMat);
      panel.position.set(s * 0.52, 0.62, 0);
      panel.rotation.z = -s * 0.92;
      panel.castShadow = true;
      tent.add(panel);
    }
    tent.position.set(-2.9, 0, -1.7);
    tent.rotation.y = -0.55;
    S.scene.add(tent);
    studio.contactShadow(1.3, 0.5).position.set(-2.9, 0.01, -1.7);
    for (const [x, z, ry] of [[1.7, 0.9, 0.5], [-1.5, 1.25, -0.4]] as const) {
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.23, 1.5, 12), logMat);
      seat.rotation.z = Math.PI / 2;
      seat.rotation.y = ry;
      seat.position.set(x, 0.22, z);
      seat.castShadow = seat.receiveShadow = true;
      S.scene.add(seat);
    }
    S.camera.fov = 38;
    S.camera.position.set(3.3, 2.2, 5.6);
    S.target.set(0.1, 1.15, 0);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const flicker = 0.88 + 0.12 * Math.sin(t * 11) + 0.07 * Math.sin(t * 23 + 1.7);
        fireLight.intensity = 14 * flicker;
        flames.forEach((f, i) => {
          const s = (1 - i * 0.3) * (0.94 + 0.09 * Math.sin(t * 9 + i * 2.1));
          f.scale.set(s, s * (1 + 0.1 * Math.sin(t * 13 + i)), s);
          f.rotation.y = t * (0.6 + i * 0.35);
          f.rotation.z = Math.sin(t * 7 + i * 1.9) * 0.06;
        });
        for (let i = 0; i < 70; i++) {
          const age = mod(t / 2.2 + hash1(i, 181), 1);
          emberPos.set([
            (hash1(i, 182) - 0.5) * 0.5 + Math.sin(age * 9 + i) * 0.12 * age + age * age * 0.4,
            0.5 + age * 1.9,
            (hash1(i, 183) - 0.5) * 0.5,
          ], i * 3);
        }
        emberGeo.attributes.position!.needsUpdate = true;
      },
      hud(t, on) {
        return {
          tag: on ? "コマ送りで育って消える煙" : "同じ煙の絵の繰り返し",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 粒子 ${PARTICLES} 個 · 16 コマ`,
            on ? `speed ${fmt.num(u.uSpeed!.value, 0)} 周期/loop · size ${fmt.num(u.uSize!.value)}` : "コマ固定(7 番)",
          ],
        };
      },
      select: [ground],
      uniforms: [
        { key: "uSpeed", label: "寿命の周期数/loop", min: 1, max: 4, step: 1, value: 2, digits: 0, apply: (v) => (u.uSpeed!.value = v) },
        { key: "uSize", label: "粒子の大きさ", min: 0.5, max: 1.8, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uSize!.value = v) },
      ],
    };
  },
};
export default demo;
