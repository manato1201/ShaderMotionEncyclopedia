/* 慣性スクロールとスナップ。写真カードのカルーセルを弾くと勢いで滑り、
   最後はカードの中心に吸着して止まる。
   比較の off は「離れた場所で中途半端に止まる」。 */
import * as THREE from "three";
import { paintPhoto, type PhotoKind } from "../../kit/flat-picture-redraw";
import { fmt } from "../../kit/hud";
import { canvas, pictureTexture } from "../../kit/scenery";
import { clamp, smoothstep } from "../../kit/math";
import { PITCH, SNAP_LOOP, scrollAt } from "./three";
import type { Demo } from "../../demos/types";

const LABELS: [string, PhotoKind][] = [
  ["海", "sea"], ["山", "valley-snow"], ["街", "night"], ["森", "valley-forest"],
  ["空", "sky"], ["砂漠", "dusk-rocks"], ["雪", "valley"], ["花", "valley-flowers"],
];

/** 写真カード: 実景の切り取りに白枠・題字の帯・つやを付けた1枚 */
function photoTexture(title: string, kind: PhotoKind): THREE.CanvasTexture {
  const [c, g] = canvas(512, 640);
  const photo = paintPhoto(kind, 512, 640);
  g.save();
  g.beginPath();
  g.roundRect(0, 0, 512, 640, 36);
  g.clip();
  g.drawImage(photo, 0, 0);
  // 下部の題字帯(写真の上に重なる半透明の帯)
  const band = g.createLinearGradient(0, 500, 0, 640);
  band.addColorStop(0, "rgba(10,14,20,0)");
  band.addColorStop(0.45, "rgba(10,14,20,0.55)");
  band.addColorStop(1, "rgba(10,14,20,0.82)");
  g.fillStyle = band;
  g.fillRect(0, 500, 512, 140);
  // つや(斜めの光)
  const gloss = g.createLinearGradient(0, 0, 512, 640);
  gloss.addColorStop(0, "rgba(255,255,255,0.20)");
  gloss.addColorStop(0.35, "rgba(255,255,255,0.03)");
  gloss.addColorStop(0.6, "rgba(255,255,255,0)");
  g.fillStyle = gloss;
  g.fillRect(0, 0, 512, 640);
  g.fillStyle = "#ffffff";
  g.font = "bold 72px sans-serif";
  g.fillText(title, 42, 592);
  g.restore();
  g.strokeStyle = "rgba(255,255,255,0.9)";
  g.lineWidth = 6;
  g.beginPath();
  g.roundRect(3, 3, 506, 634, 34);
  g.stroke();
  return pictureTexture(c);
}

const demo: Demo = {
  id: "momentum-snap-settling",
  still: 2.2,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.3, env: 0.18, focus: new THREE.Vector3(0, 1.7, 0) });
    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(11, 5), S.mat.matte("#22262e"));
    backdrop.position.set(0, 2.1, -1.4);
    S.scene.add(backdrop);
    // 中央の選択枠
    const frame = new THREE.Mesh(
      new THREE.RingGeometry(0.98, 1.03, 4),
      new THREE.MeshBasicMaterial({ color: "#ffb056", transparent: true, opacity: 0.9 }),
    );
    frame.rotation.z = Math.PI / 4;
    frame.scale.set(0.78, 1.02, 1);
    frame.position.set(0, 1.78, 0.38);
    S.scene.add(frame);

    const cards: THREE.Mesh[] = [];
    LABELS.forEach(([title, kind], i) => {
      const card = new THREE.Mesh(
        new THREE.PlaneGeometry(1.42, 1.78),
        new THREE.MeshBasicMaterial({ map: S.track(photoTexture(title, kind)), transparent: true }),
      );
      card.position.set(i * PITCH, 1.78, 0);
      cards.push(card);
      S.scene.add(card);
    });
    // 指の印(弾く瞬間に現れる)
    const finger = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), S.mat.ceramic("bone"));
    finger.scale.set(1, 1.25, 0.7);
    S.scene.add(finger);

    S.camera.fov = 38;
    S.camera.position.set(0, 1.95, 5.6);
    S.target.set(0, 1.72, 0);

    let state = scrollAt(0, true);
    let index = 0;
    return {
      update(t, on) {
        const lt = ((t % SNAP_LOOP) + SNAP_LOOP) % SNAP_LOOP;
        // 2 回弾く。2 回目は逆向きに戻す
        let offset = 0;
        if (lt < 3.4) {
          state = scrollAt(lt - 0.5, on);
          offset = state.offset;
        } else if (lt < 6.8) {
          const back = scrollAt(lt - 3.9, on);
          state = back;
          offset = scrollAt(99, on).offset - back.offset;
        } else {
          state = scrollAt(0, on);
          offset = scrollAt(99, on).offset * (1 - smoothstep(6.8, 7.7, lt));
        }
        index = Math.round(offset / PITCH);
        cards.forEach((card, i) => {
          card.position.x = i * PITCH - offset;
          const center = 1 - clamp(Math.abs(card.position.x) / 3.2);
          card.scale.setScalar(0.88 + center * 0.16);
          card.position.z = center * 0.18;
        });
        // 指は弾く直前にカードへ触れて離れる
        let fingerK = -1;
        for (const at of [0.5, 3.9]) {
          const u = lt - at;
          if (u > -0.45 && u < 0.25) fingerK = u;
        }
        finger.visible = fingerK > -1;
        if (finger.visible) finger.position.set(0.55 - (fingerK + 0.45) * 1.7, 1.55, 0.35);
      },
      hud(t, on) {
        const lt = ((t % SNAP_LOOP) + SNAP_LOOP) % SNAP_LOOP;
        return {
          tag: on ? "滑ってカードの中心に吸着" : "中途半端な位置で止まる",
          lines: [
            `t ${fmt.sec(lt)} / ${SNAP_LOOP}s`,
            `velocity ${fmt.num(Math.abs(state.velocity), 2)} · card ${index + 1}/${LABELS.length}${on && state.snapped ? " snapped" : ""}`,
          ],
        };
      },
      select: cards.slice(0, 3),
    };
  },
};
export default demo;
