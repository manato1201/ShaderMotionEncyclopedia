/* 雲塊の影(体積影)。太陽に照らされた雲は、光が届く縁が明るく、
   密度の奥・底ほど暗く沈む(on)。off は内部まで一様に明るい。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, lerp, rng } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 5;

const demo: Demo = {
  id: "light-marching-volumetric-shadow",
  still: 1.4,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: 55,
      keyElevation: 38,
      keyIntensity: 2.6,
      env: 0.35,
      fogNear: 12,
      fogFar: 34,
      focus: new THREE.Vector3(0, 2.2, -1),
    });
    S.scene.background = new THREE.Color("#8fb8d4");

    // 空のグラデーション背景
    const skyC = document.createElement("canvas");
    skyC.width = 16;
    skyC.height = 256;
    const sg = skyC.getContext("2d")!;
    const skyGrad = sg.createLinearGradient(0, 0, 0, 256);
    skyGrad.addColorStop(0, "#5d94c4");
    skyGrad.addColorStop(0.65, "#a8cbe4");
    skyGrad.addColorStop(1, "#e8e2d2");
    sg.fillStyle = skyGrad;
    sg.fillRect(0, 0, 16, 256);
    const skyTex = S.track(new THREE.CanvasTexture(skyC));
    skyTex.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 13),
      S.track(new THREE.MeshBasicMaterial({ map: skyTex, fog: false })),
    );
    sky.position.set(0, 4.2, -11);
    S.scene.add(sky);

    // 太陽(右上、雲を照らす側)
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 18), S.mat.glow("amber", 3.2));
    sun.position.set(4.6, 5.2, -6);
    S.scene.add(sun);
    const sunHalo = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 24, 18),
      S.track(new THREE.MeshBasicMaterial({
        color: "#ffd98a", transparent: true, opacity: 0.28, fog: false,
      })),
    );
    sunHalo.position.copy(sun.position);
    S.scene.add(sunHalo);

    // 丘と地面(雲の影が落ちる)
    const hillMat = S.track(new THREE.MeshStandardMaterial({ color: "#5d7d52", roughness: 1 }));
    for (const [x, z, s] of [[-3.6, -4.5, 2.6], [3.4, -5, 3.0], [0, -6.5, 3.6]] as const) {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 22), hillMat);
      hill.scale.set(s, s * 0.42, s * 0.7);
      hill.position.set(x, -0.15, z);
      hill.receiveShadow = true;
      S.scene.add(hill);
    }
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(11, 48).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#7d9a68", roughness: 1 })),
    );
    ground.position.y = 0.01;
    ground.receiveShadow = true;
    S.scene.add(ground);
    // 地面の雲影(柔らかい暗がり)
    const shadowC = document.createElement("canvas");
    shadowC.width = shadowC.height = 128;
    const shg = shadowC.getContext("2d")!;
    const shGrad = shg.createRadialGradient(64, 64, 6, 64, 64, 64);
    shGrad.addColorStop(0, "rgba(16,26,38,0.82)");
    shGrad.addColorStop(0.72, "rgba(16,26,38,0.45)");
    shGrad.addColorStop(1, "rgba(16,26,38,0)");
    shg.fillStyle = shGrad;
    shg.fillRect(0, 0, 128, 128);
    const cloudShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(7.8, 4.4).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshBasicMaterial({
        map: S.track(new THREE.CanvasTexture(shadowC)),
        transparent: true, depthWrite: false,
      })),
    );
    cloudShadow.position.set(-1.0, 0.035, -0.35);
    cloudShadow.renderOrder = 1;
    S.scene.add(cloudShadow);

    // 雲塊: 半透明の球の集まり。各球は太陽からの「密度の奥行き」で暗くなる
    const cloud = new THREE.Group();
    cloud.position.set(0, 3.1, -2.2);
    S.scene.add(cloud);
    const rand = rng(7);
    type Puff = { mesh: THREE.Mesh; depth: number; base: THREE.Vector3; phase: number };
    const puffs: Puff[] = [];
    const sunDir = new THREE.Vector3(0.75, 0.55, 0.35).normalize();
    for (let i = 0; i < 46; i++) {
      const a = rand() * TAU;
      const r = Math.sqrt(rand());
      const p = new THREE.Vector3(
        Math.cos(a) * r * 2.5,
        (rand() - 0.42) * 1.15 + (1 - r) * 0.55,
        Math.sin(a) * r * 1.0,
      );
      const radius = 0.42 + rand() * 0.5 * (1.15 - r * 0.5);
      const mat = S.track(new THREE.MeshStandardMaterial({
        color: "#ffffff", roughness: 1, transparent: true, opacity: 0.92,
        emissive: "#ffffff", emissiveIntensity: 0.25,
      }));
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 18), mat);
      mesh.position.copy(p);
      mesh.scale.y = 0.78;
      cloud.add(mesh);
      // 太陽方向への射影が小さい(奥・底)ほど光が弱まる
      const alongSun = p.dot(sunDir);
      const depth = clamp(1.6 - alongSun, 0, 3.2);
      puffs.push({ mesh, depth, base: p.clone(), phase: rand() * TAU });
    }

    S.camera.fov = 42;
    S.camera.position.set(0.35, 2.75, 7.3);
    S.target.set(0, 2.25, -1.6);

    const bright = new THREE.Color("#ffffff");
    const dark = new THREE.Color("#42506a");
    const tmp = new THREE.Color();

    return {
      update(t, on) {
        // 雲はゆっくり漂い、形も少しうねる(整数周期)
        cloud.position.x = Math.sin((t / LOOP) * TAU) * 0.45;
        cloudShadow.position.x = -1.0 + cloud.position.x;
        cloudShadow.visible = on;
        for (const puff of puffs) {
          puff.mesh.position.y = puff.base.y
            + Math.sin((t / LOOP) * TAU * 2 + puff.phase) * 0.045;
          const mat = puff.mesh.material as THREE.MeshStandardMaterial;
          // 光の透過率 exp(-τ): on は奥ほど暗く、off は一様
          const transmittance = on ? Math.exp(-puff.depth * 0.85) : 1;
          tmp.copy(dark).lerp(bright, clamp(transmittance, 0, 1));
          mat.color.copy(tmp);
          mat.emissive.copy(tmp);
          mat.emissiveIntensity = lerp(0.04, 0.38, transmittance);
        }
      },
      hud(t, on) {
        const maxTau = Math.max(...puffs.map((p) => p.depth)) * 0.85;
        return {
          tag: on ? "雲の底と奥が暗く沈む" : "雲の内部まで一様に明るい",
          lines: [
            `雲の球 ${puffs.length} · 最大光学的厚さ τ ${fmt.num(on ? maxTau : 0, 1)}`,
            `最奥の透過率 ${fmt.pct(on ? Math.exp(-maxTau) : 1)} · t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [cloud],
    };
  },
};
export default demo;
