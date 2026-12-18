/* SDF で縁取り・膨張。ハートのネオンサインから、距離が一定の輪郭が
   波紋のように広がる(on)。off は形そのものだけで、拡大すると縁が粗い。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 4;

/** ハートの輪郭点列 */
function heartPoints(scale: number): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * TAU;
    // ハート曲線(パラメトリック)
    const x = 16 * Math.pow(Math.sin(a), 3);
    const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
    pts.push(new THREE.Vector3(x * scale, y * scale, 0));
  }
  return pts;
}

const demo: Demo = {
  id: "sdf-isoline-field",
  still: 1.3,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -30,
      keyElevation: 45,
      keyIntensity: 1.6,
      env: 0.25,
      focus: new THREE.Vector3(0, 2.0, -1),
    });
    S.scene.background = new THREE.Color("#1c1a26");

    // 店の壁と看板板
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 5.4),
      S.track(new THREE.MeshStandardMaterial({ color: "#3a3648", roughness: 0.95 })),
    );
    wall.position.set(0, 2.7, -2.4);
    wall.receiveShadow = true;
    S.scene.add(wall);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 4.0, 0.16),
      S.track(new THREE.MeshStandardMaterial({ color: "#26222f", roughness: 0.85 })),
    );
    board.position.set(0, 2.25, -2.25);
    board.receiveShadow = true;
    S.scene.add(board);
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(9, 48).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#2c2c34", roughness: 0.7 })),
    );
    ground.position.y = 0.01;
    ground.receiveShadow = true;
    S.scene.add(ground);

    // ハート本体: 滑らかな押し出し(on)と、粗いボクセル近似(off)
    const heartShape = new THREE.Shape(
      heartPoints(0.082).map((p) => new THREE.Vector2(p.x, p.y)),
    );
    const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.22, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3,
    });
    const heart = new THREE.Mesh(heartGeo, S.track(new THREE.MeshStandardMaterial({
      color: "#e84a7f", emissive: "#c21847", emissiveIntensity: 0.85, roughness: 0.4,
    })));
    heart.position.set(0, 2.35, -2.05);
    heart.castShadow = true;
    S.scene.add(heart);

    // 粗い近似: ハート内判定で並べた立方体
    const voxelGroup = new THREE.Group();
    const voxelMat = S.track(new THREE.MeshStandardMaterial({
      color: "#e84a7f", emissive: "#c21847", emissiveIntensity: 0.6, roughness: 0.6,
    }));
    const cell = 0.21;
    const insideHeart = (x: number, y: number) => {
      // ハートの陰関数近似
      const hx = x / 1.28;
      const hy = (y - 0.12) / 1.28;
      const v = Math.pow(hx * hx + hy * hy - 0.62, 3) - hx * hx * Math.pow(hy, 3);
      return v < 0;
    };
    let voxelCount = 0;
    for (let gy = -7; gy <= 7; gy++) {
      for (let gx = -7; gx <= 7; gx++) {
        const x = gx * cell;
        const y = gy * cell;
        if (!insideHeart(x, y)) continue;
        const cube = new THREE.Mesh(new THREE.BoxGeometry(cell * 0.96, cell * 0.96, 0.24), voxelMat);
        cube.position.set(x, y, 0);
        voxelGroup.add(cube);
        voxelCount++;
      }
    }
    voxelGroup.position.set(0, 2.35, -2.0);
    S.scene.add(voxelGroup);

    // 輪郭リング(膨張の波紋)。曲線の拡縮による近似で、線の太さも拡縮で変わる
    const rings: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const curve = new THREE.CatmullRomCurve3(heartPoints(0.082), true);
      const ring = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 160, 0.022, 8, true),
        S.mat.glow(i % 2 ? "amber" : "teal", 2.0),
      );
      ring.position.set(0, 2.35, -1.92);
      rings.push(ring);
      S.scene.add(ring);
    }

    // 通りの小物
    const figure = S.props.figure("bone");
    figure.position.set(2.3, 0, 0.6);
    figure.rotation.y = -2.6;
    const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 3.2, 10), S.mat.metal("graphite"));
    lampPost.position.set(-2.9, 1.6, 0.2);
    lampPost.castShadow = true;
    const lampBall = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), S.mat.glow("amber", 2.4));
    lampBall.position.set(-2.9, 3.35, 0.2);
    S.scene.add(figure, lampPost, lampBall);

    S.camera.fov = 40;
    S.camera.position.set(0.6, 2.5, 5.4);
    S.target.set(0, 2.2, -1.4);

    return {
      update(t, on) {
        heart.visible = on;
        voxelGroup.visible = !on;
        // サインは呼吸するように少し膨らむ。輪郭は拡縮で外へ広がる(距離一定の近似)
        const pulse = 1 + Math.sin((t / LOOP) * TAU * 2) * 0.045;
        heart.scale.setScalar(pulse);
        voxelGroup.scale.setScalar(pulse);
        rings.forEach((ring, i) => {
          ring.visible = on;
          const u = ((t / LOOP + i / rings.length) % 1 + 1) % 1;
          const dist = 0.06 + u * 0.55; // 拡縮量の目安(m)。厳密な距離ではない
          ring.scale.setScalar(pulse * (1 + dist / 1.25));
          const mat = ring.material as THREE.MeshStandardMaterial;
          mat.emissiveIntensity = 2.2 * (1 - u) + 0.15;
          ring.userData.dist = dist;
        });
      },
      hud(t, on) {
        const u = ((t / LOOP) % 1 + 1) % 1;
        const dist = 0.06 + u * 0.55;
        return {
          tag: on ? "距離一定の輪郭が広がる" : "粗い近似で縁がギザギザ",
          lines: [
            on
              ? `輪郭の拡縮目安 ${fmt.num(dist)} m · 距離一定の近似`
              : `ボクセル ${voxelCount} 個 · セル 0.21 m`,
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 拡大しても縁は滑らか`,
          ],
        };
      },
      select: [heart],
    };
  },
};
export default demo;
