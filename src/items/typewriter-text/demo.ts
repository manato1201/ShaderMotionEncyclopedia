
/* タイプライター。紙の画面に文字が1字ずつ打たれる。off は全文表示。 */
import * as THREE from "three";
import { TYPEWRITER_TOTAL, typedLines, typewriterState } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = {
  id: "typewriter-text", still: 3.0,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.3, 0) });
    const canvas = document.createElement("canvas");
    canvas.width = 1024; canvas.height = 640;
    const tex = S.track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const draw = (typed: number, caretOn: boolean, on: boolean) => {
      const g = canvas.getContext("2d"); if (!g) return;
      g.fillStyle = "#f2ead8"; g.fillRect(0, 0, 1024, 640);
      g.fillStyle = "#e3d7bd"; g.fillRect(0, 0, 1024, 64);
      g.fillStyle = "#8a7a5c"; g.font = "28px monospace";
      g.fillText("LETTER.TXT", 48, 42);
      g.font = "bold 54px monospace"; g.fillStyle = "#2b2b26";
      const lines = typedLines(typed);
      lines.forEach((line, i) => { g.fillText(line, 64, 190 + i * 110); });
      if (on && caretOn) {
        let rest = typed, li = 0;
        const full = typedLines(TYPEWRITER_TOTAL);
        while (li < full.length - 1 && rest > full[li]!.length) { rest -= full[li]!.length; li++; }
        g.fillStyle = "#c94f42";
        g.fillRect(64 + rest * 32.4, 190 + li * 110 - 44, 30, 54);
      }
      tex.needsUpdate = true;
    };
    draw(0, true, true);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.25),
      S.track(new THREE.MeshBasicMaterial({ map: tex })));
    paper.position.set(0, 1.72, -0.5); S.scene.add(paper);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.45, 0.08), S.mat.matte("graphite"));
    frame.position.set(0, 1.72, -0.56); frame.castShadow = true; S.scene.add(frame);
    const desk = S.props.block(3.6, 0.1, 1.3, S.mat.matte("#6b543c"));
    desk.position.set(0, 0.32, 0.15); S.scene.add(desk);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 12; c++) {
      const key = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.16), S.mat.ceramic(r === 1 ? "bone" : "stone"));
      key.position.set(-1.15 + c * 0.21, 0.45, 0.05 + r * 0.22); S.scene.add(key);
    }
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.24, 24), S.mat.ceramic("coral"));
    mug.position.set(1.5, 0.54, 0.3); mug.castShadow = true; S.scene.add(mug);
    S.camera.fov = 36; S.camera.position.set(1.4, 1.9, 4.6); S.target.set(0, 1.45, -0.3);
    let lastKey = "";
    return {
      update(t, on) {
        const s = typewriterState(t, on);
        const key = `${s.typed}|${s.caretOn}|${on}`;
        if (key !== lastKey) { lastKey = key; draw(s.typed, s.caretOn, on); }
      },
      hud(t, on) {
        const s = typewriterState(t, on);
        return { tag: on ? "1字ずつ打たれて現れる" : "全文が一度に表示される",
          lines: [`文字 ${s.typed} / ${TYPEWRITER_TOTAL} · ${s.line + 1}行目`, on ? "カーソル 2回/s 点滅" : "カーソルなし"] };
      },
      select: [paper],
    };
  },
};
export default demo;
