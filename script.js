import * as THREE from 'https://cdn.skypack.dev/three@0.136.0';
import { OrbitControls } from 'https://cdn.skypack.dev/three@0.136.0/examples/jsm/controls/OrbitControls.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020205); // Fondo negro profundo

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 50000); 
camera.position.set(0, 250, window.innerWidth < 600 ? 1300 : 1000); 

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const loader = new THREE.TextureLoader();

// --- ILUMINACIÓN CINEMATOGRÁFICA ---
const ambientLight = new THREE.AmbientLight(0x4040ff, 0.6);
scene.add(ambientLight);
const sunLight = new THREE.DirectionalLight(0xffffff, 2.5);
sunLight.position.set(5, 3, 5);
scene.add(sunLight);

// ========================================================
// --- GENERADOR DE GALAXIAS 360° (EXPANDIDO) ---
// ========================================================
const galaxyGroup = new THREE.Group();
scene.add(galaxyGroup);

function createGalaxy(color, count, radius) {
    const geo = new THREE.BufferGeometry();
    const positions = [];
    const colors = [];
    const clr = new THREE.Color(color);

    for (let i = 0; i < count; i++) {
        const r = Math.random() * radius;
        const angle = Math.random() * Math.PI * 2;
        positions.push(
            Math.cos(angle) * r + (Math.random() - 0.5) * 1000,
            (Math.random() - 0.5) * 500, 
            Math.sin(angle) * r + (Math.random() - 0.5) * 1000
        );
        colors.push(clr.r, clr.g, clr.b);
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    
    return new THREE.Points(geo, new THREE.PointsMaterial({
        size: 4,
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
    }));
}

// MULTIPLICAMOS LAS GALAXIAS: Añadimos 30 galaxias distribuidas por toda la esfera
const galaxyColors = [0x6622ff, 0xff2266, 0x22aaff];
for (let i = 0; i < 30; i++) {
    const color = galaxyColors[i % galaxyColors.length];
    const galaxy = createGalaxy(color, 2500, 3000); // Un poco más pequeñas pero más abundantes
    
    // Distribución esférica aleatoria para 360 grados
    const dist = 6000 + Math.random() * 8000;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);
    
    galaxy.position.set(
        dist * Math.sin(phi) * Math.cos(theta),
        dist * Math.cos(phi),
        dist * Math.sin(phi) * Math.sin(theta)
    );
    // Orientación aleatoria para que no todas se vean iguales
    galaxy.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*Math.PI);
    galaxyGroup.add(galaxy);
}

// --- ESTRELLAS DE FONDO ---
const starGeo = new THREE.BufferGeometry();
const starCoords = [];
for (let i = 0; i < 15000; i++) {
    starCoords.push((Math.random() - 0.5) * 35000, (Math.random() - 0.5) * 35000, (Math.random() - 0.5) * 35000);
}
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starCoords, 3));
scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.5 })));

// --- CONSTELACIONES REALES MANTENIDAS (TU CÓDIGO) ---
const constellationsData = [
    [[-1500, 2000, -5000], [-1000, 2200, -5100], [-500, 2100, -5200], [0, 1800, -5300], [0, 1200, -5400], [-800, 1000, -5500], [-1500, 1100, -5600], [-1500, 2000, -5000]],
    [[2000, -100, -4500], [2500, -800, -4600], [2200, 0, -4700], [1800, -200, -4800], [2000, -100, -4900]],
    [[-3000, -2000, 4000], [-2500, -1500, 4100], [-2000, -2000, 4200], [-1500, -1400, 4300], [-1000, -1900, 4400]],
    [[500, -4000, 1500], [700, -4500, 1200], [300, -4600, 1800], [500, -5000, 1500]],
    [[100, 4500, -2000], [400, 4200, -2100], [600, 4300, -2400], [300, 4600, -2300]],
    [[4000, -500, 2000], [4200, -200, 2200], [4500, -400, 2500], [4300, -1000, 2800], [4000, -1500, 3000]]
];
constellationsData.forEach(data => {
    const points = data.map(p => new THREE.Vector3(...p));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color: 0x00a2ff, transparent: true, opacity: 0.3 })));
    scene.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(points), new THREE.PointsMaterial({ color: 0xffffff, size: 10 })));
});

// --- PLANETAS DE FONDO VARIADOS MANTENIDOS ---
const bgPlanets = [];
const planetTextures = ['https://threejs.org/examples/textures/planets/moon_1024.jpg', 'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg', 'https://threejs.org/examples/textures/uv_grid_opengl.jpg'];
function addRandomPlanet() {
    const radius = 50 + Math.random() * 180;
    const randomHue = Math.random();
    const planetColor = new THREE.Color().setHSL(randomHue, 0.7, 0.5);
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 32), new THREE.MeshStandardMaterial({ map: loader.load(planetTextures[Math.floor(Math.random() * planetTextures.length)]), color: planetColor, emissive: planetColor, emissiveIntensity: 0.1, roughness: 0.8 }));
    const dist = 6500 + Math.random() * 8500;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);
    mesh.position.set(dist * Math.sin(phi) * Math.cos(theta), dist * Math.cos(phi), dist * Math.sin(phi) * Math.sin(theta));
    mesh.userData.rotSpeed = (Math.random() - 0.5) * 0.008;
    scene.add(mesh);
    bgPlanets.push(mesh);
}
for(let i = 0; i < 22; i++) { addRandomPlanet(); }

// --- PLANETA PRINCIPAL, ANILLO Y FRASES (TU LÓGICA ORIGINAL INTACTA) ---
const planetGroup = new THREE.Group();
scene.add(planetGroup);
const planet = new THREE.Mesh(new THREE.SphereGeometry(180, 64, 64), new THREE.MeshStandardMaterial({ map: loader.load('https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg'), emissive: 0x112244, roughness: 0.9 }));
planetGroup.add(planet);
const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(188, 64, 64), new THREE.MeshBasicMaterial({ color: 0x00a2ff, transparent: true, opacity: 0.2, side: THREE.BackSide }));
planetGroup.add(atmosphere);

const ring = new THREE.Mesh(new THREE.RingGeometry(210, 380, 128), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, map: new THREE.CanvasTexture((() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 1024, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 128);
    for(let i=0; i<5000; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.random()*0.3})`; ctx.beginPath(); ctx.arc(Math.random()*1024, Math.random()*128, Math.random()*1.5, 0, Math.PI*2); ctx.fill(); }
    return c;
})()) }));
ring.rotation.x = Math.PI / 2.1;
planetGroup.add(ring);

const quotes = [
    { name: "Anissa", text: "No estamos pidiendo permiso, Mark. Estamos dándote una oportunidad." },
    { name: "Omni-Man", text: "Mi lealtad no es hacia este planeta, es hacia algo mucho más grande." },
    { name: "Cecil Stedman", text: "La gente necesita dormir tranquila, y mi trabajo es que no sepan por qué no deberían." },
    { name: "The Immortal", text: "He vivido miles de años y he visto imperios caer; tú no eres diferente." },
    { name: "Mark Grayson", text: "Si este es el precio de ser un héroe, no sé si quiero pagarlo." },
    { name: "Angstrom Levy", text: "Tú eres la anomalía, Mark. En cada realidad, eres la ruina de la Tierra." },
    { name: "Debbie Grayson", text: "No puedes ocultar quién eres para siempre; la verdad siempre sale a la luz." },
    { name: "Battle Beast", text: "He viajado por galaxias buscando una muerte digna. No me decepciones." },
    { name: "Lucan", text: "Un Viltrumita nunca se rinde, ni siquiera ante su propia sangre." },
    { name: "Cecil Stedman", text: "No me hables de moralidad cuando el mundo está a punto de arder." },
    { name: "Mark Grayson", text: "No soy mi padre. Soy mejor que él." },
    { name: "Omni-Man", text: "¡Piensa, Mark!" },
    { name: "Omni-Man", text: "¿Qué tendrás después de 500 años?" },
    { name: "Mark Grayson", text: "Seguiría teniéndote a ti." },
    { name: "Omni-Man", text: "¿Por qué me hiciste hacer esto?" },
    { name: "Mark Grayson", text: "Se supone que debo ser invencible." },
    { name: "Battle Beast", text: "Vaya... de verdad te dieron una paliza." }
];

const textGroup = new THREE.Group();
scene.add(textGroup);

function createTextSprite(q) {
    const canvas = document.createElement('canvas'); const ctx = canvas.getContext('2d');
    canvas.width = 1024; canvas.height = 256; ctx.textAlign = 'center'; 
    ctx.font = 'Bold 42px Arial'; ctx.fillStyle = '#00a2ff'; ctx.fillText(q.name.toUpperCase(), 512, 60);
    ctx.font = 'Bold 46px Arial'; ctx.fillStyle = '#ffffff';
    const words = q.text.split(' '); let lines = [], curr = "";
    words.forEach(w => { if((curr + w).length < 32) curr += w + " "; else { lines.push(curr.trim()); curr = w + " "; }});
    lines.push(curr.trim()); lines.forEach((l, i) => ctx.fillText(l, 512, 135 + (i * 55)));
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthTest: false }));
    s.scale.set(650, 162, 1); s.renderOrder = 999; return s;
}

const title = document.getElementById('main-title');
title.addEventListener('click', () => {
    title.style.display = 'none';
    quotes.forEach((q, i) => {
        const s = createTextSprite(q);
        const ang = (i / quotes.length) * Math.PI * 2;
        const rad = 750 + Math.random() * 250;
        s.position.set(Math.cos(ang) * rad, (Math.random() - 0.5) * 500, Math.sin(ang) * rad);
        s.userData = { ang, speed: 0.0013 + Math.random() * 0.0015, rad }; 
        textGroup.add(s);
    });
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- CICLO DE ANIMACIÓN ---
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    
    // Rotaciones
    planet.rotation.y += 0.004; 
    bgPlanets.forEach(p => { p.rotation.y += p.userData.rotSpeed; });
    ring.rotation.z += 0.004; 
    
    // Rotación sutil del grupo de galaxias para profundidad
    galaxyGroup.rotation.y += 0.0001; 
    galaxyGroup.rotation.x += 0.00005;
    
    // Animación de frases
    textGroup.children.forEach(s => {
        s.userData.ang += s.userData.speed;
        s.position.x = Math.cos(s.userData.ang) * s.userData.rad;
        s.position.z = Math.sin(s.userData.ang) * s.userData.rad;
        s.lookAt(camera.position);
    });
    renderer.render(scene, camera);
}
animate();