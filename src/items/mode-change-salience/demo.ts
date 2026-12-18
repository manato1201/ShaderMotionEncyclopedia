/* 編集モードへの切替。写真アプリで編集に入ると、ツールバーが滑り込み、
   選択枠とハンドル、スライダーが現れて画面全体が変わる。
   off は小さな点の色だけが変わり、切り替わったことに気づきにくい。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, ease, lerp, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 8;

function photoTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 720;
  c.height = 480;
  const g = c.getContext("2d")!;
  const sky = g.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, "#7fb2d9");
  sky.addColorStop(1, "#f6e3c2");
  g.fillStyle = sky;
  g.fillRect(0, 0, 720, 480);
  g.fillStyle = "#ffb056";
  g.beginPath();
  g.arc(540, 120, 52, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#5d7268";
  g.beginPath();
  g.moveTo(0, 340);
  g.lineTo(210, 180);
  g.lineTo(420, 340);
  g.closePath();
  g.fill();
  g.fillStyle = "#46604f";
  g.beginPath();
  g.moveTo(260, 350);
  g.lineTo(500, 200);
  g.lineTo(720, 350);
  g.closePath();
  g.fill();
  g.fillStyle = "#3d5c4a";
  g.fillRect(0, 345, 720, 135);
  // 木と家
  g.fillStyle = "#4a3626";
  g.fillRect(128, 330, 16, 70);
  g.fillStyle = "#2e5e3a";
  g.beginPath();
  g.arc(136, 300, 58, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#f2ede2";
  g.fillRect(430, 350, 120, 80);
  g.fillStyle = "#a34a3c";
  g.beginPath();
  g.moveTo(415, 352);
  g.lineTo(490, 300);
  g.lineTo(565, 352);
  g.closePath();
  g.fill();
  g.fillStyle = "#5d4630";
  g.fillRect(472, 385, 36, 45);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const demo: Demo = {
  id: "mode-change-salience",
  still: 5.2,
  setup(S) {
    S.studio({
      keyAzimuth: -35, keyElevation: 44, fogNear: 14, fogFar: 36,
      focus: new THREE.Vector3(0, 1.9, 0),
    });
    const app = new THREE.Group();
    const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.15, 0.12), S.mat.matte("#22262c"));
    bodyMesh.castShadow = true;
    app.add(bodyMesh);
    const screenBg = new THREE.Mesh(
      new THREE.PlaneGeometry(4.3, 2.95),
      new THREE.MeshBasicMaterial({ color: "#2b3138", fog: false }),
    );
    screenBg.position.z = 0.065;
    app.add(screenBg);
    // 写真
    const photo = new THREE.Mesh(
      new THREE.PlaneGeometry(3.15, 2.1),
      new THREE.MeshBasicMaterial({ map: S.track(photoTexture()), fog: false }),
    );
    photo.position.set(-0.42, -0.12, 0.08);
    app.add(photo);
    // タイトルバー(編集モードで色が変わる)
    const titleMat = new THREE.MeshBasicMaterial({ color: "#3a424c", fog: false });
    S.track(titleMat);
    const titleBar = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 0.4), titleMat);
    titleBar.position.set(0, 1.28, 0.075);
    app.add(titleBar);
    for (let i = 0; i < 3; i++) {
      const dot = new THREE.Mesh(
        new THREE.CircleGeometry(0.055, 16),
        new THREE.MeshBasicMaterial({ color: ["#e06c60", "#e8c15a", "#6fbf73"][i]!, fog: false }),
      );
      dot.position.set(-1.95 + i * 0.2, 1.28, 0.085);
      app.add(dot);
    }
    // モード表示の小さな点(off ではこれだけが変わる)
    const modeDotMat = new THREE.MeshBasicMaterial({ color: "#8d939b", fog: false });
    S.track(modeDotMat);
    const modeDot = new THREE.Mesh(new THREE.CircleGeometry(0.06, 18), modeDotMat);
    modeDot.position.set(1.95, 1.28, 0.085);
    app.add(modeDot);
    // 編集ボタン(押すとモードが変わる)
    const editBtn = new THREE.Group();
    const btnBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.3, 0.04),
      new THREE.MeshBasicMaterial({ color: "#2e6fd8", fog: false }),
    );
    editBtn.add(btnBase);
    const pencil = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 10), new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }));
    pencil.rotation.z = -0.8;
    pencil.position.z = 0.04;
    editBtn.add(pencil);
    editBtn.position.set(1.62, 0.78, 0.1);
    app.add(editBtn);

    // 編集用ツールバー(右から滑り込む)
    const toolbar = new THREE.Group();
    const tbBg = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 2.35, 0.05),
      new THREE.MeshBasicMaterial({ color: "#39424e", fog: false }),
    );
    toolbar.add(tbBg);
    const toolCols = ["#ffb056", "#3fd8c7", "#ff6f61", "#9a8cff", "#a3d97e"];
    for (let i = 0; i < 5; i++) {
      const btn = new THREE.Mesh(
        new THREE.BoxGeometry(0.52, 0.32, 0.04),
        new THREE.MeshBasicMaterial({ color: toolCols[i]!, fog: false }),
      );
      btn.position.set(0, 0.88 - i * 0.44, 0.045);
      toolbar.add(btn);
      const icon = new THREE.Mesh(
        new THREE.CircleGeometry(0.075, 18),
        new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }),
      );
      icon.position.set(0, 0.88 - i * 0.44, 0.07);
      toolbar.add(icon);
    }
    toolbar.position.set(2.6, -0.12, 0.1);
    app.add(toolbar);

    // 選択枠とハンドル(家の周り)
    const selection = new THREE.Group();
    const selMat = new THREE.MeshBasicMaterial({ color: "#ffd166", fog: false });
    S.track(selMat);
    const selW = 1.15;
    const selH = 0.95;
    for (const [w, h, x, y] of [
      [selW, 0.035, 0, selH / 2], [selW, 0.035, 0, -selH / 2],
      [0.035, selH, -selW / 2, 0], [0.035, selH, selW / 2, 0],
    ] as const) {
      const edgeMesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), selMat);
      edgeMesh.position.set(x, y, 0);
      selection.add(edgeMesh);
    }
    const handles: THREE.Mesh[] = [];
    for (const [x, y] of [[-selW / 2, -selH / 2], [selW / 2, -selH / 2], [-selW / 2, selH / 2], [selW / 2, selH / 2], [0, selH / 2], [0, -selH / 2]] as const) {
      const handle = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.11, 0.04),
        new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }),
      );
      handle.position.set(x, y, 0.01);
      handles.push(handle);
      selection.add(handle);
    }
    selection.position.set(0.28, -0.42, 0.11);
    app.add(selection);

    // 下部のスライダー群
    const sliders = new THREE.Group();
    const sliderKnobs: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const track = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.045, 0.03),
        new THREE.MeshBasicMaterial({ color: "#5a616b", fog: false }),
      );
      track.position.set(0, -i * 0.21, 0);
      sliders.add(track);
      const knob = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 18, 12),
        new THREE.MeshBasicMaterial({ color: "#ffd166", fog: false }),
      );
      knob.position.set(-0.6 + i * 0.55, -i * 0.21, 0.04);
      sliderKnobs.push(knob);
      sliders.add(knob);
      const label = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.09, 0.02),
        new THREE.MeshBasicMaterial({ color: "#aab3bd", fog: false }),
      );
      label.position.set(-1.62, -i * 0.21, 0);
      sliders.add(label);
    }
    sliders.position.set(-0.35, -1.62, 0.1);
    app.add(sliders);

    app.position.set(0, 2.05, 0);
    app.rotation.y = -0.1;
    S.scene.add(app);
    const stand = S.props.pedestal(1.0, 0.34, "amber");
    stand.position.set(0, 0, -0.2);
    S.scene.add(stand);

    S.camera.fov = 38;
    S.camera.position.set(0.7, 2.5, 5.9);
    S.target.set(0, 1.95, 0);

    let modeLabel = "閲覧モード";
    let changed = 0;
    return {
      update(t, on) {
        const local = ((t % LOOP) + LOOP) % LOOP;
        // 閲覧(0–3)→編集へ(3–3.8)→編集(3.8–6.6)→戻る(6.6–7.4)
        const enter = smoothstep(3.0, 3.8, local);
        const exit = smoothstep(6.6, 7.4, local);
        const editAmt = clamp(enter - exit);
        const editing = editAmt > 0.5;
        modeLabel = editing ? "編集モード" : "閲覧モード";
        // ボタンの押し込み
        const press = Math.sin(clamp((local - 2.85) / 0.3) * Math.PI) * (local >= 2.85 && local < 3.15 ? 1 : 0)
          + Math.sin(clamp((local - 6.45) / 0.3) * Math.PI) * (local >= 6.45 && local < 6.75 ? 1 : 0);
        editBtn.scale.setScalar(1 - press * 0.12);

        if (on) {
          // 画面全体が変わる: ツールバー・選択枠・スライダー・タイトル色・写真の縮小
          const slide = ease.outCubic(editAmt);
          toolbar.position.x = lerp(2.6, 1.72, slide);
          toolbar.visible = editAmt > 0.02;
          selection.visible = editAmt > 0.35;
          const selScale = 0.7 + 0.3 * ease.outBack(clamp((editAmt - 0.35) / 0.65));
          selection.scale.setScalar(Math.max(0.01, selScale));
          sliders.position.y = lerp(-1.85, -1.28, slide);
          sliders.visible = editAmt > 0.02;
          photo.scale.setScalar(lerp(1, 0.88, slide));
          photo.position.x = lerp(-0.42, -0.62, slide);
          photo.position.y = lerp(-0.12, 0.02, slide);
          titleMat.color.set(editing ? "#7a4e1e" : "#3a424c");
          changed = (toolbar.visible ? 5 : 0) + (selection.visible ? 6 : 0) + (sliders.visible ? 3 : 0) + (editing ? 2 : 0);
        } else {
          toolbar.visible = false;
          selection.visible = false;
          sliders.visible = false;
          photo.scale.setScalar(1);
          photo.position.set(-0.42, -0.12, 0.08);
          titleMat.color.set("#3a424c");
          changed = editing ? 1 : 0;
        }
        modeDotMat.color.set(editing ? "#ffd166" : "#8d939b");
        // スライダーのつまみが編集の間わずかに動く
        for (let i = 0; i < sliderKnobs.length; i++) {
          sliderKnobs[i]!.position.x = -0.6 + i * 0.55 + Math.sin(t * 1.4 + i * 2.1) * 0.16 * editAmt;
        }
      },
      hud(t, on) {
        return {
          tag: on ? "画面全体が変わって編集モードが分かる" : "小さな点だけ変わる(気づきにくい)",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `${modeLabel} · 変わった要素 ${changed} 個`,
          ],
        };
      },
      select: [app],
    };
  },
};
export default demo;
