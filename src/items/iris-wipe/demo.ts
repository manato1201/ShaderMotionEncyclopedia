/* アイリス: 柱の部屋に立つマネキン(場面 A)と、草むらに立つマネキン(場面 B)を行き来する。
   on は主役の画面上の位置を中心に円で閉じ、閉じきった間に場面を入れ替えて、次の主役を中心に円で開く。
   off は同じ時刻にカットで切り替える。2 つの場面は同じ場所に組み、見える方だけを表示する。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { PALETTE } from "../../kit/materials";
import { rng } from "../../kit/math";
import { createIris, irisEase } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 10;
const CUT_AB = 3.55;
const CUT_BA = 8.55;

/** 時刻 t の円の開き具合(1 = 開く)と、どちらの場面か */
function timeline(t: number): { open: number; sceneB: boolean } {
  const x = ((t % LOOP) + LOOP) % LOOP;
  const sceneB = x >= CUT_AB && x < CUT_BA;
  let open = 1;
  if (x >= 2.0 && x < 3.7) open = 1 - irisEase((x - 2.0) / 1.4); // A を閉じる(3.4〜3.7 は閉じたまま)
  else if (x >= 3.7 && x < 5.1) open = irisEase((x - 3.7) / 1.4); // B で開く
  else if (x >= 7.0 && x < 8.7) open = 1 - irisEase((x - 7.0) / 1.4); // B を閉じる
  else if (x >= 8.7) open = irisEase((x - 8.7) / 1.3); // A で開く
  return { open, sceneB };
}

const demo: Demo = {
  id: "iris-wipe",
  still: 2.75,
  setup(S) {
    S.studio({
      keyAzimuth: -40,
      keyElevation: 50,
      focus: new THREE.Vector3(0, 0.8, 0),
    });

    // 場面 A: 柱の部屋
    const roomA = new THREE.Group();
    const figA = S.props.figure("bone");
    roomA.add(figA, S.props.mark(0.55, "teal"));
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.2;
      const c = S.props.column(3.0, 0.2);
      c.position.set(Math.cos(a) * 3.0, 0, Math.sin(a) * 3.0 - 0.6);
      roomA.add(c);
    }
    const wall = S.props.block(7, 3.2, 0.3, S.mat.matte("graphite"));
    wall.position.z = -3.9;
    roomA.add(wall);

    // 場面 B: 草むら(細い錐を固定シードで散らす)
    const roomB = new THREE.Group();
    const figB = S.props.figure("bone");
    figB.position.x = 0.45;
    figB.rotation.y = -0.5;
    roomB.add(figB);
    const blades = 900;
    const bladeGeo = new THREE.ConeGeometry(0.025, 1, 4);
    bladeGeo.translate(0, 0.5, 0);
    const grass = new THREE.InstancedMesh(bladeGeo, S.mat.matte("#ffffff"), blades);
    const rand = rng(7);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const c = new THREE.Color();
    const low = new THREE.Color(PALETTE.graphite);
    const high = new THREE.Color(PALETTE.teal);
    for (let i = 0; i < blades; i++) {
      const r = 0.5 + Math.sqrt(rand()) * 3.6;
      const a = rand() * Math.PI * 2;
      const h = 0.25 + rand() * 0.55;
      e.set((rand() - 0.5) * 0.5, rand() * Math.PI, (rand() - 0.5) * 0.5);
      m.compose(
        new THREE.Vector3(0.45 + Math.cos(a) * r, 0, Math.sin(a) * r * 0.8),
        q.setFromEuler(e),
        new THREE.Vector3(1, h, 1),
      );
      grass.setMatrixAt(i, m);
      grass.setColorAt(i, c.copy(low).lerp(high, 0.25 + rand() * 0.45));
    }
    grass.castShadow = true;
    grass.receiveShadow = true;
    const markB = S.props.mark(0.5, "teal");
    markB.position.x = 0.45;
    roomB.add(grass, markB);
    S.scene.add(roomA, roomB);

    // アイリスの板(撮影カメラのときだけ見える)
    const ink = new THREE.Color(PALETTE.void).convertSRGBToLinear();
    const iris = createIris(S.camera, ink, new THREE.Color(PALETTE.teal).multiplyScalar(2.5));
    S.scene.add(iris.mesh);

    const centerA = new THREE.Vector3(0, 1.3, 0);
    const centerB = new THREE.Vector3(0.45, 1.3, 0);
    S.camera.fov = 38;

    return {
      update(t, on) {
        const tl = timeline(t);
        const b = tl.sceneB;
        roomA.visible = !b;
        roomB.visible = b;
        const sway = Math.sin((2 * Math.PI * t) / LOOP);
        if (b) {
          S.camera.position.set(-1.4 + 0.3 * sway, 1.25, 4.3);
          S.target.set(-0.35, 0.95, 0);
        } else {
          S.camera.position.set(1.9 + 0.35 * sway, 1.75, 4.7);
          S.target.set(0.7, 1.15, 0);
        }
        iris.set(on ? tl.open : 1, b ? centerB : centerA);
      },
      hud(t, on) {
        const tl = timeline(t);
        return {
          tag: on ? "アイリス(主役を中心に円で閉じて開く)" : "カットで切り替える",
          lines: [
            `場面 ${tl.sceneB ? "B 草むら" : "A 柱の部屋"} · 切り替え ${CUT_AB}s / ${CUT_BA}s`,
            on ? `円の半径 ${fmt.pct(tl.open)}(画面の最も遠い角まで = 100%)` : "円なし",
          ],
        };
      },
      backstage: {
        position: new THREE.Vector3(-7, 5.5, 8),
        target: new THREE.Vector3(0, 1, 0),
      },
      dispose() {
        grass.dispose();
      },
    };
  },
};
export default demo;
