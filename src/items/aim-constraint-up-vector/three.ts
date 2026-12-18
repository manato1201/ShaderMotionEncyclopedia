// 目標を向き続けるエイム拘束(Three.js)
// 砲塔のヨー(水平)とピッチ(上下)を、周回するドローンへの方向から毎フレーム解く。
// アップベクターを真上に固定するので、砲身はロールせず裏返らない。
// off は砲塔を正面へ固定し、目標が通り過ぎても向きが追いつかない状態。
import * as THREE from "three";
import { TAU, phase } from "../../kit/math";

export const LOOP = 8;
export type AimState = { yawDeg: number; pitchDeg: number; errDeg: number; dist: number };

const TURRET_Y = 0.95;

/** ドローンの位置。1 ループで 1 周し、高さは 2 周期で上下するので頭と尻が一致する */
export function dronePos(t: number): THREE.Vector3 {
  const a = phase(t, LOOP) * TAU;
  return new THREE.Vector3(Math.cos(a) * 2.3, 1.75 + Math.sin(a * 2) * 0.55, Math.sin(a) * 1.55);
}

/** 砲塔が向くべき角度と、off のときの誤差 */
export function aimState(t: number, on: boolean): AimState {
  const p = dronePos(t);
  const d = p.clone().sub(new THREE.Vector3(0, TURRET_Y, 0));
  const yaw = Math.atan2(d.x, d.z);
  const pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
  const err = on ? 0 : Math.acos(Math.min(1, d.clone().normalize().z));
  return {
    yawDeg: THREE.MathUtils.radToDeg(on ? yaw : 0),
    pitchDeg: THREE.MathUtils.radToDeg(on ? pitch : 0),
    errDeg: THREE.MathUtils.radToDeg(err),
    dist: d.length(),
  };
}

export function createAimTurret() {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: "#8d939b", roughness: 0.45, metalness: 0.55 });
  const darkMat = new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.6, metalness: 0.4 });
  const accentMat = new THREE.MeshStandardMaterial({
    color: "#16181c", emissive: new THREE.Color("#3fd8c7"), emissiveIntensity: 2.4, roughness: 0.5,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.62, 0.5, 40), darkMat);
  base.position.y = 0.25;
  base.castShadow = base.receiveShadow = true;
  group.add(base);

  const yawG = new THREE.Group();
  yawG.position.y = TURRET_Y - 0.28;
  const housing = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 28), bodyMat);
  housing.scale.set(1, 0.78, 1.12);
  housing.position.y = 0.16;
  housing.castShadow = true;
  yawG.add(housing);
  // 上面の目印: ロールしていないことが分かる背びれ
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.5), accentMat);
  fin.position.set(0, 0.52, -0.05);
  yawG.add(fin);

  const pitchG = new THREE.Group();
  pitchG.position.set(0, 0.28, 0.18);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 1.15, 28), darkMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.z = 0.55;
  barrel.castShadow = true;
  const muzzle = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.028, 12, 32), accentMat);
  muzzle.position.z = 1.12;
  const sight = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.12, 0.3), bodyMat);
  sight.position.set(0, 0.2, 0.35);
  pitchG.add(barrel, muzzle, sight);
  yawG.add(pitchG);
  group.add(yawG);

  // 目標のドローン(光る球+回る輪)
  const drone = new THREE.Group();
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 32, 24),
    new THREE.MeshStandardMaterial({
      color: "#16181c", emissive: new THREE.Color("#ffb056"), emissiveIntensity: 2.8, roughness: 0.4,
    }),
  );
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.022, 10, 48), bodyMat);
  ring.rotation.x = Math.PI / 2.4;
  drone.add(orb, ring);
  group.add(drone);
  const droneLight = new THREE.PointLight("#ffb056", 5, 0, 2);
  drone.add(droneLight);

  return {
    group,
    update(t: number, on: boolean) {
      const p = dronePos(t);
      drone.position.copy(p);
      ring.rotation.z = phase(t, LOOP) * TAU * 2;
      const s = aimState(t, on);
      yawG.rotation.y = THREE.MathUtils.degToRad(s.yawDeg);
      pitchG.rotation.x = -THREE.MathUtils.degToRad(s.pitchDeg);
    },
  };
}
