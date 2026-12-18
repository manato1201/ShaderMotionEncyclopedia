/* 焼き込みAO。部屋の隅・棚の下・箱の接地部に、形へ焼き付けた暗さが残る。
   比較の off は遮蔽なしで、隅も接地部も一様に明るく浮いて見える。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 8;

function aoPlane(w: number, h: number, seg: number, shade: (u: number, v: number) => number): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(w, h, seg, seg);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / w + 0.5;
    const v = pos.getY(i) / h + 0.5;
    const c = 1 - 0.72 * clamp(shade(u, v));
    colors[i * 3] = c;
    colors[i * 3 + 1] = c;
    colors[i * 3 + 2] = c;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geo;
}

const demo: Demo = {
  id: "baked-vertex-ao",
  still: 2.0,
  setup(S) {
    S.studio({
      floor: "none", keyAzimuth: 28, keyElevation: 46, keyIntensity: 2.4,
      rim: 0.5, env: 0.22, fogNear: 16, fogFar: 40,
      focus: new THREE.Vector3(0, 1.1, -0.6),
    });
    const wallAO = S.track(new THREE.MeshStandardMaterial({ color: "#cfc4ae", roughness: 0.94, vertexColors: true }));
    const wallPlain = S.track(new THREE.MeshStandardMaterial({ color: "#cfc4ae", roughness: 0.94 }));
    const floorAO = S.track(new THREE.MeshStandardMaterial({ color: "#8a6f52", roughness: 0.9, vertexColors: true }));
    const floorPlain = S.track(new THREE.MeshStandardMaterial({ color: "#8a6f52", roughness: 0.9 }));

    const edge = (u: number, v: number) => Math.pow(1 - Math.min(u, 1 - u, v, 1 - v) * 2, 2.2);
    const back = new THREE.Mesh(aoPlane(7.2, 3.6, 28, (u, v) => edge(u, v) * 0.9 + Math.pow(1 - v, 3) * 0.55), wallAO);
    back.position.set(0, 1.8, -2.1);
    back.receiveShadow = true;
    const left = new THREE.Mesh(aoPlane(5.2, 3.6, 24, (u, v) => edge(u, v) * 0.85 + Math.pow(1 - v, 3) * 0.5), wallAO);
    left.rotation.y = Math.PI / 2;
    left.position.set(-3.6, 1.8, 0.4);
    left.receiveShadow = true;
    const floor = new THREE.Mesh(
      aoPlane(7.2, 5.2, 28, (u, v) => Math.pow(v, 2.6) * 0.75 + Math.pow(1 - u, 3) * 0.5 + Math.pow(u, 4) * 0.3),
      floorAO,
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 0.4);
    floor.receiveShadow = true;
    S.scene.add(back, left, floor);
    const aoMeshes: { mesh: THREE.Mesh<THREE.BufferGeometry, THREE.Material>; ao: THREE.Material; plain: THREE.Material }[] = [
      { mesh: back, ao: wallAO, plain: wallPlain },
      { mesh: left, ao: wallAO, plain: wallPlain },
      { mesh: floor, ao: floorAO, plain: floorPlain },
    ];

    const wood = S.mat.matte("#7a5636");
    const shelf = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.07, 0.52), wood);
      board.position.y = 0.55 + i * 0.72;
      board.castShadow = true;
      board.receiveShadow = true;
      shelf.add(board);
    }
    for (const x of [-1.22, 1.22]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.2, 0.52), wood);
      side.position.set(x, 1.1, 0);
      side.castShadow = true;
      shelf.add(side);
    }
    const bookCols = ["#a34a3c", "#3c6e8f", "#c9a24a", "#5d7a4e", "#7a4e7e", "#b8b0a0"];
    let bi = 0;
    for (let row = 0; row < 3; row++) {
      let x = -1.08;
      while (x < 0.95) {
        const w = 0.09 + ((bi * 37) % 5) * 0.022;
        const h = 0.42 + ((bi * 53) % 4) * 0.05;
        const book = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.36), S.mat.ceramic(bookCols[bi % bookCols.length]!));
        book.position.set(x + w / 2, 0.585 + row * 0.72 + h / 2, 0.02);
        book.castShadow = true;
        shelf.add(book);
        x += w + 0.015;
        bi++;
      }
    }
    shelf.position.set(-1.85, 0, -1.78);
    S.scene.add(shelf);

    const crate = (x: number, z: number, s: number, ry: number) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), S.mat.matte("#9a7a4e"));
      body.position.y = s / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);
      for (const e of [-0.5, 0.5]) {
        const batten = new THREE.Mesh(new THREE.BoxGeometry(s * 1.02, s * 0.14, s * 1.02), wood);
        batten.position.y = s / 2 + e * s * 0.78;
        g.add(batten);
      }
      g.position.set(x, 0, z);
      g.rotation.y = ry;
      S.scene.add(g);
    };
    crate(1.7, -1.55, 0.95, 0.18);
    crate(2.55, -0.75, 0.68, -0.3);
    crate(1.55, -0.55, 0.55, 0.5);
    const vase = new THREE.Mesh(
      new THREE.LatheGeometry(
        [[0.01, 0], [0.2, 0.02], [0.27, 0.22], [0.17, 0.5], [0.13, 0.66], [0.17, 0.74]].map(
          (p) => new THREE.Vector2(p[0]!, p[1]!),
        ),
        36,
      ),
      S.mat.ceramic("#3c6e8f"),
    );
    vase.position.set(0.55, 0, -1.5);
    vase.castShadow = true;
    S.scene.add(vase);
    const stool = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 28), wood);
    seat.position.y = 0.62;
    seat.castShadow = true;
    stool.add(seat);
    for (let i = 0; i < 3; i++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.62, 10), wood);
      const a = (i / 3) * TAU;
      leg.position.set(Math.cos(a) * 0.24, 0.31, Math.sin(a) * 0.24);
      leg.castShadow = true;
      stool.add(leg);
    }
    stool.position.set(0.15, 0, 0.35);
    S.scene.add(stool);

    const contacts: THREE.Mesh[] = [];
    const contact = (x: number, z: number, r: number) => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const g = c.getContext("2d")!;
      const grad = g.createRadialGradient(64, 64, 8, 64, 64, 64);
      grad.addColorStop(0, "rgba(0,0,0,0.9)");
      grad.addColorStop(0.65, "rgba(0,0,0,0.45)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
      const tex = S.track(new THREE.CanvasTexture(c));
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(r * 2, r * 2),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.55, depthWrite: false }),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.006, z);
      m.renderOrder = 1;
      contacts.push(m);
      S.scene.add(m);
    };
    contact(1.7, -1.55, 0.85);
    contact(2.55, -0.75, 0.62);
    contact(1.55, -0.55, 0.52);
    contact(0.55, -1.5, 0.42);
    contact(0.15, 0.35, 0.55);
    contact(-1.85, -1.7, 1.5);

    const win = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 2.0),
      new THREE.MeshBasicMaterial({ color: "#ffe9c4", fog: false }),
    );
    win.rotation.y = -Math.PI / 2;
    win.position.set(3.55, 1.95, -0.4);
    S.scene.add(win);

    S.camera.fov = 40;
    S.target.set(-0.2, 1.15, -0.9);
    const baseCam = new THREE.Vector3(2.9, 2.3, 4.9);
    return {
      update(t, on) {
        const a = (t / LOOP) * TAU;
        S.camera.position.set(
          baseCam.x + Math.sin(a) * 0.85,
          baseCam.y + Math.sin(a * 2) * 0.12,
          baseCam.z - Math.abs(Math.sin(a)) * 0.35,
        );
        for (const e of aoMeshes) e.mesh.material = on ? e.ao : e.plain;
        for (const c of contacts) c.visible = on;
      },
      hud(t, on) {
        return {
          tag: on ? "隅と接地部に焼き付いた暗さ" : "遮蔽なし(一様に明るく浮く)",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `隅の明るさ ×0.28 · 接地の滲み ${contacts.length} か所` : "隅の明るさ ×1.00 · 滲み 0 か所",
          ],
        };
      },
      select: [shelf],
    };
  },
};
export default demo;
