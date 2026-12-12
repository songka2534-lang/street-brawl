/* Animated creatures from Quaternius packs (CC0): dragon (wyvern), raptor (spirit beast), skeleton, bat.
   makeCreature returns { root, mixer, play(alias) } where alias is idle | run | attack | death | fly. */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkU from 'three/addons/utils/SkeletonUtils.js';

const SRC = {}, ALIAS = {
  dragon:   { idle: 'Dragon_Flying', run: 'Dragon_Flying', fly: 'Dragon_Flying', attack: 'Dragon_Attack', death: 'Dragon_Death' },
  raptor:   { idle: 'Velociraptor_Idle', run: 'Velociraptor_Run', attack: 'Velociraptor_Attack', death: 'Velociraptor_Death' },
  skeleton: { idle: 'Skeleton_Idle', run: 'Skeleton_Running', attack: 'Skeleton_Attack', death: 'Skeleton_Death' },
  bat:      { idle: 'Bat_Flying', run: 'Bat_Flying', fly: 'Bat_Flying', attack: 'Bat_Attack', death: 'Bat_Death' },
  apato:    { idle: 'Apatosaurus_Idle', run: 'Apatosaurus_Walk', fly: 'Apatosaurus_Idle', attack: 'Apatosaurus_Attack', death: 'Stegosaurus_Death' }
};
export async function loadCreatures(THREE, names) {
  const ld = new GLTFLoader();
  await Promise.all(names.map(async n => {
    const g = await ld.loadAsync('../assets/3d/pets/' + n + '.glb');
    g.scene.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(g.scene, true), size = box.getSize(new THREE.Vector3());
    const clips = {}; for (const c of g.animations) clips[c.name.split('|').pop()] = c;
    SRC[n] = { scene: g.scene, clips, h: size.y, len: Math.max(size.x, size.z), minY: box.min.y };
  }));
}
/* size: target height (or length for flyers); tint: optional colour; ghostly: translucent */
export function makeCreature(THREE, name, { size = 3, tint = null, ghostly = false, inject, by = 'h', lift = 0 } = {}) {
  const S = SRC[name]; const body = SkU.clone(S.scene);
  const k = size / (by === 'len' ? S.len : S.h);
  body.scale.setScalar(k); body.position.y = -S.minY * k + lift;
  body.traverse(o => { if (!o.isMesh) return; o.castShadow = !ghostly; o.frustumCulled = false;
    const m = o.material.clone(); if (tint) m.color = new THREE.Color(tint).multiply(m.color.clone().lerp(new THREE.Color('#ffffff'), .5));
    if (ghostly) { m.transparent = true; m.opacity = .7; m.emissive = new THREE.Color(tint || '#4a8aff'); m.emissiveIntensity = .5; }
    if (inject) { m.onBeforeCompile = inject; m.customProgramCacheKey = () => 'fowc'; } o.material = m; });
  const root = new THREE.Group(); root.add(body);
  const mixer = new THREE.AnimationMixer(body), acts = {}; let cur = null;
  function play(alias, speed = 1, once = false) {
    const nm = ALIAS[name][alias] || ALIAS[name].idle, clip = S.clips[nm]; if (!clip) return;
    let a = acts[nm]; if (!a) a = acts[nm] = mixer.clipAction(clip);
    if (cur === a && !once) { a.timeScale = speed; return; }
    a.reset(); a.timeScale = speed; a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = once; a.play();
    if (cur && cur !== a) cur.crossFadeTo(a, .15, false); cur = a;
  }
  play('idle'); mixer.update(Math.random());
  return { root, mixer, play };
}
