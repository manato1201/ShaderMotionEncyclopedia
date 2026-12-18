/* 質点とばねの布: 門形の枠に格子の布を吊り、波が下へ伝わる様子を見せる。
   比較の off は板のように一体で揺れる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clothPoint, CLOTH_COLS, CLOTH_ROWS, type Cloth } from "./three";
import type { Demo } from "../../demos/types";

const C: Cloth = { spacing: 0.22, amp: 0.16, lag: 0.55, loop: 6 };

const demo: Demo = {
  id: "mass-spring-cloth",
  still: 1.4,
  setup(S) {
    S.studio({ keyAzimuth: -32, keyElevation: 55, focus: new THREE.Vector3(0, 1.3, 0) });
    const frame = S.props.gantry(2.5, 2.45, "teal");
    S.scene.add(frame, S.props.mark(1.1, "teal"));
    const barY = frame.userData.barY as number;

    const count = CLOTH_COLS * CLOTH_ROWS;
    // 結び目は小さく、間に布を張って揺れの形を見せる
    const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 12, 8), S.mat.ceramic("bone"), count);
    balls.castShadow = true;
    balls.frustumCulled = false;
    S.scene.add(balls);
    const clothGeo = new THREE.BufferGeometry();
    const clothPos = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
    const clothUv = new Float32Array(count * 2);
    const index: number[] = [];
    for (let row = 0; row < CLOTH_ROWS; row++)
      for (let col = 0; col < CLOTH_COLS; col++) {
        clothUv.set([col / (CLOTH_COLS - 1), 1 - row / (CLOTH_ROWS - 1)], (row * CLOTH_COLS + col) * 2);
        if (row < CLOTH_ROWS - 1 && col < CLOTH_COLS - 1) {
          const a = row * CLOTH_COLS + col;
          index.push(a, a + CLOTH_COLS, a + 1, a + 1, a + CLOTH_COLS, a + CLOTH_COLS + 1);
        }
      }
    clothGeo.setAttribute("position", clothPos);
    clothGeo.setAttribute("uv", new THREE.BufferAttribute(clothUv, 2));
    // 織り縞(経糸と緯糸が交わる格子柄)
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const g = canvas.getContext("2d")!;
    g.fillStyle = "#e8dcc0";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = "rgba(190,62,48,0.62)";
      g.fillRect(i * 64 + 12, 0, 22, 256);
      g.fillRect(0, i * 64 + 12, 256, 22);
      g.fillStyle = "rgba(60,70,90,0.5)";
      g.fillRect(i * 64 + 48, 0, 4, 256);
      g.fillRect(0, i * 64 + 48, 256, 4);
    }
    for (let y = 0; y < 256; y += 3) {
      g.fillStyle = "rgba(0,0,0,0.07)";
      g.fillRect(0, y, 256, 1);
      g.fillRect(y, 0, 1, 256);
    }
    const plaid = S.track(new THREE.CanvasTexture(canvas));
    plaid.colorSpace = THREE.SRGBColorSpace;
    plaid.anisotropy = 8;
    clothGeo.setIndex(index);
    const fabric = new THREE.Mesh(clothGeo, S.track(new THREE.MeshStandardMaterial({ map: plaid, roughness: 0.8, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })));
    fabric.frustumCulled = false;
    fabric.castShadow = fabric.receiveShadow = true;
    S.scene.add(fabric);
    // 格子の線(横と縦)
    const segCount = CLOTH_ROWS * (CLOTH_COLS - 1) + CLOTH_COLS * (CLOTH_ROWS - 1);
    const linePos = new Float32Array(segCount * 2 * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
    const lines = new THREE.LineSegments(lineGeo, S.mat.line("teal", 0.45));
    lines.frustumCulled = false;
    S.scene.add(lines);

    const m = new THREE.Matrix4();
    S.camera.fov = 34;
    S.camera.position.set(1.9, 2.0, 4.9);
    S.target.set(0, 1.55, 0);
    return {
      update(t, on) {
        const pts: [number, number, number][] = [];
        for (let row = 0; row < CLOTH_ROWS; row++) {
          for (let col = 0; col < CLOTH_COLS; col++) {
            const p = clothPoint(col, row, t, C, on);
            pts.push(p);
            m.makeTranslation(p[0], barY + p[1], p[2]);
            balls.setMatrixAt(row * CLOTH_COLS + col, m);
            clothPos.setXYZ(row * CLOTH_COLS + col, p[0], barY + p[1], p[2]);
          }
        }
        balls.instanceMatrix.needsUpdate = true;
        clothPos.needsUpdate = true;
        clothGeo.computeVertexNormals();
        let k = 0;
        const put = (a: number, b: number) => {
          const pa = pts[a]!, pb = pts[b]!;
          linePos.set([pa[0], barY + pa[1], pa[2], pb[0], barY + pb[1], pb[2]], k * 6);
          k++;
        };
        for (let row = 0; row < CLOTH_ROWS; row++)
          for (let col = 0; col < CLOTH_COLS - 1; col++)
            put(row * CLOTH_COLS + col, row * CLOTH_COLS + col + 1);
        for (let row = 0; row < CLOTH_ROWS - 1; row++)
          for (let col = 0; col < CLOTH_COLS; col++)
            put(row * CLOTH_COLS + col, (row + 1) * CLOTH_COLS + col);
        lineGeo.attributes.position!.needsUpdate = true;
      },
      hud(_t, on) {
        return {
          tag: on ? "波が下へ伝わる" : "位相をそろえて揺れる",
          lines: [
            `格子 ${CLOTH_COLS}×${CLOTH_ROWS} · 振幅 ${fmt.num(C.amp)}`,
            on ? `行ごとの遅れ ${fmt.num(C.lag)} rad` : "遅れ 0 rad",
          ],
        };
      },
      select: [balls],
      dispose() {
        balls.dispose();
      },
      backstage: { position: new THREE.Vector3(-4.5, 3.2, 4), target: new THREE.Vector3(0, 1.4, 0) },
    };
  },
};
export default demo;
