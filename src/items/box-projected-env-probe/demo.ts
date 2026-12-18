/* 室内に合う環境反射。色の違う壁・窓・家具に囲まれた部屋で、金属球が
   その部屋そのものを映す。off は無限遠の環境マップで、壁の位置が合わない。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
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
    const room = new THREE.Group();
    const wall = (w: number, h: number, color: string, pos: [number, number, number], rotY: number) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshStandardMaterial({ color, roughness: 0.95, side: THREE.DoubleSide }),
      );
      m.position.set(...pos);
      m.rotation.y = rotY;
      m.receiveShadow = true;
      room.add(m);
    };
    wall(9, 3.8, "#b8a888", [0, 1.9, -3.2], 0);
    wall(9, 3.8, "#7a4a42", [0, 1.9, 4.6], Math.PI);
    wall(7.8, 3.8, "#3f6e6a", [-4.5, 1.9, 0.7], Math.PI / 2);
    wall(7.8, 3.8, "#c9a24a", [4.5, 1.9, 0.7], -Math.PI / 2);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 7.8),
      new THREE.MeshStandardMaterial({ color: "#6e5136", roughness: 0.85 }),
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
    S.scene.add(room);

    const winGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 2.2),
      new THREE.MeshBasicMaterial({ color: "#fff2d8", fog: false }),
    );
    winGlow.rotation.y = Math.PI / 2;
    winGlow.position.set(-4.46, 2.0, -0.6);
    S.scene.add(winGlow);
    const frameMat = S.mat.matte("#4a3626");
    for (const dz of [-1.58, 0.38]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.3, 0.1), frameMat);
      post.position.set(-4.44, 2.0, dz);
      S.scene.add(post);
    }
    const painting = new THREE.Group();
    const canvasMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 1.15),
      new THREE.MeshStandardMaterial({ color: "#2e5e8f", roughness: 0.8 }),
    );
    const sun = new THREE.Mesh(new THREE.CircleGeometry(0.26, 28), new THREE.MeshBasicMaterial({ color: "#ffb056", fog: false }));
    sun.position.set(0.42, 0.22, 0.012);
    const hill = new THREE.Mesh(
      new THREE.CircleGeometry(0.85, 28),
      new THREE.MeshStandardMaterial({ color: "#3d5c4a", roughness: 0.9 }),
    );
    hill.scale.set(1.25, 0.42, 1);
    hill.position.set(-0.15, -0.52, 0.01);
    const pFrame = new THREE.Mesh(new THREE.BoxGeometry(1.84, 1.29, 0.05), frameMat);
    pFrame.position.z = -0.03;
    painting.add(pFrame, canvasMesh, hill, sun);
    painting.position.set(-1.7, 2.15, -3.14);
    S.scene.add(painting);

    const shelf = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 2.2), frameMat);
      board.position.y = 0.5 + i * 0.65;
      board.castShadow = true;
      shelf.add(board);
    }
    const bookCols = ["#a34a3c", "#3c6e8f", "#c9a24a", "#5d7a4e"];
    for (let i = 0; i < 26; i++) {
      const book = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.44, 0.09), S.mat.ceramic(bookCols[i % 4]!));
      book.position.set(0, 0.75 + Math.floor(i / 9) * 0.65, -0.95 + (i % 9) * 0.22);
      shelf.add(book);
    }
    shelf.position.set(4.15, 0, -1.2);
    S.scene.add(shelf);

    const sofa = new THREE.Group();
    const sofaMat = S.mat.ceramic("#7a4e7e");
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.45, 0.95), sofaMat);
    seatBase.position.y = 0.42;
    seatBase.castShadow = true;
    const backRest = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.85, 0.24), sofaMat);
    backRest.position.set(0, 0.95, -0.38);
    backRest.castShadow = true;
    sofa.add(seatBase, backRest);
    for (const x of [-1.22, 1.22]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 0.95), sofaMat);
      arm.position.set(x, 0.62, 0);
      arm.castShadow = true;
      sofa.add(arm);
    }
    sofa.position.set(1.9, 0, -2.55);
    S.scene.add(sofa);

    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.4, 24, 1, true), S.mat.metal("#c9a24a"));
    lampShade.position.set(0.4, 3.35, 0.2);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), S.mat.glow("#ffe9c4", 3));
    bulb.position.set(0.4, 3.18, 0.2);
    S.scene.add(lampShade, bulb);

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
