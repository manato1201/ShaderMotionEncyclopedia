/* 舞台(自作)。キーライト(影つき)・天井からの溜まり光・環境光・逆光・床・霧を全デモで同じ作りにする。
   シェーダー項目の ShaderMaterial には、同じ光と霧を uniform で渡す(bind)。 */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { STAGE } from "./theme";
import { rad } from "./math";

export type StudioOptions = {
  /** キーライトの水平角・仰角(度)と強さ */
  keyAzimuth?: number;
  keyElevation?: number;
  keyIntensity?: number;
  /** 霧の始まりと終わり(カメラからの距離) */
  fogNear?: number;
  fogFar?: number;
  /** 床: grid = 目盛りつき、plain = 無地、none = なし */
  floor?: "grid" | "plain" | "none";
  /** 影を落とす範囲(半径) */
  shadowExtent?: number;
  /** 逆光の強さ(輪郭を起こす) */
  rim?: number;
  /** 映り込みの強さ */
  env?: number;
  /** 溜まり光の中心 */
  focus?: THREE.Vector3;
};

/** ShaderMaterial に渡す共通の uniform(全部線形の色) */
export type StageUniforms = {
  uLightDir: THREE.IUniform<THREE.Vector3>;
  uLightColor: THREE.IUniform<THREE.Color>;
  uSkyColor: THREE.IUniform<THREE.Color>;
  uGroundColor: THREE.IUniform<THREE.Color>;
  uFogColor: THREE.IUniform<THREE.Color>;
  uFogNear: THREE.IUniform<number>;
  uFogFar: THREE.IUniform<number>;
};

/** 床の格子(DCC のビューポートの床のような細線と太線) */
function gridTexture(fl: typeof STAGE.floor): THREE.CanvasTexture {
  const n = 512;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas が使えない");
  g.fillStyle = fl.base;
  g.fillRect(0, 0, n, n);
  // 1 タイル = 2 単位。細線は 0.5 単位ごと、太線はタイルの縁
  g.strokeStyle = fl.minor;
  g.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const p = (i * n) / 4;
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p, n); g.stroke();
    g.beginPath(); g.moveTo(0, p); g.lineTo(n, p); g.stroke();
  }
  g.strokeStyle = fl.major;
  g.lineWidth = 3;
  g.strokeRect(0, 0, n, n);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

export class Studio {
  readonly key: THREE.DirectionalLight;
  readonly pool: THREE.SpotLight;
  readonly hemi: THREE.HemisphereLight;
  readonly rim: THREE.DirectionalLight;
  readonly floor: THREE.Mesh | null = null;
  readonly uniforms: StageUniforms;
  private readonly opts: Required<Omit<StudioOptions, "focus">> & { focus: THREE.Vector3 };
  private readonly disposables: { dispose(): void }[] = [];
  private keyMul = 1;
  private azOffset = 0;

  constructor(private readonly scene: THREE.Scene, renderer: THREE.WebGLRenderer, o: StudioOptions = {}) {
    const bg = STAGE.background;
    this.opts = {
      keyAzimuth: o.keyAzimuth ?? -35,
      keyElevation: o.keyElevation ?? 48,
      keyIntensity: o.keyIntensity ?? 2.6,
      fogNear: o.fogNear ?? 9,
      fogFar: o.fogFar ?? 30,
      floor: o.floor ?? "grid",
      shadowExtent: o.shadowExtent ?? 6,
      rim: o.rim ?? 1.2,
      env: o.env ?? 0.32,
      focus: o.focus ?? new THREE.Vector3(0, 0, 0),
    };
    const O = this.opts;
    scene.background = new THREE.Color(bg);
    scene.fog = new THREE.Fog(bg, O.fogNear, O.fogFar);

    // 映り込み用の環境(自作の部屋を PMREM で焼く)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const envRT = pmrem.fromScene(room, 0.04);
    room.dispose();
    pmrem.dispose();
    this.disposables.push(envRT);
    scene.environment = envRT.texture;
    scene.environmentIntensity = O.env;

    // キーライト(影つき)
    this.key = new THREE.DirectionalLight("#fff3e6", O.keyIntensity);
    this.key.castShadow = true;
    const sc = this.key.shadow.camera;
    sc.left = sc.bottom = -O.shadowExtent;
    sc.right = sc.top = O.shadowExtent;
    sc.near = 0.5;
    sc.far = 40;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.bias = -0.0004;
    this.key.shadow.normalBias = 0.025;
    this.key.shadow.radius = 4;
    this.key.target.position.copy(O.focus);
    scene.add(this.key, this.key.target);

    // 天井からの溜まり光(影なし)。被写体の足元を明るくし、周りを暗く落とす
    this.pool = new THREE.SpotLight("#e9f1ff", 2.2, 0, rad(32), 0.85, 0);
    this.pool.position.set(O.focus.x, 11, O.focus.z + 1);
    this.pool.target.position.copy(O.focus);
    scene.add(this.pool, this.pool.target);

    // 環境光と逆光
    this.hemi = new THREE.HemisphereLight("#9fb3c8", "#1a1612", 0.55);
    scene.add(this.hemi);
    this.rim = new THREE.DirectionalLight("#bfe9ff", O.rim);
    scene.add(this.rim);

    // 床
    if (O.floor !== "none") {
      const geo = new THREE.PlaneGeometry(80, 80);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.78, metalness: 0 });
      if (O.floor === "grid") {
        const tex = gridTexture(STAGE.floor);
        tex.repeat.set(40, 40);
        mat.map = tex;
        this.disposables.push(tex);
      } else {
        mat.color.set(STAGE.floor.base);
      }
      const floor = new THREE.Mesh(geo, mat);
      floor.receiveShadow = true;
      floor.name = "floor";
      scene.add(floor);
      // DCC のビューポートのような軸の線(X = 赤、Z = 緑)
      for (const [color, a, b2] of [
        [STAGE.axes.x, new THREE.Vector3(-40, 0.004, 0), new THREE.Vector3(40, 0.004, 0)],
        [STAGE.axes.z, new THREE.Vector3(0, 0.004, -40), new THREE.Vector3(0, 0.004, 40)],
      ] as const) {
        const g = new THREE.BufferGeometry().setFromPoints([a, b2]);
        const line = new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity: STAGE.axes.opacity }));
        line.name = "floor-axis";
        scene.add(line);
      }
      this.floor = floor;
    }

    this.uniforms = {
      uLightDir: { value: new THREE.Vector3(0, 1, 0) },
      uLightColor: { value: new THREE.Color() },
      uSkyColor: { value: new THREE.Color() },
      uGroundColor: { value: new THREE.Color() },
      uFogColor: { value: new THREE.Color(bg) },
      uFogNear: { value: O.fogNear },
      uFogFar: { value: O.fogFar },
    };
    this.apply();
  }

  /** ラボ: 光の向き(水平の回転・度)と強さ(倍率) */
  setLab(azimuthOffsetDeg: number, intensityMul: number): void {
    if (azimuthOffsetDeg === this.azOffset && intensityMul === this.keyMul) return;
    this.azOffset = azimuthOffsetDeg;
    this.keyMul = intensityMul;
    this.apply();
  }

  private apply(): void {
    const O = this.opts;
    const az = rad(O.keyAzimuth + this.azOffset), el = rad(O.keyElevation);
    const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    this.key.position.copy(O.focus).addScaledVector(dir, 14);
    this.key.intensity = O.keyIntensity * this.keyMul;
    this.pool.intensity = 2.2 * this.keyMul;
    // 逆光はキーの反対側の上から
    const raz = az + Math.PI;
    this.rim.position.set(Math.sin(raz) * 8, 6, Math.cos(raz) * 8).add(O.focus);
    this.uniforms.uLightDir.value.copy(dir).normalize();
    this.uniforms.uLightColor.value.copy(this.key.color).multiplyScalar(this.key.intensity);
    // ShaderMaterial には環境マップの映り込みがないので、その分を環境光に上乗せして明るさを標準の素材に揃える
    const ambientBoost = 1 + this.opts.env * 4;
    this.uniforms.uSkyColor.value.copy(this.hemi.color).multiplyScalar(this.hemi.intensity * ambientBoost);
    this.uniforms.uGroundColor.value.copy(this.hemi.groundColor).multiplyScalar(this.hemi.intensity * ambientBoost);
  }

  /** ShaderMaterial の光と霧の uniform を、舞台と共有の物に差し替える */
  bind<M extends THREE.ShaderMaterial>(m: M): M {
    const u = m.uniforms as Record<string, THREE.IUniform>;
    for (const [k, v] of Object.entries(this.uniforms)) if (k in u) u[k] = v;
    return m;
  }

  /** 接地の影(柔らかい丸)。ShaderMaterial の物は影を落とさないので、これで床に置く */
  contactShadow(radius: number, opacity = 0.55): THREE.Mesh {
    const n = 128;
    const c = document.createElement("canvas");
    c.width = c.height = n;
    const g = c.getContext("2d");
    if (!g) throw new Error("2D canvas が使えない");
    const grad = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    grad.addColorStop(0, "rgba(0,0,0,1)");
    grad.addColorStop(0.45, "rgba(0,0,0,0.55)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, n, n);
    const tex = new THREE.CanvasTexture(c);
    const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false, fog: true });
    this.disposables.push(tex);
    const m = new THREE.Mesh(geo, mat);
    m.position.y = 0.002;
    m.renderOrder = -1;
    m.name = "contact-shadow";
    this.scene.add(m);
    return m;
  }

  dispose(): void {
    for (const d of this.disposables) d.dispose();
    this.disposables.length = 0;
    this.scene.environment = null;
  }
}
