/* 舞台裏ビュー: 撮影カメラを外から見る。画角の錐台・焦点の面・カメラの本体・通り道を重ねる。
   色は舞台の見た目(kit/theme.ts の STAGE)で決める。通り道には進む向きの矢印を置く。
   重ねる物はレイヤー 1 にだけ置き、撮影カメラ(レイヤー 0)には写らない。 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { STAGE } from "../kit/theme";

export const HELPER_LAYER = 1;
/** 通り道の点の最大数 */
export const PATH_MAX = 241;
/** 通り道に置く矢印の数 */
const ARROWS = 6;

function onHelperLayer(o: THREE.Object3D): void {
  o.traverse((c) => c.layers.set(HELPER_LAYER));
}

export class Backstage {
  readonly camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 200);
  readonly group = new THREE.Group();
  private controls: OrbitControls | null = null;
  private readonly frustumGeo = new THREE.BufferGeometry();
  private readonly planeGeo = new THREE.BufferGeometry();
  private readonly pathGeo = new THREE.BufferGeometry();
  private readonly body = new THREE.Group();
  private readonly materials: THREE.Material[] = [];
  private readonly geos: THREE.BufferGeometry[] = [];
  private readonly frustum: THREE.LineSegments;
  private readonly path: THREE.Line;
  private readonly arrows: THREE.Mesh[] = [];
  private placed = false;

  constructor() {
    const T = STAGE.backstage;
    this.camera.layers.enable(0);
    this.camera.layers.enable(HELPER_LAYER);
    const fc = new THREE.Color(T.frustum);
    const lineMat = new THREE.LineBasicMaterial({ color: fc, fog: false, transparent: true, opacity: 0.95 });
    const planeMat = new THREE.MeshBasicMaterial({
      color: fc, transparent: true, opacity: T.plane, side: THREE.DoubleSide, depthWrite: false, fog: false,
    });
    const pathMat = new THREE.LineDashedMaterial({ color: T.path, dashSize: 0.14, gapSize: 0.09, fog: false });
    const bodyMat = new THREE.MeshBasicMaterial({ color: T.body, fog: false });
    const lensMat = new THREE.MeshBasicMaterial({ color: fc, fog: false });
    const arrowMat = new THREE.MeshBasicMaterial({ color: T.path, fog: false });
    this.materials.push(lineMat, planeMat, pathMat, bodyMat, lensMat, arrowMat);

    this.frustumGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(16 * 3), 3));
    this.planeGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(4 * 3), 3));
    this.planeGeo.setIndex([0, 1, 2, 0, 2, 3]);
    this.frustum = new THREE.LineSegments(this.frustumGeo, lineMat);
    const plane = new THREE.Mesh(this.planeGeo, planeMat);
    this.path = new THREE.Line(this.pathGeo, pathMat);
    for (const o of [this.frustum, plane, this.path]) o.frustumCulled = false;

    const box = new THREE.BoxGeometry(0.2, 0.15, 0.26);
    const lens = new THREE.CylinderGeometry(0.06, 0.075, 0.12, 24);
    lens.rotateX(Math.PI / 2);
    lens.translate(0, 0, -0.18);
    const cone = new THREE.ConeGeometry(0.05, 0.16, 12);
    cone.rotateX(Math.PI / 2); // 先端を +Z へ(lookAt で進む向きへ向ける)
    this.geos.push(box, lens, cone, this.frustumGeo, this.planeGeo, this.pathGeo);
    this.body.add(new THREE.Mesh(box, bodyMat), new THREE.Mesh(lens, lensMat));
    this.group.add(this.frustum, plane, this.path, this.body);
    for (let i = 0; i < ARROWS; i++) {
      const a = new THREE.Mesh(cone, arrowMat);
      a.visible = false;
      this.arrows.push(a);
      this.group.add(a);
    }
    this.group.name = "backstage-helpers";
    onHelperLayer(this.group);
  }

  /** ドラッグで回す操作をつなぐ(舞台裏の窓の要素) */
  attach(el: HTMLElement, onChange: () => void): void {
    this.controls?.dispose();
    const c = new OrbitControls(this.camera, el);
    c.enableDamping = true;
    c.dampingFactor = 0.12;
    c.minDistance = 1.2;
    c.maxDistance = 40;
    c.maxPolarAngle = Math.PI * 0.495;
    c.addEventListener("change", onChange);
    this.controls = c;
  }

  /** 初期の置き場所(1 回だけ。以後は利用者の操作を残す) */
  place(position: THREE.Vector3, target: THREE.Vector3, force = false): void {
    if (this.placed && !force) return;
    this.placed = true;
    this.camera.position.copy(position);
    this.camera.lookAt(target);
    if (this.controls) {
      this.controls.target.copy(target);
      this.controls.update();
    }
  }

  /** 減衰中なら true(描き直しが要る) */
  tick(): boolean {
    return this.controls ? this.controls.update() : false;
  }

  /** 撮影カメラの今の状態から錐台と本体を作り直す。focus = 焦点の面までの距離 */
  sync(shot: THREE.PerspectiveCamera, focus: number): void {
    shot.updateMatrixWorld();
    const d = Math.max(0.3, focus);
    const hh = d * Math.tan(THREE.MathUtils.degToRad(shot.fov) / 2);
    const hw = hh * shot.aspect;
    const corners = [
      new THREE.Vector3(-hw, -hh, -d), new THREE.Vector3(hw, -hh, -d),
      new THREE.Vector3(hw, hh, -d), new THREE.Vector3(-hw, hh, -d),
    ].map((v) => v.applyMatrix4(shot.matrixWorld));
    const o = shot.position;
    const pos = this.frustumGeo.getAttribute("position") as THREE.BufferAttribute;
    let i = 0;
    const put = (v: THREE.Vector3) => pos.setXYZ(i++, v.x, v.y, v.z);
    for (let k = 0; k < 4; k++) { put(o); put(corners[k]!); }
    for (let k = 0; k < 4; k++) { put(corners[k]!); put(corners[(k + 1) % 4]!); }
    pos.needsUpdate = true;
    const pp = this.planeGeo.getAttribute("position") as THREE.BufferAttribute;
    corners.forEach((v, k) => pp.setXYZ(k, v.x, v.y, v.z));
    pp.needsUpdate = true;
    this.body.position.copy(shot.position);
    this.body.quaternion.copy(shot.quaternion);
  }

  /** 通り道(ループ 1 周ぶんのカメラ位置) */
  setPath(points: THREE.Vector3[]): void {
    // 決まった大きさのバッファを使い回す(作り直して GPU 側に古いバッファを残さない)
    let pos = this.pathGeo.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (!pos) {
      pos = new THREE.Float32BufferAttribute(new Float32Array(PATH_MAX * 3), 3);
      this.pathGeo.setAttribute("position", pos);
    }
    const n = Math.min(points.length, PATH_MAX);
    for (let k = 0; k < n; k++) pos.setXYZ(k, points[k]!.x, points[k]!.y, points[k]!.z);
    pos.needsUpdate = true;
    this.pathGeo.setDrawRange(0, n);
    this.path.computeLineDistances();
    this.path.visible = n > 1;
    // 矢印: 通り道の上に等間隔に置き、進む向きへ向ける(行き帰りの往復なら前半の向き)
    this.arrows.forEach((a, k) => {
      if (n < 3) { a.visible = false; return; }
      const idx = Math.min(n - 2, Math.floor(((k + 0.5) / this.arrows.length) * (n - 1)));
      const p0 = points[idx]!, p1 = points[idx + 1]!;
      if (p0.distanceToSquared(p1) < 1e-10) { a.visible = false; return; }
      a.visible = true;
      a.position.copy(p0);
      a.lookAt(p1);
    });
  }

  /** 本体の画面上の位置(窓の中の 0..1)。見えなければ null */
  bodyScreen(): { x: number; y: number } | null {
    const v = this.body.position.clone().project(this.camera);
    if (v.z < -1 || v.z > 1) return null;
    return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 };
  }

  dispose(): void {
    this.controls?.dispose();
    this.controls = null;
    for (const g of this.geos) g.dispose();
    for (const m of this.materials) m.dispose();
    this.group.removeFromParent();
  }
}
