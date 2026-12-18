/* 待機モーション。立つだけの人物が呼吸し、重心が小さく揺れ、視線がさまよう。
   比較の off は「像のように完全に静止」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { BREATH_SEC, STANCE_LOOP, SWAY_CM, stancePose } from "./three";
import type { Demo } from "../../demos/types";
import { armGeometry, legGeometry, torsoGeometry } from "../../kit/body";

const demo: Demo = {
  id: "quiet-stance-postural-sway",
  still: 2.0,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0), shadowExtent: 5 });
    const mark = S.props.mark(0.62, "teal");
    S.scene.add(mark);
    // 部屋の気配: 窓と観葉植物
    const windowFrame = S.props.block(1.7, 2.6, 0.12, S.mat.ceramic("bone"));
    windowFrame.position.set(-2.5, 0.25, -2.0);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 2.36), S.mat.matte("#a8c8dc"));
    pane.position.set(-2.5, 1.55, -1.93);
    S.scene.add(windowFrame, pane);

    // 関節のあるマネキン。主役の左右に、少し前/後の時刻の姿勢のゴーストを置き、
    // 呼吸と重心移動の幅が静止画でも読めるようにする
    const makeFigure = (clothMat: THREE.Material, skinMat: THREE.Material) => {
      const root = new THREE.Group();
      const hips = new THREE.Group();
      hips.position.y = 0.94;
      root.add(hips);
      const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 18), clothMat);
      pelvis.scale.set(1.2, 0.72, 0.9);
      pelvis.castShadow = true;
      hips.add(pelvis);
      const torso = new THREE.Group();
      hips.add(torso);
      const chest = new THREE.Mesh(torsoGeometry(0.17, 0.34), clothMat);
      chest.position.y = 0.3;
      chest.scale.set(1.15, 1, 0.78);
      chest.castShadow = true;
      torso.add(chest);
      const headPivot = new THREE.Group();
      headPivot.position.y = 0.62;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 28, 20), skinMat);
      head.scale.set(0.92, 1.12, 1);
      head.position.y = 0.12;
      head.castShadow = true;
      headPivot.add(head);
      torso.add(headPivot);
      const makeArm = (side: number) => {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.24, 0.48, 0);
        const arm = new THREE.Mesh(armGeometry(0.055, 0.5), skinMat);
        arm.position.y = -0.3;
        arm.castShadow = true;
        pivot.add(arm);
        torso.add(pivot);
        return pivot;
      };
      const armL = makeArm(-1);
      const armR = makeArm(1);
      for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(legGeometry(0.075, 0.62, null), clothMat);
        leg.position.set(side * 0.11, -0.46, 0);
        leg.castShadow = true;
        const foot = S.props.block(0.11, 0.06, 0.27, skinMat);
        foot.position.set(side * 0.11, -0.94, 0.06);
        hips.add(leg, foot);
      }
      return { root, hips, torso, chest, headPivot, armL, armR };
    };
    type Figure = ReturnType<typeof makeFigure>;
    const fig = makeFigure(S.mat.ceramic("violet"), S.mat.ceramic("bone"));
    fig.root.scale.setScalar(1.1);
    S.scene.add(fig.root);
    const ghostMatA = S.track(new THREE.MeshBasicMaterial({
      color: "#9a8cff", transparent: true, opacity: 0.3, depthWrite: false,
    }));
    const ghostMatB = S.track(new THREE.MeshBasicMaterial({
      color: "#3fd8c7", transparent: true, opacity: 0.22, depthWrite: false,
    }));
    const ghosts = [makeFigure(ghostMatA, ghostMatA), makeFigure(ghostMatB, ghostMatB)];
    ghosts.forEach((g, i) => {
      g.root.scale.setScalar(1.1);
      g.root.position.set(i === 0 ? -0.62 : 0.62, 0, -0.3);
      g.root.traverse((o) => { o.castShadow = false; });
      S.scene.add(g.root);
    });
    const applyPose = (f: Figure, lt: number, k: number, baseX = 0) => {
      const pose = stancePose(lt);
      f.root.position.x = baseX + pose.swayX * 3.2 * k; // 読み取れるよう少し誇張
      f.root.position.z = (f === fig ? 0 : -0.3) + pose.swayZ * 3.2 * k;
      f.root.rotation.z = -pose.swayX * 2.4 * k;
      f.root.rotation.x = pose.swayZ * 2.0 * k;
      f.hips.position.y = 0.94 + (pose.breath - 0.5) * 0.018 * k;
      f.chest.scale.set(1.15 + pose.breath * 0.1 * k, 1, 0.78 + pose.breath * 0.12 * k);
      f.torso.rotation.x = (pose.breath - 0.5) * 0.03 * k;
      f.headPivot.rotation.y = pose.headYaw * k;
      f.headPivot.rotation.x = Math.sin(lt * 1.57) * 0.03 * k;
      f.armL.rotation.z = 0.12 + pose.armSwing * k;
      f.armR.rotation.z = -0.12 - pose.armSwing * k;
      f.armL.rotation.x = pose.armSwing * 1.6 * k;
      f.armR.rotation.x = -pose.armSwing * 1.6 * k;
    };

    S.camera.fov = 36;
    S.camera.position.set(0.55, 1.7, 4.05);
    S.target.set(0, 1.05, 0);

    return {
      update(t, on) {
        const lt = ((t % STANCE_LOOP) + STANCE_LOOP) % STANCE_LOOP;
        const k = on ? 1 : 0;
        applyPose(fig, lt, k);
        // ゴーストは1秒前と1秒後の姿勢。off では像の静止だけが残る
        ghosts.forEach((g, i) => {
          g.root.visible = on;
          applyPose(g, lt + (i === 0 ? -1 : 1), 1, i === 0 ? -0.62 : 0.62);
        });
      },
      hud(t, on) {
        const lt = ((t % STANCE_LOOP) + STANCE_LOOP) % STANCE_LOOP;
        return {
          tag: on ? "呼吸と微揺れで生きて見える" : "像のように静止",
          lines: [
            `t ${fmt.sec(lt)} / ${STANCE_LOOP}s`,
            on ? `breath ${fmt.num(BREATH_SEC, 0)}s cycle · sway ±${fmt.num(SWAY_CM, 1)}cm` : "breath 0 · sway 0cm",
          ],
        };
      },
      select: [fig.root],
    };
  },
};
export default demo;
