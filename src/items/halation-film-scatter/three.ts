// ハレーション・明部の赤い暈(Three.js)
// 夜の街灯。フィルム撮影では強い光が乳剤の裏で反射して戻り、明部の周りに
// 赤橙色の暈が広がる。on はその暈を加算スプライトで重ね、
// off は白い小さな光だけ(デジタル撮影の素の明部)。
import * as THREE from "three";
import { TAU, phase, rng } from "../../kit/math";

export const LOOP = 6;
export type HalationState = { haloOpacity: number; haloRadius: number; lamp: number };
export function halationState(t: number, on: boolean): HalationState {
  const flicker = 0.92 + 0.08 * Math.sin(phase(t, LOOP) * TAU * 3);
  return {
    haloOpacity: on ? 0.8 * flicker : 0,
    haloRadius: on ? 1.55 * flicker : 0.42,
    lamp: flicker,
  };
}

function radialTexture(inner: string, outer: string): THREE.CanvasTexture {
  const n = 256;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.35, outer);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, n, n);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNightStreet() {
  const group = new THREE.Group();
  const buildingMat = new THREE.MeshStandardMaterial({ color: "#1d2129", roughness: 0.95 });
  const rand = rng(41);

  // 建物のシルエットと窓明かり
  const winMat = new THREE.MeshStandardMaterial({
    color: "#16181c", emissive: new THREE.Color("#ffd9a0"), emissiveIntensity: 1.5, roughness: 0.6,
  });
  const winDark = new THREE.MeshStandardMaterial({ color: "#2c333f", roughness: 0.8 });
  for (let b = 0; b < 5; b++) {
    const w = 1.3 + rand() * 0.9, h = 2.2 + rand() * 1.8;
    const building = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.8), buildingMat);
    building.position.set(-3.4 + b * 1.75, h / 2, -3.1 - rand() * 0.5);
    group.add(building);
    for (let wy = 0; wy < Math.floor(h / 0.55); wy++) {
      for (let wx = 0; wx < Math.floor(w / 0.45); wx++) {
        const win = new THREE.Mesh(
          new THREE.PlaneGeometry(0.24, 0.34), rand() > 0.45 ? winMat : winDark,
        );
        win.position.set(
          building.position.x - w / 2 + 0.32 + wx * 0.45,
          0.45 + wy * 0.55,
          building.position.z + 0.41,
        );
        group.add(win);
      }
    }
  }

  // 街灯
  const poleMat = new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.5, metalness: 0.7 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 3.1, 16), poleMat);
  pole.position.set(-0.9, 1.55, -0.4);
  pole.castShadow = true;
  group.add(pole);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 12), poleMat);
  arm.rotation.z = Math.PI / 2.25;
  arm.position.set(-0.62, 3.12, -0.4);
  group.add(arm);
  const lampPos = new THREE.Vector3(-0.28, 3.22, -0.4);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 28, 20),
    new THREE.MeshStandardMaterial({
      color: "#fff6e0", emissive: new THREE.Color("#fff1cf"), emissiveIntensity: 5, roughness: 0.4,
    }),
  );
  bulb.position.copy(lampPos);
  group.add(bulb);
  const lampLight = new THREE.PointLight("#ffd9a0", 22, 0, 2);
  lampLight.position.copy(lampPos);
  lampLight.castShadow = true;
  group.add(lampLight);

  // 白い芯の光(どちらでも出る)と赤橙の暈(on のみ)
  const core = new THREE.Sprite(new THREE.SpriteMaterial({
    map: radialTexture("rgba(255,246,224,0.95)", "rgba(255,220,170,0.35)"),
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
  }));
  core.position.copy(lampPos);
  core.scale.setScalar(0.85);
  group.add(core);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: radialTexture("rgba(255,120,50,0.55)", "rgba(200,40,25,0.28)"),
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0,
  }));
  halo.position.copy(lampPos);
  group.add(halo);

  // 灯りの下の人影と濡れた路面の反射
  const figureMat = new THREE.MeshStandardMaterial({ color: "#14171c", roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.75, 8, 24), figureMat);
  body.position.set(0.55, 0.85, 0.35);
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 28, 20), figureMat);
  head.position.set(0.55, 1.62, 0.35);
  group.add(body, head);
  const puddle = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 44),
    new THREE.MeshStandardMaterial({
      color: "#1a2028", roughness: 0.08, metalness: 0.85,
      emissive: new THREE.Color("#7a2c14"), emissiveIntensity: 0.35,
    }),
  );
  puddle.rotation.x = -Math.PI / 2;
  puddle.position.set(-0.15, 0.012, 0.25);
  puddle.scale.set(1, 0.62, 1);
  group.add(puddle);

  return {
    group,
    update(t: number, on: boolean) {
      const s = halationState(t, on);
      (halo.material as THREE.SpriteMaterial).opacity = s.haloOpacity;
      halo.scale.setScalar(s.haloRadius * 2);
      lampLight.intensity = 22 * s.lamp;
      (puddle.material as THREE.MeshStandardMaterial).emissiveIntensity = on ? 0.55 * s.lamp : 0.12;
    },
  };
}
