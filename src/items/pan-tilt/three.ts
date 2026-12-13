// パンとチルト(Three.js)
// カメラの位置は固定したまま、見る向きだけを左右(パン)と上下(チルト)に振る。
// 視点が移動しないので、手前の物と奥の物の重なりがずれる視差は生まれない。
import * as THREE from "three";

export type PanTilt = {
  /** カメラの位置(固定) */
  position: THREE.Vector3;
  /** 見る点の中心(振る角度 0 のときの見る点) */
  center: THREE.Vector3;
  /** パンの振り幅(度)。左右にこの角度まで振る */
  panDeg: number;
  /** チルトの振り幅(度)。上下にこの角度まで振る */
  tiltDeg: number;
  /** チルトの位相のずれ(ラジアン) */
  tiltPhase: number;
  /** 画角(縦・度) */
  fov: number;
  /** ループの長さ(秒) */
  loop: number;
};

/** 時刻 t のパン角とチルト角(度)。どちらも sin で振り、端で減速して折り返す */
export function panTiltAngles(
  t: number,
  pt: PanTilt,
): { pan: number; tilt: number } {
  const phase = (2 * Math.PI * (((t % pt.loop) + pt.loop) % pt.loop)) / pt.loop;
  return {
    pan: pt.panDeg * Math.sin(phase),
    tilt: pt.tiltDeg * Math.sin(phase + pt.tiltPhase),
  };
}

/**
 * カメラを固定位置に置き、見る点を決める。
 * on: パンとチルトで向きを振る。off: 見る点を中心に固定する。
 */
export function applyPanTilt(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  t: number,
  pt: PanTilt,
  on: boolean,
): void {
  camera.position.copy(pt.position);
  camera.fov = pt.fov;
  if (!on) {
    target.copy(pt.center);
  } else {
    const { pan, tilt } = panTiltAngles(t, pt);
    const toCenter = pt.center.clone().sub(pt.position);
    const dist = toCenter.length();
    // 中心への向きを基準に、ヨー(左右)とピッチ(上下)を足す
    const yaw =
      Math.atan2(toCenter.x, -toCenter.z) + THREE.MathUtils.degToRad(pan);
    const pitch =
      Math.atan2(toCenter.y, Math.hypot(toCenter.x, toCenter.z)) +
      THREE.MathUtils.degToRad(tilt);
    const dir = new THREE.Vector3(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      -Math.cos(yaw) * Math.cos(pitch),
    );
    target.copy(pt.position).addScaledVector(dir, dist);
  }
  camera.lookAt(target);
  camera.updateProjectionMatrix();
}
