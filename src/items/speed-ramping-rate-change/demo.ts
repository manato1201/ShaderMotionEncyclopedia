/* スピードランプ。スケートボーダーが跳ぶ瞬間だけ時間が遅くなり、板の回転が見える。
   等しい実時間間隔(0.45秒)の残像を長く残すので、速い助走では青緑の残像が疎に、
   スローの頂点付近では橙色の残像が密に並び、倍率の変化が静止画1枚で読める。
   比較の off は「倍率が一定のまま進む」(残像の間隔も一定)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp } from "../../kit/math";
import { RAMP_LOOP, rateAt, storyTime } from "./three";
import type { Demo } from "../../demos/types";

/** 物語時間 s(0..約4.4)での跳躍の進み具合 */
function jumpProgress(s: number): number {
  return clamp((s - 0.7) / 2.9);
}

const demo: Demo = {
  id: "speed-ramping-rate-change",
  still: 3.6,   // スローの頂点。疎な助走の残像と密な頂点の残像が同じ軌跡に並ぶ
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -42, keyElevation: 46, keyIntensity: 2.2, env: 0.25, fogNear: 11, fogFar: 30, focus: new THREE.Vector3(0, 1.1, 0) });
    // スケートパーク: 斜面と跳ぶ台、着地の斜面
    const ground = S.props.block(13, 0.12, 4.4, S.mat.matte("#3a3f47"));
    ground.position.set(0, -0.12, 0);
    ground.receiveShadow = true;
    S.scene.add(ground);
    const ramp = S.props.block(1.7, 0.75, 1.7, S.mat.ceramic("#8a6d5a"));
    ramp.position.set(-1.15, 0, 0);
    ramp.rotation.z = 0.0;
    const rampTop = S.props.block(1.9, 0.12, 1.7, S.mat.ceramic("#a67c52"));
    rampTop.position.set(-1.15, 0.72, 0);
    rampTop.rotation.z = 0.32;
    const landing = S.props.block(2.4, 0.55, 1.9, S.mat.ceramic("#6d7f8a"));
    landing.position.set(2.35, 0, 0);
    landing.rotation.z = -0.18;
    S.scene.add(ramp, rampTop, landing);
    // 背景の壁画
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.6), S.mat.matte("#565e6a"));
    wall.position.set(0, 1.8, -2.6);
    S.scene.add(wall);
    for (let i = 0; i < 7; i++) {
      const win = new THREE.Mesh(
        new THREE.PlaneGeometry(1.1, 0.85),
        S.mat.matte("#39424e"),
      );
      win.position.set(-5.4 + i * 1.8, 2.75, -2.58);
      S.scene.add(win);
    }
    // 跳躍の放物線軌跡(点線)。残像がこの軌跡上に並ぶ
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 10, 8),
        S.track(new THREE.MeshBasicMaterial({ color: "#e8f2ff", transparent: true, opacity: 0.4 })),
      );
      dot.position.set(-2.36 + u * 5.12, 0.9 + Math.sin(u * Math.PI) * 1.0, -0.45);
      S.scene.add(dot);
    }

    // スケーターと板
    const skater = new THREE.Group();
    skater.name = "skater";
    const figure = S.props.figure("coral");
    figure.name = "figure";
    figure.scale.setScalar(1.08);
    figure.rotation.y = Math.PI / 2;
    skater.add(figure);
    const board = new THREE.Group();
    board.name = "board";
    const deck = S.props.block(0.82, 0.045, 0.24, S.mat.ceramic("coral"));
    board.add(deck);
    const wheelGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.04, 16);
    wheelGeo.rotateX(Math.PI / 2);
    for (const x of [-0.28, 0.28]) {
      const w = new THREE.Mesh(wheelGeo, S.mat.rubber());
      w.position.set(x, -0.05, 0);
      board.add(w);
    }
    board.position.y = 0.02;
    skater.add(board);
    S.scene.add(skater);
    // 残像: 等しい実時間間隔(0.45s)の過去の姿を8体。速い区間では疎に青緑、
    // スロー区間では密に橙色になるので、倍率の変化が静止画でも読める
    const ghostMats = Array.from({ length: 8 }, (_, i) => S.track(new THREE.MeshBasicMaterial({
      color: "#ffb056", transparent: true, opacity: 0.42 - i * 0.04, depthWrite: false,
    })));
    const ghosts = ghostMats.map((mat) => {
      const g = skater.clone(true);
      g.traverse((o) => {
        o.castShadow = false;
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) mesh.material = mat;
      });
      S.scene.add(g);
      return g;
    });
    // 速度線(速い区間だけ出る)
    const speedLines: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const line = new THREE.Mesh(
        new THREE.PlaneGeometry(0.85, 0.03),
        new THREE.MeshBasicMaterial({ color: "#e8f2ff", transparent: true, opacity: 0.0, depthWrite: false }),
      );
      line.position.set(-1 + (i % 4) * 0.5, 0.7 + Math.floor(i / 4) * 0.9, -0.5);
      speedLines.push(line);
      S.scene.add(line);
    }

    S.camera.fov = 40;
    S.camera.position.set(0.1, 1.95, 6.1);
    S.target.set(0.1, 1.2, 0);

    let rate = 1;
    const poseAt = (root: THREE.Group, lt: number, on: boolean) => {
      const s = storyTime(lt, on);
      const jump = jumpProgress(s);
      // 助走→跳躍(放物線)→着地して滑り去る
      const x = -3.6 + clamp(s / 4.3) * 7.6;
      const air = Math.sin(jump * Math.PI);
      const baseY = jump <= 0 ? 0.06 : jump >= 1 ? 0.42 : 0.85;
      root.position.set(x, baseY + air * 1.0, 0);
      root.rotation.z = jump > 0 && jump < 1 ? Math.sin(jump * Math.PI * 2) * 0.22 : 0;
      const bd = root.getObjectByName("board")!;
      // 板は空中で一回転する(スローでよく見える)
      bd.rotation.z = jump > 0 && jump < 1 ? jump * Math.PI * 2 : 0;
      bd.position.y = 0.02 + air * 0.16;
      root.getObjectByName("figure")!.rotation.z = -air * 0.35;
      return { x, jump };
    };
    return {
      update(t, on) {
        const lt = ((t % RAMP_LOOP) + RAMP_LOOP) % RAMP_LOOP;
        rate = rateAt(lt, on);
        const { x, jump } = poseAt(skater, lt, on);
        ghosts.forEach((g, i) => {
          // ループの継ぎ目を跨ぐ残像は出さない(頭尾で絵がつながる)
          const gt = lt - 0.45 * (i + 1);
          g.visible = gt >= 0;
          if (gt >= 0) {
            poseAt(g, gt, on);
            // その時刻の倍率で色分け: 速い=青緑、スロー=橙色
            ghostMats[i]!.color.set(rateAt(gt, on) > 0.6 ? "#3fd8c7" : "#ffb056");
          }
        });
        for (const line of speedLines) {
          (line.material as THREE.MeshBasicMaterial).opacity = rate > 0.6 && jump > 0 && jump < 1 ? 0.55 : 0;
          line.position.x = x - 0.9 - ((lt * 3 + line.position.y) % 0.8);
        }
      },
      hud(t, on) {
        const lt = ((t % RAMP_LOOP) + RAMP_LOOP) % RAMP_LOOP;
        return {
          tag: on ? (rate < 0.5 ? "見せ場でスローになる" : "速く入って速く出る") : "倍率が一定のまま",
          lines: [
            `t ${fmt.sec(lt)} / ${RAMP_LOOP}s`,
            `rate ${fmt.num(rate, 2)}x`,
          ],
        };
      },
      select: [skater],
    };
  },
};
export default demo;
