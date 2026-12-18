/* 色温度とホワイトバランス補正。食卓の照明が電球色(2700K)から
   昼光(6500K)へ移る。on は色温度に合わせた補正で白いマグが白に戻り、
   off は色被りがそのまま残る。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createTableScene, wbState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "planckian-white-balance",
  still: 0.35,
  setup(S) {
    S.studio({
      keyIntensity: 0.35, rim: 0.3, env: 0.08, floor: "plain",
      focus: new THREE.Vector3(0, 1.2, 0),
    });
    const table = createTableScene();
    S.scene.add(table.group);
    // 右奥の窓(昼光の青)。暖かい電球色と並ぶことで色温度の差が実景で読める
    const winFrame = S.props.block(1.5, 2.2, 0.1, S.mat.ceramic("bone"));
    winFrame.position.set(2.75, 0.55, -2.1);
    winFrame.rotation.y = -0.42;
    const winPane = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.0),
      S.track(new THREE.MeshStandardMaterial({
        color: "#bcd9ea", emissive: "#9fc6e8", emissiveIntensity: 1.1, roughness: 0.9,
      })));
    winPane.position.set(2.72, 1.65, -2.03);
    winPane.rotation.y = -0.42;
    S.scene.add(winFrame, winPane);
    S.camera.fov = 38;
    S.camera.position.set(2.15, 2.2, 4.35);
    S.target.set(-0.05, 1.3, 0);
    return {
      update(t, on) {
        table.update(t, on);
      },
      hud(t, on) {
        const s = wbState(t, on);
        return {
          tag: on ? "補正して白が中立に戻る" : "色被りが残る",
          lines: [
            `照明の色温度 ${fmt.num(s.kelvin, 0)} K · 白の見え ${s.whiteHex}`,
            on
              ? `補正ゲイン R ${fmt.num(s.gains[0])} · G 1.00 · B ${fmt.num(s.gains[2])}`
              : "補正ゲイン なし(1.00 / 1.00 / 1.00)",
          ],
        };
      },
      select: [table.group],
    };
  },
};
export default demo;
