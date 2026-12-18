/* 経路スプライン(Catmull-Rom)(Three.js)
   芯の計算: 通過点と前後の点から接線が決まるCatmull-Rom補間。
   デモ本体(demo.ts)とは別の最小再現。時間 t と比較の on だけで決め、ループの頭と尻で絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 6;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type CatmullRomSpline = { group: THREE.Group; update(t: number, on: boolean): void };

export const CONTROL_POINTS = [
  new THREE.Vector3(-3.2, 0.6, 0),
  new THREE.Vector3(-1.7, 2.0, -0.6),
  new THREE.Vector3(0, 0.9, 0.5),
  new THREE.Vector3(1.7, 2.3, -0.5),
  new THREE.Vector3(3.2, 1.1, 0),
];

export function createCatmullRomSpline(): CatmullRomSpline {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(CONTROL_POINTS, false, "catmullrom", 0.5);
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 96, 0.035, 8),
    new THREE.MeshStandardMaterial({ color: "#f2c14e", roughness: 0.4 }),
  );
  group.add(tube);
  const lineGeo = new THREE.BufferGeometry().setFromPoints(CONTROL_POINTS);
  const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: "#8ecae6" }));
  group.add(line);
  for (const p of CONTROL_POINTS) {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 16, 12),
      new THREE.MeshBasicMaterial({ color: "#ffffff" }),
    );
    dot.position.copy(p);
    group.add(dot);
  }
  const mover = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.42, 20),
    new THREE.MeshStandardMaterial({ color: "#e76f51", roughness: 0.35 }),
  );
  group.add(mover);
  const tmp = new THREE.Vector3();
  const tan = new THREE.Vector3();
  return {
    group,
    update(t, on) {
      tube.visible = on;
      line.visible = !on;
      const u = phase(t);
      if (on) {
        curve.getPointAt(u, tmp);
        curve.getTangentAt(u, tan);
      } else {
        // 折れ線: 区間ごとに直線補間
        const seg = Math.min(Math.floor(u * 4), 3);
        const f = u * 4 - seg;
        tmp.lerpVectors(CONTROL_POINTS[seg]!, CONTROL_POINTS[seg + 1]!, f);
        tan.subVectors(CONTROL_POINTS[seg + 1]!, CONTROL_POINTS[seg]!).normalize();
      }
      mover.position.copy(tmp);
      mover.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
    },
  };
}
