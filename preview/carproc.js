/* EL GARAGE — code-built Mitsubishi Lancer EX (CY0 saloon), built as a loft.
   Real car: 4570 × 1760 × 1490 mm, 2635 mm wheelbase, 1530 mm track,
   205/60R16 on 16×6.5 rims. Ground clearance 150 mm.

   The body is ONE lofted surface: 30 cross-sections along the length, each an
   egg-shaped loop whose width, beltline and roof height follow a side blueprint of
   the real car. The bonnet, the deck, the shoulder and the wheel arches are all part
   of that single surface — nothing is a box. The glass is a second, thinner loft laid
   on the greenhouse, and the tyres, rims and lamps are separate meshes so the paint
   pass can only ever reach the bodywork. */
import * as THREE from 'three';

const D = {
  L: 4.57, W: 1.76, H: 1.49,
  wheelR: 0.3262, tyreW: 0.205,
  frontAxle: 1.28, rearAxle: -1.355,
  track: 1.53,
  archR: 0.395, archY: 0.352,
  rocker: 0.168
};

/* ── Catmull-Rom lookup over a table of (x, value) blueprint readings ───────── */
function curve(table){
  const xs = table.map(p=>p[0]), ys = table.map(p=>p[1]);
  return (x)=>{
    if(x <= xs[0]) return ys[0];
    if(x >= xs[xs.length-1]) return ys[ys.length-1];
    let i = 0;
    while(i < xs.length-2 && x > xs[i+1]) i++;
    const t = (x - xs[i]) / (xs[i+1] - xs[i]);
    const p0 = ys[Math.max(0, i-1)], p1 = ys[i], p2 = ys[i+1], p3 = ys[Math.min(ys.length-1, i+2)];
    const t2 = t*t, t3 = t2*t;                       // Catmull-Rom, tension 0.5
    return 0.5*((2*p1) + (-p0+p2)*t + (2*p0-5*p1+4*p2-p3)*t2 + (-p0+3*p1-3*p2+p3)*t3);
  };
}

/* ── the blueprint, read off the side view of a real CY0 saloon ─────────────── */
const W_HALF = curve([                       // plan-view half width
  [-2.285, 0.690], [-2.180, 0.800], [-1.900, 0.845], [-1.355, 0.880],
  [-0.600, 0.872], [0.400, 0.872], [1.280, 0.880], [1.800, 0.848],
  [2.100, 0.780], [2.285, 0.640]
]);
const Y_TOP = curve([                        // roofline, bonnet and deck height
  [-2.285, 0.900], [-2.150, 0.975], [-1.900, 1.020], [-1.450, 1.035],
  [-1.250, 1.090], [-0.950, 1.300], [-0.620, 1.462], [-0.300, 1.490],
  [0.150, 1.487], [0.420, 1.432], [0.620, 1.240], [0.820, 1.060],
  [0.950, 0.985], [1.400, 0.928], [1.900, 0.868], [2.150, 0.800], [2.285, 0.700]
]);
const Y_BELT = curve([                       // shoulder / glass base
  [-2.285, 0.900], [-1.900, 1.010], [-1.450, 1.030], [-1.280, 1.038],
  [-0.600, 1.020], [0.400, 1.018], [0.950, 0.985], [1.400, 0.928],
  [1.900, 0.868], [2.150, 0.800], [2.285, 0.700]
]);
const W_GLASS = curve([                      // roof half width (greenhouse)
  [-1.280, 0.660], [-0.900, 0.632], [-0.300, 0.618], [0.150, 0.626],
  [0.420, 0.646], [0.760, 0.690], [0.950, 0.790]
]);

const CABIN = [-1.285, 0.945];
const GLASS_RUN = [-1.140, 0.880];               // where the greenhouse exists

/* the lower edge of the body: rocker, then up over each wheel arch */
function yBottom(x){
  let y = D.rocker;
  for(const ax of [D.frontAxle, D.rearAxle]){
    const d = Math.abs(x - ax);
    if(d < D.archR){
      const arch = D.archY + Math.sqrt(Math.max(0, D.archR*D.archR - d*d));
      y = Math.max(y, arch);
    }
  }
  const end = Math.max(0, (Math.abs(x) - 2.02) / 0.265);
  return y + 0.135*end*end;                  // bumper undercut at both ends
}

/* ── one cross-section: a closed loop, right side then mirrored ────────────── */
function section(x, nFlank = 7, nGlass = 9){
  const w = W_HALF(x), yt = Y_TOP(x), yb = yBottom(x);
  const inCabin = x > CABIN[0] && x < CABIN[1];
  const ybl = inCabin ? Math.min(Y_BELT(x), yt - 0.02) : yt - 0.012;
  const wg = inCabin ? Math.min(W_GLASS(x), w - 0.02) : w - 0.045;
  const wb = w - 0.105;                      // the underside is narrower than the flank

  const half = [];
  half.push([0, yb]);
  half.push([wb, yb]);
  /* flank: widest at the beltline, tangent-horizontal there so the glass can leave the
     same way - a corner at the shoulder is what made the body read as a shelf */
  for(let i=1;i<=nFlank;i++){
    const t = i/nFlank;
    const u = 1 - t;
    const z = w - (w - wb)*u*u;
    const y = yb + (ybl - yb)*t;
    half.push([z, y]);
  }
  /* greenhouse: tumbles in to the roof rail along the same tangent */
  if(yt - ybl > 0.012){
    for(let i=1;i<=nGlass;i++){
      const v = i/nGlass;
      const z = w - (w - wg)*Math.pow(v, 1.75);
      const y = ybl + (yt - ybl)*Math.sin(v*Math.PI/2);
      half.push([z, y]);
    }
  } else {
    for(let i=1;i<=4;i++){
      const v = i/4;
      half.push([w - (w - wg)*v*v, ybl + (yt - ybl)*v]);
    }
  }
  half.push([0, yt]);
  const loop = half.slice();
  for(let i=half.length-2;i>=1;i--) loop.push([-half[i][0], half[i][1]]);
  return loop;
}

/* ── loft the sections into one smooth surface ─────────────────────────────── */
function loft(N = 30){
  const xs = [];
  for(let i=0;i<N;i++){
    const t = i/(N-1);
    /* more stations where the shape changes fastest: the nose, the screen, the tail */
    const x = -2.285 + (4.57)*(t - 0.06*Math.sin(t*Math.PI*2));
    xs.push(Math.max(-2.285, Math.min(2.285, x)));
  }
  const rings = xs.map(x=>section(x));
  const M = rings[0].length;
  const pos = [], idx = [];

  for(let i=0;i<N;i++){
    for(let j=0;j<M;j++){
      const p = rings[i][j];
      pos.push(xs[i], p[1], p[0]);
    }
  }
  for(let i=0;i<N-1;i++){
    for(let j=0;j<M;j++){
      const j2 = (j+1)%M;
      const a = i*M + j, b = i*M + j2, c = (i+1)*M + j2, d = (i+1)*M + j;
      idx.push(a, b, c, a, c, d);
    }
  }
  /* end caps */
  const capStart = pos.length/3;
  pos.push(-2.285, (rings[0][0][1] + rings[0][Math.floor(M/2)][1])/2, 0);
  for(let j=0;j<M;j++) idx.push(capStart, (0*M)+((j+1)%M), 0*M+j);
  const capEnd = pos.length/3;
  const last = (N-1)*M;
  pos.push(2.285, (rings[N-1][0][1] + rings[N-1][Math.floor(M/2)][1])/2, 0);
  for(let j=0;j<M;j++) idx.push(capEnd, last+j, last+((j+1)%M));

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ── the glass: the greenhouse part of the same sections, a hair proud ─────── */
function glassLoft(N = 26){
  const xs = [];
  for(let i=0;i<N;i++){
    const t = i/(N-1);
    xs.push(GLASS_RUN[0] + (GLASS_RUN[1]-GLASS_RUN[0])*t);
  }
  const rows = xs.map(x=>{
    const w = W_HALF(x), yt = Y_TOP(x), ybl = Math.min(Y_BELT(x), yt - 0.02);
    const wg = Math.min(W_GLASS(x), w - 0.02);
    const row = [];
    const K = 10;
    for(let i=0;i<=K;i++){
      const t = i/K;
      const z = w + (wg - w)*Math.pow(t, 0.78);
      const y = ybl + (yt - ybl)*Math.sin(t*Math.PI/2);
      row.push([z*1.004, y + 0.004]);
    }
    return row;
  });
  const K = rows[0].length;
  const pos = [], idx = [];
  rows.forEach((row, i)=>{
    row.forEach(p=>pos.push(xs[i], p[1], p[0]));
  });
  for(let i=0;i<N-1;i++){
    for(let j=0;j<K-1;j++){
      const a = i*K+j, b = i*K+j+1, c = (i+1)*K+j+1, d = (i+1)*K+j;
      idx.push(a, b, c, a, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ── one wheel: tyre, five twin spokes, disc, caliper ──────────────────────── */
function wheel(index, flip){
  const g = new THREE.Group();
  g.name = 'wheel_' + index;
  const halfW = D.tyreW/2;
  const pts = [];
  for(let i=0;i<=12;i++){
    const t = i/12, ang = (t-0.5)*Math.PI;
    const r = D.wheelR - 0.050*Math.pow(Math.abs(Math.sin(ang)), 2.2);
    pts.push(new THREE.Vector2(r, -halfW + D.tyreW*t));
  }
  const tyreGeo = new THREE.LatheGeometry(pts, 30);
  tyreGeo.rotateX(Math.PI/2);
  const tyre = new THREE.Mesh(tyreGeo, new THREE.MeshStandardMaterial({
    name:'tyre', color:0x0a0b0d, roughness:0.96, metalness:0.0 }));
  tyre.name = 'tyre_' + index;
  g.add(tyre);

  const side = flip ? -1 : 1;
  const rimMat = new THREE.MeshStandardMaterial({ name:'rim', color:0xcbd1d8, roughness:0.18, metalness:1.0 });
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.2032,0.2032,0.165,30,1,true), rimMat);
  barrel.name = 'rim_' + index; barrel.rotation.x = Math.PI/2; g.add(barrel);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.198,0.013,8,32), rimMat);
  lip.name = 'rim_lip_' + index; lip.position.z = side*0.082; g.add(lip);
  for(let i=0;i<5;i++){
    const holder = new THREE.Group();
    holder.rotation.z = i*Math.PI*2/5;
    [-0.030, 0.030].forEach(off=>{
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.180, 0.024), rimMat);
      spoke.name = 'rim_spoke_' + index;
      spoke.position.set(off, 0.098, side*0.070);
      spoke.rotation.x = side*0.08;
      holder.add(spoke);
    });
    g.add(holder);
  }
  const chrome = new THREE.MeshStandardMaterial({ name:'chrome', color:0xe4e9ef, roughness:0.12, metalness:1.0 });
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.054,0.054,0.022,18), chrome);
  hub.name = 'rim_hub_' + index; hub.rotation.x = Math.PI/2; hub.position.z = side*0.074; g.add(hub);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.150,0.150,0.018,22),
    new THREE.MeshStandardMaterial({ name:'disc', color:0x6e747b, roughness:0.44, metalness:0.9 }));
  disc.name = 'disc_' + index; disc.rotation.x = Math.PI/2; disc.position.z = -side*0.008; g.add(disc);
  return g;
}

export function buildProcCar(kind){
  const root = new THREE.Group();
  root.name = 'proc_car';

  const paint = new THREE.MeshPhysicalMaterial({
    name:'body', color:0xd8dde3, metalness:0.62, roughness:0.25,
    clearcoat:1.0, clearcoatRoughness:0.06, envMapIntensity:1.15
  });
  const body = new THREE.Mesh(loft(34), paint);
  body.name = 'body';
  body.castShadow = body.receiveShadow = true;
  root.add(body);

  const glassMat = new THREE.MeshPhysicalMaterial({
    name:'glass', color:0xdfeaf3, metalness:0.0, roughness:0.04,
    transparent:true, opacity:0.34, transmission:0.9, thickness:0.3, ior:1.46,
    envMapIntensity:1.7, clearcoat:1.0, clearcoatRoughness:0.02,
    side:THREE.DoubleSide, depthWrite:false
  });
  const glass = new THREE.Mesh(glassLoft(24), glassMat);
  glass.name = 'glass';
  glass.renderOrder = 2;
  root.add(glass);

  const zt = D.track/2;
  [['fl', D.frontAxle,  zt, false], ['fr', D.frontAxle, -zt, true],
   ['rl', D.rearAxle,   zt, false], ['rr', D.rearAxle,  -zt, true]]
  .forEach(([nm, x, z, flip])=>{
    const w = wheel(nm, flip);
    w.position.set(x, D.wheelR, z);
    root.add(w);
  });

  const trim = new THREE.MeshStandardMaterial({ name:'trim', color:0x14181d, roughness:0.62, metalness:0.30 });
  const lampMat = new THREE.MeshPhysicalMaterial({ name:'lamp', color:0xf4f8ff, emissive:0xdfe9ff,
    emissiveIntensity:0.4, roughness:0.06, metalness:0.0, transparent:true, opacity:0.9 });
  const tailMat = new THREE.MeshStandardMaterial({ name:'taillight', color:0xcf1a1a,
    emissive:0xff2a12, emissiveIntensity:0.5, roughness:0.13, metalness:0.1 });

  /* shark-nose grille, set into the bumper face */
  {
    const sh = new THREE.Shape();
    sh.moveTo(-0.34, 0.09); sh.lineTo(0.34, 0.09);
    sh.lineTo(0.22, -0.11); sh.lineTo(-0.22, -0.11);
    sh.closePath();
    const gr = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth:0.06, bevelEnabled:false }), trim);
    gr.name = 'grille';
    gr.position.set(2.235, 0.560, 0);
    gr.rotation.y = Math.PI/2;
    root.add(gr);
  }
  /* swept headlamps lying along the wing */
  [-1, 1].forEach(s=>{
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.085, 0.12), lampMat);
    h.name = 'lamp_head_' + (s>0?'r':'l');
    h.position.set(2.115, 0.775, s*0.485);
    h.rotation.y = s*0.52; h.rotation.z = -0.10;
    root.add(h);
  });
  [-1, 1].forEach(s=>{
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.135, 0.34), tailMat);
    t.name = 'lamp_tail_' + (s>0?'r':'l');
    t.position.set(-2.225, 0.790, s*0.480);
    t.rotation.y = s*0.13;
    root.add(t);
  });

  /* shut lines: bonnet, boot and the four doors, drawn on the surface */
  const gapMat = new THREE.MeshStandardMaterial({ name:'panelgap', color:0x0b0d10, roughness:0.9, metalness:0.0 });
  const shut = (x, halfW, y0, y1)=>{
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.011, y1-y0, 0.024), gapMat);
    line.name = 'shut';
    line.position.set(x, (y0+y1)/2, halfW);
    return line;
  };
  /* door shut lines: thin dark strips sampled onto the skin at each station */
  const surfZ = (x, y)=>{
    const half = section(x).filter(p=>p[0] > 0.02);
    for(let i=0;i<half.length-1;i++){
      const p1 = half[i], p2 = half[i+1];
      const lo = Math.min(p1[1], p2[1]), hi = Math.max(p1[1], p2[1]);
      if(y >= lo && y <= hi && hi - lo > 1e-5){
        const t = (y - p1[1])/(p2[1]-p1[1]);
        return p1[0] + (p2[0]-p1[0])*t;
      }
    }
    return null;
  };
  [-1,1].forEach(s2=>{
    [0.60, -0.38].forEach(x=>{
      const z = surfZ(x, 0.72);
      if(z == null) return;
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.44, 0.014), gapMat);
      l.name = 'shut'; l.position.set(x, 0.72, s2*(z - 0.004)); root.add(l);
    });
  });

  const mirrorMat = new THREE.MeshPhysicalMaterial({
    name:'mirror', color:0xd8dde3, metalness:0.62, roughness:0.25,
    clearcoat:1.0, clearcoatRoughness:0.06, envMapIntensity:1.15 });
  [-1,1].forEach(s=>{
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.028, 0.11), trim);
    arm.name = 'mirror_arm_' + (s>0?'r':'l');
    arm.position.set(0.84, 1.035, s*0.80); root.add(arm);
    const shell = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.062, 0.145), mirrorMat);
    shell.name = 'mirror_' + (s>0?'r':'l');
    shell.position.set(0.82, 1.06, s*0.875); root.add(shell);
  });

  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.040,0.040,0.09,18),
    new THREE.MeshStandardMaterial({ name:'exhaust', color:0x9aa1a8, roughness:0.3, metalness:1.0 }));
  pipe.name = 'exhaust';
  pipe.rotation.z = Math.PI/2; pipe.position.set(-2.23, 0.315, -0.48); root.add(pipe);

  root.traverse(n=>{ if(n.isMesh){ n.castShadow = true; n.receiveShadow = true; } });

  /* Bake transforms into the vertices: the configurator moves a model's own root
     children around (ride height sets position.y), which is harmless for imported
     files whose parts are baked at the origin, but would drop these parts to the floor. */
  root.updateMatrixWorld(true);
  const meshes = [];
  root.traverse(n=>{ if(n.isMesh) meshes.push(n); });
  meshes.forEach(n=>{ n.geometry = n.geometry.clone(); n.geometry.applyMatrix4(n.matrixWorld); });
  root.traverse(n=>{ n.position.set(0,0,0); n.rotation.set(0,0,0); n.scale.set(1,1,1); });
  root.updateMatrixWorld(true);
  return root;
}
