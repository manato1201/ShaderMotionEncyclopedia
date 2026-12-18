/* パララックススクロール。描き込んだ山・森・柵の絵の層が速さを変えて流れる。比較の off は「全ての層が同じ速さ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { LAYERS, LOOP, offsetAt, speedOf, type LayerId } from "./three";
import { paintScrollGround, paintScrollLayer, paintSkyBackdrop } from "../../kit/layers";
import { pictureTexture } from "../../kit/scenery";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "parallax-scrolling",
  still: 2.0,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -30, keyElevation: 52, focus: new THREE.Vector3(0, 1.0, -1) });
    // 空の板
    const picture = (map: THREE.CanvasTexture, w: number, h: number, y: number, z: number, transparent: boolean) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ map: S.track(map), fog: false, transparent, depthWrite: !transparent }),
      );
      m.position.set(0, y, z);
      S.scene.add(m);
      return m;
    };
    picture(pictureTexture(paintSkyBackdrop()), 16.8, 6, 2.7, -4.6, false);
    const scrolls: { map: THREE.Texture; layer: LayerId; period: number }[] = [];
    const scrolling = (layer: LayerId, map: THREE.CanvasTexture, width: number, period: number) => {
      map.wrapS = THREE.RepeatWrapping;
      map.repeat.x = width / period;
      scrolls.push({ map, layer, period });
      return map;
    };
    // 遠: 山 / 中: 森 / 近: 柵と花
    const WIDTH = 19.2;
    picture(scrolling("far", pictureTexture(paintScrollLayer("far")), WIDTH, LAYERS.far.period), WIDTH, 2.6, 1.75, -3.4, true);
    picture(scrolling("mid", pictureTexture(paintScrollLayer("mid")), WIDTH, LAYERS.mid.period), WIDTH, 2.0, 1.0, -1.9, true);
    picture(scrolling("near", pictureTexture(paintScrollLayer("near")), WIDTH, LAYERS.near.period), WIDTH, 0.85, 0.42, 0.55, true);
    // 地面(道)は近の層の速さで流れる
    const groundMap = pictureTexture(paintScrollGround());
    scrolling("near", groundMap, WIDTH, 2.4);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(WIDTH, 6),
      new THREE.MeshStandardMaterial({ map: S.track(groundMap), color: "#8c8c8c", roughness: 1 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, 0.004, -0.4);
    ground.receiveShadow = true;
    S.scene.add(ground);
    // 中央で走る人(基準点)
    const runner = S.props.figure("bone");
    runner.rotation.y = Math.PI / 2;
    runner.position.set(0, 0, -0.5);
    S.scene.add(runner, S.props.mark(0.5, "teal").translateZ(-0.5));
    S.camera.fov = 36;
    S.camera.position.set(0, 1.8, 5.4);
    S.target.set(0, 1.05, -1.2);
    return {
      update(t, on) {
        for (const s of scrolls) s.map.offset.x = offsetAt(s.layer, t, on) / s.period;
        runner.position.y = Math.abs(Math.sin((t / LOOP) * TAU * 8)) * 0.09;
        runner.rotation.z = 0.06 * Math.sin((t / LOOP) * TAU * 8);
      },
      hud(_t, on) {
        return {
          tag: on ? "遠い層は遅く、近い層は速く" : "全ての層が同じ速さ",
          lines: [
            `速さ 遠 ${fmt.num(speedOf("far", on))} / 中 ${fmt.num(speedOf("mid", on))} / 近 ${fmt.num(speedOf("near", on))} /s`,
            `loop ${LOOP}s · 継ぎ目なし`,
          ],
        };
      },
      select: [runner],
    };
  },
};
export default demo;
