/* 空気遠近: 奥へ 7 体並んだ珊瑚色のマネキンへ、カメラがゆっくり寄って戻る。
   on は FogExp2 の霧を空と同じ色にして、遠いマネキンほど色と彩度が空へ寄る。off は霧なし(遠くても色が同じ)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createAerial, hazeFactor } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;
const DENSITY = 0.055;
const HAZE = "#8a96a5";
const SPACING = 3.5;
const COUNT = 7;
const camZ = (t: number) => 3.25 + 1.75 * Math.cos((2 * Math.PI * t) / LOOP);

const demo: Demo = {
  id: "aerial-perspective",
  still: 0.6,
  setup(S) {
    S.studio({
      keyAzimuth: -55,
      keyElevation: 40,
      shadowExtent: 14,
      fogNear: 40,
      fogFar: 90,
      focus: new THREE.Vector3(0, 0, -9),
    });
    const aerial = createAerial(S.scene, { haze: HAZE, density: DENSITY });

    const figs: THREE.Group[] = [];
    for (let k = 0; k < COUNT; k++) {
      const f = S.props.figure("coral");
      f.position.set(k % 2 === 0 ? -0.75 : 0.75, 0, -k * SPACING);
      f.rotation.y = k % 2 === 0 ? 0.35 : -0.35;
      const mark = S.props.mark(0.45, "coral");
      mark.position.x = f.position.x;
      mark.position.z = f.position.z;
      S.scene.add(f, mark);
      figs.push(f);
    }
    for (let k = 0; k < COUNT + 1; k++) {
      for (const x of [-2.6, 2.6]) {
        const c = S.props.column(3.6, 0.22);
        c.position.set(x, 0, SPACING / 2 - k * SPACING);
        S.scene.add(c);
      }
    }

    S.camera.fov = 40;
    const place = (t: number) => {
      const z = camZ(t);
      S.camera.position.set(0.35, 1.6, z);
      S.target.set(0, 1.0, z - 10);
    };
    place(0);

    return {
      update(t, on) {
        place(t);
        aerial.set(on);
      },
      hud(t, on) {
        const z = camZ(t);
        const d0 = z,
          d1 = z + (COUNT - 1) * SPACING;
        const f = (d: number) => (on ? hazeFactor(d, DENSITY) : 0);
        return {
          tag: on ? "距離で空の色へ寄せる(FogExp2)" : "霧なし(遠くても同じ色)",
          lines: [
            `σ ${on ? DENSITY : 0} · f = 1 − exp(−(σd)²)`,
            `先頭 d ${fmt.num(d0, 1)} → 霧 ${fmt.pct(f(d0))} · 末尾 d ${fmt.num(d1, 1)} → 霧 ${fmt.pct(f(d1))}`,
          ],
        };
      },
      select: [figs[0]!],
      backstage: {
        position: new THREE.Vector3(-12, 8, 8),
        target: new THREE.Vector3(0, 1, -9),
      },
      dispose() {
        aerial.restore();
      },
    };
  },
};
export default demo;
