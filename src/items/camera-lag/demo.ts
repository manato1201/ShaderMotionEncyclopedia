/* カメラの遅延追従。走る被写体をカメラが少し遅れて追う。比較の off は「張り付く追従」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { fract, hash1 } from "../../kit/math";
import { LAG_LOOP, createFigure, lagState, poseRunner } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "camera-lag",
  still: 0.8,
  setup(S) {
    const studio = S.studio({
      floor: "plain", keyAzimuth: -35, keyElevation: 52, keyIntensity: 2.4,
      rim: 0.8, env: 0.3, fogNear: 12, fogFar: 30,
      focus: new THREE.Vector3(0, 1.0, 0),
    });

    // 走路と背景の柱・木・遠くの建物(奥行きの手がかり)
    const road = new THREE.Mesh(new THREE.PlaneGeometry(18, 3.4), S.mat.matte("#4d5158"));
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    S.scene.add(road);
    const centerLine = new THREE.Mesh(new THREE.BoxGeometry(18, 0.012, 0.09), S.mat.matte("#e8e2d4"));
    centerLine.position.y = 0.006;
    S.scene.add(centerLine);
    for (let i = 0; i < 9; i++) {
      const x = -6 + i * 1.5;
      const column = S.props.column(3.4, 0.2);
      column.position.set(x, 0, -2.6);
      S.scene.add(column);
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.9, 10), S.mat.matte("#5a4632"));
      trunk.position.y = 0.45;
      trunk.castShadow = true;
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 18), S.mat.plastic("#3f7a4a"));
      crown.position.y = 1.35;
      crown.castShadow = true;
      tree.add(trunk, crown);
      tree.position.set(x + 0.75, 0, -3.6 - hash1(i, 3) * 0.6);
      S.scene.add(tree);
    }
    for (let i = 0; i < 7; i++) {
      const h = 1.6 + hash1(i, 7) * 2.2;
      const b = S.props.block(1.3, h, 0.8, S.mat.matte("#39424e"));
      b.position.set(-7.5 + i * 2.5, 0, -6.5);
      S.scene.add(b);
    }
    // 折り返しの目印のコーン
    for (const x of [-2.6, 2.6]) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 24), S.mat.plastic("#ff6f61"));
      cone.position.set(x, 0.275, 0.9);
      cone.castShadow = true;
      S.scene.add(cone);
    }

    const runner = createFigure();
    S.scene.add(runner.group);
    // 残像: 少し前の被写体位置に半透明の姿を残し、遅れて追う軌跡を見せる(on のみ)
    const ghosts = [0.35, 0.7, 1.05].map((back, i) => {
      const g = createFigure();
      g.group.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          const m = (mesh.material as THREE.MeshStandardMaterial).clone();
          m.transparent = true;
          m.opacity = 0.34 - i * 0.09;
          m.depthWrite = false;
          mesh.material = S.track(m);
          mesh.castShadow = false;
        }
      });
      S.scene.add(g.group);
      return { fig: g, back };
    });
    // 撮影枠の四隅(カメラ中心に付いてくる。被写体が枠の中で先行して寄る)
    const frame = new THREE.Group();
    const frameMat = S.mat.glow("amber", 1.6);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.045, 0.045), frameMat);
      hBar.position.set(sx * 1.95, sy * 1.05, 0);
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.55, 0.045), frameMat);
      vBar.position.set(sx * 2.2, sy * 0.8, 0);
      frame.add(hBar, vBar);
    }
    frame.position.set(0, 1.15, 2.1);
    S.scene.add(frame);
    const shadow = studio.contactShadow(0.7, 0.5);
    shadow.position.y = 0.004;

    S.camera.fov = 40;
    S.camera.position.set(0, 2.0, 6.2);
    S.target.set(0, 1.15, 0);

    return {
      update(t, on) {
        poseRunner(runner, t);
        const st = lagState(t, on);
        S.camera.position.x = st.cameraX;
        S.target.set(st.cameraX, 1.15, 0);
        shadow.position.x = st.subjectX;
        for (const g of ghosts) {
          g.fig.group.visible = on;
          if (on) poseRunner(g.fig, t - g.back);
        }
        frame.visible = on;
        frame.position.x = st.cameraX;
      },
      hud(t, on) {
        const st = lagState(t, on);
        return {
          tag: on ? "少し遅れて追いつく柔らかい追従" : "被写体に張り付く剛体の追従",
          lines: [
            `t ${fmt.sec(fract(t / LAG_LOOP) * LAG_LOOP)} / ${LAG_LOOP}s`,
            `subject x ${fmt.num(st.subjectX)} m · camera x ${fmt.num(st.cameraX)} m · lag ${fmt.num(st.lag)} m`,
          ],
        };
      },
      select: [runner.group],
    };
  },
};
export default demo;
