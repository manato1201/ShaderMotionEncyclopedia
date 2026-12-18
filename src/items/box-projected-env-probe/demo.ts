/* 室内に合う環境反射。色の違う壁・窓・家具に囲まれた部屋で、金属球が
   その部屋そのものを映す。off は無限遠の環境マップで、壁の位置が合わない。 */
import * as THREE from "three";
import { photoTexture } from "../../kit/flat-picture-redraw";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { seeded } from "../../kit/painting";
import { canvas, pictureTexture } from "../../kit/scenery";
import type { Demo } from "../../demos/types";

export const LOOP = 5;

const demo: Demo = {
  id: "box-projected-env-probe",
  still: 1.4,
  setup(S) {
    S.studio({
      floor: "none", keyAzimuth: 20, keyElevation: 50, keyIntensity: 1.6,
      rim: 0.4, env: 0.5, fogNear: 18, fogFar: 45,
      focus: new THREE.Vector3(0, 1.3, 0),
    });
    // 壁紙・床板・絨毯・布の模様(単色の面を残さない。反射にも模様が映る)
    const texOf = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rx = 1, ry = 1) => {
      const [cv, g] = canvas(w, h);
      draw(g);
      const t = S.track(pictureTexture(cv));
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      return t;
    };
    const wallpaper = (base: string, stripe: string, motif: string) =>
      texOf(512, 512, (g) => {
        const rnd = seeded(base.length * 977 + stripe.length);
        g.fillStyle = base;
        g.fillRect(0, 0, 512, 512);
        for (let x = 0; x < 512; x += 64) {
          g.fillStyle = stripe;
          g.fillRect(x, 0, 26, 512);
        }
        g.fillStyle = motif;
        for (let y = 32; y < 512; y += 64) {
          for (let x = 45; x < 512; x += 64) {
            g.save();
            g.translate(x, y);
            g.rotate(Math.PI / 4);
            g.fillRect(-7, -7, 14, 14);
            g.restore();
            g.beginPath();
            g.arc(x, y, 3, 0, TAU);
            g.fill();
          }
        }
        for (let i = 0; i < 2600; i++) {
          g.fillStyle = rnd() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)";
          g.fillRect(rnd() * 512, rnd() * 512, 2, 2);
        }
        // 腰壁と巾木
        g.fillStyle = "rgba(40,28,18,0.55)";
        g.fillRect(0, 512 - 74, 512, 5);
        g.fillStyle = "rgba(255,246,230,0.16)";
        g.fillRect(0, 512 - 69, 512, 69);
        g.fillStyle = "rgba(30,20,14,0.8)";
        g.fillRect(0, 512 - 16, 512, 16);
      }, 3, 1);
    const woodFloor = texOf(1024, 1024, (g) => {
      const rnd = seeded(4102);
      const tones = ["#8a623e", "#7a5434", "#966e46", "#6e4a2e", "#855c38"];
      for (let row = 0; row < 8; row++) {
        let x = -Math.floor(rnd() * 240);
        while (x < 1024) {
          const len = 300 + rnd() * 340;
          g.fillStyle = tones[Math.floor(rnd() * tones.length)]!;
          g.fillRect(x, row * 128, len, 128);
          for (let i = 0; i < 26; i++) { // 木目
            g.strokeStyle = `rgba(46,28,14,${0.12 + rnd() * 0.2})`;
            g.lineWidth = 1 + rnd() * 1.6;
            const gy = row * 128 + rnd() * 128;
            g.beginPath();
            g.moveTo(x, gy);
            g.bezierCurveTo(x + len * 0.3, gy + (rnd() - 0.5) * 9, x + len * 0.7, gy + (rnd() - 0.5) * 9, x + len, gy);
            g.stroke();
          }
          if (rnd() < 0.6) { // 節
            const kx = x + rnd() * len;
            const ky = row * 128 + 24 + rnd() * 80;
            for (let r = 9; r > 1; r -= 2) {
              g.strokeStyle = "rgba(46,28,14,0.4)";
              g.beginPath();
              g.ellipse(kx, ky, r * 1.5, r, 0, 0, TAU);
              g.stroke();
            }
          }
          g.fillStyle = "rgba(24,14,8,0.85)";
          g.fillRect(x + len - 3, row * 128, 3, 128);
          x += len;
        }
        g.fillStyle = "rgba(24,14,8,0.9)";
        g.fillRect(0, row * 128, 1024, 3);
      }
    }, 2, 2);
    const rugTex = texOf(768, 512, (g) => {
      const rnd = seeded(7331);
      g.fillStyle = "#7a3040";
      g.fillRect(0, 0, 768, 512);
      g.fillStyle = "#5e2434";
      g.fillRect(36, 36, 696, 440);
      g.strokeStyle = "#d9b47e";
      g.lineWidth = 5;
      g.strokeRect(36, 36, 696, 440);
      g.strokeRect(66, 66, 636, 380);
      for (let y = 110; y < 440; y += 72) {
        for (let x = 120; x < 700; x += 84) {
          g.save();
          g.translate(x, y);
          g.rotate(Math.PI / 4);
          g.fillStyle = (x + y) % 168 === 0 ? "#d9b47e" : "#a85a4a";
          g.fillRect(-17, -17, 34, 34);
          g.fillStyle = "#e8dcc4";
          g.fillRect(-7, -7, 14, 14);
          g.restore();
        }
      }
      for (let i = 0; i < 9000; i++) {
        g.fillStyle = rnd() < 0.5 ? "rgba(255,230,200,0.07)" : "rgba(0,0,0,0.1)";
        g.fillRect(rnd() * 768, rnd() * 512, 2, 2);
      }
    });
    const fabric = (base: string, weave: string) =>
      texOf(256, 256, (g) => {
        g.fillStyle = base;
        g.fillRect(0, 0, 256, 256);
        g.fillStyle = weave;
        for (let i = 0; i < 256; i += 4) {
          g.globalAlpha = 0.16;
          g.fillRect(i, 0, 2, 256);
          g.fillRect(0, i, 256, 2);
        }
        g.globalAlpha = 1;
      }, 3, 3);

    const room = new THREE.Group();
    const wall = (w: number, h: number, map: THREE.Texture, pos: [number, number, number], rotY: number) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        S.track(new THREE.MeshStandardMaterial({ map, roughness: 0.95, side: THREE.DoubleSide })),
      );
      m.position.set(...pos);
      m.rotation.y = rotY;
      m.receiveShadow = true;
      room.add(m);
    };
    wall(9, 3.8, wallpaper("#c9b896", "rgba(160,128,84,0.35)", "rgba(122,84,44,0.4)"), [0, 1.9, -3.2], 0);
    wall(9, 3.8, wallpaper("#8a554c", "rgba(110,58,48,0.45)", "rgba(232,196,160,0.35)"), [0, 1.9, 4.6], Math.PI);
    wall(7.8, 3.8, wallpaper("#4a7a74", "rgba(44,92,86,0.5)", "rgba(220,240,220,0.3)"), [-4.5, 1.9, 0.7], Math.PI / 2);
    wall(7.8, 3.8, wallpaper("#d4ae5e", "rgba(176,132,52,0.45)", "rgba(122,84,30,0.4)"), [4.5, 1.9, 0.7], -Math.PI / 2);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 7.8),
      S.track(new THREE.MeshStandardMaterial({ map: woodFloor, roughness: 0.7 })),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 0.7);
    floor.receiveShadow = true;
    room.add(floor);
    const ceil = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 7.8),
      new THREE.MeshStandardMaterial({ color: "#e8e2d4", roughness: 0.95 }),
    );
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(0, 3.8, 0.7);
    room.add(ceil);
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 3.1),
      S.track(new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.96 })),
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0.2, 0.012, -0.7);
    rug.receiveShadow = true;
    room.add(rug);
    S.scene.add(room);

    // 窓: 外の景色・桟・カーテン(反射に明るい窓として映る)
    const frameMat = S.mat.matte("#4a3626");
    const winView = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 2.2),
      S.track(new THREE.MeshBasicMaterial({ map: S.track(photoTexture("valley", 640, 740)), fog: false })),
    );
    winView.rotation.y = Math.PI / 2;
    winView.position.set(-4.46, 2.0, -0.6);
    S.scene.add(winView);
    for (const dz of [-1.58, -0.6, 0.38]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.3, 0.09), frameMat);
      post.position.set(-4.44, 2.0, dz);
      S.scene.add(post);
    }
    for (const dy of [0.92, 2.0, 3.08]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 2.05), frameMat);
      rail.position.set(-4.44, dy, -0.6);
      S.scene.add(rail);
    }
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 2.2), frameMat);
    sill.position.set(-4.38, 0.88, -0.6);
    S.scene.add(sill);
    const curtainMat = S.track(new THREE.MeshStandardMaterial({
      map: fabric("#a85a6a", "#7a3a4a"), roughness: 0.95, side: THREE.DoubleSide,
    }));
    for (const dz of [-1.72, 0.52]) {
      // ひだのあるカーテン(波打つ板)
      const geo = new THREE.PlaneGeometry(0.42, 2.5, 24, 1);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        pos.setZ(i, Math.sin(pos.getX(i) * 34) * 0.045);
      }
      geo.computeVertexNormals();
      const curtain = new THREE.Mesh(geo, curtainMat);
      curtain.rotation.y = Math.PI / 2;
      curtain.position.set(-4.36, 2.02, dz);
      curtain.castShadow = true;
      S.scene.add(curtain);
    }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.7, 12), S.mat.metal("#8a6a3a"));
    rod.rotation.x = Math.PI / 2;
    rod.position.set(-4.36, 3.32, -0.6);
    S.scene.add(rod);

    // 額の絵: 夕焼けの風景画と金縁
    const painting = new THREE.Group();
    const canvasMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 1.15),
      S.track(new THREE.MeshStandardMaterial({
        map: S.track(photoTexture("dusk", 850, 575)), roughness: 0.85,
        emissive: "#ffffff", emissiveIntensity: 0.14,
      })),
    );
    (canvasMesh.material as THREE.MeshStandardMaterial).emissiveMap =
      (canvasMesh.material as THREE.MeshStandardMaterial).map;
    const pFrame = new THREE.Mesh(new THREE.BoxGeometry(1.86, 1.31, 0.05), frameMat);
    pFrame.position.z = -0.03;
    painting.add(pFrame, canvasMesh);
    const gilt = S.mat.metal("#c9a24a");
    for (const [w, h, x, y] of [[1.78, 0.045, 0, 0.6], [1.78, 0.045, 0, -0.6], [0.045, 1.24, -0.87, 0], [0.045, 1.24, 0.87, 0]] as const) {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), gilt);
      trim.position.set(x, y, 0.012);
      painting.add(trim);
    }
    painting.position.set(-1.7, 2.15, -3.14);
    S.scene.add(painting);
    // 壁時計
    const clock = new THREE.Group();
    const face = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.3, 0.05, 36),
      S.mat.ceramic("#f2ead8"),
    );
    face.rotation.x = Math.PI / 2;
    clock.add(face);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.028, 10, 40), frameMat);
    clock.add(rim);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.018, i % 3 === 0 ? 0.07 : 0.04, 0.012), S.mat.matte("#2a2d33"));
      tick.position.set(Math.sin(a) * 0.24, Math.cos(a) * 0.24, 0.032);
      tick.rotation.z = -a;
      clock.add(tick);
    }
    const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.16, 0.012), S.mat.matte("#2a2d33"));
    hourHand.position.set(0.045, 0.05, 0.04);
    hourHand.rotation.z = -0.9;
    const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.23, 0.012), S.mat.matte("#2a2d33"));
    minHand.position.set(-0.03, 0.09, 0.042);
    minHand.rotation.z = 0.35;
    clock.add(hourHand, minHand);
    clock.position.set(0.55, 2.75, -3.15);
    S.scene.add(clock);

    const shelf = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 2.2), frameMat);
      board.position.y = 0.18 + i * 0.65;
      board.castShadow = true;
      shelf.add(board);
    }
    for (const dz of [-1.08, 1.08]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.2, 0.06), frameMat);
      side.position.set(0, 1.18, dz);
      side.castShadow = true;
      shelf.add(side);
    }
    const bookCols = ["#a34a3c", "#3c6e8f", "#c9a24a", "#5d7a4e", "#7a4e7e", "#b8703e", "#446a8a", "#8a3a4a"];
    const bookRnd = seeded(2210);
    for (let shelfRow = 0; shelfRow < 3; shelfRow++) {
      let z = -0.98;
      while (z < 0.82) {
        if (bookRnd() < 0.14) { // 横積み
          const n = 2 + Math.floor(bookRnd() * 3);
          for (let k = 0; k < n; k++) {
            const book = new THREE.Mesh(
              new THREE.BoxGeometry(0.3, 0.055, 0.4),
              S.mat.ceramic(bookCols[Math.floor(bookRnd() * bookCols.length)]!),
            );
            book.position.set(0, 0.24 + shelfRow * 0.65 + k * 0.058, z + 0.2);
            book.rotation.y = (bookRnd() - 0.5) * 0.14;
            shelf.add(book);
          }
          z += 0.48;
          continue;
        }
        const bw = 0.05 + bookRnd() * 0.055;
        const bh = 0.36 + bookRnd() * 0.17;
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(0.3, bh, bw),
          S.mat.ceramic(bookCols[Math.floor(bookRnd() * bookCols.length)]!),
        );
        book.position.set(0, 0.21 + shelfRow * 0.65 + bh / 2, z + bw / 2);
        if (bookRnd() < 0.1) book.rotation.x = 0.13; // 傾いた本
        shelf.add(book);
        // 背表紙の帯
        const band = new THREE.Mesh(
          new THREE.BoxGeometry(0.305, 0.045, bw * 0.92),
          S.mat.ceramic("#e8dcc4"),
        );
        band.position.copy(book.position);
        band.position.y += bh * 0.28;
        band.rotation.copy(book.rotation);
        shelf.add(band);
        z += bw + 0.012;
      }
    }
    // 花瓶
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.34, 20), S.mat.ceramic("#3c6e8f"));
    vase.position.set(0, 2.32, -0.7);
    shelf.add(vase);
    shelf.position.set(4.15, 0, -1.2);
    S.scene.add(shelf);

    const sofa = new THREE.Group();
    const sofaMat = S.track(new THREE.MeshStandardMaterial({
      map: fabric("#7a4e7e", "#5a3860"), roughness: 0.94,
    }));
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.42, 0.95), sofaMat);
    seatBase.position.y = 0.4;
    seatBase.castShadow = true;
    const backRest = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.85, 0.24), sofaMat);
    backRest.position.set(0, 0.95, -0.38);
    backRest.castShadow = true;
    sofa.add(seatBase, backRest);
    for (const x of [-0.57, 0.57]) { // 座面と背のクッション(ふくらみとボタン)
      const seat = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 16), sofaMat);
      seat.scale.set(1.02, 0.3, 0.82);
      seat.position.set(x, 0.62, 0.04);
      seat.castShadow = true;
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 16), sofaMat);
      back.scale.set(1.02, 0.72, 0.34);
      back.position.set(x, 1.02, -0.24);
      back.rotation.x = -0.14;
      back.castShadow = true;
      sofa.add(seat, back);
      for (const bx of [-0.24, 0.24]) {
        const button = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), S.mat.matte("#4a2e4e"));
        button.position.set(x + bx, 1.04, -0.055);
        sofa.add(button);
      }
    }
    for (const x of [-1.22, 1.22]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.95), sofaMat);
      arm.position.set(x, 0.62, 0);
      arm.castShadow = true;
      const armTop = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.95, 16), sofaMat);
      armTop.rotation.x = Math.PI / 2;
      armTop.position.set(x, 0.95, 0);
      sofa.add(arm, armTop);
    }
    for (const [x, z] of [[-1.05, 0.36], [1.05, 0.36], [-1.05, -0.36], [1.05, -0.36]] as const) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.2, 10), frameMat);
      leg.position.set(x, 0.1, z);
      sofa.add(leg);
    }
    // クッションと throw
    const pillow1 = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14),
      S.track(new THREE.MeshStandardMaterial({ map: fabric("#c96a4a", "#9a4a32"), roughness: 0.95 })));
    pillow1.scale.set(1, 1, 0.42);
    pillow1.position.set(-0.82, 0.92, -0.08);
    pillow1.rotation.z = 0.3;
    const pillow2 = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 14),
      S.track(new THREE.MeshStandardMaterial({ map: fabric("#d9b47e", "#b08a52"), roughness: 0.95 })));
    pillow2.scale.set(1, 1, 0.42);
    pillow2.position.set(0.86, 0.9, -0.06);
    pillow2.rotation.z = -0.24;
    sofa.add(pillow1, pillow2);
    sofa.position.set(1.9, 0, -2.55);
    S.scene.add(sofa);
    // サイドテーブルと本・マグ
    const table = new THREE.Group();
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.045, 28), frameMat);
    tableTop.position.y = 0.62;
    tableTop.castShadow = true;
    table.add(tableTop);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.62, 8), frameMat);
      leg.position.set(Math.cos(a) * 0.24, 0.31, Math.sin(a) * 0.24);
      table.add(leg);
    }
    const tableBook = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.045, 0.22), S.mat.ceramic("#3c6e8f"));
    tableBook.position.set(-0.06, 0.665, 0.02);
    tableBook.rotation.y = 0.4;
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.1, 18), S.mat.ceramic("#c96a4a"));
    mug.position.set(0.16, 0.695, -0.1);
    table.add(tableBook, mug);
    table.position.set(3.55, 0, -2.5);
    S.scene.add(table);

    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 8), S.mat.matte("#2a2d33"));
    cord.position.set(0.4, 3.6, 0.2);
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.4, 32, 1, true), S.mat.metal("#c9a24a"));
    lampShade.position.set(0.4, 3.35, 0.2);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), S.mat.glow("#ffe9c4", 3));
    bulb.position.set(0.4, 3.18, 0.2);
    S.scene.add(cord, lampShade, bulb);

    const pedestal = S.props.pedestal(0.62, 0.72, "amber");
    pedestal.position.set(0, 0, 0.1);
    S.scene.add(pedestal);
    const ballMat = S.track(new THREE.MeshStandardMaterial({
      color: "#ffffff", roughness: 0.05, metalness: 1, envMapIntensity: 1.25,
    }));
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.58, 48, 32), ballMat);
    ball.castShadow = true;
    S.scene.add(ball);
    const cubeRT = S.track(new THREE.WebGLCubeRenderTarget(128));
    const cubeCam = new THREE.CubeCamera(0.1, 30, cubeRT);
    S.scene.add(cubeCam);
    // envMap にキューブテクスチャを直接渡すと、レンダラー内部の PMREM 変換が
    // 内部ジオメトリを保持し続けて破棄後に残る。自前の PMREMGenerator で変換し、
    // dispose で解放する。変換は実際に描く直前だけ行う(update のたびに変換すると、
    // 舞台裏の通り道計算のような描画を伴わない update でも変換が走って重くなる)。
    const pmrem = new THREE.PMREMGenerator(S.renderer);
    let pmremRT: THREE.WebGLRenderTarget | null = null;
    let envDirty = false;
    let envOn = false;
    S.scene.onBeforeRender = (_renderer, _scene, camera) => {
      if (!envDirty || !envOn || cubeCam.children.includes(camera)) return;
      envDirty = false;
      pmremRT = pmrem.fromCubemap(cubeRT.texture, pmremRT as THREE.WebGLCubeRenderTarget | null);
      if (ballMat.envMap !== pmremRT.texture) {
        ballMat.envMap = pmremRT.texture;
        ballMat.needsUpdate = true;
      }
    };

    S.camera.fov = 40;
    S.camera.position.set(0.4, 1.95, 4.35);
    S.target.set(0, 1.45, -0.4);
    let ballX = 0;
    return {
      update(t, on) {
        const a = (t / LOOP) * TAU;
        ballX = Math.sin(a) * 1.35;
        ball.position.set(ballX, 1.42, 0.1 + Math.cos(a) * 0.25);
        ball.rotation.z = -ballX / 0.58;
        if (on) {
          cubeCam.position.copy(ball.position);
          ball.visible = false;
          cubeCam.update(S.renderer, S.scene);
          ball.visible = true;
          envDirty = true;
          envOn = true;
          if (pmremRT && ballMat.envMap !== pmremRT.texture) {
            ballMat.envMap = pmremRT.texture;
            ballMat.needsUpdate = true;
          }
        } else {
          envOn = false;
          envDirty = false;
          if (ballMat.envMap !== null) {
            ballMat.envMap = null;
            ballMat.needsUpdate = true;
          }
        }
      },
      hud(t, on) {
        return {
          tag: on ? "部屋の壁に合う反射" : "無限遠とみなす反射",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on
              ? `球 x ${fmt.num(ballX)} · 左壁まで ${fmt.num(4.5 + ballX)} / 右壁まで ${fmt.num(4.5 - ballX)}`
              : `球 x ${fmt.num(ballX)} · 反射は位置によらず一定`,
          ],
        };
      },
      select: [ball],
      dispose() {
        S.scene.onBeforeRender = () => {};
        pmremRT?.dispose();
        pmrem.dispose();
      },
    };
  },
};
export default demo;
