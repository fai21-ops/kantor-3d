import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  roles,
  stages,
  webWorkflow,
  androidWorkflow,
  statuses,
  dailyRhythm,
  tools,
  taskTemplate,
  releaseChecklist,
  initialTasks
} from './data.js';
import { askHermes, hermesHealth } from './hermes-agent.js';

const canvas = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x08111f);
scene.fog = new THREE.Fog(0x08111f, 18, 48);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 10, 14);
camera.lookAt(0, 1.2, 0);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.target.set(0, 1.2, 0);
controls.minDistance = 4;
controls.maxDistance = 32;
controls.maxPolarAngle = Math.PI / 2.05;
controls.update();

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const clock = new THREE.Clock();

const deskGroups = [];
const agentGroups = [];
let selectedRoleId = roles[0].id;
let selectedStage = 0;
let pathMode = 'umum';

const STORAGE_KEY = 'kantor-3d-tasks-v1';
let tasks = loadTasks();
let agentHistory = [];
const agentSessionId = `kantor-3d-${makeId()}`;

initScene();
renderRoles();
renderStage();
renderKanban();
selectRole(selectedRoleId);
animate();

window.addEventListener('resize', onResize);
renderer.domElement.addEventListener('click', onCanvasClick);

document.querySelector('#focusOffice').addEventListener('click', () => setCamera([0, 10, 14], [0, 1.2, 0]));
document.querySelector('#focusBoard').addEventListener('click', () => setCamera([0, 3.2, 1.5], [0, 1.5, -5.5]));
document.querySelector('#focusTeam').addEventListener('click', () => setCamera([0, 4.5, 8.5], [0, 1, 0]));
document.querySelector('#resetView').addEventListener('click', () => setCamera([0, 10, 14], [0, 1.2, 0]));
document.querySelector('#toggleAgent').addEventListener('click', toggleSelectedAgent);

document.querySelectorAll('.path-tabs button').forEach((button) => {
  button.addEventListener('click', () => {
    pathMode = button.dataset.path;
    document.querySelectorAll('.path-tabs button').forEach((b) => b.classList.toggle('active', b === button));
    renderStage();
  });
});

document.querySelector('#addTask').addEventListener('click', openTaskForm);
document.querySelector('#copyTemplate').addEventListener('click', async () => {
  await copyText(taskTemplate);
  showToast('Template tugas disalin.');
});
document.querySelector('#clearDone').addEventListener('click', () => {
  tasks = tasks.filter((task) => task.status !== 'Selesai');
  saveTasks();
  renderKanban();
  showToast('Tugas selesai dibersihkan.');
});
document.querySelector('#kanban').addEventListener('change', onKanbanChange);

document.querySelector('#showDaily').addEventListener('click', () => renderDrawer('daily'));
document.querySelector('#showTools').addEventListener('click', () => renderDrawer('tools'));
document.querySelector('#showTemplate').addEventListener('click', () => renderDrawer('template'));
document.querySelector('#showRelease').addEventListener('click', () => renderDrawer('release'));
document.querySelector('#closeDrawer').addEventListener('click', closeDrawer);
document.querySelector('#agentForm').addEventListener('submit', onAgentSubmit);
initAgent();

function initScene() {
  const ambient = new THREE.AmbientLight(0xbfdbfe, 0.65);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(5, 12, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -14;
  sun.shadow.camera.right = 14;
  sun.shadow.camera.top = 14;
  sun.shadow.camera.bottom = -14;
  scene.add(sun);

  const fill = new THREE.PointLight(0x38bdf8, 0.55, 30);
  fill.position.set(-5, 5, 4);
  scene.add(fill);

  const warm = new THREE.PointLight(0xf59e0b, 0.35, 25);
  warm.position.set(5, 4, -4);
  scene.add(warm);

  const floorGeometry = new THREE.PlaneGeometry(34, 30);
  const floorTexture = makeGridTexture();
  const floor = new THREE.Mesh(
    floorGeometry,
    new THREE.MeshStandardMaterial({ map: floorTexture, color: 0x132238, roughness: 0.86, metalness: 0.05 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(34, 6, 0.25),
    new THREE.MeshStandardMaterial({ color: 0x0b1324, roughness: 0.82 })
  );
  backWall.position.set(0, 3, -8);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 6, 30),
    new THREE.MeshStandardMaterial({ color: 0x0b1324, roughness: 0.82 })
  );
  leftWall.position.set(-14, 3, -1);
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  const rightWall = leftWall.clone();
  rightWall.position.x = 14;
  scene.add(rightWall);

  addWindows();
  addOfficeDetails();

  const positions = [
    [-5, 0, -3],
    [0, 0, -3],
    [5, 0, -3],
    [-5, 0, 3],
    [0, 0, 3],
    [5, 0, 3]
  ];

  roles.forEach((role, index) => {
    const row = index < 3 ? 0 : 1;
    const [x, y, z] = positions[index];
    const rotationY = row === 0 ? 0 : Math.PI;
    const desk = makeDesk(role, x, y, z, rotationY);
    deskGroups.push(desk);
    scene.add(desk);

    const agent = makeAgent(role);
    agent.position.set(x, 0, z + (row === 0 ? 0.58 : -0.58));
    agent.rotation.y = row === 0 ? Math.PI : 0;
    agent.userData.roleId = role.id;
    agent.userData.sitting = role.working;
    agent.userData.working = role.working;
    agent.userData.baseY = 0;
    agent.userData.phase = index * 0.73;
    agentGroups.push(agent);
    scene.add(agent);
  });

  scene.add(makeWorkflowBoard());
  scene.add(makeTitleSprite('KANTOR 3D', 0, 4.4, -7.85, 3.4, 0.7));
}

function addWindows() {
  const windowMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.22,
    roughness: 0.12,
    metalness: 0.0,
    transmission: 0.35
  });
  for (let i = -2; i <= 2; i++) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 0.05), windowMaterial);
    win.position.set(i * 5, 3.3, -7.86);
    scene.add(win);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.75, 0.08), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    frame.position.set(i * 5, 3.3, -7.9);
    scene.add(frame);
  }
}

function addOfficeDetails() {
  const rug = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.2, 0.03, 64),
    new THREE.MeshStandardMaterial({ color: 0x12324a, roughness: 0.9 })
  );
  rug.position.y = 0.015;
  rug.receiveShadow = true;
  scene.add(rug);

  const potMaterial = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 });
  [[-12, -6], [12, -6], [-12, 6], [12, 6]].forEach(([x, z]) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.55, 16), potMaterial);
    pot.position.set(x, 0.275, z);
    pot.castShadow = true;
    scene.add(pot);
    const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), leafMaterial);
    leaves.position.set(x, 0.95, z);
    leaves.castShadow = true;
    scene.add(leaves);
  });
}

function makeDesk(role, x, y, z, rotationY) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = rotationY;
  group.userData.deskId = role.id;
  group.userData.type = 'desk';

  const wood = new THREE.MeshStandardMaterial({ color: 0x8b5e3c, roughness: 0.55, metalness: 0.05 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.25 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.1 });

  const top = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.12, 1.12), wood);
  top.position.y = 0.78;
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  const legGeometry = new THREE.CylinderGeometry(0.045, 0.045, 0.78, 12);
  [[-1, -0.42], [1, -0.42], [-1, 0.42], [1, 0.42]].forEach(([dx, dz]) => {
    const leg = new THREE.Mesh(legGeometry, metal);
    leg.position.set(dx, 0.39, dz);
    leg.castShadow = true;
    group.add(leg);
  });

  const monitorStand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, 0.08), dark);
  monitorStand.position.set(0, 0.98, -0.25);
  group.add(monitorStand);

  const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.52, 0.05), dark);
  monitor.position.set(0, 1.28, -0.28);
  monitor.rotation.x = -0.08;
  monitor.castShadow = true;
  group.add(monitor);

  const screenColor = role.kind === 'AI' ? 0x0ea5e9 : role.id === 'waluh' ? 0xf59e0b : 0x22c55e;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, 0.43),
    new THREE.MeshStandardMaterial({ color: screenColor, emissive: screenColor, emissiveIntensity: 0.35, roughness: 0.3 })
  );
  screen.position.set(0, 1.28, -0.252);
  screen.rotation.x = -0.08;
  group.add(screen);

  const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.035, 0.24), dark);
  keyboard.position.set(0, 0.86, 0.18);
  group.add(keyboard);

  const chair = makeChair();
  chair.position.set(0, 0, 0.72);
  group.add(chair);

  const label = makeNamePlate(role.name, role.type, role.kind === 'AI');
  label.position.set(0, 1.92, -0.2);
  group.add(label);

  group.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.userData.deskId = role.id;
      child.userData.type = 'desk';
    }
  });

  return group;
}

function makeChair() {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.09, 0.58), material);
  seat.position.y = 0.48;
  group.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.62, 0.09), material);
  back.position.set(0, 0.82, 0.27);
  group.add(back);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 12), material);
  stem.position.y = 0.24;
  group.add(stem);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.035, 16), material);
  base.position.y = 0.02;
  group.add(base);
  return group;
}

function makeAgent(role) {
  const group = new THREE.Group();
  const isAI = role.kind === 'AI';
  const bodyColor = isAI ? 0x2563eb : role.id === 'waluh' ? 0xf59e0b : 0x475569;
  const skinColor = isAI ? 0xdbeafe : 0xf1d0a8;

  const bodyMaterial = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.55, metalness: isAI ? 0.15 : 0.02 });
  const skinMaterial = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.65 });
  const limbMaterial = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.58, 18), bodyMaterial);
  body.position.y = 0.68;
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 14), skinMaterial);
  head.position.y = 1.08;
  head.castShadow = true;
  group.add(head);

  if (isAI) {
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 8), limbMaterial);
    antenna.position.y = 1.33;
    group.add(antenna);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.5 }));
    tip.position.y = 1.43;
    group.add(tip);
  }

  const armGeometry = new THREE.CapsuleGeometry(0.045, 0.32, 6, 10);
  const leftArm = new THREE.Mesh(armGeometry, limbMaterial);
  leftArm.position.set(-0.25, 0.72, 0.05);
  leftArm.rotation.z = 0.25;
  leftArm.castShadow = true;
  group.add(leftArm);

  const rightArm = new THREE.Mesh(armGeometry, limbMaterial);
  rightArm.position.set(0.25, 0.72, 0.05);
  rightArm.rotation.z = -0.25;
  rightArm.castShadow = true;
  group.add(rightArm);

  const legGeometry = new THREE.CapsuleGeometry(0.055, 0.28, 6, 10);
  const leftLeg = new THREE.Mesh(legGeometry, limbMaterial);
  leftLeg.position.set(-0.11, 0.25, 0.18);
  leftLeg.rotation.x = Math.PI / 2;
  group.add(leftLeg);
  const rightLeg = new THREE.Mesh(legGeometry, limbMaterial);
  rightLeg.position.set(0.11, 0.25, 0.18);
  rightLeg.rotation.x = Math.PI / 2;
  group.add(rightLeg);

  group.userData.leftArm = leftArm;
  group.userData.rightArm = rightArm;
  group.userData.body = body;
  group.userData.head = head;
  return group;
}

function makeWorkflowBoard() {
  const texture = makeCanvasTexture(1200, 650, (ctx, w, h) => {
    ctx.fillStyle = '#0b1628';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 0, w, 16);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 54px Arial';
    ctx.fillText('WORKFLOW KANTOR 3D', 44, 86);
    ctx.font = '600 30px Arial';
    ctx.fillStyle = '#93a4ba';
    ctx.fillText('Dari brief masuk sampai produk rilis • satu alur untuk semua orang dan semua agen', 44, 132);

    const labels = ['1 BRIEF', '2 RISET', '3 RENCANA', '4 DESAIN', '5 NGODING', '6 UJI / QA', '7 RILIS'];
    const colors = ['#38bdf8', '#818cf8', '#a78bfa', '#f59e0b', '#22c55e', '#14b8a6', '#f97316'];
    const boxW = 150;
    const gap = 16;
    const startX = 44;
    const y = 190;
    labels.forEach((label, i) => {
      const x = startX + i * (boxW + gap);
      ctx.fillStyle = colors[i];
      roundRect(ctx, x, y, boxW, 86, 14);
      ctx.fill();
      ctx.fillStyle = '#06111f';
      ctx.font = '800 25px Arial';
      ctx.fillText(label, x + 12, y + 51);
      if (i < labels.length - 1) {
        ctx.strokeStyle = 'rgba(148,163,184,0.6)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + boxW + 2, y + 43);
        ctx.lineTo(x + boxW + gap - 2, y + 43);
        ctx.stroke();
      }
    });

    ctx.fillStyle = '#e5eefb';
    ctx.font = '700 30px Arial';
    ctx.fillText('STATUS TUGAS', 44, 345);
    const statusesLabels = ['Antrian', 'Dikerjakan', 'Menunggu Review', 'Perlu Perbaikan', 'Selesai'];
    statusesLabels.forEach((label, i) => {
      const x = 44 + i * 220;
      ctx.fillStyle = 'rgba(148,163,184,0.14)';
      roundRect(ctx, x, 380, 200, 72, 12);
      ctx.fill();
      ctx.fillStyle = '#e5eefb';
      ctx.font = '600 23px Arial';
      ctx.fillText(label, x + 14, 424);
    });

    ctx.fillStyle = '#93a4ba';
    ctx.font = '500 26px Arial';
    ctx.fillText('Satu tugas, satu penanggung jawab • Selesai itu bisa dicek • Tidak rilis tanpa uji dan checklist', 44, 525);
  });
  const material = new THREE.MeshBasicMaterial({ map: texture });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(12, 6.5), material);
  board.position.set(0, 1.85, -5.38);
  return board;
}

function makeGridTexture() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#0f1b2e';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= w; i += 64) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
  }, (texture) => {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(8, 8);
  });
}

function makeNamePlate(text, subtext, isAI) {
  const texture = makeCanvasTexture(512, 160, (ctx, w, h) => {
    ctx.fillStyle = 'rgba(8,17,31,0.92)';
    roundRect(ctx, 8, 8, w - 16, h - 16, 20);
    ctx.fill();
    ctx.strokeStyle = isAI ? '#38bdf8' : '#f59e0b';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 42px Arial';
    ctx.fillText(text, 28, 68);
    ctx.fillStyle = '#93a4ba';
    ctx.font = '500 28px Arial';
    ctx.fillText(subtext, 28, 108);
  });
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
  sprite.scale.set(2.2, 0.68, 1);
  return sprite;
}

function makeTitleSprite(text, x, y, z, scaleX, scaleY) {
  const texture = makeCanvasTexture(512, 160, (ctx, w, h) => {
    ctx.fillStyle = 'rgba(8,17,31,0.85)';
    roundRect(ctx, 8, 8, w - 16, h - 16, 20);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.font = '900 58px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2);
  });
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
  sprite.position.set(x, y, z);
  sprite.scale.set(scaleX, scaleY, 1);
  return sprite;
}

function makeCanvasTexture(width, height, draw, setup) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (setup) setup(texture);
  texture.needsUpdate = true;
  return texture;
}

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function renderRoles() {
  const roleList = document.querySelector('#roleList');
  roleList.innerHTML = roles
    .map((role) => `
      <button type="button" data-role="${escapeHtml(role.id)}">
        <strong>${escapeHtml(role.name)}</strong>
        <span>${escapeHtml(role.type)} • ${escapeHtml(role.kind)}</span>
      </button>`)
    .join('');
  roleList.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => selectRole(button.dataset.role));
  });
  document.querySelector('#roleCount').textContent = `${roles.length} meja`;
}

function selectRole(roleId) {
  const role = roles.find((item) => item.id === roleId) || roles[0];
  selectedRoleId = role.id;
  document.querySelector('#selectedRole').textContent = role.name;
  document.querySelector('#selectedRoleType').textContent = `${role.type} • ${role.kind}`;
  document.querySelector('#selectedResponsibility').textContent = role.responsibility;
  document.querySelector('#selectedOutput').textContent = role.output;
  document.querySelector('#selectedStatus').textContent = role.working ? 'Dikerjakan' : 'Kosong / selesai';
  document.querySelector('#toggleAgent').textContent = role.working ? 'Tandai selesai / kosong' : 'Tandai sedang kerja';

  document.querySelectorAll('#roleList button').forEach((button) => {
    button.classList.toggle('active', button.dataset.role === role.id);
  });

  deskGroups.forEach((desk) => {
    const active = desk.userData.deskId === role.id;
    desk.scale.setScalar(active ? 1.035 : 1);
  });
}

function selectDesk(deskId) {
  selectRole(deskId);
}

function toggleSelectedAgent() {
  const role = roles.find((item) => item.id === selectedRoleId);
  const agent = agentGroups.find((item) => item.userData.roleId === selectedRoleId);
  if (!role || !agent) return;
  role.working = !role.working;
  agent.userData.working = role.working;
  agent.userData.sitting = role.working;
  selectRole(role.id);
  showToast(role.working ? `${role.name}: duduk dan mengetik.` : `${role.name}: berdiri / kosong.`);
}

function onCanvasClick(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(scene.children, true);
  const hit = hits.find((item) => item.object.userData.deskId);
  if (hit) selectDesk(hit.object.userData.deskId);
}

function renderStage() {
  const stageNav = document.querySelector('#stageNav');
  stageNav.innerHTML = stages
    .map((stage, index) => `<button type="button" class="${index === selectedStage ? 'active' : ''}" data-stage="${index}">${stage.n}</button>`)
    .join('');
  stageNav.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => {
      selectedStage = Number(button.dataset.stage);
      renderStage();
    });
  });

  const stage = stages[selectedStage];
  const extra = renderPathExtra(stage);
  document.querySelector('#stageDetail').innerHTML = `
    <h3>${stage.n}. ${escapeHtml(stage.name)}</h3>
    <p>${escapeHtml(stage.detail)}</p>
    <div class="stage-meta">
      <div><span>Penanggung jawab</span><br /><strong>${escapeHtml(stage.owner)}</strong></div>
      <div><span>Syarat lanjut ke tahap berikutnya</span><br /><strong>${escapeHtml(stage.requirement)}</strong></div>
    </div>
    ${extra}`;
}

function renderPathExtra(stage) {
  if (pathMode === 'umum') return '';
  const data = pathMode === 'web' ? webWorkflow : androidWorkflow;
  let list = [];
  let title = '';
  if (stage.n === 5) {
    list = data.stage5;
    title = 'Tahap 5 khusus';
  } else if (stage.n === 6) {
    list = data.stage6;
    title = 'Tahap 6 khusus';
  } else if (stage.n === 7) {
    list = data.stage7;
    title = 'Tahap 7 khusus';
  } else {
    return `<div class="path-extra"><h4>${escapeHtml(data.title)}</h4><p>${escapeHtml(data.intro)}</p></div>`;
  }
  const extraText = pathMode === 'web'
    ? stage.n === 4 ? `${webWorkflow.branchRule} ${webWorkflow.stack}` : webWorkflow.branchRule
    : stage.n === 7 ? `${androidWorkflow.keystore} ${androidWorkflow.language}` : androidWorkflow.keystore;
  return `
    <div class="path-extra">
      <h4>${escapeHtml(data.title)} • ${escapeHtml(title)}</h4>
      <ol>${list.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ol>
      <p>${escapeHtml(extraText)}</p>
    </div>`;
}

function renderKanban() {
  const kanban = document.querySelector('#kanban');
  kanban.innerHTML = statuses
    .map((status) => {
      const cards = tasks.filter((task) => task.status === status).map(renderTaskCard).join('');
      return `
        <section class="column">
          <h3>${escapeHtml(status)} <span class="column-count">${tasks.filter((task) => task.status === status).length}</span></h3>
          <div class="cards">${cards || '<div class="empty">Kosong</div>'}</div>
        </section>`;
    })
    .join('');
}

function renderTaskCard(task) {
  return `
    <article class="task-card">
      <strong>${escapeHtml(task.title)}</strong>
      <span>${escapeHtml(task.type)} • ${escapeHtml(task.owner)}</span>
      <span>${escapeHtml(task.goal)}</span>
      ${task.deadline ? `<span>Batas waktu: ${escapeHtml(task.deadline)}</span>` : ''}
      ${task.evidence ? `<span>Bukti: ${escapeHtml(task.evidence)}</span>` : '<span>Bukti belum diisi</span>'}
      <select data-id="${escapeHtml(task.id)}" aria-label="Status ${escapeHtml(task.title)}">
        ${statuses.map((status) => `<option value="${escapeHtml(status)}" ${status === task.status ? 'selected' : ''}>${escapeHtml(status)}</option>`).join('')}
      </select>
    </article>`;
}

function onKanbanChange(event) {
  const id = event.target.dataset.id;
  const task = tasks.find((item) => item.id === id);
  if (!task) return;
  task.status = event.target.value;
  saveTasks();
  renderKanban();
}

function openTaskForm() {
  const drawer = document.querySelector('#workflowDrawer');
  const content = document.querySelector('#drawerContent');
  const template = document.querySelector('#taskFormTemplate');
  drawer.hidden = false;
  content.replaceChildren(template.content.cloneNode(true));

  const form = document.querySelector('#taskForm');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    tasks.push({
      id: makeId(),
      title: String(data.get('title') || '').trim(),
      type: String(data.get('type') || 'Web'),
      owner: String(data.get('owner') || '').trim(),
      goal: String(data.get('goal') || '').trim(),
      detail: String(data.get('detail') || '').trim(),
      deadline: String(data.get('deadline') || '').trim(),
      evidence: String(data.get('evidence') || '').trim(),
      status: String(data.get('status') || 'Antrian')
    });
    saveTasks();
    renderKanban();
    closeDrawer();
    showToast('Tugas ditambahkan.');
  });
  document.querySelector('#cancelTask').addEventListener('click', closeDrawer);
}

function renderDrawer(kind) {
  const drawer = document.querySelector('#workflowDrawer');
  const content = document.querySelector('#drawerContent');
  drawer.hidden = false;

  if (kind === 'daily') {
    content.innerHTML = `
      <h2>Ritme harian</h2>
      <div class="drawer-grid">
        ${dailyRhythm.map((item) => `<div class="drawer-card"><h3>${escapeHtml(item.time)} • ${escapeHtml(item.title)}</h3><p>${escapeHtml(item.body)}</p></div>`).join('')}
      </div>`;
    return;
  }

  if (kind === 'tools') {
    content.innerHTML = `
      <h2>Tools</h2>
      <div class="drawer-grid">
        ${tools.map((item) => `<div class="drawer-card"><h3>${escapeHtml(item.need)}</h3><p><strong>${escapeHtml(item.tools)}</strong></p><p>${escapeHtml(item.note)}</p></div>`).join('')}
      </div>`;
    return;
  }

  if (kind === 'template') {
    content.innerHTML = `<h2>Template tugas</h2><pre class="template-pre">${escapeHtml(taskTemplate)}</pre>`;
    return;
  }

  if (kind === 'release') {
    content.innerHTML = `
      <h2>Checklist rilis</h2>
      <div class="drawer-grid">
        <div class="drawer-card"><h3>Website</h3><div class="checklist">${releaseChecklist.web.map((item) => `<label><input type="checkbox" /> ${escapeHtml(item)}</label>`).join('')}</div></div>
        <div class="drawer-card"><h3>Android</h3><div class="checklist">${releaseChecklist.android.map((item) => `<label><input type="checkbox" /> ${escapeHtml(item)}</label>`).join('')}</div></div>
      </div>`;
  }
}

function closeDrawer() {
  document.querySelector('#workflowDrawer').hidden = true;
  document.querySelector('#drawerContent').replaceChildren();
}

function setCamera(position, target) {
  camera.position.set(...position);
  controls.target.set(...target);
  controls.update();
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
}

function animate() {
  const dt = clock.getDelta();
  const t = clock.elapsedTime;
  controls.update(dt);

  agentGroups.forEach((agent) => {
    const { leftArm, rightArm, phase, sitting, working } = agent.userData;
    const typing = Boolean(sitting && working);
    const swing = typing ? Math.sin(t * 11 + phase) * 0.18 : Math.sin(t * 1.5 + phase) * 0.04;
    if (leftArm) {
      leftArm.rotation.x = typing ? -0.95 + swing : -0.25 + swing;
      leftArm.rotation.z = typing ? 0.18 : 0.25;
    }
    if (rightArm) {
      rightArm.rotation.x = typing ? -0.95 - swing : -0.25 - swing;
      rightArm.rotation.z = typing ? -0.18 : -0.25;
    }
    agent.position.y = agent.userData.baseY + (sitting ? 0 : 0.12) + (typing ? Math.sin(t * 5 + phase) * 0.008 : 0);
  });

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore broken localStorage.
  }
  return initialTasks.map((task) => ({ ...task }));
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota or private mode.
  }
}

function makeId() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') return globalThis.crypto.randomUUID();
  return `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch {
    // Fall through to legacy copy.
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  try { document.execCommand('copy'); } catch { /* noop */ }
  textarea.remove();
}

let toastTimer;
function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

async function initAgent() {
  const status = document.querySelector('#agentStatus');
  const health = await hermesHealth();
  status.textContent = health.ok ? 'Terhubung' : 'Belum terhubung';
  status.title = health.hermesUrl || '';
}

async function onAgentSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const input = document.querySelector('#agentInput');
  const send = document.querySelector('#agentSend');
  const status = document.querySelector('#agentStatus');
  const message = input.value.trim();
  if (!message) return;

  appendAgentMessage('user', message);
  agentHistory.push({ role: 'user', content: message });
  input.value = '';
  send.disabled = true;
  status.textContent = 'Hermes berpikir…';

  try {
    const answer = await askHermes(message, {
      sessionId: agentSessionId,
      history: agentHistory.slice(0, -1).slice(-20)
    });
    appendAgentMessage('assistant', answer);
    agentHistory.push({ role: 'assistant', content: answer });
    status.textContent = 'Terhubung';
  } catch (error) {
    appendAgentMessage('error', `Gagal: ${error.message}`);
    status.textContent = 'Belum terhubung';
  } finally {
    send.disabled = false;
    input.focus();
    form.reset();
  }
}

function appendAgentMessage(role, text) {
  const log = document.querySelector('#agentLog');
  const item = document.createElement('div');
  item.className = `agent-message agent-${role}`;
  item.textContent = text;
  log.append(item);
  log.scrollTop = log.scrollHeight;
}
