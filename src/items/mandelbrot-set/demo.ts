import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase, pingpong, smoothstep } from "../../kit/math";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = { id: "mandelbrot-set", still: 4.0, setup(S) {
  const studio = S.studio({ floor: "plain", keyIntensity: 1.3, fogNear: 9, fogFar: 22, focus: new THREE.Vector3(0,1.4,0) });
  const mat = studio.bind(createMaterial());
  const frame = S.props.block(3.3, 2.35, 0.10, S.mat.matte("graphite"));
  frame.position.set(0, 0.35, -0.06); S.scene.add(frame);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.05, 2.1), mat);
  screen.position.set(0, 1.52, 0.0); S.scene.add(screen);
  for (const s of [-1, 1]) { const leg = S.props.block(0.09, 0.4, 0.3, S.mat.metal("graphite"));
    leg.position.set(s * 1.2, 0, 0); S.scene.add(leg); }
  const desk = S.props.block(2.6, 0.08, 0.7, S.mat.matte("#4a4038"));
  desk.position.set(0, 0.32, 1.15); S.scene.add(desk);
  const kb = S.props.block(1.1, 0.04, 0.36, S.mat.plastic("stone"));
  kb.position.set(-0.3, 0.40, 1.15); S.scene.add(kb);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.18, 20), S.mat.ceramic("coral"));
  mug.position.set(0.85, 0.49, 1.1); mug.castShadow = true; S.scene.add(mug);
  S.camera.fov = 38; S.camera.position.set(0.4, 1.9, 5.4); S.target.set(0, 1.45, 0);
  const zoomAt = (t: number, on: boolean) => on ? Math.exp(smoothstep(0.05, 0.55, pingpong(phase(t, LOOP))) * Math.log(180)) : 1;
  return { update(t, on) {
      const z = zoomAt(t, on);
      mat.uniforms.uTime!.value = t; mat.uniforms.uOn!.value = on ? 1 : 0;
      mat.uniforms.uAmount!.value = on ? 1 : 0; mat.uniforms.uZoom!.value = z;
      (mat.uniforms.uCamPos!.value as THREE.Vector3).copy(S.camera.position);
    },
    hud(t, on) { const z = zoomAt(t, on); return { tag: on ? "境界へズーム中" : "全体像(静止)", lines: [`倍率 ×${fmt.num(z, z < 10 ? 2 : 0)} · 反復 最大120回`, `中心 (-0.7436, 0.1318) · 表示幅 ${fmt.num(1.55 * 1.5 / z, 4)}`] }; },
    select: [screen] };
} };
export default demo;
