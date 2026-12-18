/* public/models/ に置いた glTF(出所とライセンスは public/models/README.md)を読み込む。
   デモは Demo.models に名前を並べ、setup の中で model() を呼んで複製を受け取る。
   読み込みは loadDemo が setup の前に済ませるので、setup は同期のまま書ける。 */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export type ModelId = "GothicBed_01" | "ClassicNightstand_01" | "vintage_oil_lamp";

const loaded = new Map<ModelId, THREE.Group>();
const pending = new Map<ModelId, Promise<void>>();

export async function preloadModels(ids: readonly ModelId[]): Promise<void> {
  await Promise.all(
    ids.map((id) => {
      let p = pending.get(id);
      if (!p) {
        p = new GLTFLoader()
          .loadAsync(`${import.meta.env.BASE_URL}models/${id}/${id}_1k.gltf`)
          .then((gltf) => void loaded.set(id, gltf.scene));
        // 失敗したら次に開いたときにもう一度読む
        p.catch(() => pending.delete(id));
        pending.set(id, p);
      }
      return p;
    }),
  );
}

/** 読み込んだモデルの複製。素材は複製ごとに持つので、発光などを変えてもほかの舞台に響かない */
export function model(
  id: ModelId,
  track: <T extends { dispose(): void }>(x: T) => T,
): THREE.Group {
  const source = loaded.get(id);
  if (!source) throw new Error(`モデル ${id} が読み込まれていない(Demo.models に入れる)`);
  const copy = source.clone(true);
  copy.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.material = track((mesh.material as THREE.Material).clone());
    mesh.castShadow = mesh.receiveShadow = true;
  });
  return copy;
}
