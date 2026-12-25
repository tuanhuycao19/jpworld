import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { grounded, tileMaterial } from './textures.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Gom hình khối theo vật liệu để cả thành phố chỉ tốn vài draw call.
export class Batch {
  constructor() { this.flat = []; this.byMat = new Map(); this.colliders = []; this.m = new THREE.Matrix4(); this.color = new THREE.Color(); }
  at(x, z, ry, fn, y = 0) {
    const prev = this.m;
    this.m = prev.clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z));
    fn(); this.m = prev;
  }
  add(geo, color, x, y, z, rx = 0, ry = 0, rz = 0, list = null) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (!list) g.deleteAttribute('uv');
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z)).applyMatrix4(this.m);
    this.color.set(color);
    const n = g.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) this.color.toArray(c, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    (list ?? this.flat).push(g); return this;
  }
  round(c, w, h, d, r, x, y, z) { return this.add(new RoundedBoxGeometry(w, h, d, 2, r), c, x, y + h / 2, z); }
  box(c, w, h, d, x, y, z, ry = 0, rz = 0) { return this.add(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, 0, ry, rz); }
  cyl(c, r1, r2, h, x, y, z, seg = 10) { return this.add(new THREE.CylinderGeometry(r1, r2, h, Math.max(seg, 12)), c, x, y + h / 2, z); }
  ball(c, r, x, y, z, sy = 1, d = 1) { const g = new THREE.IcosahedronGeometry(r, d); g.scale(1, sy, 1); return this.add(g, c, x, y, z); }
  // Mái ngói Nhật: khối chóp cụt với diềm hất lên
  roof(c, w, h, d, x, y, z, top = 0.45) {
    const g = new THREE.CylinderGeometry(top * 0.7071, 0.7071, 1, 4, 6); g.rotateY(Math.PI / 4);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = 0.5 - p.getY(i), corner = Math.min(Math.abs(p.getX(i)), Math.abs(p.getZ(i))) * 2;
      p.setXYZ(i, p.getX(i) * w, (p.getY(i) + 0.5 - 0.22 * Math.sin(Math.PI * Math.min(1, t)) + 0.16 * t * t * corner) * h, p.getZ(i) * d);
    }
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(4, Math.round((w + d) * 0.9)), uv.getY(i) * Math.max(1, Math.round((Math.min(w, d) * 0.5 + h) * 0.45)));
    const n = g.toNonIndexed(); n.computeVertexNormals(); this.tiles ??= tileMaterial(); if (!this.byMat.has(this.tiles)) this.byMat.set(this.tiles, []);
    return this.add(n, c, x, y, z, 0, 0, 0, this.byMat.get(this.tiles));
  }
  walls(mat, w, h, d, x, z, y = 0, tile = 16) {
    if (!this.byMat.has(mat)) this.byMat.set(mat, []);
    for (const [len, ry, ox, oz] of [[w, 0, 0, d / 2], [w, Math.PI, 0, -d / 2], [d, Math.PI / 2, w / 2, 0], [d, -Math.PI / 2, -w / 2, 0]]) {
      const g = new THREE.PlaneGeometry(len, h), uv = g.attributes.uv;
      const u = Math.max(1, Math.round((len / tile) * 4)) / 4, v = Math.max(1, Math.round((h / 14) * 4)) / 4;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
      g.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).setPosition(x + ox, y + h / 2, z + oz)).applyMatrix4(this.m);
      this.byMat.get(mat).push(g);
    }
  }
  solid(w, d, x, z, h = 50) {
    const a = new THREE.Vector3(x - w / 2, 0, z - d / 2).applyMatrix4(this.m), b = new THREE.Vector3(x + w / 2, 0, z + d / 2).applyMatrix4(this.m);
    this.colliders.push({ x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z), h });
  }
  build(parent, { rough = 0.8, ground = false } = {}) {
    const mesh = (gs, mat) => { const m = new THREE.Mesh(mergeGeometries(gs), mat); m.castShadow = m.receiveShadow = true; parent.add(m); gs.forEach((g) => g.dispose()); return m; };
    const flat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough }); if (this.flat.length) mesh(this.flat, ground ? grounded(flat) : flat);
    this.byMat.forEach((gs, mat) => mesh(gs, mat));
  }
}
