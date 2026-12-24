import * as THREE from 'three';
export const TIMES = [
  { id: 'day', vi: 'Ban ngày', top: '#4d94d8', bot: '#dcecf4', sun: '#fff3dc', si: 2.7, hemi: 1.5, sky: '#cfe4f5', gnd: '#b9a58a', night: 0, pos: [46, 70, 38] },
  { id: 'dusk', vi: 'Hoàng hôn', top: '#4a4f94', bot: '#f8a874', sun: '#ffac6b', si: 2.2, hemi: 0.95, sky: '#d9a9b4', gnd: '#6f5668', night: 0.6, pos: [-70, 30, 36] },
  { id: 'night', vi: 'Ban đêm', top: '#0a1030', bot: '#33366b', sun: '#9db4f0', si: 0.65, hemi: 0.6, sky: '#5b6fae', gnd: '#3a3350', night: 1, pos: [30, 60, -30] },
];
export function buildSky(scene, city, lite) {
  const u = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, night: { value: 0 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(520, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 top,bot; uniform float night;
      float h(vec3 p){ return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.5); }
      void main(){ float y=clamp(d.y*1.5,0.,1.); vec3 c=mix(bot,top,pow(y,.7)); vec3 g=floor(normalize(d)*130.); float s=step(.9972,h(g))*smoothstep(.55,1.,night)*smoothstep(.05,.3,d.y); gl_FragColor=vec4(c+s*.75,1.); #include <colorspace_fragment>
      }`.replace(' #include', '\n#include'),
  })); scene.add(dome);
  const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), lamp = new THREE.PointLight('#ffc98a', 0, 22, 1.4);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(lite ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 190 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
  scene.add(hemi, sun, sun.target, lamp); scene.fog = new THREE.Fog('#fff', 90, 330);
  const clouds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.85, fog: false }), 40), m = new THREE.Matrix4();
  for (let i = 0; i < 40; i++) { const c = Math.floor(i / 5), a = c * 0.83, k = i % 5; m.makeScale(13 - Math.abs(k - 2) * 3, 5 - Math.abs(k - 2), 7); m.setPosition(Math.cos(a) * 290 + (k - 2) * 11, 100 + (c % 3) * 22, Math.sin(a) * 290 + (k - 2) * 5); clouds.setMatrixAt(i, m); } scene.add(clouds);
  let cur = TIMES[0];
  return {
    set(id) {
      cur = TIMES.find((x) => x.id === id) ?? TIMES[0]; u.top.value.set(cur.top); u.bot.value.set(cur.bot); u.night.value = cur.night; scene.fog.color.set(cur.bot);
      hemi.color.set(cur.sky); hemi.groundColor.set(cur.gnd); hemi.intensity = cur.hemi; sun.color.set(cur.sun); sun.intensity = cur.si; lamp.intensity = cur.night * 26;
      clouds.material.color.set(cur.id === 'night' ? '#4a5288' : cur.id === 'dusk' ? '#ffc6a8' : '#ffffff'); city.setNight(cur.night);
    },
    update(p, dt) { sun.target.position.set(p.x, 0, p.z); sun.position.set(p.x + cur.pos[0], cur.pos[1], p.z + cur.pos[2]); lamp.position.set(p.x, 4.2, p.z + 1); clouds.rotation.y += dt * 0.003; },
  };
}
