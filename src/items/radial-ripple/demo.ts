/* 中心から広がる波紋: 床に 17 × 17 本の角柱を並べ、中心から距離に比例して遅れ、離れるほど小さくなる波を通す。
   off は全部が同じ位相・同じ振れ幅で一斉に上下する。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { PALETTE } from "../../kit/materials";
import { createRippleGrid, rippleHeight, type Ripple } from "./three";
import type { Demo } from "../../demos/types";

const P: Ripple = {
  count: 17,
  spacing: 0.36,
  amplitude: 0.35,
  wavelength: 2.4,
  period: 1.6,
  decay: 3,
  base: 0.5,
};

const demo: Demo = {
  id: "radial-ripple",
  still: 0.5,
  setup(S) {
    S.studio({
      keyAzimuth: -45,
      keyElevation: 52,
      shadowExtent: 6,
      focus: new THREE.Vector3(0, 0, 0),
    });

    const geo = new RoundedBoxGeometry(0.3, 1, 0.3, 2, 0.03);
    geo.translate(0, 0.5, 0);
    const grid = createRippleGrid(
      P,
      geo,
      S.mat.ceramic("#ffffff"),
      PALETTE.stone,
      PALETTE.teal,
    );
    grid.mesh.castShadow = true;
    grid.mesh.receiveShadow = true;
    S.scene.add(grid.mesh);

    // 波の出どころの印と、外周の枠
    const half = ((P.count - 1) * P.spacing) / 2;
    S.scene.add(S.props.mark(half + 0.45, "teal"));
    const frame = S.props.block(half * 2 + 0.7, 0.06, half * 2 + 0.7, S.mat.matte("ink"));
    frame.position.y = -0.03;
    S.scene.add(frame);

    S.camera.fov = 34;
    S.camera.position.set(5.4, 4.4, 6.2);
    S.target.set(0, 0.3, 0);

    return {
      update(t, on) {
        grid.update(t, on);
      },
      hud(t, on) {
        const h0 = rippleHeight(P, 0, t, on);
        const rEdge = half;
        const hE = rippleHeight(P, rEdge, t, on);
        return {
          tag: on ? "距離で遅れて減衰する(波紋)" : "一斉に上下する",
          lines: [
            on
              ? `遅れ r/λ · λ ${P.wavelength} · 減衰 e^(−r/${P.decay})`
              : `遅れなし · 振れ幅 ${P.amplitude} で一定`,
            `中心 ${fmt.num(h0)} · 辺の中ほど(r ${fmt.num(rEdge, 1)})${fmt.num(hE)}`,
          ],
        };
      },
      backstage: {
        position: new THREE.Vector3(-6, 6.5, 5),
        target: new THREE.Vector3(0, 0.3, 0),
      },
      dispose() {
        geo.dispose();
        grid.mesh.dispose();
      },
    };
  },
};
export default demo;
