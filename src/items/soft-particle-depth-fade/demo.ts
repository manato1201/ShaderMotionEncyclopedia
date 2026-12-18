/* ソフトパーティクル。温泉の湯気が水面と岩に交わる所でふわりと消える。
   比較の off は「硬い直線で切れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { hash1, mod, rng } from "../../kit/math";
import {
  LOOP, billboardGeometry, createSoftParticleDepthFadeMaterial, pineGeometries,
  puffTexture, rockGeometry, skyDome,
} from "./three";
import type { Demo } from "../../demos/types";

const PARTICLES = 22;
const ROCKS: [number, number, number, number][] = [
  [-1.35, 0.42, -0.5, 0.62], [1.3, 0.38, -0.75, 0.55],
  [0.25, 0.30, -1.45, 0.5], [-0.9, 0.26, 0.95, 0.42],
];

const demo: Demo = {
  id: "soft-particle-depth-fade",
  still: 1.7,
  setup(S) {
    const studio = S.studio({ floor: "none", keyAzimuth: -44, keyElevation: 36, keyIntensity: 1.7, env: 0.2, fogNear: 11, fogFar: 30, focus: new THREE.Vector3(0, 0.7, 0) });
    S.scene.add(S.track(skyDome("#54688c", "#e6c39a")));
    S.scene.fog = new THREE.Fog("#c4a98e", 11, 30);
    // 地面と湯船の縁
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(10, 48).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#46503e", roughness: 1 })),
    );
    ground.receiveShadow = true;
    S.scene.add(ground);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.17, 12, 56), S.track(new THREE.MeshStandardMaterial({ color: "#6e6a63", roughness: 0.95, flatShading: true })));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.30;
    rim.scale.set(1, 0.72, 1);
    rim.castShadow = rim.receiveShadow = true;
    S.scene.add(rim);
    // 湯面
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(1.92, 56).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#245a66", roughness: 0.25, metalness: 0.05 })),
    );
    water.position.y = 0.34;
    water.scale.set(1, 1, 0.72);
    water.receiveShadow = true;
    S.scene.add(water);
    const rings: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.94, 1.0, 48).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: "#dff2f2", transparent: true, opacity: 0.4, depthWrite: false }),
      );
      ring.position.set([-0.7, 0.8, 0.1][i]!, 0.355, [0.3, -0.2, -0.7][i]!);
      ring.scale.set(1, 1, 0.72);
      rings.push(ring);
      S.scene.add(ring);
    }
    // 岩(SDF の球と位置を合わせる)
    ROCKS.forEach(([x, y, z, r], i) => {
      const rock = new THREE.Mesh(S.track(rockGeometry(90 + i, 2)), S.track(new THREE.MeshStandardMaterial({ color: "#716c64", roughness: 0.95, flatShading: true })));
      rock.scale.set(r, r * 0.82, r);
      rock.position.set(x, y, z);
      rock.rotation.y = hash1(i, 191) * 6.28;
      rock.castShadow = rock.receiveShadow = true;
      S.scene.add(rock);
      studio.contactShadow(r * 1.25, 0.5).position.set(x, 0.02, z);
    });
    // 竹の樋と桶
    const bambooMat = S.mat.matte("#8a9a52");
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.5, 10), bambooMat);
    pipe.position.set(-1.75, 1.05, -1.15);
    pipe.rotation.z = 0.72;
    pipe.rotation.x = 0.25;
    pipe.castShadow = true;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.35, 8), S.mat.matte("#5c4a32"));
    post.position.set(-2.15, 0.68, -1.35);
    post.castShadow = true;
    const stream = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.03, 0.62, 8),
      S.track(new THREE.MeshStandardMaterial({ color: "#bfe4ea", roughness: 0.1, transparent: true, opacity: 0.75 })),
    );
    stream.position.set(-1.28, 0.62, -0.98);
    S.scene.add(pipe, post, stream);
    const bucket = new THREE.Group();
    const bucketMat = S.track(new THREE.MeshStandardMaterial({ color: "#9a7448", roughness: 0.9, side: THREE.DoubleSide }));
    const bucketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.30, 16, 1, true), bucketMat);
    const bucketBottom = new THREE.Mesh(new THREE.CircleGeometry(0.20, 16).rotateX(-Math.PI / 2), S.mat.matte("#7d5c36"));
    bucketBottom.position.y = -0.14;
    const bucketWater = new THREE.Mesh(new THREE.CircleGeometry(0.225, 16).rotateX(-Math.PI / 2), S.track(new THREE.MeshStandardMaterial({ color: "#4d9aa6", roughness: 0.15 })));
    bucketWater.position.y = 0.10;
    bucket.add(bucketBody, bucketBottom, bucketWater);
    bucket.position.set(1.95, 0.16, 0.85);
    bucket.castShadow = true;
    S.scene.add(bucket);
    studio.contactShadow(0.4, 0.5).position.set(1.95, 0.01, 0.85);
    // 石灯籠
    const lantern = new THREE.Group();
    const stoneMat = S.mat.matte("#7d7a72");
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.26, 0.22, 8), stoneMat);
    lBase.position.y = 0.11;
    const lPole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.55, 8), stoneMat);
    lPole.position.y = 0.5;
    const lBox = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.30, 0.34), S.mat.glow("#ffd9a0", 1.9));
    lBox.position.y = 0.93;
    const lRoof = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.22, 4), stoneMat);
    lRoof.position.y = 1.19;
    lRoof.rotation.y = Math.PI / 4;
    lantern.add(lBase, lPole, lBox, lRoof);
    lantern.position.set(2.6, 0, -1.5);
    lantern.traverse((o) => { o.castShadow = true; });
    S.scene.add(lantern);
    const lanternLight = new THREE.PointLight("#ffc98a", 5, 6, 1.9);
    lanternLight.position.set(2.6, 0.95, -1.5);
    S.scene.add(lanternLight);
    // 松
    const pine = pineGeometries();
    const trunks = new THREE.InstancedMesh(S.track(pine.trunk), S.mat.matte("#4c3826"), 6);
    S.track(trunks);
    const crowns = new THREE.InstancedMesh(
      S.track(pine.foliage),
      S.track(new THREE.MeshStandardMaterial({ color: "#2c4d2e", roughness: 0.92, flatShading: true })),
      6,
    );
    S.track(crowns);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    [[-3.6, -2.6], [3.8, -2.9], [-4.4, 0.6], [4.5, 0.4], [-2.6, -3.6], [2.2, -3.8]].forEach(([x, z], i) => {
      const s = 1.25 + hash1(i, 195) * 0.7;
      e.set(0, hash1(i, 196) * 6.28, 0);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3(x!, -0.05, z!), q, new THREE.Vector3(s, s, s));
      trunks.setMatrixAt(i, m4);
      crowns.setMatrixAt(i, m4);
    });
    trunks.castShadow = crowns.castShadow = true;
    S.scene.add(trunks, crowns);
    // 湯気(主役)
    const puff = S.track(puffTexture(17));
    const mat = studio.bind(S.track(createSoftParticleDepthFadeMaterial()));
    (mat.uniforms.uPuffTex as THREE.IUniform<THREE.Texture>).value = puff;
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const geo = S.track(billboardGeometry());
    const steam = new THREE.InstancedMesh(geo, mat, PARTICLES);
    S.track(steam);
    const bases = new Float32Array(PARTICLES * 3);
    const rands = new Float32Array(PARTICLES);
    const rand = rng(14140);
    for (let i = 0; i < PARTICLES; i++) {
      const a = i * 2.399963, r = Math.sqrt((i + 0.5) / PARTICLES) * 1.6;
      bases.set([Math.cos(a) * r, 0.36 + rand() * 0.06, Math.sin(a) * r * 0.72], i * 3);
      rands[i] = rand();
      m4.identity();
      steam.setMatrixAt(i, m4);
    }
    geo.setAttribute("aBase", new THREE.InstancedBufferAttribute(bases, 3));
    geo.setAttribute("aRand", new THREE.InstancedBufferAttribute(rands, 1));
    steam.frustumCulled = false;
    steam.renderOrder = 5;
    S.scene.add(steam);
    S.camera.fov = 38;
    S.camera.position.set(2.5, 1.55, 4.3);
    S.target.set(0, 0.6, -0.1);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        for (let i = 0; i < rings.length; i++) {
          const age = mod(t / LOOP * 2 + i / 3, 1);
          const s = 0.25 + age * 0.85;
          rings[i]!.scale.set(s, 1, s * 0.72);
          (rings[i]!.material as THREE.MeshBasicMaterial).opacity = 0.4 * (1 - age);
        }
        stream.scale.y = 1 + Math.sin(t * 17) * 0.04;
      },
      hud(t, on) {
        return {
          tag: on ? "交わる所でふわりと消える" : "岩と水面に硬く切れる",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 湯気 ${PARTICLES} 枚`,
            on ? `フェード距離 ${fmt.num(u.uFadeRange!.value)}m · opacity ${fmt.num(u.uOpacity!.value)}` : "深度フェードなし",
          ],
        };
      },
      select: [bucket],
      uniforms: [
        { key: "uFadeRange", label: "交差フェードの距離", min: 0.08, max: 1.1, step: 0.02, value: 0.45, unit: "m", digits: 2, apply: (v) => (u.uFadeRange!.value = v) },
        { key: "uOpacity", label: "湯気の不透明度", min: 0.15, max: 1, step: 0.02, value: 0.55, digits: 2, apply: (v) => (u.uOpacity!.value = v) },
      ],
    };
  },
};
export default demo;
