/* 三分割構図。灯台を画面の左 1/3 の交点に置き、地平線を下 1/3 に合わせると、
   空と海の広がりの中に主役が立つ。off は主役も地平線も画面中央で窮屈になる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, rng } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 4;

const demo: Demo = {
  id: "rule-of-thirds-intersection",
  still: 1.2,
  setup(S) {
    S.studio({
      floor: "none", keyAzimuth: -55, keyElevation: 30, keyIntensity: 2.3,
      rim: 0.7, env: 0.2, fogNear: 18, fogFar: 48,
      focus: new THREE.Vector3(0, 1.6, -2),
    });
    // 夕空
    const skyC = document.createElement("canvas");
    skyC.width = 16;
    skyC.height = 256;
    const sg = skyC.getContext("2d")!;
    const grad = sg.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#5e84b8");
    grad.addColorStop(0.55, "#d9a878");
    grad.addColorStop(0.8, "#f6c98a");
    grad.addColorStop(1, "#f9e2b8");
    sg.fillStyle = grad;
    sg.fillRect(0, 0, 16, 256);
    const skyTex = S.track(new THREE.CanvasTexture(skyC));
    skyTex.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(44, 18),
      new THREE.MeshBasicMaterial({ map: skyTex, fog: false }),
    );
    sky.position.set(0, 5.5, -16);
    S.scene.add(sky);
    const sun = new THREE.Mesh(
      new THREE.CircleGeometry(0.85, 40),
      new THREE.MeshBasicMaterial({ color: "#fff0c8", fog: false }),
    );
    sun.position.set(4.6, 3.1, -15.5);
    S.scene.add(sun);
    // 雲
    const cloudMat = new THREE.MeshBasicMaterial({ color: "#f7e3cc", transparent: true, opacity: 0.85, fog: false });
    S.track(cloudMat);
    const clouds: THREE.Group[] = [];
    const cloudRand = rng(13);
    for (let i = 0; i < 6; i++) {
      const cloud = new THREE.Group();
      for (let j = 0; j < 4; j++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.55 + cloudRand() * 0.5, 18, 12), cloudMat);
        puff.scale.set(1.7, 0.45, 0.6);
        puff.position.set(j * 0.75 - 1.1, cloudRand() * 0.25, 0);
        cloud.add(puff);
      }
      cloud.position.set(-9 + i * 3.6, 5.2 + cloudRand() * 2.2, -13.5);
      clouds.push(cloud);
      S.scene.add(cloud);
    }

    // 海
    const seaGeo = new THREE.PlaneGeometry(44, 16, 72, 26);
    seaGeo.rotateX(-Math.PI / 2);
    const sea = new THREE.Mesh(
      seaGeo,
      new THREE.MeshStandardMaterial({ color: "#2e6e8e", roughness: 0.28, metalness: 0.1 }),
    );
    sea.position.set(0, 0, -8.5);
    sea.receiveShadow = true;
    S.scene.add(sea);
    const seaBase = (seaGeo.attributes.position as THREE.BufferAttribute).array.slice();
    // 岬の岩場
    const rockMat = S.mat.matte("#4e565e");
    const cape = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 20), rockMat);
    cape.scale.set(3.4, 1.05, 2.3);
    cape.position.set(-2.1, -0.25, -3.4);
    cape.castShadow = true;
    cape.receiveShadow = true;
    S.scene.add(cape);
    const rockRand = rng(29);
    for (let i = 0; i < 9; i++) {
      const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28 + rockRand() * 0.4, 0), rockMat);
      rock.position.set(-4.4 + rockRand() * 5.2, 0.05, -2.1 - rockRand() * 1.6);
      rock.rotation.set(rockRand() * 3, rockRand() * 3, 0);
      rock.castShadow = true;
      S.scene.add(rock);
    }
    // 灯台(主役)
    const lighthouse = new THREE.Group();
    const stripeCols = ["#f2ede2", "#c9553e", "#f2ede2", "#c9553e", "#f2ede2"];
    for (let i = 0; i < 5; i++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42 - i * 0.035, 0.46 - i * 0.035, 0.62, 24),
        S.mat.ceramic(stripeCols[i]!),
      );
      seg.position.y = 0.31 + i * 0.62;
      seg.castShadow = true;
      lighthouse.add(seg);
    }
    const gallery = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.09, 24), S.mat.metal("#2c3138"));
    gallery.position.y = 3.15;
    const lampRoom = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.27, 0.42, 18),
      S.mat.glow("#ffe9a8", 2.2),
    );
    lampRoom.position.y = 3.4;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.45, 24), S.mat.ceramic("#2c3138"));
    roof.position.y = 3.84;
    roof.castShadow = true;
    const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.5, 0.06), S.mat.matte("#3a2c1e"));
    doorMesh.position.set(0, 0.32, 0.45);
    lighthouse.add(gallery, lampRoom, roof, doorMesh);
    lighthouse.position.set(-2.1, 0.72, -3.4);
    S.scene.add(lighthouse);
    const lampWorld = new THREE.Vector3(-2.1, 0.72 + 3.4, -3.4);
    // 灯台の光の筋
    const beamMat = new THREE.MeshBasicMaterial({
      color: "#ffe9a8", transparent: true, opacity: 0.16, depthWrite: false, fog: false,
    });
    S.track(beamMat);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.85, 5.2, 24, 1, true), beamMat);
    beam.position.copy(lampWorld);
    beam.rotation.z = Math.PI / 2.25;
    beam.translateY(2.4);
    S.scene.add(beam);
    // 小舟と鳥
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.3, 0.42), S.mat.ceramic("#7a4a3c"));
    hull.castShadow = true;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.15, 8), S.mat.matte("#4a3626"));
    mast.position.y = 0.68;
    const sailShape = new THREE.Shape();
    sailShape.moveTo(0, 0);
    sailShape.lineTo(0, 1.05);
    sailShape.lineTo(0.62, 0.08);
    sailShape.closePath();
    const sail = new THREE.Mesh(
      new THREE.ShapeGeometry(sailShape),
      new THREE.MeshBasicMaterial({ color: "#f7f2e2", side: THREE.DoubleSide, fog: false }),
    );
    sail.position.set(0.03, 0.18, 0);
    boat.add(hull, mast, sail);
    boat.position.set(2.9, 0.12, -6.2);
    S.scene.add(boat);
    const birds: THREE.Group[] = [];
    for (let i = 0; i < 5; i++) {
      const bird = new THREE.Group();
      for (const s of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.025, 0.09), S.mat.matte("#2c3138"));
        wing.position.x = s * 0.17;
        wing.rotation.z = s * 0.5;
        wing.userData.side = s;
        bird.add(wing);
      }
      birds.push(bird);
      S.scene.add(bird);
    }

    // 構図: on は灯台が左 1/3・地平線が下 1/3、off はどちらも中央
    const onCam = new THREE.Vector3(1.55, 2.5, 4.6);
    const onTarget = new THREE.Vector3(0.55, 2.95, -3.4);
    const offCam = new THREE.Vector3(-2.1, 3.1, 4.6);
    const offTarget = new THREE.Vector3(-2.1, 3.35, -3.4);
    S.camera.fov = 40;
    S.camera.position.copy(onCam);
    S.target.copy(onTarget);

    let screenX = 0;
    let screenY = 0;
    return {
      update(t, on) {
        const a = (t / LOOP) * TAU;
        const cam = on ? onCam : offCam;
        const tgt = on ? onTarget : offTarget;
        S.camera.position.set(cam.x + Math.sin(a) * 0.12, cam.y + Math.sin(a * 2) * 0.05, cam.z);
        S.target.copy(tgt);
        // 波
        const pos = seaGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) {
          const x = seaBase[i * 3]!;
          const z = seaBase[i * 3 + 2]!;
          pos.setY(i, Math.sin(x * 0.55 + a * 2 + z * 0.4) * 0.07 + Math.cos(z * 0.8 - a * 2) * 0.05);
        }
        pos.needsUpdate = true;
        seaGeo.computeVertexNormals();
        boat.position.y = 0.12 + Math.sin(a * 2 + 1) * 0.07;
        boat.rotation.z = Math.sin(a * 2) * 0.06;
        boat.position.x = 2.9 + Math.sin(a) * 0.35;
        for (let i = 0; i < clouds.length; i++) {
          clouds[i]!.position.x = -9 + i * 3.6 + Math.sin(a + i) * 0.4;
        }
        for (let i = 0; i < birds.length; i++) {
          const bird = birds[i]!;
          const bx = Math.sin(a * 0.5 + i * 1.25) * 4.5 + i * 0.5;
          bird.position.set(bx, 4.6 + Math.sin(a * 2 + i * 2) * 0.25 + i * 0.18, -7.5 - i * 0.5);
          for (const wing of bird.children) {
            const s = wing.userData.side as number;
            wing.rotation.z = s * (0.25 + Math.sin(t * 9 + i) * 0.45);
          }
        }
        beam.rotation.y = Math.sin(a) * 0.5;
        // 灯台の灯りの画面位置を実測する
        const probe = S.camera.clone();
        probe.position.copy(S.camera.position);
        probe.lookAt(S.target);
        probe.updateMatrixWorld();
        const v = lampWorld.clone().project(probe);
        screenX = (v.x * 0.5 + 0.5) * 100;
        screenY = (1 - (v.y * 0.5 + 0.5)) * 100;
      },
      hud(t, on) {
        return {
          tag: on ? "灯台を三分割の交点に置く" : "主役も地平線も画面中央",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `灯台の灯りの画面位置 横 ${fmt.num(screenX, 0)}% · 縦 ${fmt.num(screenY, 0)}%`,
          ],
        };
      },
      select: [lighthouse],
    };
  },
};
export default demo;
