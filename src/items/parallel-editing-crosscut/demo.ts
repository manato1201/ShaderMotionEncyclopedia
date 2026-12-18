/* 並行編集。駅へ近づく列車(A)と、駅へ走る人物(B)を交互にカットし、
   両方が同時に進んで合流する。比較の off は「A の後で B を順番に見せる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { CROSSCUT_LOOP, shotAt, storyProgress } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "parallel-editing-crosscut",
  still: 3.4,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -45, keyElevation: 42, keyIntensity: 2.0, env: 0.2, fogNear: 11, fogFar: 32, focus: new THREE.Vector3(0, 1.2, 0) });

    // --- 場面 A: 線路と列車(左半分)。2場面を並べ、カット中の側だけ明るくする ---
    const setA = new THREE.Group();
    setA.position.x = -3.85;
    setA.scale.setScalar(0.66);
    const railMat = S.mat.metal("stone");
    for (const z of [-0.42, 0.42]) {
      const rail = S.props.block(13, 0.09, 0.09, railMat);
      rail.position.set(0, 0.16, z);
      setA.add(rail);
    }
    for (let i = 0; i < 16; i++) {
      const tie = S.props.block(0.34, 0.1, 1.5, S.mat.matte("#4a3826"));
      tie.position.set(-6 + i * 0.8, 0.02, 0);
      setA.add(tie);
    }
    // 駅のホームと標識
    const platform = S.props.block(4.4, 0.55, 1.7, S.mat.matte("stone"));
    platform.position.set(3.4, 0, -1.9);
    const signPost = S.props.block(0.09, 2.3, 0.09, S.mat.metal("graphite"));
    signPost.position.set(3.4, 0.55, -1.9);
    const sign = S.props.block(1.5, 0.5, 0.08, S.mat.plastic("teal"));
    sign.position.set(3.4, 2.45, -1.9);
    setA.add(platform, signPost, sign);
    // 列車
    const train = new THREE.Group();
    const carBody = S.props.block(4.6, 1.5, 1.5, S.mat.plastic("teal"));
    carBody.position.y = 0.75;
    const carRoof = S.props.block(4.7, 0.22, 1.6, S.mat.plastic("graphite"));
    carRoof.position.y = 2.25;
    train.add(carBody, carRoof);
    for (let i = 0; i < 6; i++) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.62), S.mat.glow("amber", 1.5));
      win.position.set(-1.9 + i * 0.76, 1.62, 0.76);
      train.add(win);
    }
    const headlamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), S.mat.glow("#fff2cc", 3.4));
    headlamp.position.set(2.34, 1.15, 0);
    train.add(headlamp);
    const bogieGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.14, 20);
    bogieGeo.rotateX(Math.PI / 2);
    for (const x of [-1.7, -1.15, 1.15, 1.7]) {
      for (const z of [-0.42, 0.42]) {
        const wheel = new THREE.Mesh(bogieGeo, S.mat.rubber());
        wheel.position.set(x, 0.24, z);
        train.add(wheel);
      }
    }
    train.position.set(-4.5, 0.02, 0);
    setA.add(train);
    S.scene.add(setA);

    // --- 場面 B: 坂道を走る人物(右半分) ---
    const setB = new THREE.Group();
    setB.position.x = 3.85;
    setB.scale.set(-0.66, 0.66, 0.66); // 鏡像にして、走る向きも駅の入口も中央へ向ける
    const road = S.props.block(13, 0.12, 2.6, S.mat.matte("graphite"));
    road.position.set(0, -0.12, 0);
    setB.add(road);
    for (let i = 0; i < 8; i++) {
      const dash = S.props.block(0.7, 0.03, 0.14, S.mat.matte("bone"));
      dash.position.set(-5.6 + i * 1.6, 0.0, 0);
      setB.add(dash);
    }
    // 家並みと街灯
    for (const [x, h, c] of [[-4.2, 2.6, "#8a6d5a"], [-1.8, 3.3, "#6d7f8a"], [0.8, 2.4, "#978a6d"], [3.2, 3.0, "#7a8a6d"]] as const) {
      const house = S.props.block(1.9, h, 1.6, S.mat.matte(c));
      house.position.set(x, 0, -2.1);
      setB.add(house);
    }
    // 駅の入口(合流点)
    const gate = S.props.block(1.7, 2.7, 0.35, S.mat.plastic("teal"));
    gate.position.set(4.6, 0, -1.4);
    const gateSign = S.props.block(1.9, 0.5, 0.1, S.mat.plastic("amber"));
    gateSign.position.set(4.6, 2.75, -1.4);
    setB.add(gate, gateSign);
    const runner = S.props.figure("coral");
    runner.scale.setScalar(1.05);
    runner.rotation.y = Math.PI / 2;
    setB.add(runner);
    S.scene.add(setB);

    // 中央の仕切りと、カット外の場面を落とす暗幕(編集の切り替えを明暗で示す)
    const divider = S.props.block(0.14, 3.6, 0.3, S.mat.matte("ink"));
    divider.position.set(0, 0, -0.6);
    S.scene.add(divider);
    const dimMat = () => new THREE.MeshBasicMaterial({ color: "#05070a", transparent: true, opacity: 0, depthWrite: false });
    const dimA = new THREE.Mesh(new THREE.PlaneGeometry(7.7, 4.0), dimMat());
    dimA.position.set(-3.85, 1.7, 2.4);
    dimA.renderOrder = 5;
    const dimB = new THREE.Mesh(new THREE.PlaneGeometry(7.7, 4.0), dimMat());
    dimB.position.set(3.85, 1.7, 2.4);
    dimB.renderOrder = 5;
    S.scene.add(dimA, dimB);

    S.camera.fov = 42;
    S.camera.position.set(0, 2.2, 9.0);
    S.target.set(0, 1.25, 0);

    let shot: "A" | "B" = "A";
    let progress = 0;
    return {
      update(t, on) {
        const lt = ((t % CROSSCUT_LOOP) + CROSSCUT_LOOP) % CROSSCUT_LOOP;
        shot = shotAt(lt, on);
        // off では B は後半に初めて進む(同時進行に見えない)
        const storyT = on ? lt : shot === "A" ? lt * 1.72 : (lt - CROSSCUT_LOOP / 2) * 1.72;
        progress = storyProgress(storyT);
        const easeP = 1 - Math.pow(1 - progress, 1.6);
        train.position.x = -4.6 + easeP * 6.4;
        // 走る人物: 前傾と上下動、脚の振りは体の傾きで表す
        runner.position.set(-4.4 + easeP * 8.6, Math.abs(Math.sin(lt * 9)) * 0.09, 0.35);
        runner.rotation.z = -0.16 - Math.sin(lt * 9) * 0.05;
        // カット中の場面だけ明るく、もう一方は暗く落とす(両方とも進み続ける)
        (dimA.material as THREE.MeshBasicMaterial).opacity = shot === "A" ? 0 : 0.52;
        (dimB.material as THREE.MeshBasicMaterial).opacity = shot === "B" ? 0 : 0.52;
      },
      hud(t, on) {
        const lt = ((t % CROSSCUT_LOOP) + CROSSCUT_LOOP) % CROSSCUT_LOOP;
        return {
          tag: on ? `場面 ${shot}: 同時に進む` : `場面 ${shot}: 順番に見せる`,
          lines: [
            `t ${fmt.sec(lt)} / ${CROSSCUT_LOOP}s`,
            `story ${fmt.pct(progress)} to rendezvous`,
          ],
        };
      },
      select: [train],
    };
  },
};
export default demo;
