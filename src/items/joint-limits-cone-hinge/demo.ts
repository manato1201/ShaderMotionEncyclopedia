/* 肘が逆に曲がらない関節制限。右向きの人物が全身入る画角で前方下の目標へ
   腕を伸ばし、肘はまっすぐ(限界)で止まって肩が補う。肩を頂点とする
   半透明の可動域コーン、肘から先の禁止領域(赤い扇)と逆向きに折れる
   赤いゴースト前腕、許容側へ曲がる残像前腕2本と青緑の可動弧を重ねる。
   比較の off は「肘が逆に折れる」、on は「限界で止まり肩が補う」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { FORE, LOOP, armPoseAt, createJointLimits } from "./three";
import type { Demo } from "../../demos/types";

const SEG = 28;
/** 肘を中心とする扇形(禁止領域・可動域の表示)。頂点は毎フレーム書き換える */
function fanMesh(mat: THREE.Material): THREE.Mesh {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((SEG + 2) * 3), 3));
  const idx: number[] = [];
  for (let i = 0; i < SEG; i++) idx.push(0, i + 1, i + 2);
  geo.setIndex(idx);
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false;
  return m;
}
function setFan(m: THREE.Mesh, center: THREE.Vector3, radius: number, a0: number, a1: number): void {
  const pos = m.geometry.getAttribute("position") as THREE.BufferAttribute;
  pos.setXYZ(0, center.x, center.y, center.z);
  for (let i = 0; i <= SEG; i++) {
    const a = ((a0 + (a1 - a0) * (i / SEG)) * Math.PI) / 180;
    pos.setXYZ(i + 1, center.x + Math.cos(a) * radius, center.y + Math.sin(a) * radius, center.z);
  }
  pos.needsUpdate = true;
}
/** 扇の縁の弧(帯) */
function arcMesh(mat: THREE.Material): THREE.Mesh {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((SEG + 1) * 2 * 3), 3));
  const idx: number[] = [];
  for (let i = 0; i < SEG; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  geo.setIndex(idx);
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false;
  return m;
}
function setArc(m: THREE.Mesh, center: THREE.Vector3, radius: number, a0: number, a1: number): void {
  const pos = m.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i <= SEG; i++) {
    const a = ((a0 + (a1 - a0) * (i / SEG)) * Math.PI) / 180;
    const c = Math.cos(a), s = Math.sin(a);
    pos.setXYZ(i * 2, center.x + c * (radius - 0.02), center.y + s * (radius - 0.02), center.z);
    pos.setXYZ(i * 2 + 1, center.x + c * (radius + 0.02), center.y + s * (radius + 0.02), center.z);
  }
  pos.needsUpdate = true;
}

const demo: Demo = {
  id: "joint-limits-cone-hinge",
  still: 2.5,   // 肘が限界(まっすぐ)に達し、肩が最も補う瞬間
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.0, 0), shadowExtent: 4 });
    const wrap = new THREE.Group();
    wrap.scale.setScalar(1.08);
    wrap.position.x = -0.3;
    S.scene.add(wrap);
    const subject = createJointLimits();
    wrap.add(subject.group);

    const basic = (color: string, opacity: number): THREE.MeshBasicMaterial =>
      S.track(new THREE.MeshBasicMaterial({
        color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false,
      }));
    // 可動域コーン: 肩を頂点に、腕の向きを軸とする半角22°の円錐
    const coneLen = 0.98;
    const coneRadius = Math.tan((22 * Math.PI) / 180) * coneLen;
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(coneRadius, coneLen, 48, 1, true), basic("#3fd8c7", 0.06),
    );
    const coneRim = new THREE.Mesh(new THREE.TorusGeometry(coneRadius, 0.011, 8, 64), basic("#3fd8c7", 0.28));
    // 禁止領域の赤い扇とその縁の弧(まっすぐの延長線より下=逆向き)
    const forbidFan = fanMesh(basic("#ff4030", 0.45));
    const forbidArc = arcMesh(basic("#ff5040", 0.9));
    // 許容側の可動弧(屈曲方向)
    const allowArc = arcMesh(basic("#3fd8c7", 0.5));
    wrap.add(cone, coneRim, forbidFan, forbidArc, allowArc);

    // 逆向きに折れる前腕だけのゴースト(全身ゴーストは本体と混ざるので前腕のみ)
    const ghostMat = S.track(new THREE.MeshStandardMaterial({
      color: "#ff5040", transparent: true, opacity: 0.75, roughness: 0.6, depthWrite: false,
    }));
    const ghostFore = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.063, 1, 20), ghostMat);
    const ghostHand = new THREE.Mesh(new THREE.SphereGeometry(0.078, 20, 14), ghostMat);
    // まっすぐの延長線(限界の境界)。前腕はこの線を越えられない
    const limitRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 1, 10), basic("#ffb056", 0.95),
    );
    wrap.add(ghostFore, ghostHand, limitRod);
    const setSeg = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
      const dir = b.clone().sub(a);
      m.position.copy(a).addScaledVector(dir, 0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      m.scale.set(1, Math.max(dir.length(), 1e-4), 1);
    };
    // 許容側へ曲がった残像前腕2本(限界位置で止まるまでの可動範囲)
    const residuals = [40, 80].map((flex, i) => {
      const mat = S.track(new THREE.MeshStandardMaterial({
        color: "#3fd8c7", transparent: true, opacity: i === 0 ? 0.18 : 0.1,
        roughness: 0.7, depthWrite: false,
      }));
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.058, 1, 18), mat);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 12), mat);
      wrap.add(fore, hand);
      return { flex, fore, hand };
    });
    const mark = S.props.mark(0.6, "teal");
    mark.position.x = -0.3;
    S.scene.add(mark);

    // 全身(頭から足まで)が入る画角
    S.camera.fov = 38;
    S.camera.position.set(0.35, 1.5, 4.15);
    S.target.set(0.1, 1.02, 0);

    let wantedDeg = 0;
    return {
      update(t, on) {
        subject.update(t, on);
        const pose = armPoseAt(t, on);
        wantedDeg = pose.wantedDeg;
        const atLimit = on && pose.wantedDeg < -1;
        cone.visible = coneRim.visible = allowArc.visible = on;
        forbidFan.visible = forbidArc.visible = atLimit;
        ghostFore.visible = ghostHand.visible = limitRod.visible = atLimit;
        for (const r of residuals) r.fore.visible = r.hand.visible = on;
        if (on) {
          // コーンの軸は腕全体の向き(肩→手)。頂点が肩に来るよう置く
          const axis = pose.hand.clone().sub(pose.shoulder).normalize();
          cone.position.copy(pose.shoulder).addScaledVector(axis, coneLen / 2);
          cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.clone().negate());
          coneRim.position.copy(pose.shoulder).addScaledVector(axis, coneLen);
          coneRim.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), axis);
          const elbowFlat = pose.elbow.clone();
          elbowFlat.z -= 0.04;
          setArc(allowArc, elbowFlat, FORE * 0.94, pose.foreDeg, pose.shoulderDeg + 102);
          for (const r of residuals) {
            const a = ((pose.shoulderDeg + r.flex) * Math.PI) / 180;
            const handPos = pose.elbow.clone()
              .add(new THREE.Vector3(Math.cos(a) * FORE, Math.sin(a) * FORE, 0));
            setSeg(r.fore, pose.elbow, handPos);
            r.hand.position.copy(handPos);
          }
        }
        if (atLimit) {
          const elbowFlat = pose.elbow.clone();
          elbowFlat.z -= 0.04;
          setFan(forbidFan, elbowFlat, FORE + 0.08, pose.ghostDeg, pose.foreDeg);
          setArc(forbidArc, elbowFlat, FORE + 0.08, pose.ghostDeg, pose.foreDeg);
          setSeg(ghostFore, pose.elbow, pose.ghostHand);
          ghostHand.position.copy(pose.ghostHand);
          const ext = pose.hand.clone()
            .addScaledVector(pose.hand.clone().sub(pose.elbow).normalize(), 0.34);
          setSeg(limitRod, pose.elbow, ext);
        }
      },
      hud(t, on) {
        const elbow = subject.state.elbowDeg;
        return {
          tag: on ? "限界で止まり肩が補う" : "肘が逆に折れる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 肩の向き ${fmt.deg(subject.state.shoulderDeg)}`,
            `肘の曲げ ${fmt.deg(elbow)}${elbow < -1 ? "(逆向き)" : elbow <= 1 ? `(限界=まっすぐ・逆向き${fmt.deg(wantedDeg)}を遮断)` : ""}`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
