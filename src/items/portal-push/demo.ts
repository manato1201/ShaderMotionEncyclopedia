/* 枠をくぐって別の場所へ。柱の並ぶ部屋(A)に立つ門形の枠の中だけ、水盤の部屋(B)が見えている。
   カメラが枠をくぐると B に入り、後ろへ下がって戻ると再び A に出る。
   off は枠の中も A のまま(柱の列の続き)で、くぐった瞬間にカットで B へ切り替わる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { ease, keyframes } from "../../kit/math";
import {
  WORLD_A,
  WORLD_B,
  assignWorld,
  createPortalUniforms,
  portalMaterial,
  visibleWorld,
  type Portal,
} from "./three";
import type { Demo } from "../../demos/types";

const PORTAL: Portal = { centerX: 0, halfWidth: 1.24, height: 2.55, planeZ: 0 };
/** カメラの z: 0.8〜4.6s で枠をくぐり、6.2〜9.6s で後ろへ戻る(10s) */
const camZ = keyframes([
  [0, 7],
  [0.8, 7],
  [4.6, -4.5, ease.inOutCubic],
  [6.2, -4.5],
  [9.6, 7, ease.inOutCubic],
  [10, 7],
]);

const demo: Demo = {
  id: "portal-push",
  still: 2.2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 50, fogNear: 12, fogFar: 40, shadowExtent: 14, focus: new THREE.Vector3(0, 0, -2) });
    const U = createPortalUniforms(PORTAL);

    // 枠(どちらの場所にも属さない)
    const gate = S.props.gantry(2.6, 2.6, "teal");
    S.scene.add(gate);

    // A: 柱の並ぶ部屋(床は舞台の床と軸の線)
    const roomA = new THREE.Group();
    for (let k = 0; k < 10; k++) {
      const z = 9 - k * 2.6;
      for (const x of [-2.8, 2.8]) {
        const c = S.props.column(3.6);
        c.position.set(x, 0, z);
        roomA.add(c);
      }
    }
    const wallA = S.props.block(9, 4, 0.3, S.mat.matte("graphite"));
    wallA.position.z = -17;
    roomA.add(wallA);
    S.scene.add(roomA);
    assignWorld(roomA, WORLD_A, U);
    if (studio.floor) portalMaterial(studio.floor.material as THREE.Material, WORLD_A, U);
    S.scene.traverse((o) => {
      if (o.name === "floor-axis") portalMaterial((o as THREE.Line).material as THREE.Material, WORLD_A, U);
    });

    // B: 水盤の部屋(自分の床と空。影は A の床にだけ落とす)
    const roomB = new THREE.Group();
    const floorB = new THREE.Mesh(new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2), S.mat.matte("#14292a"));
    floorB.position.y = 0.001;
    const domeGeo = new THREE.SphereGeometry(30, 32, 16);
    const cols: number[] = [];
    const lo = new THREE.Color("#3fd8c7").multiplyScalar(0.35), hi = new THREE.Color("#0b1416");
    const pos = domeGeo.attributes.position!;
    for (let i = 0; i < pos.count; i++) {
      const c = lo.clone().lerp(hi, Math.min(1, Math.max(0, pos.getY(i) / 14)));
      cols.push(c.r, c.g, c.b);
    }
    domeGeo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    const dome = new THREE.Mesh(domeGeo, S.track(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));
    const rim = S.mat.matte("graphite");
    const basin = new THREE.Group();
    for (const [w, d, x, z] of [
      [6.4, 0.3, 0, -3.2],
      [6.4, 0.3, 0, -12.8],
      [0.3, 9.9, -3.05, -8],
      [0.3, 9.9, 3.05, -8],
    ] as const) {
      const b = S.props.block(w, 0.32, d, rim);
      b.position.set(x, 0, z);
      basin.add(b);
    }
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 9.3).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshPhysicalMaterial({ color: "#0f3b3a", roughness: 0.06, metalness: 0.1, clearcoat: 1 })),
    );
    water.position.set(0, 0.24, -8);
    // 水面の輪(t で広がる)
    const ripples: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 96).rotateX(-Math.PI / 2), S.track(new THREE.MeshBasicMaterial({ color: "#3fd8c7", transparent: true })));
      r.position.set(0, 0.25, -8);
      ripples.push(r);
    }
    // 水盤の中の飛び石
    const stones: THREE.Mesh[] = [];
    for (let k = 0; k < 4; k++) {
      const s = S.props.block(0.8, 0.34, 0.8, S.mat.ceramic("bone"));
      s.position.set((k % 2 ? 0.5 : -0.5), 0, -4.6 - k * 2.1);
      stones.push(s);
    }
    roomB.add(floorB, dome, basin, water, ...ripples, ...stones);
    roomB.traverse((o) => {
      o.castShadow = false;
      o.receiveShadow = false;
    });
    S.scene.add(roomB);
    assignWorld(roomB, WORLD_B, U);

    S.camera.fov = 44;
    S.camera.position.set(0, 1.4, 7);
    S.target.set(0, 1.25, -10);

    return {
      update(t, on) {
        U.uPortalOn.value = on ? 1 : 0;
        S.camera.position.set(0, 1.4, camZ(t));
        S.target.set(0, 1.25, -10);
        ripples.forEach((r, i) => {
          const u = (t / 3 + i / 3) % 1;
          r.scale.setScalar(0.3 + u * 2.6);
          (r.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - u);
        });
      },
      hud(t, on) {
        const z = camZ(t);
        const cam = new THREE.Vector3(0, 1.4, z);
        const center = visibleWorld(PORTAL, cam, new THREE.Vector3(0, 1.25, -10), on);
        const here = z >= PORTAL.planeZ ? "A(柱の部屋)" : "B(水盤の部屋)";
        return {
          tag: on ? "枠の中だけ別の場所を見せる" : "カットで切り替え",
          lines: [`CAM Z ${fmt.num(z)} · いる場所 ${here}`, `画面の中央に見える場所 ${center === WORLD_A ? "A" : "B"}`],
        };
      },
      select: [gate],
      backstage: { position: new THREE.Vector3(-9, 6.5, 9), target: new THREE.Vector3(0, 1, -2) },
    };
  },
};
export default demo;
