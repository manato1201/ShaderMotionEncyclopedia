/* 粗さでぼける環境反射(プリフィルタ)。粗さの違う金属球 5 個で、
   粗い球ほど窓の映り込みとハイライトが広くぼける。
   off は粗さによらず鋭い反射像のまま。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createRoughnessSpheres, mipLevel, ROUGHNESS } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "prefiltered-environment-mips",
  still: 1.5,
  setup(S) {
    S.studio({
      keyIntensity: 0.9, rim: 0.5, env: 0.55, floor: "plain",
      focus: new THREE.Vector3(0, 1.2, 0),
    });
    const spheres = createRoughnessSpheres();
    S.scene.add(spheres.group);
    S.camera.fov = 38;
    S.camera.position.set(2.4, 2.0, 5.6);
    S.target.set(0, 1.2, -0.3);
    return {
      update(t, on) {
        spheres.update(t, on);
      },
      hud(_t, on) {
        return {
          tag: on ? "粗さで映り込みがぼける" : "全て粗さ0.05で鋭い反射",
          lines: [
            on ? `粗さ ${ROUGHNESS.map((r) => fmt.num(r)).join(" / ")}` : "粗さ 0.05 / 0.05 / 0.05 / 0.05 / 0.05",
            on
              ? `参照ミップ段 ${ROUGHNESS.map((r) => mipLevel(r)).join(" / ")}`
              : "参照ミップ段 0 / 0 / 0 / 0 / 0",
          ],
        };
      },
      select: [spheres.group],
    };
  },
};
export default demo;
