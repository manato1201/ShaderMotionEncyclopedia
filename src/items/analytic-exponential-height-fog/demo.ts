/* 高度霧。谷底に霧が溜まり、山頂と塔の上部だけが晴れて見える風景。
   比較の off は高さによらない一様な霧で、山頂まで白く霞む。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, rng } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 5;

function softTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, "rgba(235,242,248,0.85)");
  grad.addColorStop(0.55, "rgba(225,235,244,0.38)");
  grad.addColorStop(1, "rgba(225,235,244,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

const demo: Demo = {
  id: "analytic-exponential-height-fog",
  still: 1.6,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -55,
      keyElevation: 34,
      keyIntensity: 2.2,
      fogNear: 14,
      fogFar: 40,
      focus: new THREE.Vector3(0, 1.2, -1),
    });

    const skyC = document.createElement("canvas");
    skyC.width = 16;
    skyC.height = 256;
    const sg = skyC.getContext("2d")!;
    const skyGrad = sg.createLinearGradient(0, 0, 0, 256);
    skyGrad.addColorStop(0, "#7fb2d9");
    skyGrad.addColorStop(0.55, "#cfe3ee");
    skyGrad.addColorStop(1, "#f6e3c2");
    sg.fillStyle = skyGrad;
    sg.fillRect(0, 0, 16, 256);
    const skyTex = S.track(new THREE.CanvasTexture(skyC));
    skyTex.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 13),
      new THREE.MeshBasicMaterial({ map: skyTex, fog: false }),
    );
    sky.position.set(0, 4.2, -11);
    S.scene.add(sky);

    const rockMat = S.mat.matte("#4a5d68");
    const rockMat2 = S.mat.matte("#5d7268");
    const snowMat = S.mat.ceramic("#eef4f8");
    const peaks: THREE.Mesh[] = [];
    const mountain = (x: number, z: number, r: number, h: number, m: THREE.Material) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), m);
      cone.position.set(x, h / 2 - 0.15, z);
      cone.rotation.y = x * 0.7;
      cone.castShadow = true;
      cone.receiveShadow = true;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.34, h * 0.34, 7), snowMat);
      cap.position.set(x, h - 0.15 - h * 0.17, z);
      cap.rotation.y = cone.rotation.y;
      S.scene.add(cone, cap);
      peaks.push(cone);
    };
    mountain(-4.6, -5.2, 3.4, 4.6, rockMat);
    mountain(-1.4, -6.4, 4.0, 5.6, rockMat2);
    mountain(2.6, -5.6, 3.2, 4.2, rockMat);
    mountain(5.4, -4.6, 2.6, 3.4, rockMat2);
    mountain(-6.8, -3.4, 2.4, 3.0, rockMat2);
    mountain(7.2, -3.2, 2.2, 2.7, rockMat);

    const slope = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), S.mat.matte("#3d5c4a"));
    slope.scale.set(9, 1.1, 3.4);
    slope.position.set(0, -0.85, -1.6);
    slope.receiveShadow = true;
    S.scene.add(slope);
    const pineMat = S.mat.matte("#24463a");
    const trunkMat = S.mat.matte("#4a3626");
    const rand = rng(41);
    for (let i = 0; i < 46; i++) {
      const x = (rand() - 0.5) * 12.5;
      const z = -3.4 + rand() * 2.6;
      const y = 0.12 + Math.max(0, 0.5 - Math.abs(x) * 0.05) * rand();
      const s = 0.55 + rand() * 0.8;
      const pine = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.3, 8), trunkMat);
      trunk.position.y = 0.15;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.85, 10), pineMat);
      crown.position.y = 0.68;
      crown.castShadow = true;
      pine.add(trunk, crown);
      pine.position.set(x, y, z);
      pine.scale.setScalar(s);
      S.scene.add(pine);
    }

    const tower = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 3.1, 18), S.mat.ceramic("#ddd3c0"));
    shaft.position.y = 1.55;
    shaft.castShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.75, 18), S.mat.ceramic("#a34a3c"));
    roof.position.y = 3.48;
    roof.castShadow = true;
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), S.mat.glow("#ffd9a0", 2.6));
    lamp.position.y = 3.02;
    tower.add(shaft, roof, lamp);
    tower.position.set(1.55, 0, -2.2);
    S.scene.add(tower);

    const fogTex = S.track(softTexture());
    const puffs: { sp: THREE.Sprite; x: number; z: number; lowY: number; uniY: number; ph: number }[] = [];
    const prand = rng(7);
    for (let i = 0; i < 64; i++) {
      const mat = new THREE.SpriteMaterial({ map: fogTex, transparent: true, opacity: 0.34, depthWrite: false });
      const sp = new THREE.Sprite(mat);
      const w = 2.2 + prand() * 3.4;
      sp.scale.set(w, w * 0.34, 1);
      puffs.push({
        sp,
        x: (prand() - 0.5) * 13,
        z: -4.6 + prand() * 4.4,
        lowY: 0.25 + Math.pow(prand(), 1.8) * 1.15,
        uniY: 0.3 + prand() * 4.4,
        ph: prand() * TAU,
      });
      S.scene.add(sp);
    }
    const seaMat = new THREE.MeshBasicMaterial({ color: "#e8f0f5", transparent: true, opacity: 0.34, depthWrite: false });
    const seas: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const sea = new THREE.Mesh(new THREE.PlaneGeometry(15, 5.5), seaMat);
      sea.rotation.x = -Math.PI / 2;
      sea.position.set(0, 0.55 + i * 0.3, -2.6);
      sea.renderOrder = 2;
      seas.push(sea);
      S.scene.add(sea);
    }

    S.camera.fov = 38;
    S.camera.position.set(-0.6, 2.5, 6.4);
    S.target.set(0.2, 1.7, -2.4);
    const baseCam = S.camera.position.clone();
    const FOG_TOP = 1.45;
    return {
      update(t, on) {
        const a = (t / LOOP) * TAU;
        for (const p of puffs) {
          const drift = Math.sin(a + p.ph) * 0.55;
          const y = on ? p.lowY : p.uniY;
          p.sp.position.set(p.x + drift, y + Math.sin(a * 2 + p.ph) * 0.05, p.z);
          const m = p.sp.material as THREE.SpriteMaterial;
          m.opacity = on ? 0.5 * Math.exp(-p.lowY / 0.62) + 0.08 : 0.3;
        }
        for (let i = 0; i < seas.length; i++) {
          const sea = seas[i]!;
          sea.visible = on;
          sea.position.y = 0.55 + i * 0.3 + Math.sin(a + i * 1.3) * 0.045;
        }
        S.camera.position.set(baseCam.x + Math.sin(a) * 0.35, baseCam.y, baseCam.z);
      },
      hud(t, on) {
        return {
          tag: on ? "谷に溜まる高度霧(山頂は晴れ)" : "一様な霧(山頂まで霞む)",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on
              ? `霧の上面 ${fmt.num(FOG_TOP)} · 塔の灯り y 3.02 は霧の上`
              : `霧の高さ 0.3–4.7 に一様 · 山頂 y 5.45 も霞む`,
          ],
        };
      },
      select: peaks.slice(1, 2),
    };
  },
};
export default demo;
