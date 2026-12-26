(function () {
  'use strict';

  var HD = window.HD || (window.HD = {});
  var THREE = window.THREE;

  function _fin(v) {
    return v === null || v === undefined || isNaN(v) || !isFinite(v) ? 0 : v;
  }

  var _rngSeed = 2026122417;
  function _rnd() {
    _rngSeed = (_rngSeed * 1103515245 + 12345) & 0x7fffffff;
    return _rngSeed / 0x7fffffff;
  }
  function _rndRange(a, b) {
    return a + _rnd() * (b - a);
  }
  function _rndPick(arr) {
    return arr[Math.floor(_rnd() * arr.length)];
  }
  function _osc(t, speed, phase, amp) {
    return Math.sin(t * speed + phase) * amp;
  }

  var _matCache = {};
  function _matStd(name, color, emissive, transparent, opacity, flat) {
    var k = name + '|' + (color === undefined ? 0 : color) + '|' + (emissive === undefined ? 0 : emissive) + '|' + !!transparent + '|' + (opacity === undefined ? 1 : opacity) + '|' + !!flat;
    if (_matCache[k]) {
      return _matCache[k];
    }
    var p = {};
    if (color !== undefined) {
      p.color = color;
    }
    if (emissive !== undefined) {
      p.emissive = emissive;
    }
    if (transparent !== undefined) {
      p.transparent = transparent;
    }
    if (opacity !== undefined) {
      p.opacity = opacity;
    }
    if (flat !== undefined) {
      p.flatShading = flat;
    }
    var m = new THREE.MeshStandardMaterial(p);
    _matCache[k] = m;
    return m;
  }
  function _matBasic(name, color, transparent, opacity) {
    var k = name + '|' + (color === undefined ? 0 : color) + '|' + !!transparent + '|' + (opacity === undefined ? 1 : opacity);
    if (_matCache[k]) {
      return _matCache[k];
    }
    var p = {};
    if (color !== undefined) {
      p.color = color;
    }
    if (transparent !== undefined) {
      p.transparent = transparent;
    }
    if (opacity !== undefined) {
      p.opacity = opacity;
    }
    var m = new THREE.MeshBasicMaterial(p);
    _matCache[k] = m;
    return m;
  }

  function _tex(name, w, h, draw) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var ctx = c.getContext('2d');
    if (typeof draw === 'function') {
      draw(ctx, w, h);
    }
    var t = new THREE.CanvasTexture(c);
    t.name = name;
    t.needsUpdate = true;
    return t;
  }

  function _box(sx, sy, sz, mat, x, y, z, rx, ry, rz) {
    var o = new THREE.Mesh(new THREE.BoxGeometry(_fin(sx), _fin(sy), _fin(sz)), mat);
    o.position.set(_fin(x), _fin(y), _fin(z));
    o.rotation.set(_fin(rx || 0), _fin(ry || 0), _fin(rz || 0));
    return o;
  }
  function _sph(r, mat, x, y, z, seg) {
    var s = _fin(seg || 16);
    var o = new THREE.Mesh(new THREE.SphereGeometry(_fin(r), s, s), mat);
    o.position.set(_fin(x), _fin(y), _fin(z));
    return o;
  }
  function _cyl(rt, rb, h, mat, x, y, z, rx, ry, rz, seg) {
    var s = _fin(seg || 12);
    var o = new THREE.Mesh(new THREE.CylinderGeometry(_fin(rt), _fin(rb), _fin(h), s), mat);
    o.position.set(_fin(x), _fin(y), _fin(z));
    o.rotation.set(_fin(rx || 0), _fin(ry || 0), _fin(rz || 0));
    return o;
  }
  function _cone(r, h, mat, x, y, z, rx, ry, rz, seg) {
    var s = _fin(seg || 10);
    var o = new THREE.Mesh(new THREE.ConeGeometry(_fin(r), _fin(h), s), mat);
    o.position.set(_fin(x), _fin(y), _fin(z));
    o.rotation.set(_fin(rx || 0), _fin(ry || 0), _fin(rz || 0));
    return o;
  }
  function _torus(r, tube, mat, x, y, z, rx, ry, rz, seg) {
    var s = _fin(seg || 16);
    var o = new THREE.Mesh(new THREE.TorusGeometry(_fin(r), _fin(tube), s, s), mat);
    o.position.set(_fin(x), _fin(y), _fin(z));
    o.rotation.set(_fin(rx || 0), _fin(ry || 0), _fin(rz || 0));
    return o;
  }
  function _ring(ri, ro, mat, x, y, z, rx, ry, rz, seg) {
    var s = _fin(seg || 32);
    var o = new THREE.Mesh(new THREE.RingGeometry(_fin(ri), _fin(ro), s), mat);
    o.position.set(_fin(x), _fin(y), _fin(z));
    o.rotation.set(_fin(rx || 0), _fin(ry || 0), _fin(rz || 0));
    return o;
  }
  function _add(o) {
    if (o && state.group) {
      state.group.add(o);
    }
    return o;
  }

  var state = {
    group: null,
    mode: null,
    scene: null,
    camera: null,
    renderer: null,
    t: 0,
    base: { x: 30, y: 0, z: 20 },
    objs: [],
    capes: [],
    flags: [],
    npcs: [],
    particles: [],
    boats: [],
    clouds: [],
    birds: [],
    sparks: [],
    lanterns: [],
    swordGlow: null,
    companion: null,
    hero: null,
    heroHip: null,
    heroTorso: null,
    heroNeck: null,
    heroHead: null,
    heroUpperArmL: null,
    heroLowerArmL: null,
    heroUpperArmR: null,
    heroLowerArmR: null,
    shadowDisc: null,
    bokeh: []
  };

  var C = {
    skin: 0xffdbac,
    skinDark: 0xe6c28c,
    hair: 0xa8d0d8,
    hairDark: 0x7fb3c5,
    eyeWhite: 0xffffff,
    iris: 0x4cc9f0,
    pupil: 0x111111,
    highlight: 0xffffff,
    brow: 0x5b4a3a,
    nose: 0xffc4b0,
    smile: 0x8d5a4a,
    blush: 0xffb3c1,
    tunic: 0x4db6ac,
    tunicLight: 0x8fd0c8,
    tunicDark: 0x2e6b64,
    white: 0xf5f5f5,
    gold: 0xffd700,
    goldDark: 0xb8860b,
    gem: 0x00bcd4,
    cape: 0xdc143c,
    capeDark: 0x8b0a2a,
    sword: 0x00ffff,
    swordGlow: 0x40e0ff,
    shield: 0xeceff1,
    shieldEmblem: 0xffd700,
    companion: 0xf5f5f5,
    companionEye: 0x222222,
    halo: 0x90caf9,
    shadow: 0x000000,
    grass: 0x66bb6a,
    flower: 0xff8a80,
    flower2: 0xffd54f,
    flower3: 0xe1f5fe,
    stone: 0x795548,
    path: 0x5d4037,
    fence: 0x8d6e63,
    lantern: 0xffcc80,
    lanternGlow: 0xffeb3b,
    water: 0x4fc3f7,
    sail: 0xf5f5f5,
    boatHull: 0x607d8b,
    mountain: 0x5c6bc0,
    mountainDark: 0x455a8c,
    snow: 0xefebe9,
    cloud: 0xffffff,
    bird: 0x333333,
    banner: 0xff4081,
    bunting: 0xff7043,
    ember: 0xff6f00,
    lava: 0xff5722,
    frameLeaf: 0x164c56,
    bokeh: 0xffb74d
  };

  function _clearGroup() {
    if (state.group) {
      while (state.group.children.length > 0) {
        state.group.remove(state.group.children[0]);
      }
    }
    state.objs = [];
    state.capes = [];
    state.flags = [];
    state.npcs = [];
    state.particles = [];
    state.boats = [];
    state.clouds = [];
    state.birds = [];
    state.sparks = [];
    state.lanterns = [];
    state.swordGlow = null;
    state.companion = null;
    state.hero = null;
    state.shadowDisc = null;
    state.bokeh = [];
    state.t = 0;
  }

  function _groundY(x, z) {
    if (HD.terrain && typeof HD.terrain.getHeight === 'function') {
      var h = HD.terrain.getHeight(_fin(x), _fin(z));
      if (isFinite(h)) {
        return h;
      }
    }
    return 0;
  }

  function _buildFace(g, cx, cy, cz, faceYaw, scale) {
    var s = _fin(scale || 1);
    var rx = cx, ry = cy, rz = cz;
    var eyeW = _sph(0.14 * s, _matStd('eyewhite', C.eyeWhite), rx - 0.17 * s, ry + 0.02 * s, rz + 0.52 * s, 10);
    var eyeR = _sph(0.14 * s, _matStd('eyewhite', C.eyeWhite), rx + 0.17 * s, ry + 0.02 * s, rz + 0.52 * s, 10);
    var irisL = _sph(0.065 * s, _matStd('iris', C.iris), rx - 0.17 * s, ry + 0.02 * s, rz + 0.585 * s, 8);
    var irisR = _sph(0.065 * s, _matStd('iris', C.iris), rx + 0.17 * s, ry + 0.02 * s, rz + 0.585 * s, 8);
    var pupilL = _sph(0.03 * s, _matStd('pupil', C.pupil), rx - 0.17 * s, ry + 0.02 * s, rz + 0.615 * s, 6);
    var pupilR = _sph(0.03 * s, _matStd('pupil', C.pupil), rx + 0.17 * s, ry + 0.02 * s, rz + 0.615 * s, 6);
    var hlL = _sph(0.018 * s, _matStd('hl', C.highlight), rx - 0.162 * s, ry + 0.03 * s, rz + 0.625 * s, 5);
    var hlR = _sph(0.018 * s, _matStd('hl', C.highlight), rx + 0.162 * s, ry + 0.03 * s, rz + 0.625 * s, 5);
    var browL = _box(0.34 * s, 0.05 * s, 0.06 * s, _matStd('brow', C.brow), rx - 0.17 * s, ry + 0.13 * s, rz + 0.54 * s, 0, 0, 0.1);
    var browR = _box(0.34 * s, 0.05 * s, 0.06 * s, _matStd('brow', C.brow), rx + 0.17 * s, ry + 0.13 * s, rz + 0.54 * s, 0, 0, -0.1);
    var nose = _cone(0.11 * s, 0.22 * s, _matStd('nose', C.nose), rx, ry - 0.04 * s, rz + 0.52 * s, -Math.PI / 2, 0, 0, 8);
    var smile = _torus(0.13 * s, 0.022 * s, _matStd('smile', C.smile), rx, ry - 0.11 * s, rz + 0.55 * s, 0, Math.PI, 0, 16);
    var blushL = _sph(0.11 * s, _matStd('blush', C.blush, 0, true, 0.9), rx - 0.28 * s, ry - 0.03 * s, rz + 0.53 * s, 8);
    var blushR = _sph(0.11 * s, _matStd('blush', C.blush, 0, true, 0.9), rx + 0.28 * s, ry - 0.03 * s, rz + 0.53 * s, 8);
    _add(eyeW);
    _add(eyeR);
    _add(irisL);
    _add(irisR);
    _add(pupilL);
    _add(pupilR);
    _add(hlL);
    _add(hlR);
    _add(browL);
    _add(browR);
    _add(nose);
    _add(smile);
    _add(blushL);
    _add(blushR);
    state.objs.push(eyeW, eyeR, irisL, irisR, pupilL, pupilR, hlL, hlR, browL, browR, nose, smile, blushL, blushR);
  }

  function _buildHero(scene) {
    var g = new THREE.Group();
    var bx = state.base.x;
    var by = state.base.y;
    var bz = state.base.z;
    var s = 1.28;
    g.position.set(bx, by, bz);
    g.rotation.y = -0.56;

    var hip = _box(0.95 * s, 0.55 * s, 0.7 * s, _matStd('hip', C.tunic), 0, 2.25 * s, 0, 0, 0, 0);
    var torso = _box(0.85 * s, 0.95 * s, 0.62 * s, _matStd('torso', C.tunicLight), 0, 3.35 * s, 0, 0, 0, 0);
    var neck = _cyl(0.16 * s, 0.16 * s, 0.3 * s, _matStd('neck', C.skin), 0, 4.5 * s, 0, 0, 0, 0);
    var head = _sph(0.62 * s, _matStd('head', C.skin), 0, 5.35 * s, 0, 16);
    _buildFace(g, 0, 5.35 * s, 0, 0, s);

    var hairCap = _sph(0.66 * s, _matStd('haircap', C.hair), 0, 5.5 * s, -0.05 * s, 16);
    var hairBack = _cone(0.72 * s, 1.1 * s, _matStd('hairback', C.hairDark), 0, 5.9 * s, -0.55 * s, -0.35, 0, 0, 14);
    var lockL = _cone(0.2 * s, 0.9 * s, _matStd('lockl', C.hairDark), -0.35 * s, 5.1 * s, 0.35 * s, 0, 0, 0.25, 10);
    var lockR = _cone(0.2 * s, 0.9 * s, _matStd('lockr', C.hairDark), 0.35 * s, 5.1 * s, 0.35 * s, 0, 0, -0.25, 10);
    var spike1 = _cone(0.22 * s, 0.75 * s, _matStd('spike1', C.hair), -0.28 * s, 6.05 * s, -0.12 * s, -0.4, 0, 0.15, 10);
    var spike2 = _cone(0.22 * s, 0.85 * s, _matStd('spike2', C.hair), 0, 6.2 * s, -0.2 * s, -0.55, 0, 0, 10);
    var spike3 = _cone(0.22 * s, 0.75 * s, _matStd('spike3', C.hair), 0.28 * s, 6.05 * s, -0.12 * s, -0.4, 0, -0.15, 10);
    var circlet = _torus(0.68 * s, 0.05 * s, _matStd('circlet', C.gold), 0, 5.42 * s, 0, Math.PI / 2, 0, 0, 24);
    var circletGem = _sph(0.1 * s, _matStd('circletgem', C.gem, C.gem, 0, 1, 0.6), 0, 5.42 * s, 0.7 * s, 10);

    var shoulderL = _box(0.5 * s, 0.35 * s, 0.45 * s, _matStd('shoulderl', C.tunicDark), -0.62 * s, 4.05 * s, 0, 0, 0, 0);
    var shoulderR = _box(0.5 * s, 0.35 * s, 0.45 * s, _matStd('shoulderr', C.tunicDark), 0.62 * s, 4.05 * s, 0, 0, 0, 0);
    var upperArmL = _cyl(0.17 * s, 0.14 * s, 0.75 * s, _matStd('uarm', C.skin), -0.92 * s, 3.9 * s, 0, 0, 0, 0.3);
    var lowerArmL = _cyl(0.15 * s, 0.12 * s, 0.75 * s, _matStd('larm', C.skin), -1.5 * s, 3.55 * s, 0, 0, 0, 0.5);
    var handL = _sph(0.13 * s, _matStd('handl', C.skin), -1.85 * s, 3.35 * s, 0, 8);
    var upperArmR = _cyl(0.17 * s, 0.14 * s, 0.75 * s, _matStd('uarmr', C.skin), 0.92 * s, 3.9 * s, 0, 0, 0, -0.3);
    var lowerArmR = _cyl(0.15 * s, 0.12 * s, 0.75 * s, _matStd('rarm', C.skin), 1.5 * s, 3.55 * s, 0, 0, 0, -0.5);
    var handR = _sph(0.13 * s, _matStd('handr', C.skin), 1.85 * s, 3.35 * s, 0, 8);

    var thighL = _cone(0.34 * s, 0.28 * s, 1.05 * s, _matStd('thighl', C.tunic), -0.34 * s, 1.65 * s, 0, 0, 0, 0);
    var thighR = _cone(0.34 * s, 0.28 * s, 1.05 * s, _matStd('thighr', C.tunic), 0.34 * s, 1.65 * s, 0, 0, 0, 0);
    var shinL = _cone(0.28 * s, 0.22 * s, 0.95 * s, _matStd('shinl', C.tunicDark), -0.34 * s, 0.75 * s, 0, 0, 0, 0);
    var shinR = _cone(0.28 * s, 0.22 * s, 0.95 * s, _matStd('shinr', C.tunicDark), 0.34 * s, 0.75 * s, 0, 0, 0, 0);
    var bootL = _box(0.42 * s, 0.62 * s, 0.95 * s, _matStd('bootl', C.tunicDark), -0.34 * s, 0.28 * s, 0.15 * s, 0, 0, 0);
    var bootR = _box(0.42 * s, 0.62 * s, 0.95 * s, _matStd('bootr', C.tunicDark), 0.34 * s, 0.28 * s, 0.15 * s, 0, 0, 0);

    var belt = _torus(0.5 * s, 0.06 * s, _matStd('belt', C.goldDark), 0, 2.9 * s, 0.32 * s, Math.PI / 2, 0, 0, 24);
    var beltGem = _sph(0.14 * s, _matStd('beltgem', C.gem, C.gem, 0, 1, 0.7), 0, 2.9 * s, 0.9 * s, 12);

    var skirt = _cone(0.78 * s, 0.45 * s, 1.1 * s, _matStd('skirt', C.tunic), 0, 2.75 * s, 0, 0, 0, 0, 14);
    var skirtTrim = _torus(0.8 * s, 0.045 * s, _matStd('skirttrim', C.gold), 0, 2.15 * s, 0, Math.PI / 2, 0, 0, 24);

    var swordBlade = _box(0.11 * s, 1.55 * s, 0.05 * s, _matStd('swordblade', C.sword, C.swordGlow, 0, 1, 0.5), 1.62 * s, 4.55 * s, -0.05 * s, 0, 0, 0.25);
    var swordCross = _box(0.42 * s, 0.09 * s, 0.09 * s, _matStd('swordcross', C.gold), 1.62 * s, 3.92 * s, -0.05 * s, 0, 0, 0.25);
    var swordGrip = _cyl(0.06 * s, 0.06 * s, 0.34 * s, _matStd('swordgrip', C.tunicDark), 1.62 * s, 3.7 * s, -0.05 * s, 0, 0, 0.25);
    state.swordGlow = swordBlade;

    var shieldBack = _sph(0.5 * s, _matStd('shield', C.shield), -1.5 * s, 3.9 * s, -0.15 * s, 14);
    var shieldEmblem = _ring(0, 0.24 * s, _matStd('shieldemblem', C.shieldEmblem), -1.5 * s, 3.9 * s, -0.14 * s, 0, 1, 0, 20);
    var shieldBoss = _sph(0.09 * s, _matStd('shieldboss', C.gold), -1.5 * s, 3.9 * s, -0.14 * s, 10);

    var capeSeg1 = _cone(0.5 * s, 1.35 * s, _matStd('cape1', C.cape, 0, 0, 1, 0), -0.85 * s, 4.05 * s, -0.35 * s, -0.15, 0, -0.1, 12);
    var capeSeg2 = _cone(0.62 * s, 1.5 * s, _matStd('cape2', C.capeDark, 0, 0, 1, 0), -1.35 * s, 2.85 * s, -0.55 * s, -0.25, 0, -0.15, 12);
    var capeSeg3 = _cone(0.7 * s, 1.65 * s, _matStd('cape3', C.cape, 0, 0, 1, 0), -1.95 * s, 1.5 * s, -0.85 * s, -0.35, 0, -0.2, 12);
    state.capes = [
      { mesh: capeSeg1, base: { x: -0.85 * s, y: 4.05 * s, z: -0.35 * s }, phase: 0, amp: 0.18 },
      { mesh: capeSeg2, base: { x: -1.35 * s, y: 2.85 * s, z: -0.55 * s }, phase: 1, amp: 0.22 },
      { mesh: capeSeg3, base: { x: -1.95 * s, y: 1.5 * s, z: -0.85 * s }, phase: 2, amp: 0.26 }
    ];

    _add(hip);
    _add(torso);
    _add(neck);
    _add(head);
    _add(hairCap);
    _add(hairBack);
    _add(lockL);
    _add(lockR);
    _add(spike1);
    _add(spike2);
    _add(spike3);
    _add(circlet);
    _add(circletGem);
    _add(shoulderL);
    _add(shoulderR);
    _add(upperArmL);
    _add(lowerArmL);
    _add(handL);
    _add(upperArmR);
    _add(lowerArmR);
    _add(handR);
    _add(thighL);
    _add(thighR);
    _add(shinL);
    _add(shinR);
    _add(bootL);
    _add(bootR);
    _add(belt);
    _add(beltGem);
    _add(skirt);
    _add(skirtTrim);
    _add(swordBlade);
    _add(swordCross);
    _add(swordGrip);
    _add(shieldBack);
    _add(shieldEmblem);
    _add(shieldBoss);
    _add(capeSeg1);
    _add(capeSeg2);
    _add(capeSeg3);

    state.objs.push(hip, torso, neck, head, hairCap, hairBack, lockL, lockR, spike1, spike2, spike3, circlet, circletGem, shoulderL, shoulderR, upperArmL, lowerArmL, handL, upperArmR, lowerArmR, handR, thighL, thighR, shinL, shinR, bootL, bootR, belt, beltGem, skirt, skirtTrim, swordBlade, swordCross, swordGrip, shieldBack, shieldEmblem, shieldBoss, capeSeg1, capeSeg2, capeSeg3);
    state.hero = g;
    state.heroHip = hip;
    state.heroTorso = torso;
    state.heroNeck = neck;
    state.heroHead = head;
    state.heroUpperArmL = upperArmL;
    state.heroLowerArmL = lowerArmL;
    state.heroUpperArmR = upperArmR;
    state.heroLowerArmR = lowerArmR;
    _add(g);
  }

  function _buildCompanion(scene) {
    var g = new THREE.Group();
    g.position.set(35.5, 3.2, 23.5);
    var body = _sph(0.5, _matStd('cbody', C.companion), 0, 0, 0, 14);
    var head = _sph(0.34, _matStd('chead', C.companion), 0, 0.5, 0, 12);
    var eyeL = _sph(0.075, _matStd('ceyel', C.companionEye), -0.14, 0.56, 0.22, 8);
    var eyeR = _sph(0.075, _matStd('ceyer', C.companionEye), 0.14, 0.56, 0.22, 8);
    var earL = _cone(0.09, 0.22, _matStd('cearl', C.companion), -0.24, 0.68, 0.05, -0.3, 0, 0.2, 8);
    var earR = _cone(0.09, 0.22, _matStd('cearr', C.companion), 0.24, 0.68, 0.05, -0.3, 0, -0.2, 8);
    var halo = _torus(0.42, 0.05, _matStd('halo', C.halo, C.halo, 0, 1, 0.5), 0, 0.95, 0, Math.PI / 2, 0, 0, 20);
    var blushL = _sph(0.08, _matStd('cblushl', C.blush, 0, true, 0.9), -0.19, 0.42, 0.25, 8);
    var blushR = _sph(0.08, _matStd('cblushr', C.blush, 0, true, 0.9), 0.19, 0.42, 0.25, 8);
    _add(body);
    _add(head);
    _add(eyeL);
    _add(eyeR);
    _add(earL);
    _add(earR);
    _add(halo);
    _add(blushL);
    _add(blushR);
    state.objs.push(body, head, eyeL, eyeR, earL, earR, halo, blushL, blushR);
    state.companion = g;
    _add(g);
  }

  function _buildFlowers(scene, cxL, cxR, cz) {
    var colors = [C.flower, C.flower2, C.flower3];
    var count = 0;
    var fL = cxL === undefined ? -13 : cxL;
    var fR = cxR === undefined ? 13 : cxR;
    var fZ = cz === undefined ? 38 : cz;
    for (var ci = 0; ci < 2; ci++) {
      var cx = ci === 0 ? fL : fR;
      var cz = fZ;
      for (var i = 0; i < 18; i++) {
        var ang = _rnd() * Math.PI * 2;
        var rad = _rndRange(1.2, 4.5);
        var x = cx + Math.cos(ang) * rad;
        var z = cz + Math.sin(ang) * rad;
        var col = _rndPick(colors);
        var f = _cone(0.1, 0.3, _matStd('flower' + count, col), x, 0.16, z, -0.3, _rnd() * 0.5, 0, 8);
        _add(f);
        state.objs.push(f);
        count++;
        var g2 = _cone(0.07, 0.22, _matStd('grass' + count, C.grass), x + _rndRange(-0.25, 0.25), 0.12, z + _rndRange(-0.25, 0.25), 0, 0, 0, 6);
        _add(g2);
        state.objs.push(g2);
        count++;
      }
    }
  }

  function _buildPath(scene) {
    for (var i = 0; i < 14; i++) {
      var k = i / 13;
      var x = 33 + (k * -3);
      var z = 31 + (k * -11);
      var disc = _ring(0, 0.5, _matStd('path' + i, C.path), x, 0.06, z, -Math.PI / 2, 0, 0, 18);
      disc.material.transparent = true;
      disc.material.opacity = 0.85;
      disc.material.depthWrite = false;
      _add(disc);
      state.objs.push(disc);
    }
  }

  function _buildFence(scene) {
    for (var i = 0; i < 8; i++) {
      var x = 45 + i * 1.35;
      var z = 23 + i * 0.6;
      var post = _box(0.18, 0.9, 0.18, _matStd('fencepost' + i, C.fence), x, 0.48, z, 0, 0, 0);
      var rail = _box(1.1, 0.1, 0.12, _matStd('fencerail' + i, C.fence), x + 0.55, 0.85, z, 0, 0, 0);
      _add(post);
      _add(rail);
      state.objs.push(post, rail);
    }
  }

  function _buildLanterns(scene) {
    var positions = [[26, 23], [49, 20], [28, 15], [52, 13]];
    for (var i = 0; i < positions.length; i++) {
      var x = positions[i][0];
      var z = positions[i][1];
      var post = _cyl(0.07, 0.07, 1.6, _matStd('lanpost' + i, C.fence), x, 0.8, z, 0, 0, 0);
      var glow = _sph(0.3, _matStd('langlow' + i, C.lanternGlow, C.lanternGlow, 0, 1, 0.8), x, 1.7, z, 10);
      var lamp = _box(0.45, 0.35, 0.45, _matStd('lanlamp' + i, C.lantern), x, 1.7, z, 0, 0, 0);
      _add(post);
      _add(glow);
      _add(lamp);
      state.objs.push(post, glow, lamp);
      state.lanterns.push({ mesh: glow, base: { x: x, y: 1.7, z: z }, phase: i, amp: 0.25 });
    }
  }

  function _buildStall(scene) {
    var x = 51, z = 15;
    var post1 = _box(0.25, 2.2, 0.25, _matStd('stallp1', C.fence), x - 1.1, 1.1, z - 1.1, 0, 0, 0);
    var post2 = _box(0.25, 2.2, 0.25, _matStd('stallp2', C.fence), x + 1.1, 1.1, z - 1.1, 0, 0, 0);
    var post3 = _box(0.25, 2.2, 0.25, _matStd('stallp3', C.fence), x - 1.1, 1.1, z + 1.1, 0, 0, 0);
    var post4 = _box(0.25, 2.2, 0.25, _matStd('stallp4', C.fence), x + 1.1, 1.1, z + 1.1, 0, 0, 0);
    var roof = _box(3.4, 0.2, 3.4, _matStd('stallroof', C.tunicDark), x, 2.35, z, 0, 0, 0);
    var awningTex = _tex('awning', 256, 64, function (ctx, w, h) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
      for (var i = 0; i < w; i += 22) {
        ctx.fillStyle = '#ff7043';
        ctx.fillRect(i, 0, 14, h);
      }
    });
    var awning = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.9), new THREE.MeshBasicMaterial({ map: awningTex, transparent: true, side: THREE.DoubleSide }));
    awning.position.set(x, 2.5, z - 0.55);
    awning.rotation.x = -0.25;
    _add(awning);
    var counter = _box(3.0, 0.9, 0.35, _matStd('stallcounter', C.tunic), x, 1.0, z + 0.2, 0, 0, 0);
    _add(post1);
    _add(post2);
    _add(post3);
    _add(post4);
    _add(roof);
    _add(counter);
    state.objs.push(post1, post2, post3, post4, roof, counter, awning);
  }

  function _buildBunting(scene) {
    var tex = _tex('buntingflag', 40, 40, function (ctx, w, h) {
      ctx.fillStyle = '#ff7043';
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
    });
    for (var i = 0; i < 12; i++) {
      var x = 19 + i * 2.8;
      var z = 17 + Math.sin(i * 0.9) * 1.2;
      var y = 5.2;
      var flag = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
      flag.position.set(x, y, z);
      flag.rotation.y = 0.2;
      _add(flag);
      state.flags.push({ mesh: flag, base: { x: x, y: y, z: z }, phase: i, amp: 0.35 });
      state.objs.push(flag);
    }
  }

  function _buildWaterSparkle(scene, count, zRange) {
    for (var i = 0; i < count; i++) {
      var x = _rndRange(-22, 22);
      var z = _rndRange(zRange[0], zRange[1]);
      var strip = _box(1.4, 0.06, 0.06, _matStd('sparkle' + i, 0xffffe0, 0x7ecfff, 0, 1, 0.6), x, 0.05, z, 0, _rnd() * 0.4, 0);
      strip.material.transparent = true;
      strip.material.depthWrite = false;
      _add(strip);
      state.objs.push(strip);
      state.sparks.push({ mesh: strip, base: { x: x, y: 0.05, z: z }, phase: _rnd() * Math.PI * 2, amp: _rndRange(0.05, 0.12) });
    }
  }

  function _buildSailboat(scene, x, z, phase) {
    var g = new THREE.Group();
    g.position.set(x, 0, z);
    var hull = _box(1.6, 0.5, 3.2, _matStd('hull' + phase, C.boatHull), 0, 0.25, 0, 0, 0, 0);
    var sail = _box(0.05, 2.6, 0.05, _matStd('sail' + phase, C.sail), 0, 1.55, -0.45, 0, 0, 0);
    var mast = _cyl(0.05, 0.05, 2.7, _matStd('mast' + phase, C.fence), 0, 1.6, 0, 0, 0, 0);
    var flag = _box(0.5, 0.25, 0.05, _matStd('bf' + phase, C.banner), 0, 2.95, -0.55, 0, 0, 0);
    _add(hull);
    _add(sail);
    _add(mast);
    _add(flag);
    state.objs.push(hull, sail, mast, flag);
    state.boats.push({ mesh: g, sail: sail, flag: flag, base: { x: x, z: z }, phase: phase, amp: 0.15 });
    _add(g);
    return g;
  }

  function _buildCastleFlags(scene) {
    var positions = [[-20, -100], [20, -105], [-14, -130], [14, -135], [-8, -160], [8, -165]];
    for (var i = 0; i < positions.length; i++) {
      var x = positions[i][0];
      var z = positions[i][1];
      var pole = _cyl(0.09, 0.09, 3.6, _matStd('cpole' + i, C.stone), x, 1.8, z, 0, 0, 0);
      var flag = _box(0.7, 0.45, 0.06, _matStd('cflag' + i, C.banner), x, 3.6, z + 0.1, 0, 0, 0.15);
      flag.material.transparent = true;
      flag.material.depthWrite = false;
      _add(pole);
      _add(flag);
      state.objs.push(pole, flag);
      state.flags.push({ mesh: flag, base: { x: x, y: 3.6, z: z + 0.1 }, phase: i * 0.7, amp: 0.25 });
    }
  }

  function _buildMountains(scene) {
    for (var i = 0; i < 16; i++) {
      var x = _rndRange(-72, 72);
      var z = _rndRange(-180, -140);
      var h = _rndRange(14, 30);
      var m = _cone(_rndRange(6, 11), h, _matStd('mount' + i, C.mountain, 0, 0, 1, 0), x, h / 2, z, 0, 0, 0, 12);
      var cap = _cone(_rndRange(2.5, 4.5), h * 0.3, _matStd('cap' + i, C.snow), x, h + 0.15, z, 0, 0, 0, 10);
      _add(m);
      _add(cap);
      state.objs.push(m, cap);
    }
  }

  function _buildClouds(scene) {
    for (var i = 0; i < 10; i++) {
      var x = _rndRange(-50, 50);
      var z = _rndRange(-90, -40);
      var y = _rndRange(12, 20);
      var s = _rndRange(2.2, 4.5);
      var c = _sph(s, _matStd('cloud' + i, C.cloud, 0, 0, 1, 0.75), x, y, z, 10);
      c.material.transparent = true;
      c.material.depthWrite = false;
      c.scale.set(1, 0.45, 1);
      _add(c);
      state.objs.push(c);
      state.clouds.push({ mesh: c, base: { x: x, y: y, z: z }, phase: i, amp: 0.5 });
    }
  }

  function _buildBirds(scene) {
    for (var i = 0; i < 6; i++) {
      var g = new THREE.Group();
      var wingL = _box(0.6, 0.12, 0.1, _matStd('bwingl' + i, C.bird), -0.32, 0, 0, 0, 0, 0.3);
      var wingR = _box(0.6, 0.12, 0.1, _matStd('bwingr' + i, C.bird), 0.32, 0, 0, 0, 0, -0.3);
      var body = _sph(0.1, _matStd('bbody' + i, C.bird), 0, 0, 0, 8);
      g.add(wingL);
      g.add(wingR);
      g.add(body);
      var ang = _rnd() * Math.PI * 2;
      var rad = _rndRange(28, 44);
      g.position.set(Math.cos(ang) * rad, _rndRange(14, 24), -100 + Math.sin(ang) * 14);
      _add(wingL);
      _add(wingR);
      _add(body);
      _add(g);
      state.objs.push(wingL, wingR, body, g);
      state.birds.push({ mesh: g, base: { x: g.position.x, y: g.position.y, z: g.position.z }, ang: ang, rad: rad, phase: i, speed: _rndRange(0.5, 1.1) });
    }
  }

  function _buildExtraCoverProps(scene) {
    for (var i = 0; i < 10; i++) {
      var x = -11 + _rndRange(-3, 3);
      var z = 36 + _rndRange(-4, 4);
      var crate = _box(0.5, 0.5, 0.5, _matStd('crate' + i, C.stone), x, 0.26, z, 0, _rnd() * 0.6, 0);
      crate.material.flatShading = true;
      _add(crate);
      state.objs.push(crate);
    }
    for (var i = 0; i < 8; i++) {
      var x = 15 + _rndRange(-2, 2);
      var z = 24 + _rndRange(-3, 3);
      var barrel = _cyl(0.34, 0.34, 0.72, _matStd('barrel' + i, C.tunicDark), x, 0.37, z, 0, 0, 0, 10);
      _add(barrel);
      state.objs.push(barrel);
    }
    var signPost = _box(0.1, 2.4, 0.1, _matStd('signpost', C.fence), -6, 1.2, 32, 0, 0, 0);
    var signBoard = _box(1.1, 0.5, 0.08, _matStd('signboard', C.tunicDark), -6, 2.5, 32.2, 0, 0, 0);
    _add(signPost);
    _add(signBoard);
    state.objs.push(signPost, signBoard);
    var wellRim = _torus(0.62, 0.07, _matStd('wellrim', C.stone), -4, 0.32, 36, Math.PI / 2, 0, 0, 16);
    var wellPost = _box(0.14, 1.6, 0.14, _matStd('wellpost', C.fence), -4.7, 1.12, 36, 0, 0, 0);
    _add(wellRim);
    _add(wellPost);
    state.objs.push(wellRim, wellPost);
    var bridge = _box(10, 0.22, 3.4, _matStd('coverbridge', C.fence), -3, 0.14, 22, 0, 0, 0, 0);
    _add(bridge);
    state.objs.push(bridge);
  }

  function _buildExtraTownProps(scene) {
    for (var i = 0; i < 12; i++) {
      var x = _rndRange(-30, 30);
      var z = _rndRange(30, 44);
      var pot = _cyl(0.2, 0.2, 0.42, _matStd('pot' + i, C.stone), x, 0.22, z, 0, 0, 0, 10);
      var plant = _cone(0.3, 0.34, _matStd('potplant' + i, C.grass), x, 0.46, z, 0, 0, 0, 8);
      _add(pot);
      _add(plant);
      state.objs.push(pot, plant);
    }
    for (var i = 0; i < 6; i++) {
      var x = _rndRange(-26, 26);
      var z = _rndRange(32, 42);
      var lamp = _cyl(0.06, 0.06, 1.5, _matStd('tlamp' + i, C.fence), x, 0.75, z, 0, 0, 0, 8);
      var tglow = _sph(0.22, _matStd('tglow' + i, C.lanternGlow, C.lanternGlow, 0, 1, 0.7), x, 1.55, z, 9);
      tglow.material.transparent = true;
      tglow.material.depthWrite = false;
      _add(lamp);
      _add(tglow);
      state.objs.push(lamp, tglow);
      state.lanterns.push({ mesh: tglow, base: { x: x, y: 1.55, z: z }, phase: i, amp: 0.28 });
    }
    var cart = _box(1.4, 0.7, 2.2, _matStd('cart', C.tunicDark), 24, 0.36, 38, 0, 0.2, 0);
    var wheel1 = _torus(0.3, 0.07, _matStd('cartw1', C.stone), 23.4, 0.36, 37.2, 0, Math.PI / 2, 0, 12);
    var wheel2 = _torus(0.3, 0.07, _matStd('cartw2', C.stone), 24.6, 0.36, 37.2, 0, Math.PI / 2, 0, 12);
    _add(cart);
    _add(wheel1);
    _add(wheel2);
    state.objs.push(cart, wheel1, wheel2);
    var townWell = _torus(0.5, 0.06, _matStd('townwell', C.stone), -26, 0.3, 40, Math.PI / 2, 0, 0, 16);
    _add(townWell);
    state.objs.push(townWell);
  }

  function _buildSparkles(scene) {
    for (var i = 0; i < 40; i++) {
      var ang = _rnd() * Math.PI * 2;
      var rad = _rndRange(0.6, 2.2);
      var x = state.base.x + Math.cos(ang) * rad;
      var y = state.base.y + _rndRange(0.2, 3.2);
      var z = state.base.z + Math.sin(ang) * rad;
      var p = _sph(0.06, _matStd('spark' + i, C.gem, C.gem, 0, 1, 0.7), x, y, z, 7);
      p.material.transparent = true;
      p.material.depthWrite = false;
      _add(p);
      state.objs.push(p);
      state.particles.push({ mesh: p, base: { x: x, y: y, z: z }, phase: _rnd() * Math.PI * 2, amp: _rndRange(0.1, 0.25), speed: _rndRange(1.4, 2.6) });
    }
  }

  function _buildLeafCluster(scene, x, y, z) {
    var g = new THREE.Group();
    g.position.set(_fin(x), _fin(y), _fin(z));
    var mat = _matStd('frameleaf', C.frameLeaf, 0, true, 0.55, 0);
    for (var i = 0; i < 7; i++) {
      var leaf = _cone(0.13, 0.55, mat, 0, 0, 0, _rndRange(-1.2, 1.2), _rndRange(-1.2, 1.2), _rnd() * Math.PI * 2, 6);
      leaf.position.set(_rndRange(-0.55, 0.55), _rndRange(-0.45, 0.45), _rndRange(-0.7, -0.15));
      g.add(leaf);
      state.objs.push(leaf);
    }
    _add(g);
    state.objs.push(g);
  }
  function _buildBokehDisc(scene, x, y, z, sx, sy) {
    var d = _ring(0, 0.85, _matStd('bokeh', C.bokeh, C.bokeh, true, 0.5, 0), _fin(x), _fin(y), _fin(z), 0, 0, 0, 24);
    d.material.transparent = true;
    d.material.depthWrite = false;
    d.material.side = THREE.DoubleSide;
    d.scale.set(_fin(sx || 1), _fin(sy || 1), 1);
    if (state.camera) {
      d.lookAt(state.camera.position);
    }
    _add(d);
    state.objs.push(d);
    state.bokeh.push({ mesh: d, base: { y: _fin(y) }, phase: _rnd() * Math.PI * 2, amp: 0.14, speed: _rndRange(0.9, 1.4) });
  }
  function _buildForegroundFrame(scene) {
    _buildLeafCluster(scene, 25, 8, 31);
    _buildLeafCluster(scene, 19, 7.5, 30);
    _buildBokehDisc(scene, 26, 2.4, 33.7, 1.7, 1.7);
    _buildBokehDisc(scene, 28.5, 1.7, 32.4, 1.4, 1.4);
  }

  function _buildCover(scene) {
    _buildHero(scene);
    _buildCompanion(scene);
    _buildFlowers(scene, 22, 48, 31);
    _buildPath(scene);
    _buildFence(scene);
    _buildLanterns(scene);
    _buildStall(scene);
    _buildBunting(scene);
    _buildWaterSparkle(scene, 22, [-10, 30]);
    _buildSailboat(scene, 26, -6, 0);
    _buildCastleFlags(scene);
    _buildMountains(scene);
    _buildClouds(scene);
    _buildBirds(scene);
    _buildSparkles(scene);
    _buildExtraCoverProps(scene);
    _buildForegroundFrame(scene);
    state.group.visible = true;
  }

  function _buildNPC(scene, x, z, phase) {
    var g = new THREE.Group();
    var h = 3.2;
    g.position.set(x, 0, z);
    var body = _box(0.7, h * 0.5, 0.5, _matStd('nbody' + phase, _rndPick([0xf44336, 0x9c27b0, 0x2196f3, 0xff9800, 0x4caf50])), 0, h * 0.25, 0, 0, 0, 0);
    var head = _sph(0.3, _matStd('nhead' + phase, C.skin), 0, h * 0.72, 0, 12);
    var hat = _cone(0.36, 0.55, _matStd('nhat' + phase, C.goldDark), 0, h * 0.88, 0, 0, 0, 0, 10);
    var eyeL = _sph(0.06, _matStd('neyel' + phase, C.pupil), -0.09, h * 0.74, 0.26, 8);
    var eyeR = _sph(0.06, _matStd('neyer' + phase, C.pupil), 0.09, h * 0.74, 0.26, 8);
    g.rotation.y = 0.1 + phase * 0.4;
    _add(body);
    _add(head);
    _add(hat);
    _add(eyeL);
    _add(eyeR);
    state.objs.push(body, head, hat, eyeL, eyeR, g);
    state.npcs.push({ mesh: g, base: { x: x, y: 0, z: z }, phase: phase, amp: 0.18, height: h });
    state.group.add(g);
    return g;
  }

  function _buildTown(scene) {
    for (var i = 0; i < 10; i++) {
      var x = _rndRange(-32, 32);
      var z = _rndRange(34, 44);
      _buildNPC(scene, x, z, i);
    }
    _buildFlowers(scene);
    _buildWaterSparkle(scene, 18, [28, 44]);
    _buildSailboat(scene, -14, 26, 1);
    _buildSailboat(scene, 18, 30, 2);
    _buildCastleFlags(scene);
    _buildMountains(scene);
    _buildClouds(scene);
    _buildBirds(scene);
    _buildExtraTownProps(scene);
    state.group.visible = true;
  }

  function _buildBoss(scene) {
    var ground = _groundY(1255, -950);
    for (var i = 0; i < 24; i++) {
      var x = _rndRange(1220, 1290);
      var z = _rndRange(-985, -915);
      var p = _sph(_rndRange(0.12, 0.28), _matStd('ember' + i, C.ember, C.ember, 0, 1, 0.8), x, ground + 1.2 + _rndRange(0, 3), z, 7);
      p.material.transparent = true;
      p.material.depthWrite = false;
      _add(p);
      state.objs.push(p);
      state.particles.push({ mesh: p, base: { x: x, y: p.position.y, z: z }, phase: i, amp: 0.35, speed: _rndRange(1.2, 2.2) });
    }
    var light = new THREE.PointLight(C.lava, 1.2, 22);
    light.position.set(1255, ground + 2.5, -950);
    scene.add(light);
    state.objs.push(light);
    var heroSil = _cone(0.5, 2.2, _matStd('herosil', 0x222222, 0, 0, 1, 0), -6.5, 1.1, 27, 0, 0, 0, 10);
    var capeSil = _cone(0.62, 1.8, _matStd('capesil', 0x111111, 0, 0, 1, 0), -7.1, 0.3, 27.2, -0.15, 0, -0.1, 10);
    _add(heroSil);
    _add(capeSil);
    state.objs.push(heroSil, capeSil);
    var ring = _torus(2.2, 0.1, _matStd('runering', C.gem, C.gem, 0, 1, 0.6), 1255, ground + 6, -950, Math.PI / 2, 0, 0, 24);
    ring.material.transparent = true;
    ring.material.depthWrite = false;
    _add(ring);
    state.objs.push(ring);
    state.birds.push({ mesh: ring, base: { x: 1255, y: ground + 6, z: -950 }, phase: 0, speed: 1.0 });
    state.group.visible = true;
  }

  function _buildMapInventory(scene, mode) {
    for (var i = 0; i < 14; i++) {
      var side = i < 7 ? -1 : 1;
      var x = side * (36 + _rndRange(0, 6));
      var y = _rndRange(0.05, 2.6);
      var z = _rndRange(-5, 44);
      var p = _sph(_rndRange(0.07, 0.16), _matStd('framespark' + i, C.gem, C.gem, 0, 1, 0.7), x, y, z, 7);
      p.material.transparent = true;
      p.material.depthWrite = false;
      _add(p);
      state.objs.push(p);
      state.particles.push({ mesh: p, base: { x: x, y: y, z: z }, phase: i, amp: 0.2, speed: _rndRange(1.3, 2.4) });
    }
    state.group.visible = true;
  }

  function _init(scene, camera, renderer) {
    state.scene = scene;
    state.camera = camera;
    state.renderer = renderer;
    state.group = new THREE.Group();
    state.group.name = 'artV17';
    scene.add(state.group);
    state.group.visible = true;
    state.t = 0;
  }

  function _setupShot(mode) {
    _clearGroup();
    state.mode = mode;
    state.t = 0;
    var scene = state.scene;
    if (mode === 'cover') {
      _buildCover(scene);
      if (state.camera) {
        state.camera.fov = 50;
        state.camera.updateProjectionMatrix();
      }
      if (HD.artV15 && HD.artV15.state) {
        var v15h = HD.artV15.state.hero && HD.artV15.state.hero.group;
        if (v15h) { v15h.visible = false; }
        var v15c = HD.artV15.state.companion;
        if (v15c) { v15c.visible = false; }
      }
      return { pos: new THREE.Vector3(22, 4.5, 34), look: new THREE.Vector3(48, 4, -8) };
    }
    if (mode === 'town') {
      _buildTown(scene);
      if (state.camera) {
        state.camera.fov = 50;
        state.camera.updateProjectionMatrix();
      }
      return { pos: new THREE.Vector3(0, 30, 62), look: new THREE.Vector3(0, 2, -30) };
    }
    if (mode === 'boss') {
      _buildBoss(scene);
    }
    if (mode === 'map' || mode === 'inventory') {
      _buildMapInventory(scene, mode);
    }
    return null;
  }

  function _update(dt, envTime) {
    if (dt === undefined || dt === null) {
      dt = 0;
    }
    if (!isFinite(dt)) {
      dt = 0;
    }
    state.t += dt;
    var t = state.t;

    var sway = 0;
    if (state.hero) {
       state.hero.rotation.y = -0.56 + _osc(t, 1.1, 0, 0.06);
       sway = _osc(t, 0.85, 0, 0.11);
       if (state.heroHip) state.heroHip.position.x = sway;
       if (state.heroTorso) state.heroTorso.rotation.z = -sway * 0.75;
       if (state.heroNeck) state.heroNeck.rotation.z = sway * 0.5;
       var headY = _osc(t, 0.7, 0, 0.10) + _osc(t, 0.5, 2.1, 0.05);
       var headX = _osc(t, 0.6, 1.3, 0.05);
       if (state.heroHead) {
         state.heroHead.rotation.y = headY;
         state.heroHead.rotation.x = headX;
       }
       var lag = _osc(t, 1.5, 1.0, 0.30);
       if (state.heroUpperArmR) state.heroUpperArmR.rotation.z = lag * 0.45;
       if (state.heroLowerArmR) state.heroLowerArmR.rotation.z = lag;
       var shieldLag = _osc(t, 1.5, 0, 0.22);
       if (state.heroUpperArmL) state.heroUpperArmL.rotation.z = -shieldLag * 0.35;
       if (state.heroLowerArmL) state.heroLowerArmL.rotation.z = -shieldLag * 0.7;
    }
    if (state.companion) {
       state.companion.position.y = 3.2 + _osc(t, 1.6, 0, 0.22);
      state.companion.rotation.y = _osc(t, 1.3, 0, 0.1);
    }
    state.capes.forEach(function (c) {
      if (!c.mesh) return;
      var off = _osc(t, 1.4, c.phase, c.amp);
       c.mesh.position.x = c.base.x + off * 0.5 + (sway || 0) * 0.12;
       c.mesh.rotation.z = off * 0.35;
    });
    state.flags.forEach(function (f) {
      if (!f.mesh) return;
      var off = _osc(t, 1.7, f.phase, f.amp);
      f.mesh.position.y = f.base.y + off;
      f.mesh.rotation.z = off * 0.5;
    });
    state.npcs.forEach(function (n) {
      if (!n.mesh) return;
       var off = _osc(t, 1.5 + n.phase * 0.25, n.phase, n.amp);
      n.mesh.position.y = n.base.y + off;
      n.mesh.rotation.y = 0.1 + n.phase * 0.4 + off * 0.15;
    });
    state.boats.forEach(function (b) {
      if (!b.mesh) return;
      var off = _osc(t, 1.1, b.phase, b.amp);
      b.mesh.position.z = b.base.z + off * 1.2;
      if (b.sail) {
        b.sail.rotation.x = _osc(t, 1.3, b.phase, 0.12);
      }
      if (b.flag) {
        b.flag.rotation.z = _osc(t, 1.9, b.phase, 0.25);
      }
    });
    state.clouds.forEach(function (c) {
      if (!c.mesh) return;
      var off = _osc(t, 0.7, c.phase, c.amp);
      c.mesh.position.x = c.base.x + off;
    });
    state.birds.forEach(function (b) {
      if (!b.mesh) return;
      b.ang = (b.ang || 0) + dt * b.speed;
      if (b.mesh === state.companion && state.companion) return;
      var cx = b.base ? b.base.x : 0;
      var cy = b.base ? b.base.y : 0;
      var cz = b.base ? b.base.z : 0;
      if (b.mesh.type === 'Mesh' || b.mesh.type === 'Group') {
        if (b.base) {
          b.mesh.position.x = cx + Math.cos(b.ang) * 1.4;
          b.mesh.position.z = cz + Math.sin(b.ang) * 1.4;
          b.mesh.rotation.y = b.ang;
        }
      }
    });
    state.sparks.forEach(function (s) {
      if (!s.mesh) return;
      var off = _osc(t, 2.2, s.phase, s.amp);
      s.mesh.material.opacity = _fin(0.5 + off);
      s.mesh.position.y = s.base.y + off * 0.6;
    });
    state.lanterns.forEach(function (l) {
      if (!l.mesh) return;
      var off = _osc(t, 1.9, l.phase, l.amp);
      l.mesh.material.opacity = _fin(0.6 + off * 0.4);
    });
    state.particles.forEach(function (p) {
      if (!p.mesh) return;
      var off = _osc(t, p.speed || 1.8, p.phase, p.amp);
      p.mesh.position.y = p.base.y + off * 0.35;
      p.mesh.material.opacity = _fin(0.55 + off * 0.35);
    });
    state.bokeh.forEach(function (b) {
      if (!b.mesh) return;
      var off = _osc(t, b.speed, b.phase, b.amp);
      b.mesh.position.y = b.base.y + off;
      b.mesh.material.opacity = _fin(0.4 + off * 0.3);
    });
    if (state.swordGlow) {
      var pulse = _fin(0.5 + Math.sin(t * 3.2) * 0.45);
      state.swordGlow.material.opacity = pulse;
      state.swordGlow.material.emissiveIntensity = _fin(0.5 + pulse);
    }
    if (state.shadowDisc) {
      state.shadowDisc.material.opacity = _fin(0.38 + Math.sin(t * 1.1) * 0.08);
    }

    if (state.group) {
      state.group.visible = true;
    }
    if (HD.artV16 && HD.artV16.state && HD.artV16.state.group) {
      HD.artV16.state.group.visible = false;
    }
    if (state.mode === 'cover' && HD.artV15 && HD.artV15.state) {
      var v15u = HD.artV15.state;
      var v15ug = v15u.hero && v15u.hero.group;
      if (v15ug) { v15ug.visible = false; }
      var v15uc = v15u.companion;
      if (v15uc) { v15uc.visible = false; }
    }
  }

  var _origInit = HD.artV15 && HD.artV15.init ? HD.artV15.init : null;
  var _origSetupShot = HD.artV15 && HD.artV15.setupShot ? HD.artV15.setupShot : null;
  var _origUpdate = HD.artV15 && HD.artV15.update ? HD.artV15.update : null;

  if (HD.artV15) {
    HD.artV15.init = function (scene, camera, renderer) {
      if (_origInit) {
        try { _origInit.call(HD.artV15, scene, camera, renderer); } catch (e) {}
      }
      try { _init(scene, camera, renderer); } catch (e) {}
    };
    HD.artV15.setupShot = function (mode) {
      var cam = null;
      if (_origSetupShot) {
        try { cam = _origSetupShot.call(HD.artV15, mode); } catch (e) {}
      }
      try { _setupShot(mode); } catch (e) {}
      if (mode === 'cover' || mode === 'town') {
        var ov = null;
        if (state.mode === mode && state.group) {
          if (mode === 'cover') {
            ov = { pos: new THREE.Vector3(22, 4.5, 34), look: new THREE.Vector3(48, 4, -8) };
          } else {
            ov = { pos: new THREE.Vector3(0, 30, 62), look: new THREE.Vector3(0, 2, -30) };
          }
        }
        return ov;
      }
      return cam;
    };
    HD.artV15.update = function (dt, envTime) {
      if (_origUpdate) {
        try { _origUpdate.call(HD.artV15, dt, envTime); } catch (e) {}
      }
      try { _update(dt, envTime); } catch (e) {}
    };
  }

  HD.artV17 = {
    init: _init,
    setupShot: _setupShot,
    update: _update,
    state: state
  };

})();
