/* KayKit Medieval Hexagon models (CC0, Kay Lousberg). Loads once, hands out scaled clones. */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const BASE = './models/';
const cache = new Map();

export async function loadAssets(THREE, fow, list, progress) {
  const loader = new GLTFLoader();
  let done = 0;
  await Promise.all(list.map(async path => {
    const g = await loader.loadAsync(BASE + path + '.gltf');
    const root = g.scene;
    root.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true;
      if (!o.material.userData.fow) { fow.patch(o.material); o.material.userData.fow = 1; }
    });
    const box = new THREE.Box3().setFromObject(root);
    cache.set(path, { root, box });
    progress && progress(++done / list.length);
  }));
}

/* clone a model scaled so its footprint (largest of x/z) equals `size` world units, sitting on y = 0, centred */
export function model(THREE, path, size) {
  const c = cache.get(path); if (!c) throw new Error('model not loaded: ' + path);
  const sz = c.box.getSize(new THREE.Vector3()), ctr = c.box.getCenter(new THREE.Vector3());
  const s = size / Math.max(sz.x, sz.z);
  const inner = c.root.clone(true);
  inner.position.set(-ctr.x * s, -c.box.min.y * s, -ctr.z * s);
  inner.scale.setScalar(s);
  const g = new THREE.Group(); g.add(inner);
  g.userData.height = sz.y * s;
  return g;
}

/* clone at a fixed scale (props), sitting on y = 0, centred */
export function scaled(THREE, path, s) {
  const c = cache.get(path); if (!c) throw new Error('model not loaded: ' + path);
  const ctr = c.box.getCenter(new THREE.Vector3());
  const inner = c.root.clone(true); inner.position.set(-ctr.x * s, -c.box.min.y * s, -ctr.z * s); inner.scale.setScalar(s);
  const g = new THREE.Group(); g.add(inner); return g;
}

/* a see-through copy for placement previews */
export function ghost(THREE, path, size) {
  const g = model(THREE, path, size);
  const mat = new THREE.MeshBasicMaterial({ color: '#7be26a', transparent: true, opacity: .45, depthWrite: false });
  g.traverse(o => { if (o.isMesh) { o.material = mat; o.castShadow = o.receiveShadow = false; } });
  g.userData.mat = mat;
  return g;
}
