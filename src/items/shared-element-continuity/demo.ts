/* 共通要素遷移。一覧の写真カードが、そのまま詳細画面の大きな写真へ
   移動・拡大する(on)。off は消えて別の場所に現れる。 */
import * as THREE from "three";
import { photoTexture, type PhotoKind } from "../../kit/flat-picture-redraw";
import { fmt } from "../../kit/hud";
import { clamp, ease, lerp, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 4;

const demo: Demo = {
  id: "shared-element-continuity",
  still: 1.35,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -30,
      keyElevation: 45,
      keyIntensity: 2.0,
      env: 0.4,
      focus: new THREE.Vector3(0, 1.9, 0),
    });

    // スマートフォン状の画面板
    const phone = new THREE.Group();
    phone.position.set(0, 1.95, 0);
    S.scene.add(phone);
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 4.4, 0.14),
      S.track(new THREE.MeshStandardMaterial({ color: "#1e2229", roughness: 0.4, metalness: 0.4 })),
    );
    body.castShadow = true;
    phone.add(body);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(2.28, 4.16),
      S.track(new THREE.MeshStandardMaterial({ color: "#f2f4f7", roughness: 0.6 })),
    );
    screen.position.z = 0.075;
    phone.add(screen);

    const lineMat = S.track(new THREE.MeshStandardMaterial({ color: "#c3cad4", roughness: 0.8 }));
    const darkLineMat = S.track(new THREE.MeshStandardMaterial({ color: "#5d6875", roughness: 0.8 }));
    const addLine = (
      parent: THREE.Group, w: number, x: number, y: number, dark = false,
    ) => {
      const line = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, 0.02), dark ? darkLineMat : lineMat);
      line.position.set(x, y, 0.09);
      parent.add(line);
      return line;
    };

    // 一覧画面: カードが縦に並ぶ
    const listUI = new THREE.Group();
    phone.add(listUI);
    addLine(listUI, 1.1, -0.45, 1.82, true); // 見出し
    const thumbKinds: PhotoKind[] = ["sea", "dusk", "night"];
    const listRows: THREE.Group[] = [];
    for (let i = 0; i < 3; i++) {
      const row = new THREE.Group();
      const y = 1.05 - i * 1.25;
      row.position.y = y;
      const card = new THREE.Mesh(
        new THREE.BoxGeometry(2.02, 1.08, 0.03),
        S.track(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.7 })),
      );
      card.position.z = 0.085;
      row.add(card);
      // サムネイル(主役は真ん中の行。別途動くカードが重なる)
      if (i !== 1) {
        const thumb = new THREE.Mesh(
          new THREE.PlaneGeometry(0.78, 0.84),
          S.track(new THREE.MeshBasicMaterial({ map: S.track(photoTexture(thumbKinds[i]!, 312, 336)) })),
        );
        thumb.position.set(-0.55, 0, 0.1);
        row.add(thumb);
      }
      addLine(row, 0.85, 0.42, 0.24, true);
      addLine(row, 0.65, 0.32, -0.02);
      addLine(row, 0.5, 0.25, -0.26);
      listUI.add(row);
      listRows.push(row);
    }

    // 詳細画面: 大きな写真+本文
    const detailUI = new THREE.Group();
    phone.add(detailUI);
    addLine(detailUI, 0.5, -0.8, 1.82, true); // 戻る
    addLine(detailUI, 1.5, -0.2, -0.55, true); // 題名
    for (let i = 0; i < 5; i++) addLine(detailUI, 1.9 - (i % 3) * 0.35, -0.05, -0.95 - i * 0.24);
    const button = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.42, 0.04),
      S.track(new THREE.MeshStandardMaterial({ color: "#2e7d6b", roughness: 0.5 })),
    );
    button.position.set(0, -1.78, 0.1);
    detailUI.add(button);

    // 主役の写真カード: 夕焼けの湖の写真。位置と大きさが遷移する
    const photo = new THREE.Group();
    const photoBase = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 0.04),
      S.track(new THREE.MeshStandardMaterial({ color: "#f6f2e8", roughness: 0.55 })),
    );
    photo.add(photoBase);
    const photoFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.94, 0.94),
      S.track(new THREE.MeshBasicMaterial({ map: S.track(photoTexture("dusk", 752, 752)) })),
    );
    photoFace.position.z = 0.025;
    photo.add(photoFace);
    phone.add(photo);

    // 机の上の小物(実景の手がかり)
    const desk = S.props.block(5.4, 0.16, 2.4, S.mat.ceramic("#8a6a4e"));
    desk.position.set(0, -0.28, 0.4);
    S.scene.add(desk);
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.42, 20), S.mat.ceramic("coral"));
    mug.position.set(2.1, 0.02, 0.9);
    mug.castShadow = true;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.032, 10, 24), S.mat.ceramic("coral"));
    handle.position.set(2.36, 0.02, 0.9);
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.035, 28), S.mat.ceramic("bone"));
    saucer.position.set(2.1, -0.18, 0.9);
    const deskBook = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.07, 0.6), S.mat.ceramic("#3c6e8f"));
    deskBook.position.set(-2.0, -0.16, 0.75);
    deskBook.rotation.y = 0.35;
    deskBook.castShadow = true;
    const deskBook2 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.06, 0.52), S.mat.ceramic("#c96a4a"));
    deskBook2.position.set(-1.98, -0.095, 0.76);
    deskBook2.rotation.y = 0.18;
    S.scene.add(mug, handle, saucer, deskBook, deskBook2);

    S.camera.fov = 38;
    S.camera.position.set(0.7, 2.4, 7.7);
    S.target.set(0, 1.95, 0);

    // 遷移: 前半で一覧→詳細、後半で詳細→一覧(往復でループ一致)
    const state = (t: number) => {
      const u = ((t % LOOP) + LOOP) % LOOP / LOOP;
      const forward = smoothstep(0.12, 0.42, u);
      const back = smoothstep(0.62, 0.92, u);
      return clamp(forward - back, 0, 1);
    };
    // 一覧での位置/大きさ → 詳細での位置/大きさ
    const fromPos = new THREE.Vector3(-0.55, -0.2, 0.12);
    const toPos = new THREE.Vector3(0, 0.95, 0.12);
    const fromScale = new THREE.Vector3(0.78, 0.84, 1);
    const toScale = new THREE.Vector3(2.02, 1.55, 1);

    return {
      update(t, on) {
        const k = state(t);
        const e = ease.inOutCubic(k);
        if (on) {
          // 同じカードが移動・拡大し続ける
          photo.visible = true;
          photo.position.lerpVectors(fromPos, toPos, e);
          photo.scale.set(
            lerp(fromScale.x, toScale.x, e),
            lerp(fromScale.y, toScale.y, e),
            1,
          );
        } else {
          // 消えて、別の場所に現れる
          const inDetail = k > 0.5;
          photo.visible = k < 0.42 || k > 0.58;
          photo.position.copy(inDetail ? toPos : fromPos);
          photo.scale.copy(inDetail ? toScale : fromScale);
        }
        // 周りの UI はフェードではなく位置で入れ替わる(近似: 表示切替+スライド)
        listUI.visible = k < 0.55;
        detailUI.visible = k > 0.45;
        listUI.position.y = e * 0.5;
        detailUI.position.y = (1 - e) * -0.35;
        phone.rotation.y = Math.sin((t / LOOP) * Math.PI * 2) * 0.06;
      },
      hud(t, on) {
        const k = state(t);
        const w = lerp(fromScale.x, toScale.x, ease.inOutCubic(k));
        return {
          tag: on ? "同じ写真が移動して大きくなる" : "消えて別の場所に現れる",
          lines: [
            `遷移 ${fmt.pct(k)} · 写真の幅 ${fmt.num(on ? w : k > 0.5 ? toScale.x : fromScale.x)}`,
            `画面 ${k < 0.5 ? "一覧" : "詳細"} · t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [photo],
    };
  },
};
export default demo;
