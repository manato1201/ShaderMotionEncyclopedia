/* 車輪の逆回転。加速する馬車の車輪が、フレーム標本化のせいで
   止まって見えたり逆回転して見えたりする。
   比較の off は「実際の回転方向そのまま滑らかに回る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { FPS, WAGON_LOOP, actualRpm, apparentRpm, wheelAngle } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "temporal-aliasing-wagon-wheel",
  still: 4.2,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -40, keyElevation: 44, keyIntensity: 2.2, env: 0.25, fogNear: 11, fogFar: 30, focus: new THREE.Vector3(0, 1.1, 0) });
    // 道と背景の柵・木(前進の手がかり)
    const road = S.props.block(14, 0.1, 3.0, S.mat.matte("#8a7a63"));
    road.position.set(0, -0.1, 0);
    road.receiveShadow = true;
    S.scene.add(road);
    const fencePosts: THREE.Mesh[] = [];
    for (let i = 0; i < 9; i++) {
      const post = S.props.block(0.1, 1.05, 0.1, S.mat.matte("#5d4a33"));
      post.position.set(-8 + i * 2, 0, -2.1);
      fencePosts.push(post);
      S.scene.add(post);
    }
    const fenceRail = S.props.block(17, 0.09, 0.06, S.mat.matte("#5d4a33"));
    fenceRail.position.set(0, 0.92, -2.1);
    S.scene.add(fenceRail);

    // 馬車: 荷台・幌・大きな車輪 2 つ
    const carriage = new THREE.Group();
    const bed = S.props.block(2.7, 0.5, 1.35, S.mat.ceramic("#8a5a3b"));
    bed.position.set(0, 1.05, 0);
    const canopy = new THREE.Mesh(
      new THREE.CylinderGeometry(0.78, 0.78, 2.1, 24, 1, false, 0, Math.PI),
      S.mat.ceramic("#e4dfd6"),
    );
    canopy.rotation.z = Math.PI / 2;
    canopy.rotation.y = Math.PI / 2;
    canopy.position.set(-0.15, 1.62, 0);
    canopy.castShadow = true;
    carriage.add(bed, canopy);
    const driver = S.props.figure("teal");
    driver.scale.setScalar(0.82);
    driver.position.set(1.12, 1.3, 0.25);
    driver.rotation.y = Math.PI / 2;
    carriage.add(driver);

    const buildWheel = (radius: number): THREE.Group => {
      const wheel = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.055, 14, 48), S.mat.ceramic("#6d4527"));
      rim.castShadow = true;
      wheel.add(rim);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.16, 20), S.mat.metal("graphite"));
      hub.rotation.x = Math.PI / 2;
      wheel.add(hub);
      for (let i = 0; i < 8; i++) {
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, radius * 2 - 0.08, 10), S.mat.ceramic("#a67c52"));
        spoke.rotation.z = (i / 8) * Math.PI;
        spoke.castShadow = true;
        wheel.add(spoke);
      }
      // 目印の赤いスポーク 1 本(実際の向きが追える)
      const marker = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), S.mat.glow("coral", 1.8));
      marker.position.set(0, radius - 0.02, 0.07);
      wheel.add(marker);
      return wheel;
    };
    const wheelBig = buildWheel(0.78);
    wheelBig.position.set(-0.85, 0.78, 0.72);
    const wheelBigFar = buildWheel(0.78);
    wheelBigFar.position.set(-0.85, 0.78, -0.72);
    const wheelSmall = buildWheel(0.5);
    wheelSmall.position.set(1.05, 0.5, 0.68);
    const wheelSmallFar = buildWheel(0.5);
    wheelSmallFar.position.set(1.05, 0.5, -0.68);
    carriage.add(wheelBig, wheelBigFar, wheelSmall, wheelSmallFar);
    carriage.position.set(-0.2, 0, 0);
    S.scene.add(carriage);

    S.camera.fov = 40;
    S.camera.position.set(0.4, 1.9, 6.8);
    S.target.set(-0.1, 1.15, 0);

    return {
      update(t, on) {
        const lt = ((t % WAGON_LOOP) + WAGON_LOOP) % WAGON_LOOP;
        // on では 24fps のコマで止めて見せる(標本化)。off は連続回転
        const shownT = on ? Math.floor(lt * FPS) / FPS : lt;
        const angle = -wheelAngle(shownT);
        wheelBig.rotation.z = angle;
        wheelBigFar.rotation.z = angle;
        wheelSmall.rotation.z = angle * (0.78 / 0.5);
        wheelSmallFar.rotation.z = angle * (0.78 / 0.5);
        // 背景が流れて前進を示す
        const flow = (wheelAngle(lt) * 0.78) % 2;
        fencePosts.forEach((post, i) => {
          post.position.x = -8 + i * 2 - flow;
        });
        carriage.position.y = Math.abs(Math.sin(lt * 7)) * 0.02;
      },
      hud(t, on) {
        const lt = ((t % WAGON_LOOP) + WAGON_LOOP) % WAGON_LOOP;
        const apparent = apparentRpm(lt);
        return {
          tag: on
            ? Math.abs(apparent) < 6 ? "止まって見える" : apparent < 0 ? "逆回転して見える" : "ゆっくり正転して見える"
            : "実際の回転方向そのまま",
          lines: [
            `t ${fmt.sec(lt)} / ${WAGON_LOOP}s`,
            `actual ${fmt.num(actualRpm(lt), 0)}rpm · apparent ${on ? fmt.num(apparent, 0) : fmt.num(actualRpm(lt), 0)}rpm`,
          ],
        };
      },
      select: [carriage],
    };
  },
};
export default demo;
