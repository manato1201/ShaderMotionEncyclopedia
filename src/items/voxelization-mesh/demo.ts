/* Voxel化(ボクセル化)。静物を格子の立方体の集まりに置き換えて回転台で見せる。
   比較の off は「滑らかな静物」、on は「立方体の集まりに置き換える」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { stillLife } from "../../kit/forms";
import { LOOP, buildVoxels } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "voxelization-mesh",
  still: 1.5,
  setup(S) {
    S.studio({ keyAzimuth: -32, keyElevation: 46, focus: new THREE.Vector3(0, 1.1, 0) });
    const ped = S.props.pedestal(1.05, 0.42, "violet");
    const top = ped.userData.top as number;

    const turn = new THREE.Group();
    turn.position.y = top;
    const smooth = stillLife(S.mat);
    smooth.scale.setScalar(1.25);
    const voxels = buildVoxels(0.075);
    // InstancedMesh の行列・色バッファはビューアが拾わないので登録する(geometry・material も明示)
    S.track(voxels);
    S.track(voxels.geometry);
    S.track(voxels.material as THREE.Material);
    voxels.scale.setScalar(1.25);
    turn.add(smooth, voxels);
    S.scene.add(ped, turn, S.props.mark(1.25, "violet"));

    S.camera.fov = 34;
    S.camera.position.set(1.6, 2.0, 4.6);
    S.target.set(0, 1.15, 0);

    return {
      update(t, on) {
        turn.rotation.y = (t / LOOP) * Math.PI * 2;
        smooth.visible = !on;
        voxels.visible = on;
      },
      hud(t, on) {
        return {
          tag: on ? "立方体の集まりに置き換える" : "滑らかな静物",
          lines: [
            `回転台 ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `格子 0.075 · 立方体 ${voxels.count} 個` : "滑らかな曲面",
          ],
        };
      },
      select: [ped],
    };
  },
};
export default demo;
