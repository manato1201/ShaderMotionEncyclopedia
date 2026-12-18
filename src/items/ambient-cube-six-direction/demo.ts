/* 六方向の環境光(アンビエントキューブ)。窓のある室内で、白い像と球が回り、
   面の向きごとに窓の青・壁の暖色・床の茶が乗る。off は上下だけの環境色。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 6;

type V3=[number,number,number];
const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
const G=(c:string,i=2.2)=>new THREE.MeshStandardMaterial({color:"#101114",emissive:c,emissiveIntensity:i,roughness:0.6});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

const DIRS: { c: string; v: V3 }[] = [
  { c: "#5f9fd8", v: [1, 0, 0] }, { c: "#e08a4c", v: [-1, 0, 0] },
  { c: "#bcd9f5", v: [0, 1, 0] }, { c: "#7a5236", v: [0, -1, 0] },
  { c: "#f2d8a8", v: [0, 0, 1] }, { c: "#3d4f6e", v: [0, 0, -1] },
];
function ambientMat(base: string) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uOn: { value: 1 }, uBase: { value: new THREE.Color(base) },
      uCols: { value: DIRS.map((d) => new THREE.Color(d.c)) },
    },
    vertexShader: `varying vec3 vN; varying vec3 vW;
      void main(){ vN = normalize(mat3(modelMatrix) * normal);
        vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uOn; uniform vec3 uBase; uniform vec3 uCols[6];
      varying vec3 vN; varying vec3 vW;
      void main(){
        vec3 n = normalize(vN);
        vec3 w = n * n;
        vec3 six = uCols[0]*max(n.x,0.0)*w.x + uCols[1]*max(-n.x,0.0)*w.x
                 + uCols[2]*max(n.y,0.0)*w.y + uCols[3]*max(-n.y,0.0)*w.y
                 + uCols[4]*max(n.z,0.0)*w.z + uCols[5]*max(-n.z,0.0)*w.z;
        six /= max(w.x + w.y + w.z, 1e-4);
        vec3 hemi = mix(uCols[3], uCols[2], n.y*0.5+0.5);
        vec3 amb = mix(hemi, six, uOn);
        vec3 L = normalize(vec3(-0.45, 0.8, 0.55));
        float dif = max(dot(n, L), 0.0);
        vec3 col = uBase * (amb * 1.18 + vec3(1.0,0.96,0.9) * dif * 0.32);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}
const demo: Demo = {
  id: "ambient-cube-six-direction", still: 0.7,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.2, 0), env: 0.15 });
    // 室内: 奥壁・左の窓(青い昼光)・右の壁(暖色)・床
    const room = new THREE.Group();
    room.add(box(11, 5.4, 0.18, "#8a7a68", 0, 2.7, -2.6));
    room.add(box(0.18, 5.4, 7, "#7d6a58", -3.9, 2.7, 0.4));
    room.add(box(0.18, 5.4, 7, "#a9744f", 3.9, 2.7, 0.4));
    const win = mesh(new THREE.PlaneGeometry(2.0, 2.9), G("#9fd0f5", 1.5), -2.75, 2.55, -2.48);
    win.castShadow = false; room.add(win);
    for (let i = -1; i <= 1; i++) room.add(box(0.07, 2.9, 0.06, "#3a332c", -2.75 + i * 0.66, 2.55, -2.45));
    room.add(box(2.0, 0.07, 0.06, "#3a332c", -2.75, 2.55, -2.45));
    room.add(box(4.6, 0.05, 3.2, "#5d4632", 0, 0.03, 0.2)); // 絨毯
    const lampShade = cyl(0.22, 0.34, 0.42, "#e8a56b", 3.1, 2.15, -1.5);
    (lampShade.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#e88a3c");
    (lampShade.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.9;
    room.add(lampShade, cyl(0.03, 0.03, 1.95, "#33302c", 3.1, 0.98, -1.5));
    S.scene.add(room);
    // 主役: 台の上の白い像と球・立方体(法線で色が移る)
    const mat = ambientMat("#e9e4da");
    const turn = new THREE.Group(); turn.position.y = 0.62;
    const fig = S.props.figure("bone");
    fig.traverse((c) => { if ((c as THREE.Mesh).isMesh) (c as THREE.Mesh).material = mat; });
    fig.position.set(-0.75, 0, 0); fig.scale.setScalar(1.15);
    const ball = mesh(new THREE.SphereGeometry(0.52, 48, 32), mat, 0.72, 0.62, 0.1);
    const cube = mesh(new THREE.BoxGeometry(0.72, 0.72, 0.72), mat, 0.68, 0.36, -0.75);
    cube.rotation.y = 0.5;
    turn.add(fig, ball, cube);
    const table = box(3.1, 0.1, 1.7, "#4c3d2f", 0, 0.56, -0.1);
    S.scene.add(table, box(0.12, 0.52, 0.12, "#3a2f24", -1.35, 0.26, -0.1), box(0.12, 0.52, 0.12, "#3a2f24", 1.35, 0.26, -0.1), turn);
    S.camera.fov = 36; S.camera.position.set(0.4, 2.1, 6.4); S.target.set(0, 1.35, 0);
    let ang = 0;
    return {
      update(t, on) {
        ang = ph(t) * TAU;
        turn.rotation.y = ang;
        mat.uniforms.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        const w = Math.cos(ang) ** 2, w2 = Math.sin(ang) ** 2;
        return { tag: on ? "六方向で変わる色味" : "上下だけの環境色",
          lines: [`回転 ${fmt.deg((ang * 180) / Math.PI)} / 360°`,
                  on ? `正面の重み +Z ${fmt.num(w)} · 横 ${fmt.num(w2)}` : "横方向の色は一様"] };
      },
      select: [turn],
    };
  },
};
export default demo;
