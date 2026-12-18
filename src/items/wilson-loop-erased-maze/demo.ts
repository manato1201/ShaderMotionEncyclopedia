/* 迷路生成。壁だけの格子から通路が彫られていき、完成した迷路を
   光の玉が入口から出口まで辿る。比較の off は「壁だけの格子」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, phase, smoothstep } from "../../kit/math";
import { COLS, MAZE_LOOP, ROWS, generateMaze } from "./three";
import type { Demo } from "../../demos/types";

const CELL = 0.42;
const demo: Demo = {
  id: "wilson-loop-erased-maze",
  still: 4.4,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.9, env: 0.2, focus: new THREE.Vector3(0, 0.3, 0), shadowExtent: 8 });
    const maze = generateMaze();
    const width = COLS * CELL;
    const depth = ROWS * CELL;
    const slab = S.props.block(width + 0.5, 0.16, depth + 0.5, S.mat.matte("graphite"));
    slab.position.y = -0.16;
    slab.receiveShadow = true;
    S.scene.add(slab);
    // 床の色(通路が読める明るさ)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), S.mat.matte("#7d7466"));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.005;
    floor.receiveShadow = true;
    S.scene.add(floor);

    // 壁: 各マスの右壁と下壁+外周。彫られた壁は沈んで消える
    type Wall = { mesh: THREE.Mesh; carveAt: number };
    const walls: Wall[] = [];
    const wallMat = S.mat.ceramic("#3f5a52");
    const carveTime = new Map<string, number>();
    maze.carveOrder.forEach((c, i) => {
      carveTime.set(`${c.index}:${c.side}`, i / maze.carveOrder.length);
    });
    const cellCenter = (i: number): [number, number] => [
      ((i % COLS) - COLS / 2 + 0.5) * CELL,
      (Math.floor(i / COLS) - ROWS / 2 + 0.5) * CELL,
    ];
    for (let i = 0; i < COLS * ROWS; i++) {
      const [cx, cz] = cellCenter(i);
      const right = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, CELL + 0.07), wallMat);
      right.position.set(cx + CELL / 2, 0.21, cz);
      right.castShadow = true;
      walls.push({ mesh: right, carveAt: carveTime.get(`${i}:right`) ?? -1 });
      const down = new THREE.Mesh(new THREE.BoxGeometry(CELL + 0.07, 0.42, 0.07), wallMat);
      down.position.set(cx, 0.21, cz + CELL / 2);
      down.castShadow = true;
      walls.push({ mesh: down, carveAt: carveTime.get(`${i}:down`) ?? -1 });
      S.scene.add(right, down);
    }
    // 外周の残り(上辺と左辺)
    const top = S.props.block(width + 0.14, 0.42, 0.09, wallMat);
    top.position.set(0, 0, -depth / 2 - 0.035);
    const left = S.props.block(0.09, 0.42, depth + 0.14, wallMat);
    left.position.set(-width / 2 - 0.035, 0, 0);
    S.scene.add(top, left);
    // 入口と出口の印
    const startMark = S.props.mark(0.17, "teal");
    const [sx, sz] = cellCenter(0);
    startMark.position.set(sx, 0.012, sz);
    const goalMark = S.props.mark(0.17, "amber");
    const [gx, gz] = cellCenter(COLS * ROWS - 1);
    goalMark.position.set(gx, 0.012, gz);
    S.scene.add(startMark, goalMark);

    // 光の玉と解の軌跡
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), S.mat.glow("amber", 3));
    orb.castShadow = true;
    S.scene.add(orb);
    const trailMat = new THREE.MeshBasicMaterial({ color: "#ffb056", transparent: true, opacity: 0.5, depthWrite: false });
    const trail: THREE.Mesh[] = maze.solution.map((cell) => {
      const [cx, cz] = cellCenter(cell);
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.085, 20), trailMat);
      dot.rotation.x = -Math.PI / 2;
      dot.position.set(cx, 0.014, cz);
      dot.visible = false;
      S.scene.add(dot);
      return dot;
    });

    S.camera.fov = 42;
    S.camera.position.set(0, 6.4, 5.4);
    S.target.set(0, 0, 0.3);

    let carved = 0;
    return {
      update(t, on) {
        const u = phase(t, MAZE_LOOP);
        // 前半で通路が彫られ、後半で玉が解を辿り、最後に壁が戻る
        const carve = on ? smoothstep(0.03, 0.48, u) : 0;
        const restore = smoothstep(0.9, 0.99, u);
        carved = 0;
        for (const wall of walls) {
          const gone = wall.carveAt >= 0 && carve > wall.carveAt;
          if (gone && restore < 0.5) carved++;
          const sink = gone ? clamp((carve - wall.carveAt) * 30) : 0;
          wall.mesh.position.y = 0.21 - sink * 0.46 * (1 - restore);
          wall.mesh.visible = wall.mesh.position.y > -0.2;
        }
        const runK = on ? clamp((u - 0.52) / 0.34) : 0;
        const stepFloat = runK * (maze.solution.length - 1);
        const step = Math.floor(stepFloat);
        const frac = stepFloat - step;
        const a = cellCenter(maze.solution[Math.min(step, maze.solution.length - 1)]!);
        const b = cellCenter(maze.solution[Math.min(step + 1, maze.solution.length - 1)]!);
        orb.position.set(a[0] + (b[0] - a[0]) * frac, 0.16 + Math.sin(t * 5) * 0.02, a[1] + (b[1] - a[1]) * frac);
        orb.visible = on && u > 0.5 && restore < 0.5;
        trail.forEach((dot, i) => {
          dot.visible = on && i <= step && u > 0.52 && restore < 0.5;
        });
      },
      hud(t, on) {
        return {
          tag: on ? "通路が彫られて迷路が育つ" : "壁だけの格子",
          lines: [
            `t ${fmt.sec(phase(t, MAZE_LOOP) * MAZE_LOOP)} / ${MAZE_LOOP}s`,
            `carved ${carved}/${maze.carveOrder.length} · solution ${maze.solution.length} cells`,
          ],
        };
      },
      select: [orb],
    };
  },
};
export default demo;
