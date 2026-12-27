// node_modules/three-pathfinding/dist/three-pathfinding.module.js
import { BufferAttribute as t, BufferGeometry as e, Vector3 as s, Plane as r, Triangle as n, Object3D as o, Mesh as i, SphereGeometry as h, MeshBasicMaterial as c, BoxGeometry as a, LineBasicMaterial as u, Line as l } from "./three.mjs";
var d = class {
  static roundNumber(t2, e2) {
    const s2 = Math.pow(10, e2);
    return Math.round(t2 * s2) / s2;
  }
  static sample(t2) {
    return t2[Math.floor(Math.random() * t2.length)];
  }
  static distanceToSquared(t2, e2) {
    var s2 = t2.x - e2.x, r2 = t2.y - e2.y, n2 = t2.z - e2.z;
    return s2 * s2 + r2 * r2 + n2 * n2;
  }
  static isPointInPoly(t2, e2) {
    for (var s2 = false, r2 = -1, n2 = t2.length, o2 = n2 - 1; ++r2 < n2; o2 = r2) (t2[r2].z <= e2.z && e2.z < t2[o2].z || t2[o2].z <= e2.z && e2.z < t2[r2].z) && e2.x < (t2[o2].x - t2[r2].x) * (e2.z - t2[r2].z) / (t2[o2].z - t2[r2].z) + t2[r2].x && (s2 = !s2);
    return s2;
  }
  static isVectorInPolygon(t2, e2, s2) {
    var r2 = 1e5, n2 = -1e5, o2 = [];
    return e2.vertexIds.forEach((t3) => {
      r2 = Math.min(s2[t3].y, r2), n2 = Math.max(s2[t3].y, n2), o2.push(s2[t3]);
    }), !!(t2.y < n2 + 0.5 && t2.y > r2 - 0.5 && this.isPointInPoly(o2, t2));
  }
  static triarea2(t2, e2, s2) {
    return (s2.x - t2.x) * (e2.z - t2.z) - (e2.x - t2.x) * (s2.z - t2.z);
  }
  static vequal(t2, e2) {
    return this.distanceToSquared(t2, e2) < 1e-5;
  }
  static mergeVertices(s2, r2 = 1e-4) {
    r2 = Math.max(r2, Number.EPSILON);
    for (var n2 = {}, o2 = s2.getIndex(), i2 = s2.getAttribute("position"), h2 = o2 ? o2.count : i2.count, c2 = 0, a2 = [], u2 = [], l2 = Math.log10(1 / r2), d2 = Math.pow(10, l2), p2 = 0; p2 < h2; p2++) {
      var g2 = o2 ? o2.getX(p2) : p2, f2 = "";
      f2 += ~~(i2.getX(g2) * d2) + ",", f2 += ~~(i2.getY(g2) * d2) + ",", (f2 += ~~(i2.getZ(g2) * d2) + ",") in n2 ? a2.push(n2[f2]) : (u2.push(i2.getX(g2)), u2.push(i2.getY(g2)), u2.push(i2.getZ(g2)), n2[f2] = c2, a2.push(c2), c2++);
    }
    const v2 = new t(new Float32Array(u2), i2.itemSize, i2.normalized), b = new e();
    return b.setAttribute("position", v2), b.setIndex(a2), b;
  }
};
var p = class {
  constructor(t2) {
    this.content = [], this.scoreFunction = t2;
  }
  push(t2) {
    this.content.push(t2), this.sinkDown(this.content.length - 1);
  }
  pop() {
    const t2 = this.content[0], e2 = this.content.pop();
    return this.content.length > 0 && (this.content[0] = e2, this.bubbleUp(0)), t2;
  }
  remove(t2) {
    const e2 = this.content.indexOf(t2), s2 = this.content.pop();
    e2 !== this.content.length - 1 && (this.content[e2] = s2, this.scoreFunction(s2) < this.scoreFunction(t2) ? this.sinkDown(e2) : this.bubbleUp(e2));
  }
  size() {
    return this.content.length;
  }
  rescoreElement(t2) {
    this.sinkDown(this.content.indexOf(t2));
  }
  sinkDown(t2) {
    const e2 = this.content[t2];
    for (; t2 > 0; ) {
      const s2 = (t2 + 1 >> 1) - 1, r2 = this.content[s2];
      if (!(this.scoreFunction(e2) < this.scoreFunction(r2))) break;
      this.content[s2] = e2, this.content[t2] = r2, t2 = s2;
    }
  }
  bubbleUp(t2) {
    const e2 = this.content.length, s2 = this.content[t2], r2 = this.scoreFunction(s2);
    for (; ; ) {
      const n2 = t2 + 1 << 1, o2 = n2 - 1;
      let i2, h2 = null;
      if (o2 < e2 && (i2 = this.scoreFunction(this.content[o2]), i2 < r2 && (h2 = o2)), n2 < e2 && this.scoreFunction(this.content[n2]) < (null === h2 ? r2 : i2) && (h2 = n2), null === h2) break;
      this.content[t2] = this.content[h2], this.content[h2] = s2, t2 = h2;
    }
  }
};
var g = class {
  constructor() {
    this.portals = [];
  }
  push(t2, e2) {
    void 0 === e2 && (e2 = t2), this.portals.push({ left: t2, right: e2 });
  }
  stringPull() {
    const t2 = this.portals, e2 = [];
    let s2, r2, n2, o2 = 0, i2 = 0, h2 = 0;
    s2 = t2[0].left, r2 = t2[0].left, n2 = t2[0].right, e2.push(s2);
    for (let c2 = 1; c2 < t2.length; c2++) {
      const a2 = t2[c2].left, u2 = t2[c2].right;
      if (d.triarea2(s2, n2, u2) <= 0) {
        if (!(d.vequal(s2, n2) || d.triarea2(s2, r2, u2) > 0)) {
          e2.push(r2), s2 = r2, o2 = i2, r2 = s2, n2 = s2, i2 = o2, h2 = o2, c2 = o2;
          continue;
        }
        n2 = u2, h2 = c2;
      }
      if (d.triarea2(s2, r2, a2) >= 0) {
        if (!(d.vequal(s2, r2) || d.triarea2(s2, n2, a2) < 0)) {
          e2.push(n2), s2 = n2, o2 = h2, r2 = s2, n2 = s2, i2 = o2, h2 = o2, c2 = o2;
          continue;
        }
        r2 = a2, i2 = c2;
      }
    }
    return 0 !== e2.length && d.vequal(e2[e2.length - 1], t2[t2.length - 1].left) || e2.push(t2[t2.length - 1].left), this.path = e2, e2;
  }
};
var f = class {
  constructor() {
    this.zones = {};
  }
  static createZone(t2, e2 = 1e-4) {
    return class {
      static buildZone(t3, e3) {
        const r2 = this._buildNavigationMesh(t3, e3), n2 = {};
        r2.vertices.forEach((t4) => {
          t4.x = d.roundNumber(t4.x, 2), t4.y = d.roundNumber(t4.y, 2), t4.z = d.roundNumber(t4.z, 2);
        }), n2.vertices = r2.vertices;
        const o2 = this._buildPolygonGroups(r2);
        return n2.groups = new Array(o2.length), o2.forEach((t4, e4) => {
          const r3 = /* @__PURE__ */ new Map();
          t4.forEach((t5, e5) => {
            r3.set(t5, e5);
          });
          const o3 = new Array(t4.length);
          t4.forEach((t5, e5) => {
            const i2 = [];
            t5.neighbours.forEach((t6) => i2.push(r3.get(t6)));
            const h2 = [];
            t5.neighbours.forEach((e6) => h2.push(this._getSharedVerticesInOrder(t5, e6)));
            const c2 = new s(0, 0, 0);
            c2.add(n2.vertices[t5.vertexIds[0]]), c2.add(n2.vertices[t5.vertexIds[1]]), c2.add(n2.vertices[t5.vertexIds[2]]), c2.divideScalar(3), c2.x = d.roundNumber(c2.x, 2), c2.y = d.roundNumber(c2.y, 2), c2.z = d.roundNumber(c2.z, 2), o3[e5] = { id: e5, neighbours: i2, vertexIds: t5.vertexIds, centroid: c2, portals: h2 };
          }), n2.groups[e4] = o3;
        }), n2;
      }
      static _buildNavigationMesh(t3, e3) {
        return t3 = d.mergeVertices(t3, e3), this._buildPolygonsFromGeometry(t3);
      }
      static _spreadGroupId(t3) {
        let e3 = /* @__PURE__ */ new Set([t3]);
        for (; e3.size > 0; ) {
          const s2 = e3;
          e3 = /* @__PURE__ */ new Set(), s2.forEach((s3) => {
            s3.group = t3.group, s3.neighbours.forEach((t4) => {
              void 0 === t4.group && e3.add(t4);
            });
          });
        }
      }
      static _buildPolygonGroups(t3) {
        const e3 = [];
        return t3.polygons.forEach((t4) => {
          void 0 !== t4.group ? e3[t4.group].push(t4) : (t4.group = e3.length, this._spreadGroupId(t4), e3.push([t4]));
        }), e3;
      }
      static _buildPolygonNeighbours(t3, e3) {
        const s2 = /* @__PURE__ */ new Set(), r2 = e3[t3.vertexIds[1]], n2 = e3[t3.vertexIds[2]];
        return e3[t3.vertexIds[0]].forEach((e4) => {
          e4 !== t3 && (r2.includes(e4) || n2.includes(e4)) && s2.add(e4);
        }), r2.forEach((e4) => {
          e4 !== t3 && n2.includes(e4) && s2.add(e4);
        }), s2;
      }
      static _buildPolygonsFromGeometry(t3) {
        const e3 = [], r2 = [], n2 = t3.attributes.position, o2 = t3.index, i2 = [];
        for (let t4 = 0; t4 < n2.count; t4++) r2.push(new s().fromBufferAttribute(n2, t4)), i2[t4] = [];
        for (let s2 = 0; s2 < t3.index.count; s2 += 3) {
          const t4 = o2.getX(s2), r3 = o2.getX(s2 + 1), n3 = o2.getX(s2 + 2), h2 = { vertexIds: [t4, r3, n3], neighbours: null };
          e3.push(h2), i2[t4].push(h2), i2[r3].push(h2), i2[n3].push(h2);
        }
        return e3.forEach((t4) => {
          t4.neighbours = this._buildPolygonNeighbours(t4, i2);
        }), { polygons: e3, vertices: r2 };
      }
      static _getSharedVerticesInOrder(t3, e3) {
        const s2 = t3.vertexIds, r2 = s2[0], n2 = s2[1], o2 = s2[2], i2 = e3.vertexIds, h2 = i2.includes(r2), c2 = i2.includes(n2), a2 = i2.includes(o2);
        return h2 && c2 && a2 ? Array.from(s2) : h2 && c2 ? [r2, n2] : c2 && a2 ? [n2, o2] : h2 && a2 ? [o2, r2] : (console.warn("Error processing navigation mesh neighbors; neighbors with <2 shared vertices found."), []);
      }
    }.buildZone(t2, e2);
  }
  setZoneData(t2, e2) {
    this.zones[t2] = e2;
  }
  getRandomNode(t2, e2, r2, n2) {
    if (!this.zones[t2]) return new s();
    r2 = r2 || null, n2 = n2 || 0;
    const o2 = [];
    return this.zones[t2].groups[e2].forEach((t3) => {
      r2 && n2 ? d.distanceToSquared(r2, t3.centroid) < n2 * n2 && o2.push(t3.centroid) : o2.push(t3.centroid);
    }), d.sample(o2) || new s();
  }
  getClosestNode(t2, e2, s2, r2 = false) {
    const n2 = this.zones[e2].vertices;
    let o2 = null, i2 = Infinity;
    return this.zones[e2].groups[s2].forEach((e3) => {
      const s3 = d.distanceToSquared(e3.centroid, t2);
      s3 < i2 && (!r2 || d.isVectorInPolygon(t2, e3, n2)) && (o2 = e3, i2 = s3);
    }), o2;
  }
  findPath(t2, e2, r2, n2) {
    const o2 = this.zones[r2].groups[n2], i2 = this.zones[r2].vertices, h2 = this.getClosestNode(t2, r2, n2, true), c2 = this.getClosestNode(e2, r2, n2, true);
    if (!h2 || !c2) return null;
    const a2 = class {
      static init(t3) {
        for (let e3 = 0; e3 < t3.length; e3++) {
          const s2 = t3[e3];
          s2.f = 0, s2.g = 0, s2.h = 0, s2.cost = 1, s2.visited = false, s2.closed = false, s2.parent = null;
        }
      }
      static cleanUp(t3) {
        for (let e3 = 0; e3 < t3.length; e3++) {
          const s2 = t3[e3];
          delete s2.f, delete s2.g, delete s2.h, delete s2.cost, delete s2.visited, delete s2.closed, delete s2.parent;
        }
      }
      static heap() {
        return new p(function(t3) {
          return t3.f;
        });
      }
      static search(t3, e3, s2) {
        this.init(t3);
        const r3 = this.heap();
        for (r3.push(e3); r3.size() > 0; ) {
          const e4 = r3.pop();
          if (e4 === s2) {
            let t4 = e4;
            const s3 = [];
            for (; t4.parent; ) s3.push(t4), t4 = t4.parent;
            return this.cleanUp(s3), s3.reverse();
          }
          e4.closed = true;
          const n3 = this.neighbours(t3, e4);
          for (let t4 = 0, o3 = n3.length; t4 < o3; t4++) {
            const o4 = n3[t4];
            if (o4.closed) continue;
            const i3 = e4.g + o4.cost, h3 = o4.visited;
            if (!h3 || i3 < o4.g) {
              if (o4.visited = true, o4.parent = e4, !o4.centroid || !s2.centroid) throw new Error("Unexpected state");
              o4.h = o4.h || this.heuristic(o4.centroid, s2.centroid), o4.g = i3, o4.f = o4.g + o4.h, h3 ? r3.rescoreElement(o4) : r3.push(o4);
            }
          }
        }
        return [];
      }
      static heuristic(t3, e3) {
        return d.distanceToSquared(t3, e3);
      }
      static neighbours(t3, e3) {
        const s2 = [];
        for (let r3 = 0; r3 < e3.neighbours.length; r3++) s2.push(t3[e3.neighbours[r3]]);
        return s2;
      }
    }.search(o2, h2, c2), u2 = function(t3, e3) {
      for (var s2 = 0; s2 < t3.neighbours.length; s2++) if (t3.neighbours[s2] === e3.id) return t3.portals[s2];
    }, l2 = new g();
    l2.push(t2);
    for (let t3 = 0; t3 < a2.length; t3++) {
      const e3 = a2[t3], s2 = a2[t3 + 1];
      if (s2) {
        const t4 = u2(e3, s2);
        l2.push(i2[t4[0]], i2[t4[1]]);
      }
    }
    l2.push(e2), l2.stringPull();
    const f2 = l2.path.map((t3) => new s(t3.x, t3.y, t3.z));
    return f2.shift(), f2;
  }
};
f.prototype.getGroup = (function() {
  const t2 = new r();
  return function(e2, s2, r2 = false) {
    if (!this.zones[e2]) return null;
    let n2 = null, o2 = Math.pow(50, 2);
    const i2 = this.zones[e2];
    for (let e3 = 0; e3 < i2.groups.length; e3++) {
      const h2 = i2.groups[e3];
      for (const c2 of h2) {
        if (r2 && (t2.setFromCoplanarPoints(i2.vertices[c2.vertexIds[0]], i2.vertices[c2.vertexIds[1]], i2.vertices[c2.vertexIds[2]]), Math.abs(t2.distanceToPoint(s2)) < 0.01) && d.isPointInPoly([i2.vertices[c2.vertexIds[0]], i2.vertices[c2.vertexIds[1]], i2.vertices[c2.vertexIds[2]]], s2)) return e3;
        const h3 = d.distanceToSquared(c2.centroid, s2);
        h3 < o2 && (n2 = e3, o2 = h3);
      }
    }
    return n2;
  };
})(), f.prototype.clampStep = (function() {
  const t2 = new s(), e2 = new r(), o2 = new n(), i2 = new s();
  let h2, c2, a2 = new s();
  return function(s2, r2, n2, u2, l2, d2) {
    const p2 = this.zones[u2].vertices, g2 = this.zones[u2].groups[l2], f2 = [n2], v2 = {};
    v2[n2.id] = 0, h2 = void 0, a2.set(0, 0, 0), c2 = Infinity, e2.setFromCoplanarPoints(p2[n2.vertexIds[0]], p2[n2.vertexIds[1]], p2[n2.vertexIds[2]]), e2.projectPoint(r2, t2), i2.copy(t2);
    for (let e3 = f2.pop(); e3; e3 = f2.pop()) {
      o2.set(p2[e3.vertexIds[0]], p2[e3.vertexIds[1]], p2[e3.vertexIds[2]]), o2.closestPointToPoint(i2, t2), t2.distanceToSquared(i2) < c2 && (h2 = e3, a2.copy(t2), c2 = t2.distanceToSquared(i2));
      const s3 = v2[e3.id];
      if (!(s3 > 2)) for (let t3 = 0; t3 < e3.neighbours.length; t3++) {
        const r3 = g2[e3.neighbours[t3]];
        r3.id in v2 || (f2.push(r3), v2[r3.id] = s3 + 1);
      }
    }
    return d2.copy(a2), h2;
  };
})();
var v = class extends o {
  constructor() {
    super(), this._playerMarker = new i(new h(0.25, 32, 32), new c({ color: 15631215 })), this._targetMarker = new i(new a(0.3, 0.3, 0.3), new c({ color: 14469912 })), this._nodeMarker = new i(new a(0.1, 0.8, 0.1), new c({ color: 4417387 })), this._stepMarker = new i(new a(0.1, 1, 0.1), new c({ color: 14472114 })), this._pathMarker = new o(), this._pathLineMaterial = new u({ color: 41903, linewidth: 2 }), this._pathPointMaterial = new c({ color: 41903 }), this._pathPointGeometry = new h(0.08), this._markers = [this._playerMarker, this._targetMarker, this._nodeMarker, this._stepMarker, this._pathMarker], this._markers.forEach((t2) => {
      t2.visible = false, this.add(t2);
    });
  }
  setPath(s2) {
    for (; this._pathMarker.children.length; ) this._pathMarker.children[0].visible = false, this._pathMarker.remove(this._pathMarker.children[0]);
    s2 = [this._playerMarker.position].concat(s2);
    const r2 = new e();
    r2.setAttribute("position", new t(new Float32Array(3 * s2.length), 3));
    for (let t2 = 0; t2 < s2.length; t2++) r2.attributes.position.setXYZ(t2, s2[t2].x, s2[t2].y + 0.2, s2[t2].z);
    this._pathMarker.add(new l(r2, this._pathLineMaterial));
    for (let t2 = 0; t2 < s2.length - 1; t2++) {
      const e2 = new i(this._pathPointGeometry, this._pathPointMaterial);
      e2.position.copy(s2[t2]), e2.position.y += 0.2, this._pathMarker.add(e2);
    }
    return this._pathMarker.visible = true, this;
  }
  setPlayerPosition(t2) {
    return this._playerMarker.position.copy(t2), this._playerMarker.visible = true, this;
  }
  setTargetPosition(t2) {
    return this._targetMarker.position.copy(t2), this._targetMarker.visible = true, this;
  }
  setNodePosition(t2) {
    return this._nodeMarker.position.copy(t2), this._nodeMarker.visible = true, this;
  }
  setStepPosition(t2) {
    return this._stepMarker.position.copy(t2), this._stepMarker.visible = true, this;
  }
  reset() {
    for (; this._pathMarker.children.length; ) this._pathMarker.children[0].visible = false, this._pathMarker.remove(this._pathMarker.children[0]);
    return this._markers.forEach((t2) => {
      t2.visible = false;
    }), this;
  }
};
export {
  f as Pathfinding,
  v as PathfindingHelper
};
