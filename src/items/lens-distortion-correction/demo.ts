/* レンズ歪み補正（樽型に曲がった直線を戻す）。比較の off は「直線が樽型に曲がっている」、on は「逆写像で直線に戻る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "lens-distortion-correction",
  still: 3.0,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.6, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);
    // InstancedMesh の行列バッファとシェーダーのテクスチャはビューアが拾わないので登録する
    subject.group.traverse((o) => {
      const mesh = o as THREE.InstancedMesh;
      if (mesh.isInstancedMesh) S.track(mesh);
      const mat = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined;
      const tex = mat?.uniforms?.uTex?.value as THREE.Texture | undefined;
      if (tex) S.track(tex);
    });
    S.camera.fov = 40;
    S.camera.position.set(0, 1.75, 5.05);
    S.target.set(0, 1.6, 0);
    return {
      update(t, on) {
        subject.update(t, on);
        // ゆっくり横へ振って、直線が戻る様子を画面の端でも見せる
        S.camera.position.x = Math.sin((t / LOOP) * Math.PI * 2) * 0.35;
      },
      hud(t, on) {
        return {
          tag: on ? "境目の右は補正後(直線に戻る)" : "全体が樽型に曲がっている",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            ...subject.readout(t, on),
          ],
        };
      },
      select: subject.group.children.filter((c) => !(c as THREE.InstancedMesh).isInstancedMesh),
    };
  },
};
export default demo;
