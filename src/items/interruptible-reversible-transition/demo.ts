/* 割り込み可能で可逆な遷移。メニューのドロワーが開く途中で何度も反転し、
   現在位置から滑らかに戻る。比較の off は「終わるまで操作を受け付けない」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { REVERSIBLE_LOOP, cardTexture, drawerProgress } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "interruptible-reversible-transition",
  still: 1.9,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.4, env: 0.2, focus: new THREE.Vector3(0, 1.7, 0) });
    const phone = S.props.block(2.1, 3.5, 0.12, S.mat.plastic("ink"));
    phone.position.set(0, 0.05, -0.1);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 3.3), S.mat.matte("#e9e4d8"));
    screen.position.set(0, 1.8, -0.02);
    S.scene.add(phone, screen);
    // 背後のコンテンツカード
    const contents: [string, string][] = [["今日の予定", "#3fd8c7"], ["写真", "#ffb056"], ["メモ", "#9a8cff"]];
    contents.forEach(([title, accent], i) => {
      const card = new THREE.Mesh(
        new THREE.PlaneGeometry(1.66, 0.52),
        new THREE.MeshBasicMaterial({ map: S.track(cardTexture(title, accent)) }),
      );
      card.position.set(0.08, 2.75 - i * 0.78, 0.0);
      S.scene.add(card);
    });
    // ドロワー(左から出るメニュー)
    const drawer = new THREE.Group();
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 3.3), S.mat.plastic("#2b3038"));
    panel.position.set(0, 0, 0.02);
    drawer.add(panel);
    const items: [string, string][] = [["ホーム", "#3fd8c7"], ["検索", "#ffb056"], ["設定", "#ff6f61"], ["プロフィール", "#9a8cff"]];
    items.forEach(([title, accent], i) => {
      const item = new THREE.Mesh(
        new THREE.PlaneGeometry(1.18, 0.37),
        new THREE.MeshBasicMaterial({ map: S.track(cardTexture(title, accent)) }),
      );
      item.position.set(0, 1.15 - i * 0.62, 0.04);
      drawer.add(item);
    });
    drawer.position.set(-1.65, 1.8, 0.03);
    S.scene.add(drawer);
    // 暗幕(ドロワーの開き具合で濃くなる)
    const scrim = new THREE.Mesh(
      new THREE.PlaneGeometry(1.92, 3.3),
      new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0, depthWrite: false }),
    );
    scrim.position.set(0, 1.8, 0.015);
    S.scene.add(scrim);
    // タップの印(操作の瞬間に光る輪)
    const tapMark = new THREE.Mesh(
      new THREE.RingGeometry(0.13, 0.17, 36),
      new THREE.MeshBasicMaterial({ color: "#ffb056", transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
    );
    tapMark.position.set(-0.78, 3.22, 0.08);
    S.scene.add(tapMark);
    const burger = S.props.block(0.3, 0.22, 0.04, S.mat.plastic("teal"));
    burger.position.set(-0.78, 3.11, 0.02);
    S.scene.add(burger);

    S.camera.fov = 36;
    S.camera.position.set(0.5, 2.05, 5.5);
    S.target.set(0, 1.8, 0);

    let state = drawerProgress(0, true);
    return {
      update(t, on) {
        const lt = ((t % REVERSIBLE_LOOP) + REVERSIBLE_LOOP) % REVERSIBLE_LOOP;
        state = drawerProgress(lt, on);
        drawer.position.x = -1.65 + state.value * 1.38;
        (scrim.material as THREE.MeshBasicMaterial).opacity = state.value * 0.42;
        // タップの瞬間に輪が広がる
        let tapK = 1;
        for (const tap of [0.6, 1.5, 2.3, 4.4]) {
          const u = lt - tap;
          if (u >= 0 && u < 0.45) tapK = u / 0.45;
        }
        tapMark.scale.setScalar(0.6 + tapK * 1.5);
        (tapMark.material as THREE.MeshBasicMaterial).opacity = tapK < 1 ? (1 - tapK) * 0.9 : 0;
      },
      hud(t, on) {
        const lt = ((t % REVERSIBLE_LOOP) + REVERSIBLE_LOOP) % REVERSIBLE_LOOP;
        return {
          tag: on ? "途中から現在位置で反転" : "終わるまで受け付けない",
          lines: [
            `t ${fmt.sec(lt)} / ${REVERSIBLE_LOOP}s`,
            `open ${fmt.pct(state.value)} · target ${state.target === 1 ? "open" : "closed"}`,
          ],
        };
      },
      select: [phone],
    };
  },
};
export default demo;
