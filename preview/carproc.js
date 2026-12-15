/* EL GARAGE — code-built car. No imported mesh: every panel, wheel, lamp and pane is
   generated here, in metres, with real proportions. Separate meshes for the body, the
   glass, each tyre, each rim and the lamps, so the paint pass can touch the bodywork
   only and the rims stay metal in every colour. */
import * as THREE from 'three';

/* ── a compact four-door saloon: 4.57 × 1.76 × 1.49 m, 2.635 m wheelbase ───── */
const P = {
  L: 4.57, W: 1.76, H: 1.49,
  wheelR: 0.3262, tyreW: 0.205,
  frontAxle: 1.30, rearAxle: -1.335,
  belt: 1.00
};

function silhouette(){
  const s = new THREE.Shape();
  const { frontAxle, rearAxle } = P;
  s.moveTo(-2.245, 0.245);
  s.lineTo(-2.285, 0.44);
  s.quadraticCurveTo(-2.275, 0.78, -2.12, 0.92);      // rear bumper
  s.lineTo(-1.40, 1.005);                             // boot lid
  s.quadraticCurveTo(-1.02, 1.40, -0.95, 1.44);       // rear screen
  s.lineTo(0.20, 1.49);                               // roof
  s.quadraticCurveTo(0.70, 1.35, 0.88, 1.09);         // windscreen
  s.lineTo(1.60, 0.965);                              // bonnet
  s.quadraticCurveTo(1.98, 0.945, 2.22, 0.84);
  s.lineTo(2.285, 0.72);                              // nose
  s.quadraticCurveTo(2.27, 0.50, 2.10, 0.42);
  s.lineTo(1.84, 0.335);                              // front lip
  s.absarc(frontAxle, 0.355, 0.415, 0, Math.PI, false);
  s.lineTo(0.02, 0.245);                              // floor
  s.absarc(rearAxle, 0.355, 0.415, 0, Math.PI, false);
  s.lineTo(-2.19, 0.30);
  s.closePath();
  return s;
}

const taper = (x, y)=>{
  const above = THREE.MathUtils.clamp((y - P.belt) / (1.49 - P.belt), 0, 1);
  const roof = 1 - 0.20*Math.pow(above, 1.30);                     // tumblehome
  const ends = 1 - 0.22*Math.pow(THREE.MathUtils.clamp((Math.abs(x)-1.15)/1.15, 0, 1), 1.7);
  return roof*ends;
};

function bodyGeometry(){
  const depth = P.W - 0.09;
  const g = new THREE.ExtrudeGeometry(silhouette(), {
    depth, bevelEnabled:true, bevelThickness:0.045, bevelSize:0.045,
    bevelSegments:5, curveSegments:72, steps:7
  });
  g.translate(0, 0, -depth/2);
  const pos = g.attributes.position, v = new THREE.Vector3();
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos, i);
    pos.setZ(i, v.z * taper(v.x, v.y));
  }
  g.computeVertexNormals();
  return g;
}

/* the greenhouse is cut out of the body by height and length, so the windows are a real
   separate pane set instead of a decal on a painted surface */
function splitGreenhouse(geo){
  const pos = geo.attributes.position;
  const idx = geo.index ? Array.from(geo.index.array)
                        : Array.from({length:pos.count}, (_,i)=>i);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const isGlass = (x, y)=>{
    const band = (x > -1.18 && x < 0.92) && (y > P.belt + 0.012) && (y < 1.443);
    const bPillar = Math.abs(x + 0.12) < 0.038;                     // stays painted
    return band && !bPillar;
  };
  const paint = [], glass = [];
  for(let i=0;i<idx.length;i+=3){
    a.fromBufferAttribute(pos, idx[i]);
    b.fromBufferAttribute(pos, idx[i+1]);
    c.fromBufferAttribute(pos, idx[i+2]);
    const cx = (a.x+b.x+c.x)/3, cy = (a.y+b.y+c.y)/3;
    (isGlass(cx, cy) ? glass : paint).push(idx[i], idx[i+1], idx[i+2]);
  }
  const make = (list)=>{
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', pos);
    if(geo.attributes.normal) g.setAttribute('normal', geo.attributes.normal);
    g.setIndex(list);
    if(!geo.attributes.normal) g.computeVertexNormals();
    return g;
  };
  return { paint: make(paint), glass: make(glass) };
}

function wheel(index, flip){
  const g = new THREE.Group();
  g.name = 'wheel_' + index;
  const halfW = P.tyreW/2;

  const pts = [];
  for(let i=0;i<=12;i++){
    const t = i/12, ang = (t-0.5)*Math.PI;
    const r = P.wheelR - 0.048*Math.pow(Math.abs(Math.sin(ang)), 2.2);
    pts.push(new THREE.Vector2(r, -halfW + P.tyreW*t));
  }
  const tyreGeo = new THREE.LatheGeometry(pts, 30);
  tyreGeo.rotateX(Math.PI/2);
  const tyre = new THREE.Mesh(tyreGeo, new THREE.MeshStandardMaterial({
    name:'tyre', color:0x0a0b0d, roughness:0.96, metalness:0.0 }));
  tyre.name = 'tyre_' + index;
  tyre.castShadow = true;
  g.add(tyre);

  const side = flip ? -1 : 1;
  const rimMat = new THREE.MeshStandardMaterial({
    name:'rim', color:0xc6ccd4, roughness:0.20, metalness:1.0 });
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.2032,0.2032,0.165,32,1,true), rimMat);
  barrel.name = 'rim_' + index; barrel.rotation.x = Math.PI/2; g.add(barrel);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.196,0.013,8,36), rimMat);
  lip.name = 'rim_lip_' + index; lip.position.z = side*0.086; g.add(lip);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.184,0.184,0.014,32), rimMat);
  face.name = 'rim_face_' + index; face.rotation.x = Math.PI/2; face.position.z = side*0.062; g.add(face);
  for(let i=0;i<10;i++){
    const holder = new THREE.Group();
    holder.rotation.z = i*Math.PI*2/10;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.174, 0.026), rimMat);
    spoke.name = 'rim_spoke_' + index;
    spoke.position.set(0, 0.095, side*0.074);
    spoke.rotation.x = side*0.09;
    holder.add(spoke);
    g.add(holder);
  }
  const chrome = new THREE.MeshStandardMaterial({
    name:'chrome', color:0xe2e7ed, roughness:0.13, metalness:1.0 });
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.056,0.056,0.024,20), chrome);
  hub.name = 'rim_hub_' + index; hub.rotation.x = Math.PI/2; hub.position.z = side*0.080; g.add(hub);
  const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.018,0.032,6), chrome);
  nut.name = 'rim_nut_' + index; nut.rotation.x = Math.PI/2; nut.position.z = side*0.092; g.add(nut);

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.152,0.152,0.018,24),
    new THREE.MeshStandardMaterial({ name:'disc', color:0x6e747b, roughness:0.44, metalness:0.9 }));
  disc.name = 'disc_' + index; disc.rotation.x = Math.PI/2; disc.position.z = -side*0.008; g.add(disc);
  const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.05,0.092,0.046),
    new THREE.MeshStandardMaterial({ name:'caliper', color:0x2a2f36, roughness:0.5, metalness:0.4 }));
  caliper.name = 'caliper_' + index;
  caliper.position.set(0.092, 0.100, -side*0.008); g.add(caliper);
  return g;
}

export function buildProcCar(kind){
  const root = new THREE.Group();
  root.name = 'proc_car';

  const paint = new THREE.MeshPhysicalMaterial({
    name:'body', color:0xd8dde3, metalness:0.60, roughness:0.26,
    clearcoat:1.0, clearcoatRoughness:0.07, envMapIntensity:1.1
  });
  const geo = bodyGeometry();
  const parts = splitGreenhouse(geo);
  const body = new THREE.Mesh(parts.paint, paint);
  body.name = 'body';
  body.castShadow = body.receiveShadow = true;
  root.add(body);

  const glassMat = new THREE.MeshPhysicalMaterial({
    name:'glass', color:0x131a22, metalness:0.0, roughness:0.06,
    transparent:true, opacity:0.58, transmission:0.0,
    envMapIntensity:1.5, clearcoat:1.0, clearcoatRoughness:0.04,
    side:THREE.DoubleSide
  });
  const glass = new THREE.Mesh(parts.glass, glassMat);
  glass.name = 'glass';
  glass.scale.set(1, 1, 1.004);
  root.add(glass);

  /* wheels */
  const track = 1.53/2;
  [['fl', P.frontAxle,  track, false], ['fr', P.frontAxle, -track, true],
   ['rl', P.rearAxle,   track, false], ['rr', P.rearAxle,  -track, true]]
  .forEach(([nm, x, z, flip])=>{
    const w = wheel(nm, flip);
    w.position.set(x, P.wheelR, z);
    root.add(w);
  });

  const trim = new THREE.MeshStandardMaterial({ name:'trim', color:0x14181d, roughness:0.62, metalness:0.30 });
  const chrome = new THREE.MeshStandardMaterial({ name:'chrome', color:0xe2e7ed, roughness:0.13, metalness:1.0 });
  const lampMat = new THREE.MeshPhysicalMaterial({ name:'lamp', color:0xf2f7ff, emissive:0xcfe0ff,
    emissiveIntensity:0.45, roughness:0.08, metalness:0.0, transparent:true, opacity:0.92 });
  const tailMat = new THREE.MeshStandardMaterial({ name:'taillight', color:0xd21a1a,
    emissive:0xff2a12, emissiveIntensity:0.55, roughness:0.14, metalness:0.1 });

  /* headlamps: swept back along the wing, the way the real car's lamps sit */
  [-1, 1].forEach(s=>{
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.075, 0.115), lampMat);
    h.name = 'lamp_head_' + (s>0?'r':'l');
    h.position.set(2.10, 0.775, s*0.585);
    h.rotation.y = s*0.30; h.rotation.z = -0.05;
    root.add(h);
  });
  /* tail lamps, wrapping the corners */
  [-1, 1].forEach(s=>{
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.115, 0.34), tailMat);
    t.name = 'lamp_tail_' + (s>0?'r':'l');
    t.position.set(-2.24, 0.80, s*0.50);
    t.rotation.y = s*0.16;
    root.add(t);
  });

  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.155, 0.60), trim);
  grille.name = 'grille';
  grille.position.set(2.275, 0.615, 0); root.add(grille);

  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.042,0.042,0.09,20), chrome);
  pipe.name = 'exhaust';
  pipe.rotation.z = Math.PI/2; pipe.position.set(-2.24, 0.325, -0.52); root.add(pipe);

  /* sills and door handles */
  [-1,1].forEach(s=>{
    [0.42, -0.50].forEach(x=>{
      const hd = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.032, 0.030), chrome);
      hd.name = 'handle';
      hd.position.set(x, 0.945, s*0.868); root.add(hd);
    });
  });

  /* door mirrors: arm in trim, shell in body colour so they follow the paint */
  const mirrorMat = new THREE.MeshPhysicalMaterial({
    name:'mirror', color:0xd8dde3, metalness:0.60, roughness:0.26,
    clearcoat:1.0, clearcoatRoughness:0.07, envMapIntensity:1.1 });
  [-1,1].forEach(s=>{
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.026, 0.10), trim);
    arm.name = 'mirror_arm_' + (s>0?'r':'l');
    arm.position.set(0.76, 1.005, s*0.80); root.add(arm);
    const shell = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.058, 0.135), mirrorMat);
    shell.name = 'mirror_' + (s>0?'r':'l');
    shell.position.set(0.74, 1.03, s*0.885); root.add(shell);
  });

  root.traverse(n=>{ if(n.isMesh){ n.castShadow = true; n.receiveShadow = true; } });

  /* Bake every mesh's transform into its vertices. The configurator moves a model's own
     root children around (ride height sets their position.y), which is harmless for the
     imported files because their parts are all baked at the origin. Here the parts are
     placed with transforms, so they would all fall to the floor. After this pass every
     node sits at the origin and the car is in the geometry, exactly like a donor file. */
  root.updateMatrixWorld(true);
  const meshes = [];
  root.traverse(n=>{ if(n.isMesh) meshes.push(n); });
  meshes.forEach(n=>{
    const m = n.matrixWorld.clone();
    n.geometry = n.geometry.clone();
    n.geometry.applyMatrix4(m);
  });
  root.traverse(n=>{ n.position.set(0,0,0); n.rotation.set(0,0,0); n.scale.set(1,1,1); });
  root.updateMatrixWorld(true);
  return root;
}
