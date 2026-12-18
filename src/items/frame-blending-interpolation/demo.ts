/* フレームブレンド。速く跳ねるボールが 8fps のコマ送りで進み、
   on では前後のコマが重なって二重像のまま滑らかに見える。
   比較の off は「段差のあるコマ送り」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase } from "../../kit/math";
import { BLEND_LOOP, SOURCE_FPS, frameBlend, frameTime } from "./three";
import type { Demo } from "../../demos/types";

/** ボールの軌道。左右へ往復しながら跳ねる */
function ballPos(t: number, out: THREE.Vector3): THREE.Vector3 {
  const u = phase(t, BLEND_LOOP);
  const x = Math.sin(u * Math.PI * 2) * 2.5;
  const y = 0.42 + Math.abs(Math.sin(u * Math.PI * 6)) * 1.5;
  return out.set(x, y, 0);
}

const demo: Demo = {
  id: "frame-blending-interpolation",
  still: 2.62,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.2, 0), shadowExtent: 6 });
    // 床の目盛りと背後の壁(コマの段差が読みやすい)
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 3.6), S.mat.matte("graphite"));
    wall.position.set(0, 1.8, -1.6);
    wall.receiveShadow = true;
    S.scene.add(wall);
    for (let i = -4; i <= 4; i++) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 3.6), S.mat.matte("stone"));
      stripe.position.set(i, 1.8, -1.58);
      S.scene.add(stripe);
    }
    const ballGeo = new THREE.SphereGeometry(0.42, 44, 30);
    const mkBall = (opacity: number) => {
      const mat = new THREE.MeshPhysicalMaterial({
        color: "#ff6f61", roughness: 0.35, clearcoat: 0.5,
        transparent: true, opacity, depthWrite: opacity >= 1,
      });
      const m = new THREE.Mesh(ballGeo, mat);
      m.castShadow = opacity >= 1;
      S.scene.add(m);
      return m;
    };
    // 本体と、前後のコマの残像 2 つ
    const main = mkBall(1);
    const ghostPrev = mkBall(0.45);
    const ghostNext = mkBall(0.45);
    // 白い帯(回転と位置が読みやすい)
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 12, 48), S.mat.ceramic("bone"));
    main.add(band);

    S.camera.fov = 40;
    S.camera.position.set(0, 1.9, 6.4);
    S.target.set(0, 1.25, 0);

    const tmp = new THREE.Vector3();
    let blend = 0;
    return {
      update(t, on) {
        const lt = phase(t, BLEND_LOOP) * BLEND_LOOP;
        blend = frameBlend(lt);
        const ft = frameTime(lt);
        if (!on) {
          // コマ送り: コマ境界の位置で止まり、次コマで跳ぶ
          ballPos(ft, tmp);
          main.position.copy(tmp);
          ghostPrev.visible = ghostNext.visible = false;
          (main.material as THREE.MeshPhysicalMaterial).opacity = 1;
        } else {
          // 前後のコマを重みで重ねる。本体は平均位置で薄く、二重像が残る
          ballPos(ft, tmp);
          ghostPrev.position.copy(tmp);
          ballPos(ft + 1 / SOURCE_FPS, tmp);
          ghostNext.position.copy(tmp);
          main.position.lerpVectors(ghostPrev.position, ghostNext.position, blend);
          ghostPrev.visible = ghostNext.visible = true;
          (ghostPrev.material as THREE.MeshPhysicalMaterial).opacity = 0.5 * (1 - blend) + 0.12;
          (ghostNext.material as THREE.MeshPhysicalMaterial).opacity = 0.5 * blend + 0.12;
          (main.material as THREE.MeshPhysicalMaterial).opacity = 0.55;
        }
        main.rotation.z = -main.position.x * 1.4;
      },
      hud(t, on) {
        const lt = phase(t, BLEND_LOOP) * BLEND_LOOP;
        return {
          tag: on ? "二重像で滑らかに見える" : "段差のあるコマ送り",
          lines: [
            `t ${fmt.sec(lt)} / ${BLEND_LOOP}s`,
            `source ${SOURCE_FPS}fps · blend ${on ? fmt.num(blend, 2) : "0.00"}`,
          ],
        };
      },
      select: [main],
    };
  },
};
export default demo;
