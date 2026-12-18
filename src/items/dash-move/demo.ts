/* ダッシュ。トラックの上で構えから加速して駆け抜ける(その場走り+地面の流れ)。
   比較の off は「通常のジョグ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { fract, hash1 } from "../../kit/math";
import { DASH_LOOP, JOG_SPEED, TOP_SPEED, createFigure, dashState, poseDash } from "./three";
import type { Demo } from "../../demos/types";

const SPEED_LINES = 40;
const DUST = 24;

const demo: Demo = {
  id: "dash-move",
  still: 1.6,
  setup(S) {
    const studio = S.studio({
      floor: "plain", keyAzimuth: -35, keyElevation: 52, keyIntensity: 2.4,
      rim: 0.9, env: 0.3, fogNear: 10, fogFar: 26,
      focus: new THREE.Vector3(0, 1.0, 0),
    });

    // トラック: 赤茶の地面と白線(移動距離で流れる)
    const track = new THREE.Mesh(new THREE.PlaneGeometry(16, 5), S.mat.matte("#8a4a3a"));
    track.rotation.x = -Math.PI / 2;
    track.position.z = -0.5;
    track.receiveShadow = true;
    S.scene.add(track);
    const stripeMat = S.mat.matte("#e8e2d4");
    const stripes: THREE.Mesh[] = [];
    for (let i = 0; i < 16; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.012, 3.6), stripeMat);
      s.position.y = 0.006;
      S.scene.add(s);
      stripes.push(s);
    }
    for (const z of [-1.8, 0.8]) {
      const lane = new THREE.Mesh(new THREE.BoxGeometry(16, 0.012, 0.07), stripeMat);
      lane.position.set(0, 0.006, z);
      S.scene.add(lane);
    }
    // スタートブロックと観客席の影
    const block = S.props.block(0.5, 0.32, 0.7, S.mat.metal("stone"));
    block.position.set(-1.5, 0, 0);
    block.rotation.z = 0.35;
    S.scene.add(block);
    const stands = S.props.block(14, 1.6, 1.2, S.mat.matte("#3d4450"));
    stands.position.set(0, 0, -3.4);
    S.scene.add(stands);

    const runner = createFigure();
    runner.group.rotation.y = Math.PI / 2;   // +X 方向へ走る
    S.scene.add(runner.group);
    const shadow = studio.contactShadow(0.7, 0.5);
    shadow.position.y = 0.004;

    // 速度線: 細長い箱が後ろへ流れる
    const lineMat = new THREE.MeshBasicMaterial({
      color: "#ffffff", transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const lines = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.014, 0.014), lineMat, SPEED_LINES);
    S.track(lines); // InstancedMesh の行列バッファはビューアが拾わないので登録する
    S.scene.add(lines);
    // 足元の土煙
    const dustMat = new THREE.MeshStandardMaterial({
      color: "#c9a888", roughness: 1, transparent: true, opacity: 0.55,
    });
    const dust = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 10), dustMat, DUST);
    S.track(dust); // InstancedMesh の行列バッファはビューアが拾わないので登録する
    S.scene.add(dust);
    const dummy = new THREE.Object3D();

    S.camera.fov = 38;
    S.camera.position.set(0.6, 1.9, 5.4);
    S.target.set(0.1, 1.05, 0);
    const basePos = S.camera.position.clone();
    const baseFov = S.camera.fov;

    return {
      update(t, on) {
        const st = poseDash(runner, t, on);
        const lt = fract(t / DASH_LOOP) * DASH_LOOP;
        // 地面の白線は移動距離で流れる(1 m 間隔)
        stripes.forEach((s, i) => {
          s.position.x = -8 + ((i - (st.distance % 16) + 16) % 16);
        });
        // 速度線は速度に比例して濃く・長く
        const lineAmt = on ? Math.max(0, (st.speed - JOG_SPEED) / (TOP_SPEED - JOG_SPEED)) : 0;
        lineMat.opacity = lineAmt * 0.75;
        for (let i = 0; i < SPEED_LINES; i++) {
          const flow = fract(hash1(i, 3) + st.distance * 0.55);
          dummy.position.set(
            2.6 - flow * 5.6,
            0.25 + hash1(i, 5) * 1.7,
            -0.9 + hash1(i, 7) * 1.8,
          );
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.35 + lineAmt * 0.9, 1, 1);
          dummy.updateMatrix();
          lines.setMatrixAt(i, dummy.matrix);
        }
        lines.instanceMatrix.needsUpdate = true;
        // 土煙は加速の間だけ足元から
        const dustAmt = on && lt > 0.6 && lt < 2.2 ? 1 : 0.25;
        for (let i = 0; i < DUST; i++) {
          const age = fract(hash1(i, 11) + st.distance * 0.8);
          dummy.position.set(
            -0.25 - age * 1.1,
            0.06 + age * 0.35,
            (hash1(i, 13) - 0.5) * 0.5,
          );
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar((0.05 + age * 0.16) * dustAmt * (on ? 1 : 0.4));
          dummy.updateMatrix();
          dust.setMatrixAt(i, dummy.matrix);
        }
        dust.instanceMatrix.needsUpdate = true;
        // カメラは速度で少し引いて画角を開く
        S.camera.position.set(basePos.x, basePos.y, basePos.z + lineAmt * 0.5);
        S.camera.fov = baseFov + lineAmt * 7;
      },
      hud(t, on) {
        const st = dashState(t, on);
        return {
          tag: on ? "前傾して加速するダッシュと速度線" : "直立したままの通常のジョグ",
          lines: [
            `t ${fmt.sec(fract(t / DASH_LOOP) * DASH_LOOP)} / ${DASH_LOOP}s`,
            `speed ${fmt.num(st.speed, 1)} m/s · lean ${fmt.num(st.leanDeg, 0)}° · distance ${fmt.num(st.distance, 1)} m`,
          ],
        };
      },
      select: [runner.group],
    };
  },
};
export default demo;
