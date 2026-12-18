/* シームレスループ。観覧車が整数回転で巡ると継ぎ目なく回り続ける(on)。
   off は 1 ループで 2.35 回転するため、頭に戻る瞬間に角度が跳ぶ。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const GONDOLAS = 8;

const demo: Demo = {
  id: "phase-wrap-seamless-loop",
  still: 3.55,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -35,
      keyElevation: 45,
      shadowExtent: 8,
      focus: new THREE.Vector3(0, 2.2, 0),
    });
    S.scene.background = new THREE.Color("#2c3e57");

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(9, 48).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#3d4a3a", roughness: 1 })),
    );
    ground.position.y = 0.01;
    ground.receiveShadow = true;
    S.scene.add(ground);

    // 支柱
    const steel = S.mat.metal("stone");
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 3.4, 12), steel);
      leg.position.set(side * 1.05, 1.55, 0);
      leg.rotation.z = side * 0.32;
      leg.castShadow = true;
      S.scene.add(leg);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 20), S.mat.glow("amber", 1.4));
    hub.rotation.x = Math.PI / 2;
    hub.position.set(0, 3.05, 0);
    S.scene.add(hub);

    // 車輪(輪・スポーク・ゴンドラ)。目印の旗つきゴンドラで跳びが見える
    const wheel = new THREE.Group();
    wheel.position.set(0, 3.05, 0);
    S.scene.add(wheel);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.055, 12, 96), steel);
    rim.castShadow = true;
    wheel.add(rim);
    const rim2 = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.035, 10, 80), steel);
    wheel.add(rim2);
    const gondolaColors = ["#e4572e", "#f2b134", "#4a9e6b", "#3a7ca5", "#9a6bc0", "#e07a9a", "#5db8b0", "#d96c47"];
    const gondolas: THREE.Group[] = [];
    for (let i = 0; i < GONDOLAS; i++) {
      const a = (i / GONDOLAS) * TAU;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.05, 8), steel);
      spoke.position.set(Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0);
      spoke.rotation.z = a - Math.PI / 2;
      wheel.add(spoke);
      // 電球
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), S.mat.glow("amber", 2.2));
      bulb.position.set(Math.cos(a + TAU / 16) * 2.05, Math.sin(a + TAU / 16) * 2.05, 0.09);
      wheel.add(bulb);
      const gondola = new THREE.Group();
      gondola.position.set(Math.cos(a) * 2.05, Math.sin(a) * 2.05, 0);
      const cabin = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 20, 14),
        S.track(new THREE.MeshStandardMaterial({ color: gondolaColors[i], roughness: 0.6 })),
      );
      cabin.scale.set(1.05, 0.9, 0.85);
      cabin.position.y = -0.38;
      cabin.castShadow = true;
      const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 8), steel);
      hanger.position.y = -0.1;
      gondola.add(cabin, hanger);
      if (i === 0) {
        // 目印の旗(継ぎ目の跳びを追う)
        const flag = new THREE.Mesh(
          new THREE.PlaneGeometry(0.42, 0.26),
          S.track(new THREE.MeshStandardMaterial({
            color: "#ffffff", side: THREE.DoubleSide, roughness: 0.8,
          })),
        );
        flag.position.set(0.24, -0.18, 0.2);
        gondola.add(flag);
      }
      wheel.add(gondola);
      gondolas.push(gondola);
    }

    // 屋台と人物(遊園地の実景)
    const stall = S.props.block(1.5, 1.1, 0.9, S.mat.ceramic("#c8a03a"));
    stall.position.set(-3.2, 0, 1.2);
    const stallRoof = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.55, 4), S.mat.ceramic("coral"));
    stallRoof.position.set(-3.2, 1.38, 1.2);
    stallRoof.rotation.y = Math.PI / 4;
    stallRoof.castShadow = true;
    const figure = S.props.figure("bone");
    figure.position.set(2.5, 0, 1.5);
    figure.rotation.y = -0.9;
    S.scene.add(stall, stallRoof, figure);

    S.camera.fov = 42;
    S.camera.position.set(1.2, 3.1, 8.2);
    S.target.set(0, 2.6, 0);

    // 回転数: on は 2 回転ちょうど、off は 2.35 回転で頭に戻る
    const turnsAt = (t: number, on: boolean) => {
      const u = ((t / LOOP) % 1 + 1) % 1;
      return u * (on ? 2 : 2.35);
    };

    return {
      update(t, on) {
        const angle = turnsAt(t, on) * TAU;
        wheel.rotation.z = -angle;
        // ゴンドラは重力で常に水平を保つ
        for (const gondola of gondolas) gondola.rotation.z = angle;
      },
      hud(t, on) {
        const turns = turnsAt(t, on);
        const seamJump = on ? 0 : 0.35 * 360;
        return {
          tag: on ? "継ぎ目なく回り続ける観覧車" : "ループの頭で角度が跳ぶ",
          lines: [
            `回転 ${fmt.num(turns)} / ${on ? "2.00" : "2.35"} 回転 · ゴンドラ ${GONDOLAS} 台`,
            `継ぎ目の跳び ${fmt.deg(seamJump)} · t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [wheel],
    };
  },
};
export default demo;
