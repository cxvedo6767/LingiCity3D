var $ = function(id) { return document.getElementById(id); };

var TOTAL_MISSIONS = P.length;
var MAX_SCORE = TOTAL_MISSIONS * 20;

var lang = "en";
var done = 0;
var score = 0;
var mi = 0;
var si = 0;
var tries = 0;
var locked = false;
var talking = true;
var finished = false;
var currentCorrectAnswer = "";
var activeInterior = null;
var finaleTimeout = null;
var toastTimeout = null;

window.getCurrentCorrectAnswer = function() {
  return currentCorrectAnswer;
};

window.showToast = function(text) {
  var el = $("toast");
  if (!el) return;
  el.textContent = text;
  el.classList.remove("hide");
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(function() {
    el.classList.add("hide");
  }, 2400);
};

// ---------- 3D Scene ----------
var S = new THREE.Scene();
(function() {
  var c = document.createElement("canvas");
  c.width = 2;
  c.height = 256;
  var g = c.getContext("2d");
  var gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#3f8fd4");
  gr.addColorStop(1, "#dcf1f9");
  g.fillStyle = gr;
  g.fillRect(0, 0, 2, 256);
  S.background = new THREE.CanvasTexture(c);
})();
S.fog = new THREE.Fog(0xd5ecf5, 65, 185);

var R = new THREE.WebGLRenderer({ antialias: true });
R.setSize(innerWidth, innerHeight);
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.shadowMap.enabled = true;
R.xr.enabled = true;
R.xr.setReferenceSpaceType("local-floor");
document.body.appendChild(R.domElement);

var C = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 300);
C.position.set(0, 17, 28);

var rig = new THREE.Group();
rig.add(C);
S.add(rig);

var hemi = new THREE.HemisphereLight(0xffffff, 0x678a57, 0.9);
S.add(hemi);

var sun = new THREE.DirectionalLight(0xffffff, 0.88);
sun.position.set(42, 64, 34);
sun.castShadow = true;
sun.shadow.camera.left = -95;
sun.shadow.camera.right = 95;
sun.shadow.camera.top = 95;
sun.shadow.camera.bottom = -95;
sun.shadow.mapSize.set(1024, 1024);
S.add(sun);

function M(c, o) {
  return new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
}

function box(w, h, d, c, x, y, z, parent) {
  var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  (parent || S).add(m);
  return m;
}

function tex(t, w, h, font, bg, fg) {
  var c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  var g = c.getContext("2d");
  if (bg) {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
  }
  g.fillStyle = fg || "#fff";
  g.font = font;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(t, w / 2, h / 2);
  return new THREE.CanvasTexture(c);
}

function label(t, x, y, z, sx) {
  var s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: tex(t, 512, 128, "700 60px 'Noto Sans Georgian',sans-serif", "rgba(16,38,59,.88)"),
    fog: false
  }));
  s.scale.set(sx || 7.6, sx ? sx / 4 : 1.9, 1);
  s.position.set(x, y, z);
  S.add(s);
  return s;
}

var WORLD_LIMIT = 115;
var ground = new THREE.Mesh(new THREE.PlaneGeometry(270, 270), M(0x86be7d));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
S.add(ground);

// Wide avenues, ring boulevards & sidewalks
[
  [0, 0, 250, 12],
  [0, 0, 12, 250],
  [0, -56, 210, 9],
  [0, 56, 210, 9],
  [-56, 0, 9, 210],
  [56, 0, 9, 210]
].forEach(function(r) {
  var m = new THREE.Mesh(new THREE.PlaneGeometry(r[2], r[3]), M(0x474c54));
  m.rotation.x = -Math.PI / 2;
  m.position.set(r[0], 0.02, r[1]);
  m.receiveShadow = true;
  S.add(m);
});

// Sidewalk borders along main avenue
[-7.2, 7.2].forEach(function(sz) {
  var sw = new THREE.Mesh(new THREE.PlaneGeometry(240, 2.2), M(0xc8cfd4));
  sw.rotation.x = -Math.PI / 2;
  sw.position.set(0, 0.03, sz);
  sw.receiveShadow = true;
  S.add(sw);
});

// Crosswalks & lane stripes
for (var i = -102; i <= 102; i += 6) {
  var l = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.35), M(0xf7f7f7));
  l.rotation.x = -Math.PI / 2;
  l.position.set(i, 0.04, 0);
  S.add(l);
}
[-10, 10].forEach(function(zx) {
  for (var zz = -4.5; zz <= 4.5; zz += 1.5) {
    var zebra = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.65), M(0xffffff));
    zebra.rotation.x = -Math.PI / 2;
    zebra.position.set(zx, 0.04, zz);
    S.add(zebra);
  }
});

// ---------- Squares, Gardens & Parks (სკვერები და ბაღები) ----------
var parkZones = [
  { name: "ცენტრალური სკვერი", x: 0, z: 0, w: 22, d: 22 },
  { name: "მზის ბაღი", x: -28, z: -2, w: 24, d: 20 },
  { name: "სკოლის ეზოს სკვერი", x: 56, z: -38, w: 22, d: 18 },
  { name: "პანორამის ბაღი", x: -48, z: -48, w: 28, d: 28 }
];

function buildGardenSquare(x, z, w, d) {
  // Lawn bed
  var lawn = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M(0x74b36b));
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(x, 0.025, z);
  lawn.receiveShadow = true;
  S.add(lawn);

  // Cross stone paths
  var p1 = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.92, 2.2), M(0xd8cfc0));
  p1.rotation.x = -Math.PI / 2;
  p1.position.set(x, 0.035, z);
  p1.receiveShadow = true;
  S.add(p1);

  var p2 = new THREE.Mesh(new THREE.PlaneGeometry(2.2, d * 0.92), M(0xd8cfc0));
  p2.rotation.x = -Math.PI / 2;
  p2.position.set(x, 0.035, z);
  p2.receiveShadow = true;
  S.add(p2);

  // Garden pergola / arch
  box(0.32, 3.2, 0.32, 0x7c5332, x - 3.2, 1.6, z - 3.2);
  box(0.32, 3.2, 0.32, 0x7c5332, x + 3.2, 1.6, z - 3.2);
  box(0.32, 3.2, 0.32, 0x7c5332, x - 3.2, 1.6, z + 3.2);
  box(0.32, 3.2, 0.32, 0x7c5332, x + 3.2, 1.6, z + 3.2);
  for (var rb = -3; rb <= 3; rb += 1.5) {
    box(7.0, 0.2, 0.25, 0x9c6a43, x, 3.3, z + rb);
  }
}

buildGardenSquare(-28, -2, 22, 18);
buildGardenSquare(56, -38, 20, 16);
buildGardenSquare(-48, -48, 26, 26);

var AB = []; // Outer solid box colliders [x, z, halfW, halfD]
var BL = []; // Camera raycast obstacles
var INTERIORS = []; // Enterable buildings with interior bounds & props
var cr = new THREE.Raycaster();
var camYaw = 0;
var view = 0;
var zoom = 1;
var VW = [
  { d: 22, h: 15 },
  { d: 11, h: 6.5 },
  { d: 5, h: 42 },
  { d: 0, h: 2.4, fp: 1 }
];

// Decorational outer buildings (solid)
function solidBuilding(x, z, w, d, h, wall, roof, front) {
  BL.push(box(w, h, d, wall, x, h / 2, z));
  AB.push([x, z, w / 2, d / 2]);
  var r = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.36, 4), M(roof));
  r.rotation.y = Math.PI / 4;
  r.position.set(x, h + h * 0.18, z);
  r.castShadow = true;
  S.add(r);
  BL.push(r);
  box(2.1, 3, 0.35, 0x5a3b22, x, 1.5, z + front * d / 2);
  [-1, 1].forEach(function(k) {
    box(1.6, 1.6, 0.35, 0xbfe6f5, x + k * w * 0.3, h * 0.55, z + front * d / 2);
  });
}

// Enterable buildings with doorway opening & interior furniture/floor
function enterableBuilding(opts) {
  var x = opts.x;
  var z = opts.z;
  var w = opts.w;
  var d = opts.d;
  var h = opts.h;
  var wall = opts.wall;
  var roof = opts.roof;
  var floorColor = opts.floorColor || 0xe8dec8;
  var title = opts.title || "";
  var doorSide = opts.doorSide || 1; // +1 means +Z front, -1 means -Z front

  var wallT = 0.65;
  var doorW = 3.8;
  var halfW = w / 2;
  var halfD = d / 2;

  // Interior floor
  var fl = new THREE.Mesh(new THREE.PlaneGeometry(w - wallT, d - wallT), M(floorColor));
  fl.rotation.x = -Math.PI / 2;
  fl.position.set(x, 0.05, z);
  fl.receiveShadow = true;
  S.add(fl);

  // Left & Right walls
  var leftWall = box(wallT, h, d, wall, x - halfW + wallT / 2, h / 2, z);
  var rightWall = box(wallT, h, d, wall, x + halfW - wallT / 2, h / 2, z);
  BL.push(leftWall, rightWall);
  AB.push([x - halfW + wallT / 2, z, wallT / 2, halfD]);
  AB.push([x + halfW - wallT / 2, z, wallT / 2, halfD]);

  // Back wall (+Z or -Z opposite of door)
  var backZ = z - doorSide * (halfD - wallT / 2);
  var backWall = box(w, h, wallT, wall, x, h / 2, backZ);
  BL.push(backWall);
  AB.push([x, backZ, halfW, wallT / 2]);

  // Front wall split around doorway
  var frontZ = z + doorSide * (halfD - wallT / 2);
  var sideSegW = Math.max(1.5, (w - doorW) / 2);
  var segOffset = doorW / 2 + sideSegW / 2;
  var fwLeft = box(sideSegW, h, wallT, wall, x - segOffset, h / 2, frontZ);
  var fwRight = box(sideSegW, h, wallT, wall, x + segOffset, h / 2, frontZ);
  var headerBeam = box(doorW, h - 3.3, wallT, wall, x, 3.3 + (h - 3.3) / 2, frontZ);
  BL.push(fwLeft, fwRight, headerBeam);

  AB.push([x - segOffset, frontZ, sideSegW / 2, wallT / 2]);
  AB.push([x + segOffset, frontZ, sideSegW / 2, wallT / 2]);

  // Cone roof above building
  var r = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.34, 4), M(roof));
  r.rotation.y = Math.PI / 4;
  r.position.set(x, h + h * 0.17, z);
  r.castShadow = true;
  S.add(r);
  BL.push(r);

  // Welcome mat at doorway
  var mat = new THREE.Mesh(new THREE.PlaneGeometry(doorW * 0.85, 1.5), M(0xd96b43));
  mat.rotation.x = -Math.PI / 2;
  mat.position.set(x, 0.06, z + doorSide * (halfD + 0.4));
  S.add(mat);

  if (title) {
    label(title, x, h + h * 0.48, z, 7.2);
  }

  var roomObj = {
    title: title,
    x: x,
    z: z,
    halfW: halfW - wallT,
    halfD: halfD - wallT,
    props: []
  };

  if (typeof opts.buildInterior === "function") {
    opts.buildInterior(roomObj);
  }

  INTERIORS.push(roomObj);
  return roomObj;
}

// 1. Enterable Cafe (Mission 0)
enterableBuilding({
  x: -28, z: -24, w: 13, d: 11, h: 6.2,
  wall: 0xf2d7a0, roof: 0xb5523b, floorColor: 0xe6cfb2,
  doorSide: 1, title: P[0].ic + " " + P[0].n,
  buildInterior: function(room) {
    // Bar counter & tables inside cafe
    box(4.2, 1.1, 1.1, 0x7a4b2a, room.x, 0.55, room.z - 2.6);
    room.props.push([room.x, room.z - 2.6, 2.1, 0.55]);
    box(1.6, 0.9, 1.6, 0x9c663b, room.x - 3.2, 0.45, room.z + 1.2);
    room.props.push([room.x - 3.2, room.z + 1.2, 0.8, 0.8]);
    box(1.6, 0.9, 1.6, 0x9c663b, room.x + 3.2, 0.45, room.z + 1.2);
    room.props.push([room.x + 3.2, room.z + 1.2, 0.8, 0.8]);
  }
});

// 2. Enterable Museum (Mission 2)
enterableBuilding({
  x: 32, z: -24, w: 16, d: 12, h: 7.2,
  wall: 0xe8e4dc, roof: 0x6a5b8a, floorColor: 0xd8dce3,
  doorSide: 1, title: P[2].ic + " " + P[2].n,
  buildInterior: function(room) {
    box(2.2, 1.2, 1.2, 0xc7ccd4, room.x - 3.5, 0.6, room.z);
    room.props.push([room.x - 3.5, room.z, 1.1, 0.6]);
    box(2.2, 1.2, 1.2, 0xc7ccd4, room.x + 3.5, 0.6, room.z);
    room.props.push([room.x + 3.5, room.z, 1.1, 0.6]);
  }
});

// 3. Enterable Bookshop (Mission 3)
enterableBuilding({
  x: -28, z: 26, w: 13, d: 11, h: 6.0,
  wall: 0xa9d3b8, roof: 0x3b7a8a, floorColor: 0xdfd3be,
  doorSide: -1, title: P[3].ic + " " + P[3].n,
  buildInterior: function(room) {
    box(4.5, 2.2, 0.7, 0x6f4527, room.x, 1.1, room.z + 3.2);
    room.props.push([room.x, room.z + 3.2, 2.25, 0.35]);
    box(1.8, 0.95, 1.1, 0x8a5a3a, room.x - 2.6, 0.48, room.z - 1.2);
    room.props.push([room.x - 2.6, room.z - 1.2, 0.9, 0.55]);
  }
});

// 4. Enterable Bakery (Mission 4)
enterableBuilding({
  x: 34, z: 28, w: 13, d: 11, h: 6.0,
  wall: 0xf7d8b5, roof: 0xc46a3b, floorColor: 0xf0dfc8,
  doorSide: -1, title: P[4].ic + " " + P[4].n,
  buildInterior: function(room) {
    box(4.0, 1.0, 1.1, 0x8f5b34, room.x, 0.5, room.z + 2.5);
    room.props.push([room.x, room.z + 2.5, 2.0, 0.55]);
  }
});

// 5. Enterable School (Mission 5) with desks & blackboard inside
enterableBuilding({
  x: 56, z: -24, w: 17, d: 13, h: 7.0,
  wall: 0xf4e4b8, roof: 0x2b6cb0, floorColor: 0xe2d5bc,
  doorSide: 1, title: P[5].ic + " " + P[5].n,
  buildInterior: function(room) {
    // Blackboard at back
    box(5.6, 2.2, 0.25, 0x1e3a2f, room.x, 2.1, room.z - 4.4);
    room.props.push([room.x, room.z - 4.4, 2.8, 0.2]);
    // Student desks
    [-3.4, 3.4].forEach(function(dx) {
      [-1.0, 1.8].forEach(function(dz) {
        box(2.2, 0.85, 1.0, 0xb5814c, room.x + dx, 0.42, room.z + dz);
        room.props.push([room.x + dx, room.z + dz, 1.1, 0.5]);
      });
    });
  }
});

// Panorama tower landmark (Mission 6)
solidBuilding(-48, -48, 9, 9, 10, 0xd8e2eb, 0x355c7d, 1);
label(P[6].ic + " " + P[6].n, -48, 14.5, -48, 7.2);

for (var c = 0; c < 4; c++) {
  box(1, 7.2, 1, 0xf4f1ea, 32 - 4.8 + c * 3.2, 3.6, -18.3);
}

// Surrounding city blocks
[
  [36, 10, 7.5, 7.5, 10], [-42, -10, 8, 8, 9], [-42, 14, 8, 7.5, 11],
  [44, -48, 9, 7, 8], [-16, -68, 8.5, 7.5, 9], [18, -68, 9, 8, 12],
  [68, 6, 8.5, 8.5, 13], [-68, 36, 8.5, 8.5, 10], [16, 70, 8.5, 7.5, 9],
  [66, 56, 9, 8.5, 11], [-72, -20, 7.5, 7.5, 8], [76, -24, 8.5, 8.5, 10],
  [-18, 54, 8, 7, 9], [22, 46, 7.5, 7.5, 10], [-68, 4, 8, 8, 9], [72, 34, 8, 7.5, 11]
].forEach(function(b, idx) {
  solidBuilding(
    b[0], b[1], b[2], b[3], b[4],
    [0xd9c9b8, 0xc7d3e0, 0xe3c9c9, 0xd5e2cc][idx % 4],
    [0x7a5a4a, 0x4a6a7a, 0x8a5a6a, 0x566e58][idx % 4],
    1
  );
});

// Trees around the city & gardens
for (var t = 0; t < 64; t++) {
  var a = t * 2.27;
  var rr = 18 + (t % 7) * 12;
  var tx = Math.cos(a) * rr;
  var tz = Math.sin(a) * rr;
  if (Math.abs(tx) < 7.5 || Math.abs(tz) < 7.5) continue;
  var blockedTree = false;
  for (var k = 0; k < AB.length; k++) {
    if (Math.abs(tx - AB[k][0]) < AB[k][2] + 2.2 && Math.abs(tz - AB[k][1]) < AB[k][3] + 2.2) {
      blockedTree = true;
      break;
    }
  }
  if (blockedTree) continue;
  box(0.55, 1.8, 0.55, 0x6b4a2b, tx, 0.9, tz);
  var cn = new THREE.Mesh(new THREE.ConeGeometry(1.85, 3.7, 7), M(t % 2 === 0 ? 0x2f7d46 : 0x3b8f52));
  cn.position.set(tx, 3.4, tz);
  cn.castShadow = true;
  S.add(cn);
}

// Central fountain
box(5.0, 0.75, 5.0, 0xb8c4cc, 0, 0.38, -6);
var wj = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 3.6, 8), M(0x6fc3ff));
wj.position.set(0, 1.9, -6);
S.add(wj);
AB.push([0, -6, 2.5, 2.5]);

// Streetlamps
for (var lx = -80; lx <= 80; lx += 16) {
  [-7.2, 7.2].forEach(function(lz) {
    box(0.22, 4.3, 0.22, 0x333333, lx, 2.15, lz);
    var bl = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfff2b0 }));
    bl.position.set(lx, 4.5, lz);
    S.add(bl);
  });
}

function getCurrentInterior(x, z) {
  for (var i = 0; i < INTERIORS.length; i++) {
    var rm = INTERIORS[i];
    if (Math.abs(x - rm.x) <= rm.halfW && Math.abs(z - rm.z) <= rm.halfD) {
      return rm;
    }
  }
  return null;
}

function hit(x, z) {
  var rm = getCurrentInterior(x, z);
  if (rm) {
    for (var p = 0; p < rm.props.length; p++) {
      var pr = rm.props[p];
      if (Math.abs(x - pr[0]) < pr[2] + 0.55 && Math.abs(z - pr[1]) < pr[3] + 0.55) {
        return true;
      }
    }
    return false;
  }

  for (var i = 0; i < AB.length; i++) {
    var b = AB[i];
    if (Math.abs(x - b[0]) < b[2] + 0.65 && Math.abs(z - b[1]) < b[3] + 0.65) {
      return true;
    }
  }
  return false;
}

// Garden flowers & benches
for (var fl = 0; fl < 160; fl++) {
  var fx2 = (Math.random() - 0.5) * 195;
  var fz2 = (Math.random() - 0.5) * 195;
  if (Math.abs(fx2) < 7.2 || Math.abs(fz2) < 7.2 || hit(fx2, fz2)) continue;
  box(0.3, 0.3, 0.3, [0xff6a8a, 0xffd84a, 0xffffff, 0xb48aff][fl % 4], fx2, 0.16, fz2);
}

[
  [-11, -11], [11, -11], [-11, 11], [11, 11],
  [-28, 5], [-28, -9], [56, -42], [56, -33], [-48, -41]
].forEach(function(b) {
  box(2.5, 0.45, 0.85, 0x8a5a3a, b[0], 0.5, b[1]);
  box(2.5, 0.85, 0.16, 0x8a5a3a, b[0], 1.05, b[1] - 0.42);
});

// Traffic cars on wide roads
var cars = [];
[
  [0xd24a3a, -1, -2.6, 10, "x"],
  [0x3a6ed2, 1, 2.6, 11, "x"],
  [0xe3b02c, -1, -2.6, 13, "x"],
  [0x45a29e, 1, 2.6, 9, "x"],
  [0xe06d53, -1, -2.6, 10, "z"],
  [0x5b8def, 1, 2.6, 11, "z"]
].forEach(function(c2, idx) {
  var g = new THREE.Group();
  var w = c2[4] === "x" ? 3.6 : 1.7;
  var d = c2[4] === "x" ? 1.7 : 3.6;
  var cw = c2[4] === "x" ? 2.0 : 1.45;
  var cd = c2[4] === "x" ? 1.45 : 2.0;
  box(w, 0.95, d, c2[0], 0, 0.72, 0, g);
  box(cw, 0.72, cd, 0xcfe8f0, c2[4] === "x" ? -0.2 : 0, 1.52, c2[4] === "z" ? -0.2 : 0, g);
  if (c2[4] === "x") {
    g.position.set(-90 + idx * 32, 0, c2[2]);
  } else {
    g.position.set(c2[2], 0, -90 + idx * 32);
  }
  g.userData = { v: c2[1] * c2[3], axis: c2[4] };
  S.add(g);
  cars.push(g);
});

// Clouds
var clouds = [];
for (var k = 0; k < 12; k++) {
  var cl = new THREE.Group();
  for (var q = 0; q < 3; q++) {
    var sp = new THREE.Mesh(
      new THREE.SphereGeometry(2.3 + q * 0.45, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    sp.position.set(q * 2.4, 0, 0);
    cl.add(sp);
  }
  cl.position.set(-115 + k * 24, 27 + (k % 3) * 3.8, -65 + (k * 29 % 130));
  S.add(cl);
  clouds.push(cl);
}

function person(x, z, col, scale) {
  var sc = scale || 1;
  var g = new THREE.Group();
  var b = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 1.5, 12), M(col));
  b.position.y = 1;
  b.castShadow = true;
  g.add(b);

  var h = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 12), M(0xf1c9a5));
  h.position.y = 2.1;
  h.castShadow = true;
  g.add(h);

  var legs = [-0.2, 0.2].map(function(k) {
    var lp = new THREE.Group();
    lp.position.set(k, 0.55, 0);
    g.add(lp);
    box(0.28, 0.6, 0.3, 0x2b3555, 0, -0.28, 0, lp);
    return lp;
  });

  [-0.66, 0.66].forEach(function(k) {
    box(0.18, 0.8, 0.2, col, k, 1.15, 0, g);
  });

  var hr = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 14, 8, 0, 6.3, 0, 1.7),
    M([0x3a2a1a, 0x1a1a1a, 0xb5651d, 0xe0c060][Math.floor(Math.abs(x + z)) % 4])
  );
  hr.position.y = 2.2;
  hr.rotation.x = -0.25;
  g.add(hr);

  box(0.12, 0.12, 0.1, 0x222222, -0.17, 2.12, 0.4, g);
  box(0.12, 0.12, 0.1, 0x222222, 0.17, 2.12, 0.4, g);

  g.scale.set(sc, sc, sc);
  g.userData = { body: b, head: h, legs: legs, sc: sc };
  g.position.set(x, 0, z);
  S.add(g);
  return g;
}

var player = person(0, 16, 0xff7a2f, 1);

// Mission NPCs
var npcColors = [0x3a7ca5, 0x8a4fa8, 0x2e8b57, 0xc2453a, 0xd48c2a, 0x2b6cb0, 0x256d85];
var NPC = P.map(function(mission, idx) {
  var nx = mission.x + (mission.x < 0 ? 3.2 : -3.2);
  var nz = mission.z + (mission.z < 0 ? 3.4 : -3.4);
  return person(nx, nz, npcColors[idx % npcColors.length], 1);
});

// Townspeople, families (parent + child) & children around squares and school
var townsfolk = [];
var crowdSpecs = [
  // Square & park families
  { x: -24, z: 2, col: 0x2e86ab, sc: 1.0, phase: 0.2, rx: 4.5, rz: 3.5 },
  { x: -22.4, z: 2.6, col: 0xff9f1c, sc: 0.66, phase: 0.5, rx: 4.5, rz: 3.5 }, // child

  { x: 16, z: -12, col: 0x8e44ad, sc: 1.0, phase: 1.1, rx: 5.0, rz: 4.0 },
  { x: 17.5, z: -11.4, col: 0x52b788, sc: 0.68, phase: 1.4, rx: 5.0, rz: 4.0 }, // child

  { x: -45, z: -44, col: 0xd64550, sc: 1.0, phase: 2.0, rx: 6.0, rz: 6.0 },
  { x: -43.4, z: -43.4, col: 0xf7b801, sc: 0.65, phase: 2.3, rx: 6.0, rz: 6.0 }, // child

  // School & garden kids + citizens
  { x: 52, z: -36, col: 0xe76f51, sc: 0.67, phase: 0.8, rx: 4.2, rz: 3.5 },
  { x: 58, z: -35, col: 0x3a86ff, sc: 0.67, phase: 1.7, rx: 4.2, rz: 3.5 },
  { x: 55, z: -40, col: 0x8338ec, sc: 0.66, phase: 2.6, rx: 4.2, rz: 3.5 },
  { x: 49, z: -38, col: 0xffbe0b, sc: 0.68, phase: 3.1, rx: 4.2, rz: 3.5 },

  // Citizens strolling near avenues
  { x: -14, z: 14, col: 0x2a9d8f, sc: 1.0, phase: 0.4, rx: 4.0, rz: 3.0 },
  { x: 20, z: 18, col: 0xe07a5f, sc: 1.0, phase: 1.9, rx: 4.5, rz: 3.5 },
  { x: -18, z: -36, col: 0x3d5a80, sc: 1.0, phase: 2.8, rx: 4.0, rz: 4.0 },
  { x: 24, z: 40, col: 0x6a994e, sc: 1.0, phase: 3.5, rx: 4.5, rz: 3.5 }
];

crowdSpecs.forEach(function(sp) {
  var pMesh = person(sp.x, sp.z, sp.col, sp.sc);
  townsfolk.push({
    mesh: pMesh,
    bx: sp.x,
    bz: sp.z,
    rx: sp.rx,
    rz: sp.rz,
    phase: sp.phase
  });
});

// Mission beacon & directional pointer
var beacon = new THREE.Mesh(
  new THREE.CylinderGeometry(1.2, 1.2, 16, 16, 1, true),
  new THREE.MeshBasicMaterial({ color: 0xf2b632, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
);
S.add(beacon);

var arrow = new THREE.Mesh(
  new THREE.ConeGeometry(0.52, 1.45, 4),
  new THREE.MeshBasicMaterial({ color: 0xf2b632 })
);
S.add(arrow);

// Museum painting
var pcv = document.createElement("canvas");
pcv.width = pcv.height = 256;
var pg = pcv.getContext("2d");
var pgr = pg.createLinearGradient(0, 0, 256, 256);
pgr.addColorStop(0, "#ff8a3d");
pgr.addColorStop(0.5, "#d94f8a");
pgr.addColorStop(1, "#3a5bd9");
pg.fillStyle = pgr;
pg.fillRect(0, 0, 256, 256);
pg.fillStyle = "#ffd84a";
pg.beginPath();
pg.arc(170, 90, 40, 0, 7);
pg.fill();
pg.fillStyle = "#1d6b4a";
pg.beginPath();
pg.moveTo(0, 256);
pg.lineTo(90, 120);
pg.lineTo(200, 256);
pg.fill();

var paint = new THREE.Mesh(
  new THREE.PlaneGeometry(3.8, 3.8),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pcv), color: 0x444444 })
);
paint.position.set(32, 4.2, -18.3);
S.add(paint);
box(4.3, 4.3, 0.16, 0xb8892f, 32, 4.2, -18.4);

var items = {};
var fx = [];
var tiles = [];
var finaleTimer = null;

function firework(x, y, z, col, n) {
  var g = new THREE.BufferGeometry();
  var pos = new Float32Array(n * 3);
  var v = [];
  for (var i = 0; i < n; i++) {
    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
    var a = Math.random() * 6.28;
    var b = Math.random() * 3.14;
    var s = 3.5 + Math.random() * 5.5;
    v.push([Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s, Math.sin(b) * Math.sin(a) * s]);
  }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  var p = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size: 0.38, transparent: true }));
  p.userData = { v: v, t: 0 };
  S.add(p);
  fx.push(p);
}

function spawn(m, s) {
  if (m === 0 && s === 0) {
    var cup = new THREE.Group();
    box(0.5, 0.45, 0.5, 0xffffff, 0, 0, 0, cup);
    box(0.4, 0.06, 0.4, 0x5a3216, 0, 0.2, 0, cup);
    cup.position.set(-28.6, 1.35, -26.6);
    S.add(cup);
    items.cup = cup;
  }
  if (m === 0 && s === 1) {
    var sw = new THREE.Group();
    box(1, 0.15, 0.7, 0xe3b672, 0, 0, 0, sw);
    box(1, 0.1, 0.7, 0x4caf50, 0, 0.14, 0, sw);
    box(1, 0.15, 0.7, 0xe3b672, 0, 0.27, 0, sw);
    sw.position.set(-27.2, 1.25, -26.6);
    S.add(sw);
    items.sw = sw;
    firework(-28, 3.8, -24, 0xffd84a, 65);
  }
  if (m === 1 && s === 1) {
    var from = NPC[1].position;
    var to = { x: 30, z: -18 };
    for (var i = 1; i <= 18; i++) {
      var f = i / 19;
      var t = box(1.15, 0.14, 1.15, 0xf2b632, from.x + (to.x - from.x) * f, 0.1, from.z + (to.z - from.z) * f);
      t.material.emissive = new THREE.Color(0x8a6000);
      t.userData.i = i;
      tiles.push(t);
    }
  }
  if (m === 2 && s === 0) {
    paint.material.color.set(0xffffff);
    firework(32, 6.5, -24, 0xff6ad5, 80);
  }
  if (m === 2 && s === 1) {
    firework(32, 5.5, -20, 0x6affc8, 90);
  }
  if (m === 3 && s === 0) {
    var bk = box(0.95, 0.16, 0.7, 0xc2312a, -28, 1.2, 24.8);
    items.book = bk;
    box(0.75, 0.02, 0.52, 0xffffff, -28, 1.3, 24.8);
  }
  if (m === 3 && s === 1) {
    var tg = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex("€ 12", 256, 128, "800 80px sans-serif", "#f2b632", "#10263b")
    }));
    tg.scale.set(2.5, 1.25, 1);
    tg.position.set(-28, 2.8, 24.8);
    S.add(tg);
    firework(-28, 3.8, 26, 0xffd84a, 65);
  }
  if (m === 4 && s === 0) {
    var cr = new THREE.Group();
    box(0.85, 0.35, 0.5, 0xe8a84c, 0, 0.2, 0, cr);
    cr.position.set(34, 1.25, 30.5);
    S.add(cr);
    items.croissant = cr;
  }
  if (m === 4 && s === 1) {
    firework(34, 4.5, 28, 0xff9e44, 75);
  }
  if (m === 5 && s === 0) {
    var globe = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 14), M(0x3b82f6));
    globe.position.set(56, 1.7, -25.5);
    S.add(globe);
    items.globe = globe;
    firework(56, 5.5, -24, 0x60a5fa, 75);
  }
  if (m === 5 && s === 1) {
    firework(56, 6.5, -24, 0x34d399, 85);
  }
  if (m === 6 && s === 0) {
    var orb = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 14), M(0xffd84a, { emissive: new THREE.Color(0x664800) }));
    orb.position.set(-48, 13.0, -48);
    S.add(orb);
    items.orb = orb;
    firework(-48, 9, -48, 0x6ab7ff, 85);
  }
  if (m === 6 && s === 1) {
    firework(-48, 10, -48, 0xff6ad5, 95);
  }
}

function finale() {
  if (finaleTimeout) {
    clearTimeout(finaleTimeout);
    finaleTimeout = null;
  }
  finished = true;
  S.background = new THREE.Color(0xffc98a);
  S.fog.color.set(0xffc98a);
  hemi.intensity = 0.65;
  beacon.visible = arrow.visible = false;

  var n = 0;
  if (finaleTimer) clearInterval(finaleTimer);
  finaleTimer = setInterval(function() {
    firework(
      (Math.random() - 0.5) * 110,
      12 + Math.random() * 13,
      (Math.random() - 0.5) * 110,
      [0xff5a5a, 0xffd84a, 0x6affc8, 0x6ab7ff, 0xff6ad5][n % 5],
      95
    );
    if (++n > 52) {
      clearInterval(finaleTimer);
      finaleTimer = null;
    }
  }, 420);

  $("fin").textContent = score;
  $("max-score").textContent = MAX_SCORE;
  var starCount = score >= MAX_SCORE * 0.85 ? "★★★★★" : (score >= MAX_SCORE * 0.6 ? "★★★★☆" : "★★★☆☆");
  $("stars").textContent = starCount;
  $("end").classList.remove("hide");
  if (typeof window.resetMenuFocus === "function") window.resetMenuFocus();
}

// ---------- Minimap ----------
function drawMinimap() {
  var mm = $("mm");
  if (!mm || mm.classList.contains("hide")) return;
  var g = mm.getContext("2d");
  var w = mm.width;
  var h = mm.height;
  var span = WORLD_LIMIT * 2;
  var scale = w / span;

  function toX(x) { return (x + WORLD_LIMIT) * scale; }
  function toY(z) { return (z + WORLD_LIMIT) * scale; }

  g.clearRect(0, 0, w, h);
  g.fillStyle = "rgba(38, 72, 48, 0.84)";
  g.fillRect(0, 0, w, h);

  // Gardens & squares
  g.fillStyle = "rgba(116, 179, 107, 0.72)";
  parkZones.forEach(function(pz) {
    g.fillRect(toX(pz.x - pz.w / 2), toY(pz.z - pz.d / 2), pz.w * scale, pz.d * scale);
  });

  // Main & ring roads
  g.fillStyle = "rgba(82, 90, 102, 0.92)";
  g.fillRect(0, toY(-6), w, 12 * scale);
  g.fillRect(toX(-6), 0, 12 * scale, h);
  g.fillRect(0, toY(-60.5), w, 9 * scale);
  g.fillRect(0, toY(51.5), w, 9 * scale);
  g.fillRect(toX(-60.5), 0, 9 * scale, h);
  g.fillRect(toX(51.5), 0, 9 * scale, h);

  // Buildings
  g.fillStyle = "rgba(225, 216, 200, 0.78)";
  for (var i = 0; i < AB.length; i++) {
    var b = AB[i];
    g.fillRect(toX(b[0] - b[2]), toY(b[1] - b[3]), b[2] * 2 * scale, b[3] * 2 * scale);
  }

  // NPCs
  NPC.forEach(function(n, idx) {
    var isTarget = idx === done && done < TOTAL_MISSIONS;
    g.beginPath();
    g.arc(toX(n.position.x), toY(n.position.z), isTarget ? 4.8 : 3.0, 0, Math.PI * 2);
    g.fillStyle = isTarget ? "#f2b632" : (idx < done ? "#6fd49b" : "#ffffff");
    g.fill();
  });

  // Player & facing line
  var px = toX(player.position.x);
  var pz = toY(player.position.z);
  g.beginPath();
  g.arc(px, pz, 4.2, 0, Math.PI * 2);
  g.fillStyle = "#ff7a2f";
  g.fill();
  g.strokeStyle = "#ffffff";
  g.lineWidth = 1.5;
  g.stroke();

  g.beginPath();
  g.moveTo(px, pz);
  g.lineTo(px + Math.sin(player.rotation.y) * 9, pz + Math.cos(player.rotation.y) * 9);
  g.strokeStyle = "#ff7a2f";
  g.lineWidth = 2;
  g.stroke();
}

if ($("mm")) {
  $("mm").addEventListener("click", function() {
    if (done >= TOTAL_MISSIONS) {
      window.showToast("ყველა მისია შესრულებულია! თავისუფალი სეირნობის რეჟიმი");
      return;
    }
    var tg = NPC[done].position;
    var dist = Math.round(Math.hypot(tg.x - player.position.x, tg.z - player.position.z));
    window.showToast("მიზანი: " + P[done].ic + " " + P[done].n + " (" + dist + " მ)");
  });
}

// ---------- Shared Input State ----------
var keys = {};
var joy = { x: 0, z: 0 };
var gpMove = { x: 0, z: 0 };
var gpTurn = 0;
var vrMove = { x: 0, z: 0 };

var jo = $("joy");
var kn = $("knob");
function jm(e) {
  var r = jo.getBoundingClientRect();
  var dx = e.clientX - (r.left + r.width / 2);
  var dz = e.clientY - (r.top + r.height / 2);
  var maxR = 44;
  var l = Math.min(Math.hypot(dx, dz), maxR);
  var a = Math.atan2(dz, dx);
  joy.x = Math.cos(a) * l / maxR;
  joy.z = Math.sin(a) * l / maxR;
  kn.style.transform = "translate(" + (Math.cos(a) * l) + "px," + (Math.sin(a) * l) + "px)";
}

jo.addEventListener("pointerdown", function(e) {
  jo.setPointerCapture(e.pointerId);
  jm(e);
});
jo.addEventListener("pointermove", function(e) {
  if (e.buttons || e.pointerType !== "mouse") jm(e);
});
["pointerup", "pointercancel"].forEach(function(evtName) {
  jo.addEventListener(evtName, function() {
    joy.x = 0;
    joy.z = 0;
    kn.style.transform = "";
  });
});

function moveWorld(wx, wz, dt, speed) {
  var nx = player.position.x + wx * speed * dt;
  var nz = player.position.z + wz * speed * dt;
  var movedX = 0;
  var movedZ = 0;

  if (!hit(nx, player.position.z) && Math.abs(nx) < WORLD_LIMIT) {
    movedX = nx - player.position.x;
    player.position.x = nx;
  }
  if (!hit(player.position.x, nz) && Math.abs(nz) < WORLD_LIMIT) {
    movedZ = nz - player.position.z;
    player.position.z = nz;
  }

  var nowRoom = getCurrentInterior(player.position.x, player.position.z);
  if (nowRoom !== activeInterior) {
    if (nowRoom) {
      window.showToast("შეხვედი შენობაში: " + nowRoom.title);
    } else if (activeInterior) {
      window.showToast("გახვედი ქუჩაში");
    }
    activeInterior = nowRoom;
  }

  if (R.xr.isPresenting) {
    rig.position.x += movedX;
    rig.position.z += movedZ;
  }
}

// ---------- Main Loop ----------
var clock = new THREE.Clock();
var T = 0;
var tgtV = new THREE.Vector3();

function loop() {
  var dt = Math.min(clock.getDelta(), 0.05);
  T += dt;
  vrMove.x = 0;
  vrMove.z = 0;

  if (typeof window.pollGamepad === "function") window.pollGamepad(dt);
  if (R.xr.isPresenting && typeof window.vrStep === "function") window.vrStep(dt);

  var keyX = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
  var keyZ = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  var keyMag = Math.hypot(keyX, keyZ);
  if (keyMag > 1) {
    keyX /= keyMag;
    keyZ /= keyMag;
  }

  var ix = keyX + joy.x + gpMove.x + vrMove.x;
  var iz = keyZ + joy.z + gpMove.z + vrMove.z;
  var mv = 0;
  var speed = keys.shift ? 15.0 : 10.0;

  if (!talking) {
    var l = Math.hypot(ix, iz);
    if (l > 0.1) {
      if (l > 1) {
        ix /= l;
        iz /= l;
      }
      mv = 1;
      var wx = ix;
      var wz = iz;

      if (R.xr.isPresenting) {
        var dir = new THREE.Vector3();
        C.getWorldDirection(dir);
        dir.y = 0;
        if (dir.lengthSq() > 0.0001) {
          dir.normalize();
          var right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
          wx = right.x * ix - dir.x * iz;
          wz = right.z * ix - dir.z * iz;
        }
      } else {
        var cyw = Math.cos(camYaw);
        var syw = Math.sin(camYaw);
        wx = ix * cyw + iz * syw;
        wz = -ix * syw + iz * cyw;
      }

      moveWorld(wx, wz, dt, speed);
      player.rotation.y = Math.atan2(wx, wz);
    }
  }

  var animRate = keys.shift ? 17 : 12;
  player.userData.body.position.y = 1 + (mv ? Math.abs(Math.sin(T * animRate)) * 0.2 : 0);
  var lg = player.userData.legs;
  lg[0].rotation.x = mv ? Math.sin(T * animRate) * 0.72 : 0;
  lg[1].rotation.x = -lg[0].rotation.x;

  // Animate townsfolk, families & children
  townsfolk.forEach(function(tf) {
    var ang = T * 0.55 + tf.phase;
    var nextX = tf.bx + Math.cos(ang) * tf.rx;
    var nextZ = tf.bz + Math.sin(ang) * tf.rz;
    var dx = nextX - tf.mesh.position.x;
    var dz = nextZ - tf.mesh.position.z;
    if (!hit(nextX, nextZ)) {
      tf.mesh.position.x = nextX;
      tf.mesh.position.z = nextZ;
      if (Math.hypot(dx, dz) > 0.001) {
        tf.mesh.rotation.y = Math.atan2(dx, dz);
      }
      tf.mesh.userData.legs[0].rotation.x = Math.sin(T * 10 + tf.phase) * 0.55;
      tf.mesh.userData.legs[1].rotation.x = -tf.mesh.userData.legs[0].rotation.x;
      tf.mesh.userData.body.position.y = 1 + Math.abs(Math.sin(T * 10 + tf.phase)) * 0.12;
    }
  });

  NPC.forEach(function(n, idx) {
    var dx = player.position.x - n.position.x;
    var dz = player.position.z - n.position.z;
    if (Math.hypot(dx, dz) < 14) n.rotation.y = Math.atan2(dx, dz);
    n.userData.head.position.y = 2.1 + Math.sin(T * 2 + idx) * 0.05;
    n.userData.body.scale.y = 1 + Math.sin(T * 2 + idx) * 0.02;
  });

  cars.forEach(function(c2) {
    if (c2.userData.axis === "x") {
      c2.position.x += c2.userData.v * dt;
      c2.rotation.y = c2.userData.v > 0 ? 0 : Math.PI;
      if (c2.position.x > WORLD_LIMIT + 8) c2.position.x = -WORLD_LIMIT - 8;
      if (c2.position.x < -WORLD_LIMIT - 8) c2.position.x = WORLD_LIMIT + 8;
    } else {
      c2.position.z += c2.userData.v * dt;
      c2.rotation.y = c2.userData.v > 0 ? Math.PI / 2 : -Math.PI / 2;
      if (c2.position.z > WORLD_LIMIT + 8) c2.position.z = -WORLD_LIMIT - 8;
      if (c2.position.z < -WORLD_LIMIT - 8) c2.position.z = WORLD_LIMIT + 8;
    }
  });

  clouds.forEach(function(c2) {
    c2.position.x += dt * 1.5;
    if (c2.position.x > 130) c2.position.x = -130;
  });

  wj.scale.y = 1 + Math.sin(T * 5) * 0.22;
  tiles.forEach(function(t) {
    t.material.emissiveIntensity = 0.5 + 0.5 * Math.sin(T * 5 - t.userData.i * 0.6);
  });

  for (var i = fx.length - 1; i >= 0; i--) {
    var p = fx[i];
    var u = p.userData;
    var a = p.geometry.attributes.position;
    u.t += dt;
    for (var j = 0; j < u.v.length; j++) {
      u.v[j][1] -= 7.2 * dt;
      a.array[j * 3] += u.v[j][0] * dt;
      a.array[j * 3 + 1] += u.v[j][1] * dt;
      a.array[j * 3 + 2] += u.v[j][2] * dt;
    }
    a.needsUpdate = true;
    p.material.opacity = Math.max(0, 1 - u.t / 2.2);
    if (u.t > 2.2) {
      S.remove(p);
      p.geometry.dispose();
      p.material.dispose();
      fx.splice(i, 1);
    }
  }

  var tg = done < TOTAL_MISSIONS ? NPC[done].position : null;
  var near = false;
  if (tg) {
    beacon.position.set(tg.x, 8, tg.z);
    beacon.material.opacity = 0.28 + 0.12 * Math.sin(T * 3);
    var dx = tg.x - player.position.x;
    var dz = tg.z - player.position.z;
    var d = Math.hypot(dx, dz);
    near = d < 5.0;
    if (d > 0.01) {
      arrow.position.set(
        player.position.x + dx / d * 3.1,
        3.4 + Math.sin(T * 6) * 0.2,
        player.position.z + dz / d * 3.1
      );
      arrow.rotation.set(Math.PI / 2, 0, 0);
      arrow.rotation.order = "YXZ";
      arrow.rotation.y = Math.atan2(dx, dz);
    }
    arrow.visible = d > 5.4 && !talking;
  } else {
    beacon.visible = arrow.visible = false;
  }

  $("talk").classList.toggle("hide", !(near && !talking));

  if (!R.xr.isPresenting) {
    if (keys.q) camYaw += dt * 1.9;
    if (keys.r) camYaw -= dt * 1.9;
    camYaw += gpTurn * dt * 1.9;

    var pr = VW[view];
    var sy = Math.sin(camYaw);
    var cy = Math.cos(camYaw);
    var pp = player.position;
    var kk = talking ? 0.65 : 1;

    player.visible = !pr.fp;
    if (pr.fp) {
      C.position.set(pp.x, 2.35, pp.z);
      C.lookAt(pp.x - sy * 10, 2.1, pp.z - cy * 10);
    } else if (activeInterior) {
      // Interior-friendly elevated view so roof doesn't block sightlines
      var inDist = Math.min(6.5, pr.d * 0.35 * zoom);
      var inH = Math.min(4.8, 3.8 + pr.h * 0.04);
      tgtV.set(pp.x + sy * inDist, inH, pp.z + cy * inDist);
      C.position.lerp(tgtV, 0.22);
      C.lookAt(pp.x, 1.3, pp.z);
    } else {
      var dd = pr.d * zoom * kk;
      var hh = pr.h * zoom * kk;
      tgtV.set(pp.x + sy * dd, hh, pp.z + cy * dd);
      var o = new THREE.Vector3(pp.x, 2, pp.z);
      var dv = tgtV.clone().sub(o);
      var ln = dv.length();
      dv.normalize();
      cr.set(o, dv);
      cr.far = ln;
      var bh = cr.intersectObjects(BL)[0];
      if (bh) tgtV.copy(o).addScaledVector(dv, Math.max(2.2, bh.distance - 1.2));
      C.position.lerp(tgtV, 0.18);
      C.lookAt(pp.x, talking ? -1.5 : 1.5, pp.z);
    }
  }

  drawMinimap();
  R.render(S, C);
}

addEventListener("resize", function() {
  R.setSize(innerWidth, innerHeight);
  C.aspect = innerWidth / innerHeight;
  C.updateProjectionMatrix();
});

R.setAnimationLoop(loop);

// ---------- Dialog & Missions ----------
function objective() {
  $("mission-badge").textContent = done + " / " + TOTAL_MISSIONS;
  $("obj").textContent = done < TOTAL_MISSIONS
    ? "მისია " + (done + 1) + "/" + TOTAL_MISSIONS + ": დაელაპარაკე " + P[done].who
    : "ყველა მისია შესრულებულია — შეგიძლია თავისუფლად იარო ქალაქში";
}

function shuffle(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
  }
  return a;
}

window.tryTalk = function() {
  if (talking || finished || done >= TOTAL_MISSIONS || $("talk").classList.contains("hide")) return;
  talking = true;
  mi = done;
  si = 0;
  $("dlg").classList.remove("hide");
  step();
  if (typeof window.vrDraw === "function") window.vrDraw();
};

$("talk").onclick = window.tryTalk;

$("close-dlg").onclick = function() {
  if (typeof window.stopSpeech === "function") window.stopSpeech();
  if (typeof window.resetVoicePrompt === "function") window.resetVoicePrompt();
  $("dlg").classList.add("hide");
  talking = false;
  if (typeof window.vrDraw === "function") window.vrDraw();
};

$("hint-btn").onclick = function() {
  var m = $("msg");
  if (!m) return;
  m.textContent = P[mi].h[si];
  m.className = "msg";
};

function step() {
  tries = 0;
  locked = false;
  if (typeof window.resetVoicePrompt === "function") window.resetVoicePrompt();

  var langObj = D[lang] || D.en;
  var st = (langObj.m[mi] && langObj.m[mi][si]) || D.en.m[0][0];

  $("mt").textContent = P[mi].ic + " " + P[mi].t + " (" + (si + 1) + "/2)";
  $("npc").textContent = st[0];
  $("ask").textContent = P[mi].a[si];
  $("msg").textContent = "";
  $("msg").className = "msg";
  $("next").classList.add("hide");

  var pool = st[1] ? st[1] : G;
  currentCorrectAnswer = pool[0];
  $("opts").innerHTML = "";

  shuffle(pool).forEach(function(o) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "opt";
    b.textContent = o;
    b.onclick = function() { pick(b, o === currentCorrectAnswer); };
    $("opts").appendChild(b);
  });

  if (typeof window.say === "function") window.say(st[0]);
  if (typeof window.resetMenuFocus === "function") window.resetMenuFocus();
  if (typeof window.vrDraw === "function") window.vrDraw();
}

function pick(b, ok) {
  if (locked) return;
  if (typeof window.resetVoicePrompt === "function") window.resetVoicePrompt();
  var m = $("msg");

  if (ok) {
    locked = true;
    b.classList.add("good");
    var pts = tries === 0 ? 10 : (tries === 1 ? 7 : 5);
    score += pts;
    $("score").textContent = "★ " + score;
    m.textContent = "სწორია! +" + pts + " ქულა";
    m.className = "msg ok";

    Array.prototype.forEach.call($("opts").children, function(x) {
      x.disabled = true;
    });

    $("dlg").classList.add("hide");
    spawn(mi, si);
    if (typeof window.vrDraw === "function") window.vrDraw();

    setTimeout(function() {
      $("dlg").classList.remove("hide");
      $("next").textContent = si === 0 ? "შემდეგი ნაბიჯი" : "მისიის დასრულება";
      $("next").classList.remove("hide");
      $("next").focus();
      if (typeof window.resetMenuFocus === "function") window.resetMenuFocus();
      if (typeof window.vrDraw === "function") window.vrDraw();
    }, 850);
  } else {
    tries++;
    b.classList.add("bad");
    b.disabled = true;
    m.textContent = tries === 1
      ? P[mi].h[si]
      : "სცადე კიდევ: მოუსმინე ფრაზას (🔊) ან გამოიყენე მიკროფონი / სხვა ვარიანტი.";
    m.className = "msg bad";
    if (typeof window.resetMenuFocus === "function") window.resetMenuFocus();
    if (typeof window.vrDraw === "function") window.vrDraw();
  }

  if (typeof window.onPickSound === "function") window.onPickSound(ok);
}

$("next").onclick = function() {
  if (si === 0) {
    si = 1;
    step();
    return;
  }
  done++;
  $("dlg").classList.add("hide");
  talking = false;
  objective();
  if (typeof window.vrDraw === "function") window.vrDraw();
  if (done >= TOTAL_MISSIONS) {
    finaleTimeout = setTimeout(finale, 1400);
  }
};

$("say").onclick = function() {
  if (typeof window.say === "function") window.say($("npc").textContent);
};

function startWithLang(selectedLang) {
  if (finaleTimeout) {
    clearTimeout(finaleTimeout);
    finaleTimeout = null;
  }
  lang = D[selectedLang] ? selectedLang : "en";
  done = 0;
  score = 0;
  mi = 0;
  si = 0;
  tries = 0;
  locked = false;
  finished = false;
  activeInterior = null;
  $("score").textContent = "★ 0";
  $("start").classList.add("hide");
  $("hud").classList.remove("hide");
  $("joy").classList.remove("hide");
  $("cam").classList.remove("hide");
  $("mm").classList.remove("hide");
  $("snd").classList.remove("hide");
  if (typeof window.onGameStart === "function") window.onGameStart();
  talking = false;
  objective();
  drawMinimap();
  window.showToast("ენა არჩეულია: " + lang.toUpperCase() + ". იარე ქალაქში და შედი შენობებში!");
}

Array.prototype.forEach.call(document.querySelectorAll(".lang"), function(b) {
  b.addEventListener("click", function() {
    startWithLang(b.dataset.l);
  });
});

$("again").onclick = function() {
  location.reload();
};

$("look").onclick = function() {
  if (finaleTimeout) {
    clearTimeout(finaleTimeout);
    finaleTimeout = null;
  }
  $("end").classList.add("hide");
  talking = false;
};

window.cycleView = function() {
  view = (view + 1) % VW.length;
  zoom = 1;
  var names = ["სტანდარტული ხედი", "ახლო ხედი", "მაღალი ხედი", "პირველი პირის ხედი"];
  window.showToast("კამერა: " + names[view]);
};

$("cam").onclick = window.cycleView;

if (window.shiftLock && !talking && !pr.fp) {
  player.rotation.y = camYaw + Math.PI;
}