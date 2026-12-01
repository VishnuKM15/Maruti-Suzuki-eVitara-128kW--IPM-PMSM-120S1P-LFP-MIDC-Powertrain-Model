/* =============================================================================
   MARUTI SUZUKI e VITARA ALPHA 61.1 kWh — DIGITAL TWIN APPLICATION ENGINE
   Three.js WebGL 3D Model, Real-Time Drive Cycle Simulator & Chart.js Suite
   ============================================================================= */

// Global State
let scene, camera, renderer, controls;
let carGroup, bodyMesh, glassMesh, wheels = [];
let batteryGroup, motorGroup, inverterGroup, chassisGroup;
let groundGrid;
let isXRay = false;
let currentView = 'orbit';

// Simulation State
let simPlaying = false;
let simTime = 0; // seconds (0 to 1180)
let simSpeed = 5; // multiplier
let simAnimId = null;
let lastTimestamp = 0;

// Chart Instances
const charts = {};

// Camera Presets
const CAMERA_PRESETS = {
  orbit: { pos: [5.2, 2.5, 5.8], target: [0, 0.4, 0] },
  side: { pos: [0, 1.2, 6.5], target: [0, 0.4, 0] },
  top: { pos: [0, 7.5, 0.1], target: [0, 0, 0] },
  powertrain: { pos: [1.8, 1.4, 2.2], target: [1.2, 0.4, 0] },
  battery: { pos: [0.5, 2.8, 3.8], target: [0, -0.1, 0] },
  xray: { pos: [4.2, 3.2, 4.6], target: [0, 0.5, 0] }
};

// Target Camera for Smooth Transitions
let targetCamPos = new THREE.Vector3(...CAMERA_PRESETS.orbit.pos);
let targetCamLook = new THREE.Vector3(...CAMERA_PRESETS.orbit.target);

// =============================================================================
// INITIALIZATION
// =============================================================================
document.addEventListener('DOMContentLoaded', () => {
  init3DScene();
  initMissionSimulator();
  initAllCharts();
  setupUIEventListeners();
  animate3D(0);
  console.log("e Vitara Digital Twin Engine initialized successfully.");
});

// =============================================================================
// 1. THREE.JS 3D SCENE & PROCEDURAL e VITARA MODEL
// =============================================================================
function init3DScene() {
  const container = document.getElementById('canvas-container');
  if (!container) return;

  // Scene
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07090e);
  scene.fog = new THREE.FogExp2(0x07090e, 0.05);

  // Camera
  camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(...CAMERA_PRESETS.orbit.pos);

  // Renderer
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  container.appendChild(renderer.domElement);

  // OrbitControls
  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.maxPolarAngle = Math.PI / 2 - 0.02; // Don't go below ground
  controls.minDistance = 2.5;
  controls.maxDistance = 14;
  controls.target.set(0, 0.4, 0);

  // Lighting
  setupLighting();

  // Environment & Ground
  setupEnvironment();

  // Procedural Vehicle Model
  buildVehicleModel();

  // Resize listener
  window.addEventListener('resize', onWindowResize);
}

function setupLighting() {
  // Ambient Soft Light
  const ambientLight = new THREE.AmbientLight(0x1e293b, 1.2);
  scene.add(ambientLight);

  // Main Key Sunlight
  const dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
  dirLight.position.set(6, 10, 8);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  dirLight.shadow.bias = -0.0005;
  scene.add(dirLight);

  // Blue Cybernetic Rim Light from Left
  const rimLightBlue = new THREE.DirectionalLight(0x00e5ff, 2.0);
  rimLightBlue.position.set(-8, 3, -6);
  scene.add(rimLightBlue);

  // Purple/Magenta Accent Rim Light from Right
  const rimLightPurple = new THREE.DirectionalLight(0xa855f7, 1.5);
  rimLightPurple.position.set(8, 2, -6);
  scene.add(rimLightPurple);

  // Ground Underglow Light (Cyan Battery Glow)
  const underglow = new THREE.PointLight(0x00e5ff, 2.5, 6);
  underglow.position.set(0, 0.1, 0);
  scene.add(underglow);
}

function setupEnvironment() {
  // High-tech Cyber Grid Ground
  const gridHelper = new THREE.GridHelper(40, 40, 0x00e5ff, 0x1e293b);
  gridHelper.position.y = 0;
  gridHelper.material.opacity = 0.35;
  gridHelper.material.transparent = true;
  scene.add(gridHelper);
  groundGrid = gridHelper;

  // Ground Reflection Plane
  const planeGeo = new THREE.PlaneGeometry(60, 60);
  const planeMat = new THREE.MeshStandardMaterial({
    color: 0x07090e,
    roughness: 0.25,
    metalness: 0.8
  });
  const groundPlane = new THREE.Mesh(planeGeo, planeMat);
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = -0.01;
  groundPlane.receiveShadow = true;
  scene.add(groundPlane);
}

function buildVehicleModel() {
  carGroup = new THREE.Group();
  scene.add(carGroup);

  // 1. CAR BODY (Metallic Electric Blue Crossover SUV Shell)
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x144272,
    metalness: 0.88,
    roughness: 0.22,
    envMapIntensity: 1.5
  });

  const bodyGeo = new THREE.BoxGeometry(4.2, 0.9, 1.8);
  bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.position.set(0, 0.75, 0);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  carGroup.add(bodyMesh);

  // Cabin / Roof (Sloping aerodynamic SUV profile)
  const cabinGeo = new THREE.BoxGeometry(2.3, 0.65, 1.6);
  const cabinMat = new THREE.MeshStandardMaterial({
    color: 0x0f2b48,
    metalness: 0.85,
    roughness: 0.2
  });
  const cabinMesh = new THREE.Mesh(cabinGeo, cabinMat);
  cabinMesh.position.set(-0.2, 1.45, 0);
  cabinMesh.castShadow = true;
  bodyMesh.add(cabinMesh);

  // Tinted Glass Windows / Windshield
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x111827,
    metalness: 0.1,
    roughness: 0.05,
    transmission: 0.75,
    opacity: 0.7,
    transparent: true
  });
  const windshieldGeo = new THREE.BoxGeometry(0.8, 0.55, 1.58);
  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0.9, 1.35, 0);
  windshield.rotation.z = -0.45;
  bodyMesh.add(windshield);

  // LED Headlight Strips (Cyan Glow)
  const headLightMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
  const headLightGeo = new THREE.BoxGeometry(0.1, 0.08, 0.4);
  const leftHeadlight = new THREE.Mesh(headLightGeo, headLightMat);
  leftHeadlight.position.set(2.11, 0.85, 0.65);
  const rightHeadlight = new THREE.Mesh(headLightGeo, headLightMat);
  rightHeadlight.position.set(2.11, 0.85, -0.65);
  bodyMesh.add(leftHeadlight);
  bodyMesh.add(rightHeadlight);

  // Rear Cyber Taillight Lightbar (Crimson Red Glow)
  const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  const tailLightGeo = new THREE.BoxGeometry(0.08, 0.06, 1.6);
  const tailLight = new THREE.Mesh(tailLightGeo, tailLightMat);
  tailLight.position.set(-2.11, 0.95, 0);
  bodyMesh.add(tailLight);

  // 2. SKATEBOARD CHASSIS & BATTERY PACK (Floor Tray between Axles)
  chassisGroup = new THREE.Group();
  carGroup.add(chassisGroup);

  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.9,
    roughness: 0.4
  });
  const floorTrayGeo = new THREE.BoxGeometry(2.6, 0.15, 1.4);
  const floorTray = new THREE.Mesh(floorTrayGeo, chassisMat);
  floorTray.position.set(0, 0.28, 0);
  chassisGroup.add(floorTray);

  // Battery Pack Enclosure (Transparent acrylic top in X-Ray)
  batteryGroup = new THREE.Group();
  chassisGroup.add(batteryGroup);

  // 120S LFP Blade Cells Representation (Array of prismatic blade modules)
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x00e5ff,
    emissiveIntensity: 0.4,
    metalness: 0.8,
    roughness: 0.2
  });

  const numBlades = 24; // Visual clusters representing the 120S pack
  const bladeWidth = 0.08;
  for (let i = 0; i < numBlades; i++) {
    const bGeo = new THREE.BoxGeometry(bladeWidth, 0.12, 1.25);
    const bMesh = new THREE.Mesh(bGeo, bladeMat);
    bMesh.position.set(-1.1 + i * 0.095, 0.35, 0);
    batteryGroup.add(bMesh);
  }

  // High-Voltage Amber Busbars
  const busbarMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const busbarGeo = new THREE.BoxGeometry(2.35, 0.02, 0.04);
  const busbarLeft = new THREE.Mesh(busbarGeo, busbarMat);
  busbarLeft.position.set(0, 0.42, 0.6);
  const busbarRight = new THREE.Mesh(busbarGeo, busbarMat);
  busbarRight.position.set(0, 0.42, -0.6);
  batteryGroup.add(busbarLeft);
  batteryGroup.add(busbarRight);

  // 3. FRONT e-AXLE: PMSM MOTOR & REDUCTION TRANSAXLE
  motorGroup = new THREE.Group();
  motorGroup.position.set(1.35, 0.38, 0);
  carGroup.add(motorGroup);

  const motorHousingMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.85,
    roughness: 0.3
  });
  // Motor cylindrical body
  const motorCylGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.45, 24);
  motorCylGeo.rotateZ(Math.PI / 2);
  const motorCyl = new THREE.Mesh(motorCylGeo, motorHousingMat);
  motorGroup.add(motorCyl);

  // Copper Stator End-Turns (Visible through motor housing)
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xb45309,
    metalness: 0.9,
    roughness: 0.2
  });
  const copperGeo = new THREE.TorusGeometry(0.22, 0.04, 12, 24);
  copperGeo.rotateY(Math.PI / 2);
  const copperCoil = new THREE.Mesh(copperGeo, copperMat);
  copperCoil.position.set(-0.2, 0, 0);
  motorGroup.add(copperCoil);

  // Single-Speed Reduction Gearbox (13.786:1 Ratio)
  const gearMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8 });
  const gearBoxGeo = new THREE.BoxGeometry(0.35, 0.38, 0.32);
  const gearBox = new THREE.Mesh(gearBoxGeo, gearMat);
  gearBox.position.set(0.2, 0, 0);
  motorGroup.add(gearBox);

  // Front Drive Half-Shafts
  const shaftMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.95 });
  const shaftGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.7, 12);
  shaftGeo.rotateX(Math.PI / 2);
  const frontShaft = new THREE.Mesh(shaftGeo, shaftMat);
  motorGroup.add(frontShaft);

  // 4. POWER INVERTER MODULE (Mounted atop front e-Axle)
  inverterGroup = new THREE.Group();
  inverterGroup.position.set(1.35, 0.72, 0);
  carGroup.add(inverterGroup);

  const inverterMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.92,
    roughness: 0.25
  });
  const inverterBoxGeo = new THREE.BoxGeometry(0.5, 0.22, 0.45);
  const inverterBox = new THREE.Mesh(inverterBoxGeo, inverterMat);
  inverterGroup.add(inverterBox);

  // DC Link Capacitor Bank (600 uF Film Capacitor)
  const capMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6 });
  const capGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.16, 16);
  const cap1 = new THREE.Mesh(capGeo, capMat);
  cap1.position.set(-0.12, 0.05, 0.1);
  const cap2 = new THREE.Mesh(capGeo, capMat);
  cap2.position.set(-0.12, 0.05, -0.1);
  inverterGroup.add(cap1);
  inverterGroup.add(cap2);

  // Infineon FS820R08A6P2B IGBT Power Cards (Glowing switching bridge)
  const igbtMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x00e5ff,
    emissiveIntensity: 0.5,
    metalness: 0.7
  });
  const igbtGeo = new THREE.BoxGeometry(0.2, 0.04, 0.32);
  const igbtMesh = new THREE.Mesh(igbtGeo, igbtMat);
  igbtMesh.position.set(0.1, 0.06, 0);
  inverterGroup.add(igbtMesh);

  // 5. WHEELS & 215/55 R18 TIRES
  const wheelPositions = [
    [1.35, 0.35, 0.88],   // Front Left
    [1.35, 0.35, -0.88],  // Front Right
    [-1.35, 0.35, 0.88],  // Rear Left
    [-1.35, 0.35, -0.88]  // Rear Right
  ];

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.85,
    metalness: 0.1
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.95,
    roughness: 0.2
  });
  const brakeMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9 });

  wheelPositions.forEach((pos, idx) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(...pos);

    // Rubber Tire (Outer Radius 0.352 m)
    const tireGeo = new THREE.CylinderGeometry(0.352, 0.352, 0.22, 32);
    tireGeo.rotateX(Math.PI / 2);
    const tireMesh = new THREE.Mesh(tireGeo, tireMat);
    tireMesh.castShadow = true;
    wGroup.add(tireMesh);

    // 5-Spoke Alloy Rim
    const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.225, 5);
    rimGeo.rotateX(Math.PI / 2);
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    wGroup.add(rimMesh);

    // Brake Disc
    const discGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.03, 24);
    discGeo.rotateX(Math.PI / 2);
    const discMesh = new THREE.Mesh(discGeo, brakeMat);
    wGroup.add(discMesh);

    carGroup.add(wGroup);
    wheels.push(wGroup);
  });
}

function onWindowResize() {
  const container = document.getElementById('canvas-container');
  if (!container || !renderer || !camera) return;
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}

// =============================================================================
// 2. ANIMATION LOOP & SMOOTH CAMERA GLIDE
// =============================================================================
function animate3D(timestamp) {
  requestAnimationFrame(animate3D);

  const delta = (timestamp - lastTimestamp) * 0.001;
  lastTimestamp = timestamp;

  // Smooth Camera Lerp
  camera.position.lerp(targetCamPos, 0.05);
  controls.target.lerp(targetCamLook, 0.05);
  controls.update();

  // X-Ray Exploded View Lerp
  if (isXRay) {
    bodyMesh.position.y = THREE.MathUtils.lerp(bodyMesh.position.y, 2.4, 0.08);
    bodyMesh.material.opacity = THREE.MathUtils.lerp(bodyMesh.material.opacity, 0.2, 0.08);
    bodyMesh.material.transparent = true;
    inverterGroup.position.y = THREE.MathUtils.lerp(inverterGroup.position.y, 1.25, 0.08);
  } else {
    bodyMesh.position.y = THREE.MathUtils.lerp(bodyMesh.position.y, 0.75, 0.08);
    bodyMesh.material.opacity = THREE.MathUtils.lerp(bodyMesh.material.opacity, 1.0, 0.08);
    bodyMesh.material.transparent = false;
    inverterGroup.position.y = THREE.MathUtils.lerp(inverterGroup.position.y, 0.72, 0.08);
  }

  // Wheel Rotation & Grid Flow During Simulation
  if (simPlaying && EVITARA_DATA) {
    const curSpeedKmh = EVITARA_DATA.midc_dynamics.speed_kmh[Math.floor(simTime)] || 0;
    const curSpeedMs = curSpeedKmh / 3.6;
    const wheelOmega = curSpeedMs / EVITARA_DATA.vehicle.wheel_radius_m; // rad/s
    
    wheels.forEach(w => {
      w.rotation.z -= wheelOmega * delta;
    });

    // Scroll ground grid
    if (groundGrid) {
      groundGrid.position.x = (groundGrid.position.x - curSpeedMs * delta * 0.5) % 1.0;
    }
  }

  renderer.render(scene, camera);
}

// =============================================================================
// 3. MISSION CONTROL / DRIVE-CYCLE SIMULATOR
// =============================================================================
function initMissionSimulator() {
  const playBtn = document.getElementById('sim-play-btn');
  const scrubSlider = document.getElementById('sim-scrub-slider');
  const speedBtns = document.querySelectorAll('.speed-opt');

  if (playBtn) {
    playBtn.addEventListener('click', toggleSimPlay);
  }

  if (scrubSlider) {
    scrubSlider.addEventListener('input', (e) => {
      seekSimTime(parseFloat(e.target.value));
    });
  }

  speedBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      speedBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      simSpeed = parseFloat(btn.dataset.speed);
    });
  });

  // Start with frame 0
  updateTelemetryUI(0);
}

function toggleSimPlay() {
  simPlaying = !simPlaying;
  const playBtn = document.getElementById('sim-play-btn');
  if (playBtn) {
    playBtn.innerHTML = simPlaying ? '<i data-lucide="pause"></i>' : '<i data-lucide="play"></i>';
    if (window.lucide) lucide.createIcons();
  }

  if (simPlaying) {
    runSimLoop();
  }
}

function runSimLoop() {
  if (!simPlaying) return;

  simTime += 0.2 * simSpeed;
  if (simTime >= 1180) {
    simTime = 1180;
    toggleSimPlay();
  }

  const slider = document.getElementById('sim-scrub-slider');
  if (slider) slider.value = simTime;

  updateTelemetryUI(Math.floor(simTime));

  setTimeout(runSimLoop, 50);
}

function seekSimTime(targetSeconds) {
  simTime = Math.max(0, Math.min(1180, targetSeconds));
  updateTelemetryUI(Math.floor(simTime));
}

function updateTelemetryUI(idx) {
  if (!EVITARA_DATA) return;

  const dyn = EVITARA_DATA.midc_dynamics;
  const bat = EVITARA_DATA.battery_midc;
  const mot = EVITARA_DATA.motor_midc_points;

  const curTime = dyn.time_s[idx] || 0;
  const curSpeed = dyn.speed_kmh[idx] || 0;
  const curPbatt = dyn.p_batt_kw[idx] || 0;
  const curPwheel = dyn.p_wheel_kw[idx] || 0;
  const curCurrent = bat.current_a[idx] || 0;
  const curSoc = bat.soc_percent[idx] || 90.0;
  const curRpm = mot.rpm[idx] || 0;
  const curTorque = mot.torque_nm[idx] || 0;

  // Timeline HUD
  const timeLbl = document.getElementById('hud-time');
  const phaseLbl = document.getElementById('hud-phase');
  if (timeLbl) timeLbl.textContent = `${curTime.toFixed(0)} s / 1180 s`;
  if (phaseLbl) {
    phaseLbl.textContent = curTime <= 600 ? "PART 1: URBAN (ECE-15)" : "PART 2: EXTRA-URBAN (EUDC)";
  }

  // Dials
  const speedVal = document.getElementById('gauge-speed');
  const rpmVal = document.getElementById('gauge-rpm');
  const powerVal = document.getElementById('gauge-power');
  const socVal = document.getElementById('gauge-soc');

  if (speedVal) speedVal.textContent = curSpeed.toFixed(1);
  if (rpmVal) rpmVal.textContent = curRpm.toFixed(0);
  if (powerVal) {
    powerVal.textContent = curPbatt.toFixed(1);
    if (curPbatt < -0.1) {
      powerVal.className = "gauge-val emerald"; // Regen
    } else if (curPbatt > 15) {
      powerVal.className = "gauge-val amber"; // High traction
    } else {
      powerVal.className = "gauge-val cyan"; // Normal
    }
  }
  if (socVal) socVal.textContent = curSoc.toFixed(2) + "%";

  // Update Dynamic Marker on Motor Torque Envelope Chart
  if (charts.motorMidc && charts.motorMidc.data.datasets[2]) {
    charts.motorMidc.data.datasets[2].data = [{ x: curRpm, y: curTorque }];
    charts.motorMidc.update('none');
  }
}

// =============================================================================
// 4. CHART.JS VISUALIZATION SUITE (ALL UNITS 1, 2, 3)
// =============================================================================
function initAllCharts() {
  if (typeof Chart === 'undefined' || !EVITARA_DATA) {
    console.error("Chart.js or EVITARA_DATA not loaded");
    return;
  }

  // Default Chart.js Settings for Dark Modern UI
  Chart.defaults.color = '#94a3b8';
  Chart.defaults.font.family = "'Inter', sans-serif";
  Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.06)';

  // 1. UNIT 1: MIDC Velocity Profile
  const ctxMidcSpeed = document.getElementById('chart-midc-speed');
  if (ctxMidcSpeed) {
    charts.midcSpeed = new Chart(ctxMidcSpeed, {
      type: 'line',
      data: {
        labels: EVITARA_DATA.midc_dynamics.time_s,
        datasets: [{
          label: 'Vehicle Speed (km/h)',
          data: EVITARA_DATA.midc_dynamics.speed_kmh,
          borderColor: '#00e5ff',
          backgroundColor: 'rgba(0, 229, 255, 0.08)',
          borderWidth: 1.8,
          fill: true,
          pointRadius: 0,
          tension: 0.1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            mode: 'index',
            intersect: false,
            callbacks: {
              label: (ctx) => `Speed: ${ctx.parsed.y} km/h (${(ctx.parsed.y/3.6).toFixed(1)} m/s)`
            }
          }
        },
        scales: {
          x: { title: { display: true, text: 'Time (seconds)', color: '#64748b' }, grid: { display: false } },
          y: { title: { display: true, text: 'Speed (km/h)', color: '#64748b' }, min: 0, max: 100 }
        }
      }
    });
  }

  // 2. UNIT 1: Battery & Wheel Power Demand
  const ctxMidcPower = document.getElementById('chart-midc-power');
  if (ctxMidcPower) {
    charts.midcPower = new Chart(ctxMidcPower, {
      type: 'line',
      data: {
        labels: EVITARA_DATA.midc_dynamics.time_s,
        datasets: [
          {
            label: 'Battery Electrical Power (kW)',
            data: EVITARA_DATA.midc_dynamics.p_batt_kw,
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            borderWidth: 1.5,
            pointRadius: 0
          },
          {
            label: 'Wheel Mechanical Power (kW)',
            data: EVITARA_DATA.midc_dynamics.p_wheel_kw,
            borderColor: '#a855f7',
            borderWidth: 1.2,
            borderDash: [3, 3],
            pointRadius: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12 } }
        },
        scales: {
          x: { title: { display: true, text: 'Time (s)', color: '#64748b' }, grid: { display: false } },
          y: { title: { display: true, text: 'Power (kW)', color: '#64748b' }, min: -25, max: 28 }
        }
      }
    });
  }

  // 3. UNIT 1: Road Load Forces vs Speed
  const ctxRoadLoads = document.getElementById('chart-road-loads');
  if (ctxRoadLoads) {
    charts.roadLoads = new Chart(ctxRoadLoads, {
      type: 'line',
      data: {
        labels: EVITARA_DATA.road_load_curves.speed_kmh,
        datasets: [
          {
            label: 'Total Road Load (N)',
            data: EVITARA_DATA.road_load_curves.f_total_level_n,
            borderColor: '#00e5ff',
            borderWidth: 2.2,
            pointRadius: 3
          },
          {
            label: 'Aerodynamic Drag (N)',
            data: EVITARA_DATA.road_load_curves.f_aero_n,
            borderColor: '#f59e0b',
            borderWidth: 1.8,
            pointRadius: 0
          },
          {
            label: 'Rolling Resistance (N)',
            data: EVITARA_DATA.road_load_curves.f_roll_n,
            borderColor: '#10b981',
            borderWidth: 1.5,
            pointRadius: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12 } }
        },
        scales: {
          x: { title: { display: true, text: 'Vehicle Speed (km/h)', color: '#64748b' } },
          y: { title: { display: true, text: 'Tractive Force (N)', color: '#64748b' }, min: 0, max: 1000 }
        }
      }
    });
  }

  // 4. UNIT 2: Battery Pack Current Profile
  const ctxBatCurrent = document.getElementById('chart-battery-current');
  if (ctxBatCurrent) {
    charts.batCurrent = new Chart(ctxBatCurrent, {
      type: 'line',
      data: {
        labels: EVITARA_DATA.midc_dynamics.time_s,
        datasets: [{
          label: 'Pack Current (A) [+ Discharge / - Regen]',
          data: EVITARA_DATA.battery_midc.current_a,
          borderColor: '#f59e0b',
          backgroundColor: 'rgba(245, 158, 11, 0.08)',
          borderWidth: 1.4,
          fill: true,
          pointRadius: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { title: { display: true, text: 'Time (s)', color: '#64748b' }, grid: { display: false } },
          y: { title: { display: true, text: 'Current (A)', color: '#64748b' }, min: -70, max: 70 }
        }
      }
    });
  }

  // 5. UNIT 2: Coulomb Counting State of Charge Depletion
  const ctxBatSoc = document.getElementById('chart-battery-soc');
  if (ctxBatSoc) {
    charts.batSoc = new Chart(ctxBatSoc, {
      type: 'line',
      data: {
        labels: EVITARA_DATA.midc_dynamics.time_s,
        datasets: [{
          label: 'State of Charge (%)',
          data: EVITARA_DATA.battery_midc.soc_percent,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.08)',
          borderWidth: 2.0,
          fill: true,
          pointRadius: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { title: { display: true, text: 'Time (s)', color: '#64748b' }, grid: { display: false } },
          y: { title: { display: true, text: 'SoC (%)', color: '#64748b' }, min: 87.5, max: 90.5 }
        }
      }
    });
  }

  // 6. UNIT 2: HPPC 1-RC Thévenin Model Tracking
  const ctxHppc = document.getElementById('chart-hppc-pulse');
  if (ctxHppc) {
    charts.hppc = new Chart(ctxHppc, {
      type: 'line',
      data: {
        labels: EVITARA_DATA.hppc_pulse.time_s,
        datasets: [
          {
            label: 'Measured Terminal Voltage V_meas (V)',
            data: EVITARA_DATA.hppc_pulse.v_meas,
            borderColor: '#00e5ff',
            borderWidth: 2.0,
            pointRadius: 0
          },
          {
            label: '1-RC Model Voltage V_model (V) [RMS 4.2 mV]',
            data: EVITARA_DATA.hppc_pulse.v_model,
            borderColor: '#f43f5e',
            borderWidth: 1.5,
            borderDash: [4, 4],
            pointRadius: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top', labels: { boxWidth: 12 } } },
        scales: {
          x: { title: { display: true, text: 'Time (s)', color: '#64748b' }, grid: { display: false } },
          y: { title: { display: true, text: 'Cell Voltage (V)', color: '#64748b' }, min: 3.15, max: 3.36 }
        }
      }
    });
  }

  // 7. UNIT 2: LFP Cell OCV vs SoC Curve
  const ctxLfpOcv = document.getElementById('chart-lfp-ocv');
  if (ctxLfpOcv) {
    charts.lfpOcv = new Chart(ctxLfpOcv, {
      type: 'line',
      data: {
        labels: EVITARA_DATA.lfp_ocv_characteristic.soc_percent,
        datasets: [{
          label: 'LFP Cell OCV (V) [Two-Phase Plateau]',
          data: EVITARA_DATA.lfp_ocv_characteristic.cell_ocv_v,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          borderWidth: 2.2,
          fill: true,
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { title: { display: true, text: 'State of Charge (%)', color: '#64748b' } },
          y: { title: { display: true, text: 'Open-Circuit Voltage (V)', color: '#64748b' }, min: 2.4, max: 3.8 }
        }
      }
    });
  }

  // 8. UNIT 3: Line-Voltage Harmonic Spectrum (SPWM vs SVPWM)
  const ctxPwmSpec = document.getElementById('chart-pwm-spectrum');
  if (ctxPwmSpec) {
    // Only display up to harmonic 35 for clarity
    const hSlice = EVITARA_DATA.pwm_spectrum.harmonic_h.slice(0, 35);
    const spwmSlice = EVITARA_DATA.pwm_spectrum.spwm_v_peak.slice(0, 35);
    const svpwmSlice = EVITARA_DATA.pwm_spectrum.svpwm_v_peak.slice(0, 35);

    charts.pwmSpec = new Chart(ctxPwmSpec, {
      type: 'bar',
      data: {
        labels: hSlice,
        datasets: [
          {
            label: 'SPWM |V_ab,h| (V peak) [DFT = 300.15 V, Theory = 299.30 V]',
            data: spwmSlice,
            backgroundColor: 'rgba(244, 63, 94, 0.75)',
            borderColor: '#f43f5e',
            borderWidth: 1
          },
          {
            label: 'SVPWM |V_ab,h| (V peak) [DFT = 299.30 V, Theory = 299.30 V]',
            data: svpwmSlice,
            backgroundColor: 'rgba(0, 229, 255, 0.75)',
            borderColor: '#00e5ff',
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12 } },
          tooltip: {
            callbacks: {
              afterLabel: (ctx) => {
                if (ctx.dataIndex === 0) return 'Fundamental (h=1): Linear V_ab1 = sqrt(3)/2 * m * Vdc';
                if (ctx.dataIndex === 12 || ctx.dataIndex === 16) return 'Carrier Sideband (mf ± 2)';
                return '';
              }
            }
          }
        },
        scales: {
          x: { title: { display: true, text: 'Harmonic Order h (f_h = h * 50 Hz)', color: '#64748b' } },
          y: { title: { display: true, text: 'Peak Voltage (V)', color: '#64748b' }, min: 0, max: 350 }
        }
      }
    });
  }

  // 9. UNIT 3: Inverter Loss Breakdown
  const ctxInvLoss = document.getElementById('chart-inverter-losses');
  if (ctxInvLoss) {
    charts.invLoss = new Chart(ctxInvLoss, {
      type: 'bar',
      data: {
        labels: ['Operating Point A (Peak 128 kW)', 'Operating Point B (Cruise 80 km/h)'],
        datasets: [
          { label: 'IGBT Conduction (W)', data: [1085.4, 62.3], backgroundColor: '#3b82f6' },
          { label: 'IGBT Switching (W)', data: [876.2, 185.0], backgroundColor: '#00e5ff' },
          { label: 'Diode Conduction (W)', data: [284.1, 38.5], backgroundColor: '#f59e0b' },
          { label: 'Diode Reverse Recovery (W)', data: [295.6, 54.2], backgroundColor: '#f43f5e' }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top', labels: { boxWidth: 12 } } },
        scales: {
          x: { stacked: true },
          y: { stacked: true, title: { display: true, text: 'Loss Power (W)', color: '#64748b' } }
        }
      }
    });
  }

  // 10. UNIT 3: PMSM Motor Torque-Speed & Power-Speed Envelope
  const ctxMotEnv = document.getElementById('chart-motor-envelope');
  if (ctxMotEnv) {
    charts.motEnv = new Chart(ctxMotEnv, {
      type: 'line',
      data: {
        labels: EVITARA_DATA.motor_envelope.rpm,
        datasets: [
          {
            label: 'Torque Envelope T_env (N·m)',
            data: EVITARA_DATA.motor_envelope.torque_model_nm,
            borderColor: '#00e5ff',
            backgroundColor: 'rgba(0, 229, 255, 0.05)',
            borderWidth: 2.2,
            yAxisID: 'yTorque',
            pointRadius: 2
          },
          {
            label: 'Mechanical Power P_env (kW)',
            data: EVITARA_DATA.motor_envelope.power_model_kw,
            borderColor: '#a855f7',
            borderWidth: 2.0,
            yAxisID: 'yPower',
            pointRadius: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top', labels: { boxWidth: 12 } } },
        scales: {
          x: { title: { display: true, text: 'Motor Speed (rpm)', color: '#64748b' } },
          yTorque: {
            type: 'linear',
            position: 'left',
            title: { display: true, text: 'Torque (N·m)', color: '#00e5ff' },
            min: 0,
            max: 220
          },
          yPower: {
            type: 'linear',
            position: 'right',
            title: { display: true, text: 'Power (kW)', color: '#a855f7' },
            min: 0,
            max: 150,
            grid: { drawOnChartArea: false }
          }
        }
      }
    });
  }

  // 11. UNIT 3: MIDC Operating Points on Torque Envelope (Scatter & Trajectory)
  const ctxMotMidc = document.getElementById('chart-motor-midc');
  if (ctxMotMidc) {
    // Envelope line data
    const envPts = EVITARA_DATA.motor_envelope.rpm.map((r, i) => ({
      x: r,
      y: EVITARA_DATA.motor_envelope.torque_model_nm[i]
    }));

    // Scatter MIDC points
    const scatterPts = EVITARA_DATA.motor_midc_points.rpm.map((r, i) => ({
      x: r,
      y: EVITARA_DATA.motor_midc_points.torque_nm[i]
    }));

    charts.motorMidc = new Chart(ctxMotMidc, {
      type: 'scatter',
      data: {
        datasets: [
          {
            type: 'line',
            label: 'Motor Torque Envelope (193 N·m peak, 128 kW)',
            data: envPts,
            borderColor: '#00e5ff',
            borderWidth: 2.5,
            pointRadius: 0,
            fill: false
          },
          {
            type: 'scatter',
            label: 'MIDC Operating Points (1,181 points)',
            data: scatterPts,
            backgroundColor: 'rgba(245, 158, 11, 0.45)',
            borderColor: '#f59e0b',
            borderWidth: 0.5,
            pointRadius: 2.5,
            showLine: false
          },
          {
            type: 'scatter',
            label: 'Live Operating Point (Simulator Sync)',
            data: [{ x: 0, y: 0 }],
            backgroundColor: '#f43f5e',
            borderColor: '#fff',
            borderWidth: 2,
            pointRadius: 7,
            pointHoverRadius: 9
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12 } }
        },
        scales: {
          x: { title: { display: true, text: 'Motor Speed n_motor (rpm)', color: '#64748b' }, min: 0, max: 16000 },
          y: { title: { display: true, text: 'Motor Torque T_motor (N·m)', color: '#64748b' }, min: -35, max: 220 }
        }
      }
    });
  }
}

// =============================================================================
// 5. UI EVENT LISTENERS & CAMERA PRESET CONTROLS
// =============================================================================
function setupUIEventListeners() {
  // View Preset Buttons
  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const view = btn.dataset.view;
      if (view === 'xray') {
        isXRay = !isXRay;
        if (isXRay) {
          btn.classList.add('active');
          setCameraPreset('xray');
        } else {
          btn.classList.remove('active');
          setCameraPreset('orbit');
        }
      } else {
        isXRay = false;
        setCameraPreset(view);
      }
    });
  });

  // Operating Point View Switcher (Scatter vs Trajectory)
  const btnScatter = document.getElementById('btn-op-scatter');
  const btnTraj = document.getElementById('btn-op-trajectory');

  if (btnScatter && btnTraj && charts.motorMidc) {
    btnScatter.addEventListener('click', () => {
      btnScatter.classList.add('active');
      btnTraj.classList.remove('active');
      charts.motorMidc.data.datasets[1].showLine = false;
      charts.motorMidc.data.datasets[1].backgroundColor = 'rgba(245, 158, 11, 0.45)';
      charts.motorMidc.update();
    });

    btnTraj.addEventListener('click', () => {
      btnTraj.classList.add('active');
      btnScatter.classList.remove('active');
      charts.motorMidc.data.datasets[1].showLine = true;
      charts.motorMidc.data.datasets[1].borderColor = 'rgba(245, 158, 11, 0.7)';
      charts.motorMidc.data.datasets[1].borderWidth = 1.0;
      charts.motorMidc.data.datasets[1].backgroundColor = 'transparent';
      charts.motorMidc.update();
    });
  }

  // Hotspot Click Buttons
  document.querySelectorAll('.hotspot-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      if (target === 'battery') setCameraPreset('battery');
      if (target === 'inverter') setCameraPreset('powertrain');
      if (target === 'motor') setCameraPreset('powertrain');
      if (target === 'aerodynamics') setCameraPreset('side');
    });
  });

  // Modal inspection triggers
  document.querySelectorAll('.open-modal-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const modalId = btn.dataset.modal;
      openModal(modalId);
    });
  });

  document.querySelectorAll('.modal-close, .modal-overlay').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target === el) closeModal();
    });
  });
}

function setCameraPreset(presetKey) {
  const preset = CAMERA_PRESETS[presetKey];
  if (!preset) return;
  targetCamPos.set(...preset.pos);
  targetCamLook.set(...preset.target);
}

function openModal(id) {
  const modal = document.getElementById('inspection-modal');
  if (modal) modal.classList.add('active');
}

function closeModal() {
  const modal = document.getElementById('inspection-modal');
  if (modal) modal.classList.remove('active');
}
