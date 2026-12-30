// Palco 3D da UniMedical: um anel de 24 segmentos (um por hora do dia), uma lente de vidro
// que atravessa o anel como um "scanner" e revela camadas internas, poeira de luz e halo.
// O estado é controlado de fora (coreografia por rolagem em main.ts); aqui só se amortece e desenha.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CHAVES, type Estado, type Extra, type Palco } from './estado';
import { ceder, criarNitidez, placaServe } from './nitidez';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function fibonacci(n: number, r: number) {
  const p = new Float32Array(n * 3);
  const ouro = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rr = Math.sqrt(1 - y * y);
    const t = ouro * i;
    p.set([Math.cos(t) * rr * r, y * r, Math.sin(t) * rr * r], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  return g;
}

/**
 * Monta a cena em etapas curtas (num celular lento, montar tudo de uma vez congelava a abertura).
 * Devolve null sem placa 3D. `perdeu(volta)`: a placa caiu (volta = pode tentar de novo) ou não deu conta.
 */
export async function criarPalco(canvas: HTMLCanvasElement, movel: boolean, perdeu: (volta: boolean) => void): Promise<Palco | null> {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  const gl = renderer.getContext();
  if (!placaServe(gl)) { renderer.dispose(); renderer.forceContextLoss(); return null; }
  const maximo = Math.min(window.devicePixelRatio, movel ? 1.5 : 1.75);
  renderer.setPixelRatio(maximo);
  const encerrar = (volta: boolean) => { perdeu(volta); renderer.dispose(); };
  const nitidez = criarNitidez(gl, maximo, (e) => renderer.setPixelRatio(e), () => encerrar(false));
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); encerrar(true); }, { once: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const cena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  // A sala que dá os reflexos é preparada pela placa em segundo plano, nas mesmas condições em que será desenhada.
  const sala = new RoomEnvironment(), rascunho = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  renderer.setRenderTarget(rascunho);
  renderer.toneMapping = THREE.NoToneMapping;
  const salaPronta = renderer.compileAsync(sala, new THREE.PerspectiveCamera(90, 1, 0.1, 100));
  renderer.setRenderTarget(null);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  await salaPronta;
  await ceder();
  cena.environment = pmrem.fromScene(sala, 0.04).texture;
  pmrem.dispose();
  rascunho.dispose();
  await ceder();
  cena.environmentIntensity = 0.6;
  const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  cam.position.set(0, 0, 12);

  cena.add(new THREE.HemisphereLight(0xffffff, 0x2d4640, 0.7));
  const chave = new THREE.DirectionalLight(0xffffff, 1.7);
  chave.position.set(4, 6, 8);
  cena.add(chave);
  const contra = new THREE.DirectionalLight(0x7fe0c0, 1.4);
  contra.position.set(-6, -3, -6);
  cena.add(contra);
  const luzPulso = new THREE.PointLight(0xff6a2b, 0, 5, 2);
  cena.add(luzPulso);

  const raiz = new THREE.Group();
  cena.add(raiz);

  /* ---------- Anel de 24 horas ---------- */
  const anel = new THREE.Group();
  raiz.add(anel);
  const R1 = 1.72, R2 = 2.2, PASSO = (Math.PI * 2) / 24, FOLGA = 0.02;
  type Seg = { m: THREE.Mesh; mat: THREE.MeshPhysicalMaterial; ang: number; g: number; o: number };
  const segs: Seg[] = [];
  for (let i = 0; i < 24; i++) {
    const a1 = Math.PI / 2 - i * PASSO - FOLGA;
    const a0 = Math.PI / 2 - (i + 1) * PASSO + FOLGA;
    const s = new THREE.Shape();
    s.absarc(0, 0, R2, a0, a1, false);
    s.absarc(0, 0, R1, a1, a0, true);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 3, curveSegments: 10 });
    geo.translate(0, 0, -0.15);
    const mat = new THREE.MeshPhysicalMaterial({ color: 0x18302a, roughness: 0.3, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12, emissive: 0x000000 });
    const m = new THREE.Mesh(geo, mat);
    anel.add(m);
    segs.push({ m, mat, ang: (a0 + a1) / 2, g: 0, o: 0 });
  }

  await ceder();

  const matFino = new THREE.MeshBasicMaterial({ color: 0x13201c, transparent: true, opacity: 0.5 });
  anel.add(new THREE.Mesh(new THREE.TorusGeometry(1.57, 0.009, 8, 180), matFino));
  anel.add(new THREE.Mesh(new THREE.TorusGeometry(2.44, 0.006, 8, 220), matFino));
  const marcas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 1, 0.012), matFino, 96);
  const aux = new THREE.Object3D();
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const longa = i % 4 === 0;
    const r = longa ? 1.46 : 1.49;
    aux.position.set(Math.sin(a) * r, Math.cos(a) * r, 0);
    aux.rotation.set(0, 0, -a);
    aux.scale.set(1, longa ? 0.11 : 0.05, 1);
    aux.updateMatrix();
    marcas.setMatrixAt(i, aux.matrix);
  }
  anel.add(marcas);

  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(7.4, 7.4),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uCor: { value: new THREE.Color(0x14b585) }, uInt: { value: 0.3 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'varying vec2 vUv; uniform vec3 uCor; uniform float uInt; void main(){ float r = length(vUv-.5)*2.; float b = exp(-pow((r-.53)/.2,2.)); gl_FragColor = vec4(uCor, b*uInt); }',
    }),
  );
  halo.position.z = -0.4;
  anel.add(halo);

  const feixe = new THREE.Mesh(
    new THREE.CircleGeometry(R1 - 0.05, 96),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uCor: { value: new THREE.Color(0x14b585) }, uInt: { value: 0 }, uT: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec2 vUv; uniform vec3 uCor; uniform float uInt; uniform float uT;
        void main(){
          float r = length(vUv-.5)*2.;
          float linhas = 1. - smoothstep(0., .12, abs(fract(vUv.y*30. - uT*1.2) - .5));
          float faixa = exp(-pow((vUv.y - fract(uT*.4))/.05, 2.));
          float borda = smoothstep(1., .82, r);
          float a = (.08 + .22*linhas + .85*faixa) * borda * uInt;
          gl_FragColor = vec4(uCor + faixa*.35, a);
        }`,
    }),
  );
  anel.add(feixe);

  await ceder();

  /* ---------- Lente de vidro com núcleo em camadas ---------- */
  const lente = new THREE.Group();
  raiz.add(lente);
  const casca = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 48),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.16, depthWrite: false, envMapIntensity: 1.6 }),
  );
  lente.add(casca);
  const fresnelMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uCor: { value: new THREE.Color(0x9ff0d4) }, uInt: { value: 1 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vV; uniform vec3 uCor; uniform float uInt; void main(){ float f = pow(1.-max(dot(vN,vV),0.), 2.6); gl_FragColor = vec4(uCor, f*uInt); }',
  });
  lente.add(new THREE.Mesh(new THREE.SphereGeometry(1.01, 64, 48), fresnelMat));

  const nucleo = new THREE.Group();
  lente.add(nucleo);
  const corVerde = 0x14b585;
  const camadas: THREE.Object3D[] = [
    new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 2), new THREE.MeshStandardMaterial({ color: 0x0b6e55, emissive: 0x19c18f, emissiveIntensity: 0.9, roughness: 0.35 })),
    new THREE.Points(fibonacci(240, 0.46), new THREE.PointsMaterial({ color: corVerde, size: 0.045, transparent: true, depthWrite: false })),
    new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.68, 1)), new THREE.LineBasicMaterial({ color: corVerde, transparent: true, opacity: 0.75 })),
    new THREE.Points(fibonacci(520, 0.88), new THREE.PointsMaterial({ color: 0xff7a3d, size: 0.028, transparent: true, depthWrite: false })),
  ];
  camadas.forEach((c) => nucleo.add(c));

  await ceder();

  /* ---------- Poeira de luz ---------- */
  const nPo = movel ? 220 : 460;
  const pPo = new Float32Array(nPo * 3);
  for (let i = 0; i < nPo; i++) pPo.set([(Math.random() - 0.5) * 22, Math.random() * 20 - 6, -Math.random() * 8 + 1.5], i * 3);
  const gPo = new THREE.BufferGeometry();
  gPo.setAttribute('position', new THREE.BufferAttribute(pPo, 3));
  const matPo = new THREE.PointsMaterial({ color: 0x13201c, size: 0.028, transparent: true, opacity: 0.35, depthWrite: false });
  const poeira = new THREE.Points(gPo, matPo);
  cena.add(poeira);

  /* ---------- Estado amortecido ---------- */
  const C = {} as Estado;
  let iniciado = false;
  let t = 0;
  const verde = new THREE.Color(0x14b585), laranja = new THREE.Color(0xff6a2b);
  const baseClara = new THREE.Color(0x18302a), baseEscura = new THREE.Color(0x1a2925);
  const tintaClara = new THREE.Color(0x13201c), tintaEscura = new THREE.Color(0xdce9e4);
  const tmp = new THREE.Color();
  const posPulso = new THREE.Vector3();

  function redimensionar() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }
  redimensionar();

  function atualizar(alvo: Estado, x: Extra, dt: number) {
    nitidez.quadro(performance.now());
    t += dt;
    const k = iniciado ? 1 - Math.exp(-dt * 5.5) : 1;
    for (const c of CHAVES) C[c] = iniciado ? C[c] + (alvo[c] - C[c]) * k : alvo[c];
    iniciado = true;

    const meiaAlt = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z;
    const meiaLarg = meiaAlt * cam.aspect;
    const base = clamp(meiaLarg / 4.6, 0.56, 1.08);

    // parallax do ponteiro
    raiz.rotation.y += (x.mx * 0.12 - raiz.rotation.y) * k;
    raiz.rotation.x += (x.my * 0.08 - raiz.rotation.x) * k;

    const g = C.giro;
    anel.position.set(C.px * meiaLarg, C.py * meiaAlt + Math.sin(t * 0.8) * 0.06 * g, C.pz);
    anel.rotation.set(C.ax + Math.sin(t * 0.5) * 0.04 * g, C.ay + Math.sin(t * 0.37) * 0.07 * g, 0);
    anel.scale.setScalar(C.esc * base);

    // segmentos
    const k2 = 1 - Math.exp(-dt * 9);
    const cabeca = C.acesas > 0.05 && C.acesas < 23.95 ? Math.floor(C.acesas) : -1;
    let maxO = 0, iO = -1, somaG = 0;
    tmp.copy(baseClara).lerp(baseEscura, x.escuro);
    segs.forEach((s, i) => {
      let gv = C.todas * 0.2;
      gv = Math.max(gv, clamp(C.acesas - i) * 0.72);
      let ov = i === cabeca ? 0.95 : 0;
      if (i === x.hora) ov = Math.max(ov, C.dest * (0.6 + 0.4 * Math.sin(t * 3)));
      if (C.gm > 0.001) {
        const w = clamp(1 - Math.abs(C.grupo - Math.floor(i / 8)));
        gv = gv + (0.02 + w * 1.05 - gv) * C.gm;
      }
      s.g += (gv - s.g) * k2;
      s.o += (ov - s.o) * k2;
      somaG += s.g;
      if (s.o > maxO) { maxO = s.o; iO = i; }
      s.mat.color.copy(tmp);
      s.mat.emissive.setRGB(verde.r * s.g + laranja.r * s.o, verde.g * s.g + laranja.g * s.o, verde.b * s.g + laranja.b * s.o);
      const empurra = s.o * 0.09 + s.g * 0.02;
      s.m.position.set(Math.cos(s.ang) * empurra, Math.sin(s.ang) * empurra, s.o * 0.16 + s.g * 0.04);
    });
    if (iO >= 0) {
      const sg = segs[iO];
      posPulso.set(Math.cos(sg.ang) * 2.0, Math.sin(sg.ang) * 2.0, 0.6);
      anel.localToWorld(posPulso);
      luzPulso.position.copy(posPulso);
    }
    luzPulso.intensity = maxO * 7;

    matFino.color.copy(tintaClara).lerp(tintaEscura, x.escuro);
    matFino.opacity = 0.45 + x.escuro * 0.2;
    const hu = (halo.material as THREE.ShaderMaterial).uniforms;
    hu.uInt.value = (0.14 + 0.4 * x.escuro) * (0.35 + (somaG / 24) * 0.9);
    const fu = (feixe.material as THREE.ShaderMaterial).uniforms;
    fu.uInt.value = C.feixe;
    fu.uT.value = t;
    feixe.visible = C.feixe > 0.01;

    // lente
    lente.visible = C.lesc > 0.01;
    lente.position.set(C.lx * meiaLarg, C.ly * meiaAlt, 0.2);
    lente.scale.setScalar(Math.max(C.lesc, 0.001) * base * 0.95);
    lente.rotation.y = t * 0.25;
    (casca.material as THREE.MeshPhysicalMaterial).opacity = 0.16 * (1 - C.abre * 0.6) + x.escuro * 0.05;
    fresnelMat.uniforms.uInt.value = (0.7 + x.escuro * 0.5) * (1 - C.abre * 0.45);
    camadas.forEach((c, i) => {
      c.position.x = (i - 1.5) * C.abre * 0.95;
      c.scale.setScalar(1 + C.abre * 0.18 * i);
      c.rotation.set(t * 0.1 * (i + 1), t * 0.15 * (i % 2 ? -1 : 1), 0);
    });

    // poeira
    matPo.color.copy(tintaClara).lerp(tintaEscura, x.escuro);
    matPo.opacity = 0.28 + x.escuro * 0.3;
    poeira.position.y = x.rol * 9 - 3;
    poeira.rotation.y = t * 0.012;

    renderer.render(cena, cam);
  }

  // A lente e o feixe começam escondidos: tudo visível na preparação, para nada travar quando aparecerem na rolagem.
  await renderer.compileAsync(cena, cam);
  nitidez.comecar(() => renderer.render(cena, cam));
  return { atualizar, redimensionar, pausar: nitidez.pausar };
}
