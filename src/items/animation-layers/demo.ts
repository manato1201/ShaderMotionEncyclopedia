/* アニメーションレイヤー。歩きながら上半身で手を振る。比較の off は「歩行だけ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { fract } from "../../kit/math";
import { LAYER_LOOP, WALK_CYCLES, createFigure, layerState, poseLayeredWalk } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "animation-layers",
  still: 3.25,   // 脚が最も開き、右腕の手振りが保持される瞬間
  setup(S) {
    const studio = S.studio({
      floor: "plain", keyAzimuth: -35, keyElevation: 52, keyIntensity: 2.4,
      rim: 0.9, env: 0.3, fogNear: 10, fogFar: 26,
      focus: new THREE.Vector3(0, 1.0, 0),
    });

    // 遊歩道と街灯、ベンチ
    const path = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.2), S.mat.matte("#5d6066"));
    path.rotation.x = -Math.PI / 2;
    path.receiveShadow = true;
    S.scene.add(path);
    const stripeMat = S.mat.matte("#d8d2c2");
    const stripes: THREE.Mesh[] = [];
    for (let i = 0; i < 14; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 2.8), stripeMat);
      s.position.y = 0.006;
      S.scene.add(s);
      stripes.push(s);
    }
    for (const x of [-2.6, 2.6]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.6, 12), S.mat.metal("graphite"));
      pole.position.set(x, 1.3, -1.7);
      pole.castShadow = true;
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 14), S.mat.glow("#ffd9a0", 2.2));
      lamp.position.set(x, 2.68, -1.7);
      S.scene.add(pole, lamp);
    }
    const bench = S.props.block(1.8, 0.1, 0.5, S.mat.matte("#6e5a42"));
    bench.position.set(1.9, 0.45, -1.5);
    S.scene.add(bench);
    for (const x of [1.2, 2.6]) {
      const leg = S.props.block(0.1, 0.45, 0.45, S.mat.matte("#4a3b2c"));
      leg.position.set(x, 0, -1.5);
      S.scene.add(leg);
    }
    // 挨拶の相手(見上げる子供の影の代わりの小さいマネキン)
    const friend = S.props.figure("bone");
    friend.scale.setScalar(0.62);
    friend.position.set(1.25, 0, 0.55);
    friend.rotation.y = -0.7;
    S.scene.add(friend);

    const walker = createFigure();
    walker.group.rotation.y = Math.PI / 2 - 0.35;   // 斜め前へ歩き、こちらへ手を振る
    walker.group.scale.setScalar(1.12);
    S.scene.add(walker.group);
    // 歩行の残像(半透明ゴースト)。少し前の時刻の姿勢を後方に置き、
    // 脚の歩行と上半身の手振りが同時に進むことを静止画でも読めるようにする
    const ghosts = [0.22, 0.44].map((lag, i) => {
      const g = createFigure();
      const ghostMat = new THREE.MeshStandardMaterial({
        color: i === 0 ? "#9fd8c0" : "#cfe8dc", transparent: true,
        opacity: i === 0 ? 0.30 : 0.16, roughness: 0.8, depthWrite: false,
      });
      g.group.traverse((o) => {
        if (o instanceof THREE.Mesh) { o.material = ghostMat; o.castShadow = false; }
      });
      g.group.rotation.y = walker.group.rotation.y;
      g.group.scale.setScalar(1.12);
      g.group.position.set(-0.62 * (i + 1), 0, -0.18 * (i + 1));
      S.scene.add(g.group);
      return { fig: g, lag };
    });
    const shadow = studio.contactShadow(0.7, 0.5);
    shadow.position.y = 0.004;

    S.camera.fov = 38;
    S.camera.position.set(0.45, 1.75, 3.7);
    S.target.set(-0.15, 1.05, 0);

    return {
      update(t, on) {
        poseLayeredWalk(walker, t, on);
        for (const g of ghosts) poseLayeredWalk(g.fig, t - g.lag, on);
        // 遊歩道の縞は歩行速度で流れる(1 周期 = 1.4 m)
        const dist = fract(t / LAYER_LOOP) * WALK_CYCLES * 1.4;
        stripes.forEach((s, i) => {
          s.position.x = -7 + ((i - (dist % 14) + 14) % 14);
        });
      },
      hud(t, on) {
        const st = layerState(t, on);
        return {
          tag: on ? "歩きながら上半身で手を振る重ね掛け" : "全身が歩行だけの動き",
          lines: [
            `t ${fmt.sec(fract(t / LAYER_LOOP) * LAYER_LOOP)} / ${LAYER_LOOP}s · walk ${WALK_CYCLES} cycles`,
            `upper-body layer weight ${fmt.pct(st.weight)} · right shoulder ${fmt.num(st.rightShoulderDeg, 0)}°`,
          ],
        };
      },
      select: [walker.group],
    };
  },
};
export default demo;
