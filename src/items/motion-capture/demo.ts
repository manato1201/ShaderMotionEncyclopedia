/* モーションキャプチャ。マーカーを付けた演者が膝上げと腕振りを演じ、周囲のカメラが測る。
   比較の off は「マーカーの点群だけ」、on は「骨格と体に復元」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, mod } from "../../kit/math";
import { BONES, LOOP, MARKERS, mocapPose } from "./three";
import type { Demo } from "../../demos/types";

/** 2 点の間へカプセルを張る(手足の骨) */
function limb(mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3): void {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = Math.max(dir.length(), 1e-4);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.scale.set(1, len, 1);
}
function capsule(r: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, 1, 6, 14), mat);
  m.castShadow = true;
  return m;
}

const demo: Demo = {
  id: "motion-capture",
  still: 0.5,
  setup(S) {
    S.studio({ floor: "grid", keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1, 0) });
    // 演技エリアのマット
    const mat2 = S.props.block(2.6, 0.04, 2.6, S.mat.matte("#22282f"));
    mat2.position.set(0, 0, 0);
    S.scene.add(mat2);
    // 体の部品(骨ごとにカプセル)
    const suit = S.mat.matte("#1c1f24");
    const bodyParts = BONES.map(([a, b]) => {
      const r = a === 0 && b === 1 ? 0.16 : 0.07;
      const m = capsule(r, suit);
      S.scene.add(m);
      return m;
    });
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.135, 28, 20), suit);
    headMesh.castShadow = true;
    S.scene.add(headMesh);
    // マーカー(白く光る球)
    const markerMat = new THREE.MeshBasicMaterial({ color: "#ffffff", depthTest: false, transparent: true, opacity: 0.95 });
    const markers = Array.from({ length: MARKERS }, () => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), markerMat);
      m.renderOrder = 10;
      S.scene.add(m);
      return m;
    });
    // 骨格の線
    const linePos = new Float32Array(BONES.length * 6);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
    const lines = new THREE.LineSegments(lineGeo,
      new THREE.LineBasicMaterial({ color: "#3fd8c7", transparent: true, opacity: 0.9 }));
    lines.frustumCulled = false;
    S.scene.add(lines);
    // 計測カメラ 4 台(三脚+赤いタリー)
    const tallies: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.6;
      const cam = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.24), S.mat.matte("ink"));
      body.position.y = 1.85;
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.09, 16), S.mat.metal("graphite"));
      lens.rotation.x = Math.PI / 2;
      lens.position.set(0, 1.85, 0.16);
      const tally = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), S.mat.glow("#ff4040", 3));
      tally.position.set(0.06, 1.95, 0.1);
      tallies.push(tally);
      cam.add(body, lens, tally);
      for (let leg = 0; leg < 3; leg++) {
        const la = (leg / 3) * TAU;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.9, 8), S.mat.metal("graphite"));
        pole.position.set(Math.cos(la) * 0.22, 0.92, Math.sin(la) * 0.22);
        pole.rotation.z = Math.cos(la) * 0.24;
        pole.rotation.x = -Math.sin(la) * 0.24;
        cam.add(pole);
      }
      cam.position.set(Math.cos(a) * 2.9, 0, Math.sin(a) * 2.9);
      cam.lookAt(0, 1.0, 0);
      S.scene.add(cam);
    }
    S.camera.fov = 38;
    S.camera.position.set(3.1, 2.1, 4.4);
    S.target.set(0, 1.05, 0);
    return {
      update(t, on) {
        const pose = mocapPose(t);
        pose.joints.forEach((j, i) => markers[i]!.position.copy(j));
        BONES.forEach(([a, b], i) => {
          limb(bodyParts[i]!, pose.joints[a]!, pose.joints[b]!);
          linePos.set([pose.joints[a]!.x, pose.joints[a]!.y, pose.joints[a]!.z,
                       pose.joints[b]!.x, pose.joints[b]!.y, pose.joints[b]!.z], i * 6);
        });
        lineGeo.attributes.position!.needsUpdate = true;
        headMesh.position.copy(pose.joints[2]!);
        for (const m of bodyParts) m.visible = on;
        headMesh.visible = on;
        lines.visible = on;
        const blink = Math.sin((t / LOOP) * TAU * 4) > 0;
        for (const tally of tallies) tally.visible = blink;
      },
      hud(t, on) {
        const pose = mocapPose(t);
        return {
          tag: on ? "骨格と体に復元" : "マーカーの点群だけ",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 位相 ${fmt.pct(pose.phase)}`,
            `マーカー ${MARKERS} · カメラ 4 台 · 骨 ${BONES.length} 本`,
          ],
        };
      },
      select: [headMesh],
    };
  },
};
export default demo;
