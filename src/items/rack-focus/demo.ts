/* ピント送り: 手前の低い台に珊瑚色の球、奥にマネキン、さらに奥に柱の列。カメラは動かさず、焦点だけを手前 → 奥 → 手前と送る。
   on は焦点から外れた物を、奥行きで決まる半径でぼかす(手前の球がぼけると、ピントの合ったマネキンの前ににじむ)。off は全部にピント。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { cocPixels, createFocusPass, focusProgress, type RackFocus } from "./three";
import type { Demo } from "../../demos/types";

const F: RackFocus = { blur: 32, maxRadius: 12 };

const demo: Demo = {
  id: "rack-focus",
  still: 0.8,
  setup(S) {
    S.studio({
      keyAzimuth: -45,
      keyElevation: 48,
      shadowExtent: 9,
      fogNear: 12,
      fogFar: 34,
      focus: new THREE.Vector3(0, 0, -1),
    });

    // 手前: 低い台の上の球
    const ped = S.props.pedestal(0.32, 0.85, "coral");
    ped.position.set(-0.75, 0, 2.7);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.26, 48, 32), S.mat.ceramic("coral"));
    ball.castShadow = true;
    ball.position.set(-0.75, (ped.userData.top as number) + 0.26, 2.7);
    S.scene.add(ped, ball);

    // 奥: マネキン
    const fig = S.props.figure("bone");
    fig.position.set(0.85, 0, -2.2);
    fig.rotation.y = -0.4;
    const mark = S.props.mark(0.5, "coral");
    mark.position.set(0.85, 0.003, -2.2);
    S.scene.add(fig, mark);

    // さらに奥: 柱の列と壁
    for (let k = -3; k <= 3; k++) {
      const c = S.props.column(3.2, 0.2);
      c.position.set(k * 1.6, 0, -5.6);
      S.scene.add(c);
    }
    const wall = S.props.block(12, 3.4, 0.3, S.mat.matte("graphite"));
    wall.position.z = -7;
    S.scene.add(wall);

    const pass = createFocusPass(S.camera, F);
    S.scene.add(pass.mesh);

    const nearP = ball.position.clone();
    const farP = new THREE.Vector3(0.85, 1.2, -2.2);
    S.camera.fov = 34;
    S.camera.position.set(0.3, 1.35, 5.2);
    S.target.set(0, 1.0, 0);
    const cam0 = S.camera.position.clone();
    const fwd = S.target.clone().sub(cam0).normalize();
    const depth = (p: THREE.Vector3) => p.clone().sub(cam0).dot(fwd);

    return {
      update(t, on) {
        pass.set(nearP, farP, focusProgress(t), on);
      },
      hud(t, on) {
        const u = focusProgress(t);
        const zn = depth(nearP), zf = depth(farP);
        const focus = THREE.MathUtils.lerp(zn, zf, u);
        return {
          tag: on ? "ピント送り(手前 → 奥 → 手前)" : "全部にピント",
          lines: [
            on ? `焦点 ${fmt.num(focus)} · 球 ${fmt.num(zn)} · マネキン ${fmt.num(zf)}` : `焦点 なし(深い被写界深度)`,
            on
              ? `ボケの半径 球 ${fmt.num(cocPixels(zn, focus, F), 1)}px · マネキン ${fmt.num(cocPixels(zf, focus, F), 1)}px`
              : "ボケの半径 0px",
          ],
        };
      },
      backstage: {
        position: new THREE.Vector3(-8, 5, 6),
        target: new THREE.Vector3(0, 1, -1),
      },
      dispose() {
        pass.dispose();
      },
    };
  },
};
export default demo;
