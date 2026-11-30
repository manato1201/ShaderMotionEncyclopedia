/* スポットの走査。横に並んだ 5 つの台座を、暗い舞台で狭いスポットが端から端へ往復しながら順に照らす。
   off は舞台の照明のまま全体を照らす(スポットなし)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSweepSpot, sweepTarget, type Sweep } from "./three";
import type { Demo } from "../../demos/types";

const XS = [-3.2, -1.6, 0, 1.6, 3.2];
const TOP = 0.62;
// 1,2,3,4,3,2,1,0 の 8 か所 × 1.25s = 10s(往復)
const ORDER = [1, 2, 3, 4, 3, 2, 1, 0];
const SW: Sweep = {
  stops: ORDER.map((i) => new THREE.Vector3(XS[i]!, TOP, 0)),
  step: 1.25,
  move: 0.45,
};

const demo: Demo = {
  id: "spot-sweep",
  still: 3.0,
  setup(S) {
    const studio = S.studio({
      keyAzimuth: -30,
      keyElevation: 50,
      shadowExtent: 7,
      focus: new THREE.Vector3(0, 0, 0),
    });
    const objs: THREE.Object3D[] = [];
    XS.forEach((x, i) => {
      const ped = S.props.pedestal(0.55, 0.6, "amber");
      ped.position.x = x;
      S.scene.add(ped);
      let o: THREE.Object3D;
      if (i === 0) o = S.props.block(0.5, 0.5, 0.5, S.mat.ceramic("bone"));
      else if (i === 1)
        o = new THREE.Mesh(
          new THREE.SphereGeometry(0.3, 40, 24),
          S.mat.ceramic("bone"),
        ).translateY(0.3);
      else if (i === 2) {
        o = S.props.figure("bone");
        o.scale.setScalar(0.62);
      } else if (i === 3)
        o = new THREE.Mesh(
          new THREE.TorusKnotGeometry(0.2, 0.065, 128, 16),
          S.mat.metal("stone"),
        ).translateY(0.32);
      else o = S.props.column(1.1, 0.12);
      const holder = new THREE.Group();
      holder.add(o);
      holder.position.set(x, TOP, 0);
      holder.traverse((c) => {
        c.castShadow = c.receiveShadow = true;
      });
      S.scene.add(holder);
      objs.push(holder);
    });

    const spot = createSweepSpot("#ffe2bd", 14, 9);
    spot.position.set(0, 6.5, 3.2);
    S.scene.add(spot, spot.target);

    // 舞台の照明の元の値(on で暗くする。キーは色で下げるので、ラボの「光の強さ」は残る)
    const keyColor = studio.key.color.clone(),
      poolColor = studio.pool.color.clone();
    const hemi0 = studio.hemi.intensity,
      rim0 = studio.rim.intensity,
      env0 = S.scene.environmentIntensity;
    const target = new THREE.Vector3();

    S.camera.fov = 38;
    S.camera.position.set(0.6, 2.6, 7.6);
    S.target.set(0, 0.8, 0);

    return {
      update(t, on) {
        const dim = on ? 0.06 : 1;
        studio.key.color.copy(keyColor).multiplyScalar(dim);
        studio.pool.color.copy(poolColor).multiplyScalar(on ? 0 : 1);
        studio.hemi.intensity = hemi0 * (on ? 0.3 : 1); // 暗転しても形がわずかに読める(ラボの最小でも真っ黒にしない)
        studio.rim.intensity = rim0 * (on ? 0.25 : 1);
        S.scene.environmentIntensity = env0 * (on ? 0.35 : 1);
        sweepTarget(SW, t, target);
        spot.target.position.copy(target);
        spot.target.updateMatrixWorld();
        spot.intensity = on ? 14 : 0;
      },
      hud(t, on) {
        const i = sweepTarget(SW, t, target);
        return {
          tag: on ? "暗い舞台を狭いスポットが順に照らす" : "全体を照らす",
          lines: on
            ? [
                `照らす台座 ${ORDER[i]! + 1} / 5 · 的 X ${fmt.num(target.x)}`,
                `スポット 9° · 移る 0.45s · 留まる 0.8s`,
              ]
            : ["舞台の照明のまま(スポットなし)"],
        };
      },
      select: [objs[2]!, objs[4]!], // 縁取りは主役の 2 つだけ(5 つ全部だと賑やかすぎる)
      backstage: {
        position: new THREE.Vector3(-6.5, 6, 7),
        target: new THREE.Vector3(0, 0.8, 0),
      },
    };
  },
};
export default demo;
