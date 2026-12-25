import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { embedUrl, embedError, canRetry, HOSTS } from '../lib/youtube.js';

let api;
const loadApi = () => (api ??= new Promise((ok, bad) => {
  if (window.YT?.Player) return ok(window.YT);
  window.onYouTubeIframeAPIReady = () => ok(window.YT);
  document.head.append(Object.assign(document.createElement('script'), { src: 'https://www.youtube.com/iframe_api', onerror: () => { api = null; bad(new Error('api')); } }));
}));

// Trình phát nằm ở lớp CSS3D bên dưới canvas; mặt màn hình được khoét trong suốt để nhìn xuyên xuống,
// nhờ vậy vật thể đứng trước màn hình vẫn che được video.
export function createLed(mesh, { onTitle, onError }) {
  const { width: W, height: H } = mesh.geometry.parameters, off = mesh.material, hole = new THREE.MeshBasicMaterial({ color: 0, opacity: 0, blending: THREE.NoBlending });
  const css = new CSS3DRenderer(), scene = new THREE.Scene(); css.domElement.id = 'led'; document.body.prepend(css.domElement);
  let obj = null, yt = null, token = 0, vol = -1, resume = false, hidden = false;
  const call = (f, ...a) => { try { return yt?.[f]?.(...a); } catch { return undefined; } };
  function turnOff() { token++; if (obj) { scene.remove(obj); obj.element.remove(); } obj = yt = null; vol = -1; resume = false; mesh.material = off; css.domElement.style.visibility = 'hidden'; }
  const led = {
    get on() { return !!obj; }, center: mesh.position, W, H,
    play(video, attempt = 0) {
      turnOff(); const id = token, px = innerWidth < 760 ? 640 : 1280, box = document.createElement('div'), f = document.createElement('iframe');
      box.style.cssText = `width:${px}px;height:${(px * H) / W}px;background:#000`; f.style.cssText = 'width:100%;height:100%;border:0;display:block';
      f.title = 'Video YouTube trên màn LED'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.src = embedUrl(video, location.origin, HOSTS[attempt]); box.append(f);
      obj = new CSS3DObject(box); obj.position.copy(mesh.position); obj.rotation.copy(mesh.rotation); obj.scale.setScalar(W / px); scene.add(obj); mesh.material = hole;
      let ready = false;
      const fail = (code, text) => { if (id !== token) return; if (attempt + 1 < HOSTS.length && canRetry(code)) led.play(video, attempt + 1); else onError(`${text}${code ? ` (mã ${code})` : ''}`); };
      setTimeout(() => { if (!ready) fail(0, 'YouTube không phản hồi. Mạng hoặc tiện ích chặn quảng cáo có thể đang chặn YouTube.'); }, 9000);
      loadApi().then((YT) => { if (id !== token) return; const p = new YT.Player(f, { host: HOSTS[attempt], events: {
        onReady: () => { ready = true; if (id === token) { yt = p; const d = call('getVideoData'); if (d?.title) onTitle(video, d.title); } },
        onStateChange: () => { if (id !== token) return; const d = call('getVideoData'); if (d?.title) onTitle(video, d.title); },
        onError: (e) => { ready = true; fail(e.data, embedError(e.data)); },
      } }); })
        .catch(() => { ready = true; if (id === token) onError('Không tải được phần điều khiển của YouTube. Kiểm tra mạng hoặc tiện ích chặn quảng cáo.'); });
    },
    off: turnOff, pauseVideo: () => call('pauseVideo'),
    volume(v) { v = Math.round(v); if (yt && Math.abs(v - vol) >= 3 | (v === 0 && vol !== 0)) { vol = v; call('setVolume', v); } },
    pause() { hidden = true; resume = call('getPlayerState') === 1; call('pauseVideo'); css.domElement.style.visibility = 'hidden'; },
    resume() { hidden = false; if (resume) call('playVideo'); resume = false; },
    resize(w, h) { css.setSize(w, h); },
    render(camera) {
      if (!obj || hidden) return; const seen = camera.position.z > mesh.position.z + 0.1; css.domElement.style.visibility = seen ? 'visible' : 'hidden'; if (seen) css.render(scene, camera);
    },
  };
  return led;
}
