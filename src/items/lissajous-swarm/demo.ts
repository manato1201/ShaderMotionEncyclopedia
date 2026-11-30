/* リサージュの群れ。門形の枠を、24 個の細長い箱がくぐり抜けて飛び交う。
   on は 1 匹ごとに周波数の組(1〜3 / 2〜4 / 1〜2)と位相を固定シードで選ぶ。off は全部が同じ曲線 (2, 3, 1) を時間差で追う。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { agentState, createSwarm, makeAgents, type Swarm } from "./three";
import type { Demo } from "../../demos/types";

const SW: Swarm = {
  count: 24,
  loop: 12,
  center: new THREE.Vector3(0, 1.25, 0),
  amp: new THREE.Vector3(0.9, 0.5, 2.4),
  seed: 11,
};

const demo: Demo = {
  id: "lissajous-swarm",
  still: 2.0,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 60, focus: new THREE.Vector3(0, 0.6, 0), shadowExtent: 6 });
    const gate = S.props.gantry(2.4, 2.4, "violet");
    S.scene.add(gate);
    for (const z of [-2.9, 2.9]) {
      const mk = S.props.mark(0.45, "violet");
      mk.position.z = z;
      S.scene.add(mk);
    }

    const geo = new RoundedBoxGeometry(0.11, 0.08, 0.27, 2, 0.025);
    const swarm = createSwarm(SW, geo, S.mat.ceramic("bone"));
    S.track(swarm.mesh); // InstancedMesh の行列のバッファを破棄する
    S.scene.add(swarm.mesh);
    // 群れの先頭の 1 匹だけを差し色にして、軌道を目で追えるようにする
    const lead = new THREE.Mesh(geo, S.mat.glow("violet", 2.2));
    lead.castShadow = true;
    S.scene.add(lead);
    const agents = { true: makeAgents(SW, true), false: makeAgents(SW, false) };
    const p = new THREE.Vector3(), v = new THREE.Vector3(), m = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0);

    S.camera.fov = 38;
    S.camera.position.set(3.7, 2.1, 3.5);
    S.target.set(0, 1.1, 0);

    return {
      update(t, on) {
        swarm.update(t, on);
        agentState(SW, agents[on ? "true" : "false"][0]!, t, p, v);
        lead.position.copy(p);
        lead.quaternion.setFromRotationMatrix(m.lookAt(p, p.clone().sub(v), up));
        lead.scale.setScalar(1.08);
      },
      hud(t, on) {
        const a = agents[on ? "true" : "false"][0]!;
        agentState(SW, a, t, p, v);
        return {
          tag: on ? "周波数の組と位相を 1 匹ずつ変える" : "全部が同じ曲線を時間差で追う",
          lines: [`先頭 f = (${a.f.join(", ")}) / ${SW.loop}s · 速さ ${fmt.num(v.length())}`, `振れ幅 X ${SW.amp.x} · Y ${SW.amp.y} · Z ${SW.amp.z} · ${SW.count} 匹`],
        };
      },
      select: [gate],
      backstage: { position: new THREE.Vector3(-5.5, 4.5, 4.5), target: new THREE.Vector3(0, 1, 0) },
    };
  },
};
export default demo;
