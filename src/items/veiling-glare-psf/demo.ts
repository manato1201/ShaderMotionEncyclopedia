/* ベイリンググレア。強い窓光が画面全体へ薄く散り、暗部が持ち上がって
   白っぽくなる。off は澄んだコントラスト。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 5;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
const G=(c:string,i=2.2)=>new THREE.MeshStandardMaterial({color:"#101114",emissive:c,emissiveIntensity:i,roughness:0.6});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

function canvasTex(w:number,h:number,draw:(g:CanvasRenderingContext2D,w:number,h:number)=>void){
  const c=document.createElement("canvas");c.width=w;c.height=h;
  const g=c.getContext("2d");if(!g)throw new Error("2d canvas");
  draw(g,w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}

const demo: Demo = {
  id: "veiling-glare-psf", still: 1.5,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.4, 0), keyIntensity: 1.8, env: 0.15 });
    // 逆光の室内: 大きな窓・ソファ・人物の影・本棚
    S.scene.add(box(10, 5.2, 0.16, "#6e6257", 0, 2.6, -2.7));
    const win = mesh(new THREE.PlaneGeometry(3.6, 3.4), G("#fff3d8", 2.4), -1.7, 2.7, -2.6);
    win.castShadow = false; S.scene.add(win);
    for (let i = -1; i <= 1; i++) S.scene.add(box(0.07, 3.4, 0.05, "#3a332c", -1.7 + i * 1.2, 2.7, -2.57));
    S.scene.add(box(3.6, 0.07, 0.05, "#3a332c", -1.7, 2.7, -2.57));
    const sofa = new THREE.Group();
    sofa.add(box(2.6, 0.55, 1.05, "#33424e", 0, 0.45, 0), box(2.6, 0.9, 0.28, "#2c3944", 0, 0.95, -0.42),
      box(0.3, 0.75, 1.05, "#2c3944", -1.4, 0.62, 0), box(0.3, 0.75, 1.05, "#2c3944", 1.4, 0.62, 0));
    sofa.position.set(1.15, 0, -1.15); S.scene.add(sofa);
    const fig = S.props.figure("graphite"); fig.position.set(-1.55, 0, -1.7); fig.rotation.y = 0.4;
    S.scene.add(fig);
    const shelf = new THREE.Group();
    shelf.add(box(1.3, 2.5, 0.32, "#3a3128", 0, 1.25, 0));
    const cols = ["#a85f4a", "#5d7a8a", "#c9a44b", "#6e8a5d"];
    for (let sIdx = 0; sIdx < 4; sIdx++) for (let i = 0; i < 6; i++)
      shelf.add(box(0.12, 0.4, 0.18, cols[(i + sIdx) % 4]!, -0.45 + i * 0.17, 0.5 + sIdx * 0.56, 0.1));
    shelf.position.set(3.35, 0, -2.3); S.scene.add(shelf);
    S.scene.add(cyl(0.5, 0.55, 0.06, "#4c3d2f", 0.2, 0.55, 0.5, 28), cyl(0.04, 0.04, 0.55, "#33302c", 0.2, 0.28, 0.5));
    // グレアの膜: 窓を中心に画面全体へ広がる薄い白
    const glareTex = canvasTex(512, 320, (g, w, h) => {
      const gr = g.createRadialGradient(w * 0.34, h * 0.42, 10, w * 0.34, h * 0.42, w * 0.85);
      gr.addColorStop(0, "rgba(255,248,232,0.95)");
      gr.addColorStop(0.35, "rgba(255,244,222,0.5)");
      gr.addColorStop(1, "rgba(255,240,215,0.12)");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    const glare = mesh(new THREE.PlaneGeometry(7.6, 4.8),
      new THREE.MeshBasicMaterial({ map: glareTex, transparent: true, opacity: 0, depthWrite: false }),
      0, 2.0, 3.4);
    glare.castShadow = glare.receiveShadow = false; glare.renderOrder = 10;
    S.scene.add(glare);
    S.camera.fov = 36; S.camera.position.set(0.5, 1.95, 6.6); S.target.set(0, 1.5, -1.2);
    let lift = 0;
    return {
      update(t, on) {
        const p = ph(t);
        lift = on ? 0.34 + Math.sin(p * TAU * 2) * 0.05 : 0;
        (glare.material as THREE.MeshBasicMaterial).opacity = lift;
        fig.rotation.y = 0.4 + Math.sin(p * TAU) * 0.25;
      },
      hud(_t, on) {
        return { tag: on ? "画面全体が白っぽく霞む" : "澄んだコントラスト",
          lines: [`暗部の持ち上がり ${fmt.pct(lift)}`, on ? "強い光がレンズ内で散る" : "グレアなし"] };
      },
      select: [sofa],
    };
  },
};
export default demo;
