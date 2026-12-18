/* フリーズフレーム。ハードル跳躍の頂点で時間が止まり、カメラだけが寄る。比較の off は「止まらずに跳び越える」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, poseAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "freeze-frame",
  still: 3.0,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 50, focus: new THREE.Vector3(0, 1.0, 0) });
    const lane = S.props.block(4.6, 0.07, 1.15, S.mat.matte("#8a4a3a"));
    S.scene.add(lane);
    for (const x of [-1.4, 1.4]) {
      const m = S.props.mark(0.42, "amber");
      m.position.set(x, 0.075, 0);
      S.scene.add(m);
    }
    // ハードル
    const hurdle = new THREE.Group();
    for (const z of [-0.42, 0.42]) {
      const leg = S.props.block(0.06, 0.78, 0.06, S.mat.metal("stone"));
      leg.position.z = z;
      hurdle.add(leg);
    }
    const bar = S.props.block(0.05, 0.16, 0.95, S.mat.ceramic("bone"));
    bar.position.y = 0.7;
    const stripe = S.props.block(0.055, 0.16, 0.3, S.mat.glow("coral", 1.2));
    stripe.position.y = 0.7;
    hurdle.add(bar, stripe);
    S.scene.add(hurdle);
    const fig = S.props.figure("bone");
    fig.rotation.y = Math.PI / 2;
    fig.scale.setScalar(1.12);
    S.scene.add(fig);
    // 止まる前の軌跡の残像(凍結中も薄く残し、空中で止まった姿と対比する)
    const ghosts = [1.35, 1.7].map((lag, i) => {
      const ghostMat = new THREE.MeshStandardMaterial({
        color: "#8fd8ce", transparent: true, opacity: i === 0 ? 0.30 : 0.17,
        roughness: 0.8, depthWrite: false,
      });
      const g = S.props.figure("bone");
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) { o.material = ghostMat; o.castShadow = false; }
      });
      g.rotation.y = Math.PI / 2;
      g.scale.setScalar(1.12);
      S.scene.add(g);
      return { fig: g, lag };
    });
    // 凍結を示す輪
    const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#3fd8c7"), transparent: true, opacity: 0, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.78, 0.84, 64), ringMat);
    S.scene.add(ring);
    S.camera.fov = 36;
    const basePos = new THREE.Vector3(0.35, 2.05, 6.3);
    S.target.set(-0.1, 1.35, 0);
    return {
      update(t, on) {
        const pose = poseAt(t, on);
        fig.position.set(pose.x, 0.07 + pose.y, 0);
        fig.scale.set(1.12 * (1 + pose.squash * 0.5), 1.12 * (1 - pose.squash), 1.12 * (1 + pose.squash * 0.5));
        fig.rotation.z = pose.lean;
        // 残像は止まらない場合の少し前の姿勢(上昇の軌跡)
        for (const g of ghosts) {
          const gp = poseAt(t - g.lag, false);
          g.fig.position.set(gp.x, 0.07 + gp.y, -0.12);
          g.fig.scale.set(1.12 * (1 + gp.squash * 0.5), 1.12 * (1 - gp.squash), 1.12 * (1 + gp.squash * 0.5));
          g.fig.rotation.z = gp.lean;
          g.fig.visible = pose.frozen || pose.y > 0.05;
        }
        const tt = ((t % LOOP) + LOOP) % LOOP;
        // 凍結中はカメラがゆっくり寄り、解除で戻る
        let dolly = 0;
        if (on && tt >= 2 && tt < 4) dolly = Math.min(1, (tt - 2) / 1.6);
        else if (on && tt >= 4 && tt < 5) dolly = 1 - (tt - 4);
        S.camera.position.set(basePos.x, basePos.y - dolly * 0.12, basePos.z - dolly * 0.85);
        ring.visible = pose.frozen;
        if (pose.frozen) {
          ring.position.set(pose.x, 1.02 + pose.y, -0.15);
          ringMat.opacity = 0.75;
        }
      },
      hud(t, on) {
        const pose = poseAt(t, on);
        return {
          tag: pose.frozen ? "頂点で時間が止まる(凍結中)" : on ? "跳躍中" : "止まらずに跳び越える",
          lines: [
            `動作の進み p ${fmt.num(pose.p)} · 高さ ${fmt.num(pose.y)}`,
            pose.frozen ? "p 一定 · カメラだけが寄る" : `loop ${LOOP}s`,
          ],
        };
      },
      select: [fig],
    };
  },
};
export default demo;
