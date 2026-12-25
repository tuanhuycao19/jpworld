import * as THREE from 'three';
export const TIMES = [
  { id: 'day', vi: 'Ban ngày', top: '#4d94d8', bot: '#dcecf4', sun: '#fff3dc', si: 2.7, hemi: 1.5, sky: '#cfe4f5', gnd: '#b9a58a', night: 0, pos: [46, 70, 38] },
  { id: 'dusk', vi: 'Hoàng hôn', top: '#4a4f94', bot: '#f8a874', sun: '#ffac6b', si: 2.2, hemi: 0.95, sky: '#d9a9b4', gnd: '#6f5668', night: 0.6, pos: [-70, 30, 36] },
  { id: 'night', vi: 'Ban đêm', top: '#0a1030', bot: '#33366b', sun: '#9db4f0', si: 0.65, hemi: 0.6, sky: '#5b6fae', gnd: '#3a3350', night: 1, pos: [30, 60, -30] },
];
export function buildSky(scene, city, lite, renderer) {
  const u = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, night: { value: 0 }, time: { value: 0 }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, cloud: { value: new THREE.Color() } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(520, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 top, bot, sunDir, sunCol, cloud; uniform float night, time;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.98, 78.23, 37.71))) * 43758.5); }
      float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < ${lite ? 4 : 6}; i++) { s += a * n2(p); p = p * 2.03 + 17.; a *= .5; } return s; }
      void main(){
        vec3 v = normalize(d); float y = clamp(v.y * 1.5, 0., 1.); vec3 c = mix(bot, top, pow(y, .6));
        float s = max(dot(v, sunDir), 0.); c += sunCol * (pow(s, 6.) * .12 + pow(s, 60.) * .35 + smoothstep(.9992, .9996, s) * 2.);
        c += step(.9972, h(floor(v * 130.))) * smoothstep(.55, 1., night) * smoothstep(.05, .3, v.y) * .75;
        if (v.y > .02) { vec2 p = v.xz / (v.y + .16) * 1.25 + time * .006; float k = fbm(p), m = smoothstep(.5, .78, k) * smoothstep(.02, .22, v.y), lit = clamp(.55 + (k - fbm(p + sunDir.xz * .16)) * 2.6 + .2, 0., 1.); c = mix(c, cloud * mix(.72, 1.08, lit), m * .88); }
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  })); scene.add(dome);
  const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), lamp = new THREE.PointLight('#ffc98a', 0, 22, 1.4);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(lite ? 1024 : 3072); Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 190 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
  scene.add(hemi, sun, sun.target, lamp); scene.fog = new THREE.Fog('#fff', 90, 330);
  // Bầu trời cũng là nguồn phản chiếu cho kính, xe và mặt nước
  const pmrem = new THREE.PMREMGenerator(renderer), probe = new THREE.Scene(), disc = new THREE.Mesh(new THREE.CircleGeometry(500, 32), new THREE.MeshBasicMaterial()); disc.rotation.x = -Math.PI / 2; disc.position.y = -6; probe.add(new THREE.Mesh(dome.geometry, dome.material), disc); let env = null;
  let cur = TIMES[0];
  return {
    set(id) {
      cur = TIMES.find((x) => x.id === id) ?? TIMES[0]; u.top.value.set(cur.top); u.bot.value.set(cur.bot); u.night.value = cur.night; scene.fog.color.set(cur.bot);
      hemi.color.set(cur.sky); hemi.groundColor.set(cur.gnd); hemi.intensity = cur.hemi * 0.62; sun.color.set(cur.sun); sun.intensity = cur.si; lamp.intensity = cur.night * 26;
      u.sunDir.value.set(...cur.pos).normalize(); u.sunCol.value.set(cur.sun); u.cloud.value.set(cur.id === 'night' ? '#3d477c' : cur.id === 'dusk' ? '#ffc09c' : '#ffffff');
      disc.material.color.set(cur.gnd).multiplyScalar(0.55); const old = env; env = pmrem.fromScene(probe, 0.01, 0.1, 900); scene.environment = env.texture; scene.environmentIntensity = cur.id === 'night' ? 0.5 : 0.6; old?.dispose(); city.setNight(cur.night);
    },
    update(p, dt) { sun.target.position.set(p.x, 0, p.z); sun.position.set(p.x + cur.pos[0], cur.pos[1], p.z + cur.pos[2]); lamp.position.set(p.x, 4.2, p.z + 1); u.time.value += dt; dome.position.set(p.x, 0, p.z); },
  };
}
