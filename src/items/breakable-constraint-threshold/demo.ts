/* 壊れる拘束の閾値。鉄球がレンガ壁に当たり、応力が閾値を超えた拘束だけが外れて
   衝撃点の周りから壁が崩れる。比較の off は「壊れずに耐え続ける」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, lerp, smoothstep } from "../../kit/math";
import { BREAK_LOOP, IMPACT_AT, THRESHOLD, brickPose, buildWall } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "breakable-constraint-threshold",
  still: 1.7,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0), shadowExtent: 6 });
    const bricks = buildWall();
    const brickGeo = new THREE.BoxGeometry(0.48, 0.26, 0.24);
    const brickMats = [S.mat.ceramic("#b5563c"), S.mat.ceramic("#a34a34"), S.mat.ceramic("#c06448")];
    const meshes = bricks.map((b, i) => {
      const m = new THREE.Mesh(brickGeo, brickMats[i % 3]);
      m.position.set(...b.home);
      m.castShadow = true;
      m.receiveShadow = true;
      S.scene.add(m);
      return m;
    });
    // 壁の両脇の柱(壊れない部分)
    for (const x of [-2.15, 2.3]) {
      const pillar = S.props.column(2.3, 0.2);
      pillar.position.set(x, 0, 0);
      S.scene.add(pillar);
    }
    // クレーンのアームと鉄球
    const crane = new THREE.Group();
    const mast = S.props.block(0.22, 3.6, 0.22, S.mat.metal("graphite"));
    mast.position.set(-3.1, 0, -0.4);
    const jib = S.props.block(3.4, 0.16, 0.16, S.mat.metal("graphite"));
    jib.position.set(-1.5, 3.55, -0.4);
    crane.add(mast, jib);
    S.scene.add(crane);
    const pivot = new THREE.Group();
    pivot.position.set(0.15, 3.55, -0.4);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.0, 8), S.mat.metal("stone"));
    cable.position.y = -1.0;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.34, 36, 24), S.mat.metal("graphite"));
    ball.position.y = -2.0;
    ball.castShadow = true;
    pivot.add(cable, ball);
    S.scene.add(pivot);

    S.camera.fov = 40;
    S.camera.position.set(1.6, 2.0, 6.2);
    S.target.set(0, 1.05, 0);

    let brokenCount = 0;
    return {
      update(t, on) {
        const lt = ((t % BREAK_LOOP) + BREAK_LOOP) % BREAK_LOOP;
        // 鉄球は振り子で壁へ入り、衝撃後は跳ね返って戻る
        const swing = lt < IMPACT_AT
          ? lerp(-0.85, 0.02, smoothstep(0, IMPACT_AT, lt))
          : 0.02 - Math.sin(clamp((lt - IMPACT_AT) / 1.6) * Math.PI) * 0.42;
        pivot.rotation.z = swing;
        const dt = lt - IMPACT_AT;
        // ループ末尾で壁を組み直す
        const rebuild = smoothstep(4.35, 4.95, lt);
        brokenCount = 0;
        bricks.forEach((b, i) => {
          const pose = brickPose(b, dt, on, 0.14);
          if (pose.broken && rebuild < 0.5) brokenCount++;
          const m = meshes[i]!;
          m.position.set(
            lerp(pose.pos[0], b.home[0], rebuild),
            lerp(pose.pos[1], b.home[1], rebuild) + Math.sin(rebuild * Math.PI) * 0.25,
            lerp(pose.pos[2], b.home[2], rebuild),
          );
          m.rotation.set(pose.rot[0] * (1 - rebuild), pose.rot[1] * (1 - rebuild), pose.rot[2] * (1 - rebuild));
        });
      },
      hud(t, on) {
        const lt = ((t % BREAK_LOOP) + BREAK_LOOP) % BREAK_LOOP;
        return {
          tag: on ? "閾値を超えた拘束から崩れる" : "壊れずに耐え続ける",
          lines: [
            `t ${fmt.sec(lt)} / ${BREAK_LOOP}s`,
            `threshold ${fmt.num(THRESHOLD, 2)} · broken ${brokenCount}/${bricks.length}`,
          ],
        };
      },
      select: meshes.slice(0, 8),
    };
  },
};
export default demo;
