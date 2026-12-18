/* 曲線で操る尻尾=スプラインIK(Three.js)
   座った生き物の長い尻尾。on では尻尾全体が 1 本の滑らかな曲線に沿ってうねり、
   先端の玉が弧を描く。off では関節を 1 つずつ回すため、折れ曲がったぎこちない
   形になる。骨の長さはどちらも一定に保たれる。 */
import * as THREE from "three";

export const LOOP = 5;
const SEGMENTS = 16;
const SEG_LEN = 0.17;

export type SplineIk = {
  group: THREE.Group;
  state: { tipHeight: number };
  update(t: number, on: boolean): void;
};

export function createSplineIk(): SplineIk {
  const group = new THREE.Group();
  const state = { tipHeight: 0 };

  // 生き物の体(座った姿勢: 胴・頭・耳・前脚)
  const fur = new THREE.MeshStandardMaterial({ color: "#7a8aa0", roughness: 0.85 });
  const furLight = new THREE.MeshStandardMaterial({ color: "#c9d2de", roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 30), fur);
  body.scale.set(1.05, 0.95, 0.9);
  body.position.set(-0.55, 0.42, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.3, 36, 26), furLight);
  chest.scale.set(0.85, 1.05, 0.8);
  chest.position.set(-0.82, 0.55, 0.18);
  chest.castShadow = true;
  group.add(chest);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 40, 30), fur);
  head.position.set(-0.88, 1.02, 0.05);
  head.castShadow = true;
  group.add(head);
  for (const dz of [-0.15, 0.15]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.26, 18), fur);
    ear.position.set(-0.92, 1.3, 0.05 + dz);
    ear.rotation.x = dz > 0 ? 0.25 : -0.25;
    ear.castShadow = true;
    group.add(ear);
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 16, 12),
      new THREE.MeshStandardMaterial({ color: "#14161a", roughness: 0.3 }),
    );
    eye.position.set(-1.1, 1.06, 0.05 + dz * 0.75);
    group.add(eye);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 8, 18), fur);
    leg.position.set(-0.88, 0.26, dz * 1.5);
    leg.castShadow = true;
    group.add(leg);
  }
  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 16, 12),
    new THREE.MeshStandardMaterial({ color: "#c96f7a", roughness: 0.6 }),
  );
  nose.position.set(-1.14, 0.96, 0.05);
  group.add(nose);

  // 尻尾の節(先へ行くほど細い)
  const tailMat = new THREE.MeshStandardMaterial({ color: "#6b7c94", roughness: 0.85 });
  const tipMat = new THREE.MeshStandardMaterial({
    color: "#ffb056", emissive: "#ffb056", emissiveIntensity: 0.9, roughness: 0.5,
  });
  const joints: THREE.Mesh[] = [];
  for (let i = 0; i <= SEGMENTS; i++) {
    const r = 0.105 * (1 - (i / SEGMENTS) * 0.62);
    const joint = new THREE.Mesh(
      new THREE.SphereGeometry(r, 24, 18),
      i === SEGMENTS ? tipMat : tailMat,
    );
    joint.castShadow = true;
    group.add(joint);
    joints.push(joint);
  }
  const links: THREE.Mesh[] = [];
  for (let i = 0; i < SEGMENTS; i++) {
    const r = 0.09 * (1 - (i / SEGMENTS) * 0.6);
    const link = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.92, 1, 16), tailMat);
    link.castShadow = true;
    group.add(link);
    links.push(link);
  }

  const base = new THREE.Vector3(-0.18, 0.38, -0.1);
  const pts: THREE.Vector3[] = Array.from({ length: SEGMENTS + 1 }, () => new THREE.Vector3());
  const up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3();

  return {
    group,
    state,
    update(t, on) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      const a = ph * Math.PI * 2;
      if (on) {
        // 曲線の制御点を動かし、尻尾は弧長で等間隔に曲線へ沿わせる
        const ctrl = [
          base.clone(),
          new THREE.Vector3(0.35, 0.22 + Math.sin(a) * 0.1, -0.35),
          new THREE.Vector3(0.95, 0.55 + Math.sin(a + 1.2) * 0.28, -0.55 + Math.cos(a) * 0.2),
          new THREE.Vector3(1.35, 1.25 + Math.sin(a + 2.4) * 0.34, -0.25 + Math.sin(a * 2) * 0.22),
          new THREE.Vector3(1.05 + Math.cos(a) * 0.3, 1.95 + Math.sin(a + 3.4) * 0.26, 0.25),
        ];
        const curve = new THREE.CatmullRomCurve3(ctrl);
        for (let i = 0; i <= SEGMENTS; i++) {
          curve.getPointAt(i / SEGMENTS, pts[i]);
        }
      } else {
        // 関節を 1 つずつ回す: 角度が段階的で、折れ曲がりが残る
        let angle = 0.5;
        let p = base.clone();
        pts[0]!.copy(p);
        for (let i = 1; i <= SEGMENTS; i++) {
          const stepWave = Math.sin(a * 2 - i * 0.85);
          angle += (Math.round(stepWave * 2) / 2) * 0.34 + 0.1;
          p = p.clone().add(new THREE.Vector3(
            Math.cos(angle) * SEG_LEN,
            Math.sin(angle) * SEG_LEN * 0.72,
            Math.sin(i * 1.7 + a) * 0.035,
          ));
          pts[i]!.copy(p);
        }
      }
      for (let i = 0; i <= SEGMENTS; i++) {
        joints[i]!.position.copy(pts[i]!);
      }
      for (let i = 0; i < SEGMENTS; i++) {
        const link = links[i]!;
        dir.subVectors(pts[i + 1]!, pts[i]!);
        const len = Math.max(dir.length(), 1e-4);
        link.position.addVectors(pts[i]!, pts[i + 1]!).multiplyScalar(0.5);
        link.quaternion.setFromUnitVectors(up, dir.normalize());
        link.scale.set(1, len, 1);
      }
      state.tipHeight = pts[SEGMENTS]!.y;
      // 頭が尻尾の先を目で追うように少し向く
      head.rotation.y = Math.sin(a) * 0.3;
    },
  };
}
