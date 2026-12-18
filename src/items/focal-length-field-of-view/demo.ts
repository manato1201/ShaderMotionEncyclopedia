/* 焦点距離と画角。同じ場所から街並みを撮り、24mm の広い画角から
   85mm の狭い画角へズームする(on)。off は 35mm 固定。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, lerp } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 10;

const demo: Demo = {
  id: "focal-length-field-of-view",
  still: 0,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -35,
      keyElevation: 48,
      shadowExtent: 9,
      fogNear: 26,
      fogFar: 72,
      focus: new THREE.Vector3(0, 1.6, -3),
    });
    S.scene.background = new THREE.Color("#a8c4d8");

    // 通り: 路面と両側の建物・街灯・木。奥の塔が望遠の主役
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(7, 34).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#4a4d52", roughness: 1 })),
    );
    road.position.set(0, 0.01, -10);
    road.receiveShadow = true;
    S.scene.add(road);
    const sidewalkMat = S.track(new THREE.MeshStandardMaterial({ color: "#9aa0a3", roughness: 1 }));
    for (const side of [-1, 1]) {
      const walk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 34), sidewalkMat);
      walk.position.set(side * 4.6, 0.06, -10);
      walk.receiveShadow = true;
      S.scene.add(walk);
    }
    const wallColors = ["#c8b8a2", "#a8b8c8", "#c8a29a", "#b5c4a8", "#d8cfae", "#9fb4c0"];
    const winMat = S.track(new THREE.MeshStandardMaterial({
      color: "#2e3d4a", roughness: 0.25, metalness: 0.4,
    }));
    for (let i = 0; i < 6; i++) {
      for (const side of [-1, 1]) {
        const h = 3.2 + ((i * 37 + (side > 0 ? 13 : 0)) % 5) * 0.7;
        const b = new THREE.Mesh(
          new THREE.BoxGeometry(3.4, h, 4.6),
          S.track(new THREE.MeshStandardMaterial({
            color: wallColors[(i + (side > 0 ? 3 : 0)) % wallColors.length],
            roughness: 0.95,
          })),
        );
        b.position.set(side * 7.4, h / 2, -2 - i * 5.2);
        b.castShadow = true;
        b.receiveShadow = true;
        S.scene.add(b);
        // 窓の列(通りに面した側)
        for (let fy = 0; fy < Math.floor(h / 1.1); fy++) {
          for (let fz = 0; fz < 3; fz++) {
            const win = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.75), winMat);
            win.position.set(side * 5.68, 0.9 + fy * 1.1, -3.4 - i * 5.2 + fz * 1.4);
            win.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
            S.scene.add(win);
          }
        }
      }
    }
    // 奥の塔(望遠で大きく写る)
    const tower = new THREE.Group();
    const towerBody = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.7, 9, 20),
      S.track(new THREE.MeshStandardMaterial({ color: "#b0624a", roughness: 0.9 })),
    );
    towerBody.position.y = 4.5;
    towerBody.castShadow = true;
    const towerTop = new THREE.Mesh(
      new THREE.ConeGeometry(1.35, 2.2, 20),
      S.track(new THREE.MeshStandardMaterial({ color: "#3f5d6b", roughness: 0.8 })),
    );
    towerTop.position.y = 10.1;
    const clock = new THREE.Mesh(
      new THREE.CircleGeometry(0.62, 32),
      S.track(new THREE.MeshStandardMaterial({ color: "#f2ead8", roughness: 0.6 })),
    );
    clock.position.set(0, 7.6, 1.32);
    tower.add(towerBody, towerTop, clock);
    tower.position.set(0, 0, -30);
    S.scene.add(tower);

    // 手前の人物と街灯(広角で大きく、望遠では画角の外へ)
    const figure = S.props.figure("bone");
    figure.position.set(-1.7, 0, 1.6);
    figure.rotation.y = 0.5;
    S.scene.add(figure);
    for (const [x, z] of [[-3.6, -1], [3.6, -6], [-3.6, -11]] as const) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 3.4, 10), S.mat.metal("graphite"));
      pole.position.set(x, 1.7, z);
      pole.castShadow = true;
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), S.mat.glow("amber", 1.6));
      lamp.position.set(x, 3.5, z);
      S.scene.add(pole, lamp);
    }

    // 手前のカメラと液晶: 同じ場所から反対側の焦点距離で撮った画を液晶に出し、
    // 広角の街並みと望遠の塔を一つの実景の中で比べる
    const camProp = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 1.08, 0.34),
      S.track(new THREE.MeshStandardMaterial({ color: "#22262c", roughness: 0.55 })),
    );
    const lensBarrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.30, 0.34, 0.55, 28),
      S.track(new THREE.MeshStandardMaterial({ color: "#31363e", roughness: 0.4 })),
    );
    lensBarrel.rotation.x = Math.PI / 2;
    lensBarrel.position.z = -0.42;
    const rt = S.track(new THREE.WebGLRenderTarget(640, 420));
    const lcd = new THREE.Mesh(
      new THREE.PlaneGeometry(1.44, 0.945),
      new THREE.MeshBasicMaterial({ map: rt.texture }),
    );
    lcd.position.z = 0.175;
    camProp.add(body, lensBarrel, lcd);
    camProp.position.set(1.72, 1.28, 2.15);
    camProp.rotation.y = -0.16;
    camProp.traverse((c) => { if ((c as THREE.Mesh).isMesh) c.castShadow = true; });
    S.scene.add(camProp);
    const insetCam = new THREE.PerspectiveCamera(16, 640 / 420, 0.1, 90);
    insetCam.position.set(0, 1.9, 5.2);
    insetCam.lookAt(0, 2.6, -12);

    S.camera.position.set(0, 1.9, 5.2);
    S.target.set(0, 2.6, -12);

    // 焦点距離: on は 24→85→24mm、off は 35mm 固定
    const focalAt = (t: number, on: boolean) => {
      if (!on) return 35;
      const u = ((t / LOOP) % 1 + 1) % 1;
      const k = 0.5 - 0.5 * Math.cos(u * TAU);
      return lerp(24, 85, k);
    };
    // フルサイズ(24mm 高)換算の垂直画角
    const vfov = (f: number) => THREE.MathUtils.radToDeg(2 * Math.atan(12 / f));

    return {
      update(t, on) {
        const f = focalAt(t, on);
        S.camera.fov = vfov(f);
        // 液晶は反対側の焦点距離(24mm のとき 85mm、85mm のとき 24mm)。off は両方 35mm
        insetCam.fov = vfov(on ? 109 - f : 35);
        insetCam.updateProjectionMatrix();
        camProp.visible = false;
        const prev = S.renderer.getRenderTarget();
        S.renderer.setRenderTarget(rt);
        S.renderer.render(S.scene, insetCam);
        S.renderer.setRenderTarget(prev);
        camProp.visible = true;
      },
      hud(t, on) {
        const f = focalAt(t, on);
        const aspect = S.camera.aspect || 16 / 9;
        const hfov = THREE.MathUtils.radToDeg(
          2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(vfov(f)) / 2) * aspect),
        );
        return {
          tag: on ? "焦点距離で画角が変わる(同じ場所から)" : "35mm 固定の画角",
          lines: [
            `焦点距離 ${fmt.num(f, 0)}mm · 液晶 ${fmt.num(on ? 109 - f : 35, 0)}mm · 垂直画角 ${fmt.deg(vfov(f))} · 水平 ${fmt.deg(hfov)}`,
            `塔までの距離 35m · t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [tower],
    };
  },
};
export default demo;
