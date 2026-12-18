/* 曲がりが残る変形。プレスで金属棒を強く曲げて離すと、
   塑性変形(on)では曲がったまま残り、弾性(off)では真っ直ぐに戻る。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, lerp, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 4;

const demo: Demo = {
  id: "plastic-yield-permanent-deformation",
  still: 2.2,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -35,
      keyElevation: 48,
      shadowExtent: 7,
      focus: new THREE.Vector3(0, 1.5, 0),
    });

    // 作業台と万力(左端を固定)
    const bench = S.props.block(6.2, 0.22, 2.0, S.mat.ceramic("#6b5a48"));
    bench.position.set(0, 0.82, 0);
    S.scene.add(bench);
    for (const [x, z] of [[-2.8, -0.8], [2.8, -0.8], [-2.8, 0.8], [2.8, 0.8]] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.82, 0.18), S.mat.matte("graphite"));
      leg.position.set(x, 0.41, z);
      S.scene.add(leg);
    }
    const viseMat = S.mat.metal("graphite");
    const viseBase = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 0.9), viseMat);
    viseBase.position.set(-2.35, 1.32, 0);
    viseBase.castShadow = true;
    const viseJaw = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.34, 0.9), viseMat);
    viseJaw.position.set(-2.35, 1.95, 0);
    viseJaw.castShadow = true;
    S.scene.add(viseBase, viseJaw);

    // 金属棒: X 方向の筒。頂点を曲げて変形させる
    const barGeo = new THREE.CylinderGeometry(0.16, 0.16, 4.6, 24, 64, false);
    barGeo.rotateZ(Math.PI / 2);
    const barBase = barGeo.getAttribute("position").array.slice();
    const bar = new THREE.Mesh(barGeo, S.track(new THREE.MeshStandardMaterial({
      color: "#c8ccd2", roughness: 0.32, metalness: 0.95,
    })));
    bar.position.set(0.15, 1.78, 0);
    bar.castShadow = true;
    bar.receiveShadow = true;
    S.scene.add(bar);
    // 棒の先端の目印リング(曲がり量が読める)
    const tipRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 10, 32), S.mat.glow("coral", 1.8));
    tipRing.rotation.y = Math.PI / 2;
    S.scene.add(tipRing);

    // プレス機(上から押す頭と支柱)
    const press = new THREE.Group();
    const column = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.1, 0.5), S.mat.metal("stone"));
    column.position.set(2.9, 1.55, -0.55);
    column.castShadow = true;
    const armBeam = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.34, 0.5), S.mat.metal("stone"));
    armBeam.position.set(2.25, 3.05, -0.28);
    armBeam.rotation.y = 0.35;
    armBeam.castShadow = true;
    press.add(column, armBeam);
    S.scene.add(press);
    const pressHead = new THREE.Group();
    const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.85, 20), S.mat.metal("graphite"));
    ram.position.y = 0.45;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.55), S.mat.metal("graphite"));
    shoe.castShadow = true;
    pressHead.add(ram, shoe);
    pressHead.position.set(1.85, 2.9, 0);
    S.scene.add(pressHead);

    S.camera.fov = 40;
    S.camera.position.set(0.7, 2.9, 6.6);
    S.target.set(0, 1.6, 0);

    // 時間割: 0-1 押して曲げる / 1-1.5 離す / 1.5-3 結果を見せる / 3-4 下から直して戻す
    const state = (t: number, on: boolean) => {
      const tt = ((t % LOOP) + LOOP) % LOOP;
      const maxBend = 0.95; // 先端の下がり量(m)
      const yieldBend = 0.38; // 降伏点
      let bend: number;
      let pressY: number; // プレス頭の下がり
      if (tt < 1) {
        const k = smoothstep(0, 1, tt);
        bend = maxBend * k;
        pressY = bend;
      } else if (tt < 1.5) {
        const k = smoothstep(1, 1.5, tt);
        // 離すと弾性分だけ戻る。on は降伏を超えた分が残る
        const residual = on ? maxBend - yieldBend : 0;
        bend = lerp(maxBend, residual, k);
        pressY = lerp(maxBend, -0.55, k);
      } else if (tt < 3) {
        bend = on ? maxBend - yieldBend : 0;
        pressY = -0.55;
      } else {
        const k = smoothstep(3, 4, tt);
        bend = (on ? maxBend - yieldBend : 0) * (1 - k);
        pressY = -0.55;
      }
      return { tt, bend, pressY, maxBend, yieldBend };
    };

    return {
      update(t, on) {
        const { bend, pressY } = state(t, on);
        // 万力の位置(x=-2.3 付近)から先へ、滑らかに曲がる
        const posAttr = barGeo.getAttribute("position");
        for (let i = 0; i < posAttr.count; i++) {
          const x = barBase[i * 3]!;
          const y = barBase[i * 3 + 1]!;
          const z = barBase[i * 3 + 2]!;
          const s = clamp((x + 1.9) / 4.2, 0, 1);
          const drop = bend * s * s * (3 - 2 * s) * 1.15;
          posAttr.setXYZ(i, x, y - drop, z);
        }
        posAttr.needsUpdate = true;
        barGeo.computeVertexNormals();
        tipRing.position.set(2.45, 1.78 - bend * 1.15, 0);
        pressHead.position.y = 2.32 - pressY;
      },
      hud(t, on) {
        const { bend, maxBend, yieldBend } = state(t, on);
        const tipAngle = THREE.MathUtils.radToDeg(Math.atan(bend * 1.15 * 1.5 / 4.2)); // smoothstep 傾きの最大(中央)
        return {
          tag: on ? "離しても曲がったまま残る" : "離すと真っ直ぐに戻る",
          lines: [
            `先端の下がり ${fmt.num(bend * 1.15)} m · 最大傾き ${fmt.deg(tipAngle)}`,
            `最大曲げ ${fmt.num(maxBend * 1.15)} m · 降伏点 ${fmt.num(yieldBend * 1.15)} m`,
          ],
        };
      },
      select: [bar],
    };
  },
};
export default demo;
