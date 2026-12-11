import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { LevelDef, SkinDef, ThemeDef } from './types';
import { soundEngine } from '../audio/soundEngine';

const MARBLE_RADIUS = 0.52;
const GLASS_BREAK_SPEED = 2.2; // marble speed needed to smash glass

interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

interface GlassItem {
  body: CANNON.Body;
  mesh: THREE.Mesh;
  broken: boolean;
}

interface MoverItem {
  body: CANNON.Body;
  mesh: THREE.Mesh;
  start: THREE.Vector3;
  end: THREE.Vector3;
  speed: number;
}

export interface EngineCallbacks {
  onShotsChanged: (shotsLeft: number) => void;
  onLevelComplete: (shotsUsed: number, parShots: number) => void;
  onOutOfShots: () => void;
  onFirstInteract: () => void;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private world: CANNON.World;
  private callbacks: EngineCallbacks;

  private levelGroup = new THREE.Group();
  private particleGroup = new THREE.Group();
  private aimGroup = new THREE.Group();
  private hintGroup = new THREE.Group();

  private marbleMesh!: THREE.Mesh;
  private marbleBody!: CANNON.Body;
  private goalRing!: THREE.Mesh;
  private goalCore!: THREE.Mesh;
  private goalPos = new THREE.Vector3();

  private glassItems: GlassItem[] = [];
  private moverItems: MoverItem[] = [];
  private portalMeshes: THREE.Mesh[] = [];
  private magnetMeshes: THREE.Mesh[] = [];
  private particles: Particle[] = [];
  // Bodies removed during a physics step are queued here and removed after world.step() finishes
  private pendingBodyRemovals: CANNON.Body[] = [];
  private currentLevel!: LevelDef;
  private currentSkin!: SkinDef;
  private currentTheme!: ThemeDef;

  private shotsLeft = 3;
  private shotsUsed = 0;
  private lastShotPos = new THREE.Vector3();
  private isDragging = false;
  private dragStart = new THREE.Vector2();
  private dragCurrent = new THREE.Vector2();
  private aimImpulse = new THREE.Vector2();
  private keyAimAngle = -Math.PI / 2;
  private keyAimPower = 0.65;
  private keysDown = new Set<string>();

  private state: 'aiming' | 'rolling' | 'won' | 'failed' = 'aiming';
  private timeScale = 1;
  private shakeIntensity = 0;
  private elapsed = 0;
  private portalCooldown = 0;
  private settleTimer = 0;
  private interacted = false;

  private aimDots: THREE.Mesh[] = [];
  private hintDots: THREE.Mesh[] = [];
  private powerRing!: THREE.Mesh;

  private animFrameId = 0;
  private lastFrameTime = performance.now();
  private paused = false;

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f172a);

    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 120);
    this.camera.position.set(0, 16, 13.5);
    this.camera.lookAt(0, 0, 0);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.9);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xffffff, 1.35);
    dir.position.set(9, 20, 11);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 2;
    dir.shadow.camera.far = 50;
    const d = 14;
    dir.shadow.camera.left = -d;
    dir.shadow.camera.right = d;
    dir.shadow.camera.top = d;
    dir.shadow.camera.bottom = -d;
    this.scene.add(dir);

    this.scene.add(this.levelGroup);
    this.scene.add(this.particleGroup);
    this.scene.add(this.aimGroup);
    this.scene.add(this.hintGroup);

    this.world = new CANNON.World();
    this.world.gravity.set(0, -18, 0);
    this.world.broadphase = new CANNON.NaiveBroadphase();

    this.initAimVisuals();
    this.bindEvents();
    this.loop();
  }

  private initAimVisuals(): void {
    const dotGeo = new THREE.SphereGeometry(0.14, 10, 10);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    for (let i = 0; i < 12; i++) {
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.visible = false;
      this.aimGroup.add(dot);
      this.aimDots.push(dot);
    }

    const hintMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    for (let i = 0; i < 12; i++) {
      const dot = new THREE.Mesh(dotGeo, hintMat);
      dot.visible = false;
      this.hintGroup.add(dot);
      this.hintDots.push(dot);
    }

    const ringGeo = new THREE.RingGeometry(0.65, 0.85, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide
    });
    this.powerRing = new THREE.Mesh(ringGeo, ringMat);
    this.powerRing.visible = false;
    this.aimGroup.add(this.powerRing);
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.onResize);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  private onResize = (): void => {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.fitCamera();
  };

  /**
   * Keeps the whole board (including outer walls) on screen at any aspect ratio.
   * Starts from the default framing and pulls the camera back only as far as needed,
   * so desktop keeps its original look while phones and large boards zoom out.
   */
  private fitCamera(): void {
    const [boardW, boardD] = this.currentLevel ? this.currentLevel.boardSize : [12, 16];
    const base = new THREE.Vector3(0, 16, 13.5);

    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.fov = 46;

    // Board corners including outer border walls
    const corners: THREE.Vector3[] = [];
    for (const x of [-boardW / 2 - 0.5, boardW / 2 + 0.5]) {
      for (const z of [-boardD / 2 - 0.5, boardD / 2 + 0.5]) {
        for (const y of [0, 1.2]) corners.push(new THREE.Vector3(x, y, z));
      }
    }

    const placeCamera = (zoom: number): void => {
      this.camera.position.copy(base).multiplyScalar(zoom);
      this.camera.lookAt(0, 0, 0);
      this.camera.updateMatrixWorld();
      this.camera.updateProjectionMatrix();
    };

    const fitsOnScreen = (): boolean =>
      corners.every(c => {
        const p = c.clone().project(this.camera);
        return Math.abs(p.x) <= 0.92 && Math.abs(p.y) <= 0.92; // 8% margin for HUD / edges
      });

    let zoom = 1;
    placeCamera(zoom);
    for (let i = 0; i < 40 && !fitsOnScreen(); i++) {
      zoom *= 1.04;
      placeCamera(zoom);
    }
  }

  private onPointerDown = (e: PointerEvent): void => {
    if (this.paused || this.state !== 'aiming') return;
    if (!this.interacted) {
      this.interacted = true;
      this.callbacks.onFirstInteract();
    }
    this.isDragging = true;
    this.dragStart.set(e.clientX, e.clientY);
    this.dragCurrent.set(e.clientX, e.clientY);
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.isDragging || this.state !== 'aiming') return;
    this.dragCurrent.set(e.clientX, e.clientY);
    const dx = this.dragStart.x - this.dragCurrent.x;
    const dy = this.dragStart.y - this.dragCurrent.y;
    const maxDrag = 160;
    const len = Math.min(Math.hypot(dx, dy), maxDrag);
    if (len < 10) {
      this.aimImpulse.set(0, 0);
      this.hideAimVisuals();
      return;
    }
    const power = (len / maxDrag) * 19;
    const angle = Math.atan2(dy, dx);
    this.aimImpulse.set(Math.cos(angle) * power, Math.sin(angle) * power);
    this.updateAimVisuals();
  };

  private onPointerUp = (): void => {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.hideAimVisuals();
    if (this.state === 'aiming' && this.aimImpulse.length() > 1.2) {
      this.launchMarble(this.aimImpulse.x, this.aimImpulse.y);
    }
    this.aimImpulse.set(0, 0);
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.paused) return;
    // Never bind Esc or Ctrl/Cmd+W per CrazyGames compliance
    const code = e.code;
    if (code === 'ArrowLeft' || code === 'KeyA' || code === 'ArrowRight' || code === 'KeyD' ||
        code === 'ArrowUp' || code === 'KeyW' || code === 'ArrowDown' || code === 'KeyS') {
      this.keysDown.add(code);
      if (!this.interacted) {
        this.interacted = true;
        this.callbacks.onFirstInteract();
      }
    }
    if (code === 'Space' && this.state === 'aiming') {
      e.preventDefault();
      const power = this.keyAimPower * 19;
      this.launchMarble(Math.cos(this.keyAimAngle) * power, Math.sin(this.keyAimAngle) * power);
      this.hideAimVisuals();
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keysDown.delete(e.code);
  };

  private updateAimVisuals(): void {
    const origin = this.marbleBody.position;
    const vx = this.aimImpulse.x;
    const vz = this.aimImpulse.y;
    const mag = Math.hypot(vx, vz);

    this.powerRing.visible = true;
    this.powerRing.position.set(origin.x, 0.08, origin.z);
    const scale = 0.8 + (mag / 19) * 0.9;
    this.powerRing.scale.set(scale, scale, 1);

    for (let i = 0; i < this.aimDots.length; i++) {
      const t = (i + 1) * 0.045;
      const dot = this.aimDots[i];
      dot.visible = true;
      dot.position.set(origin.x + vx * t, 0.55, origin.z + vz * t);
      const s = 1 - i * 0.055;
      dot.scale.setScalar(Math.max(s, 0.35));
    }
  }

  private hideAimVisuals(): void {
    this.powerRing.visible = false;
    this.aimDots.forEach(d => (d.visible = false));
  }

  public showHint(): void {
    if (!this.currentLevel) return;
    const [hx, hz] = this.currentLevel.hintImpulse;
    const origin = this.marbleBody.position;
    for (let i = 0; i < this.hintDots.length; i++) {
      const t = (i + 1) * 0.055;
      const dot = this.hintDots[i];
      dot.visible = true;
      dot.position.set(origin.x + hx * t, 0.65, origin.z + hz * t);
    }
  }

  private hideHint(): void {
    this.hintDots.forEach(d => (d.visible = false));
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  public applyCosmetics(skin: SkinDef, theme: ThemeDef): void {
    this.currentSkin = skin;
    this.currentTheme = theme;
    this.scene.background = new THREE.Color(theme.bgBottom);
    if (this.currentLevel) {
      // Rebuild visuals but keep shots & progress, so equipping a skin mid-level is not a free reset
      this.loadLevel(this.currentLevel, true);
    }
  }

  public loadLevel(level: LevelDef, keepProgress = false): void {
    this.currentLevel = level;
    if (!keepProgress) {
      this.shotsLeft = level.maxShots;
      this.shotsUsed = 0;
      this.state = 'aiming';
    }
    this.timeScale = 1;
    this.portalCooldown = 0;
    this.settleTimer = 0;
    this.hideAimVisuals();
    this.hideHint();

    // Clear previous scene & physics objects
    while (this.levelGroup.children.length > 0) {
      this.levelGroup.remove(this.levelGroup.children[0]);
    }
    while (this.world.bodies.length > 0) {
      this.world.removeBody(this.world.bodies[0]);
    }
    this.glassItems = [];
    this.pendingBodyRemovals = [];
    this.moverItems = [];
    this.portalMeshes = [];
    this.magnetMeshes = [];

    const [bw, bd] = level.boardSize;
    const theme = this.currentTheme;
    const skin = this.currentSkin;

    // Materials
    const marblePhysMat = new CANNON.Material('marble');
    const wallPhysMat = new CANNON.Material('wall');
    const bumperPhysMat = new CANNON.Material('bumper');

    this.world.addContactMaterial(new CANNON.ContactMaterial(marblePhysMat, wallPhysMat, {
      friction: 0.25,
      restitution: 0.72
    }));
    this.world.addContactMaterial(new CANNON.ContactMaterial(marblePhysMat, bumperPhysMat, {
      friction: 0.1,
      restitution: 1.35
    }));

    // Board floor
    const floorGeo = new THREE.BoxGeometry(bw, 0.6, bd);
    const floorMat = new THREE.MeshStandardMaterial({
      color: theme.boardColor,
      roughness: 0.45,
      metalness: 0.15
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.set(0, -0.3, 0);
    floorMesh.receiveShadow = true;
    this.levelGroup.add(floorMesh);

    // Subtle grid lines on board for depth perception
    const grid = new THREE.GridHelper(Math.max(bw, bd), Math.max(bw, bd), theme.accentColor, 0x334155);
    grid.position.y = 0.01;
    (grid.material as THREE.Material).opacity = 0.18;
    (grid.material as THREE.Material).transparent = true;
    this.levelGroup.add(grid);

    const floorBody = new CANNON.Body({
      mass: 0,
      material: wallPhysMat,
      shape: new CANNON.Box(new CANNON.Vec3(bw / 2, 0.3, bd / 2)),
      position: new CANNON.Vec3(0, -0.3, 0)
    });
    this.world.addBody(floorBody);

    // Outer border walls
    const wallMat = new THREE.MeshStandardMaterial({
      color: theme.wallColor,
      roughness: 0.35,
      metalness: 0.2
    });
    const borderH = 1.2;
    const borderT = 0.5;
    const borders: Array<[number, number, number, number, number, number]> = [
      [0, borderH / 2, -bd / 2 - borderT / 2, bw + borderT * 2, borderH, borderT],
      [0, borderH / 2, bd / 2 + borderT / 2, bw + borderT * 2, borderH, borderT],
      [-bw / 2 - borderT / 2, borderH / 2, 0, borderT, borderH, bd],
      [bw / 2 + borderT / 2, borderH / 2, 0, borderT, borderH, bd]
    ];
    borders.forEach(([x, y, z, sx, sy, sz]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), wallMat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.levelGroup.add(m);
      const b = new CANNON.Body({
        mass: 0,
        material: wallPhysMat,
        shape: new CANNON.Box(new CANNON.Vec3(sx / 2, sy / 2, sz / 2)),
        position: new CANNON.Vec3(x, y, z)
      });
      this.world.addBody(b);
    });

    // Inner Walls
    (level.walls ?? []).forEach(w => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...w.size), wallMat);
      m.position.set(...w.pos);
      if (w.rotY) m.rotation.y = w.rotY;
      m.castShadow = true;
      m.receiveShadow = true;
      this.levelGroup.add(m);

      const b = new CANNON.Body({
        mass: 0,
        material: wallPhysMat,
        shape: new CANNON.Box(new CANNON.Vec3(w.size[0] / 2, w.size[1] / 2, w.size[2] / 2)),
        position: new CANNON.Vec3(...w.pos)
      });
      if (w.rotY) b.quaternion.setFromAxisAngle(new CANNON.Vec3(0, 1, 0), w.rotY);
      this.world.addBody(b);
    });

    // Bumpers
    const bumperMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0x881337,
      roughness: 0.2,
      metalness: 0.4
    });
    (level.bumpers ?? []).forEach(bp => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(bp.radius, bp.radius, 1.3, 24), bumperMat);
      m.position.set(...bp.pos);
      m.castShadow = true;
      this.levelGroup.add(m);

      const b = new CANNON.Body({
        mass: 0,
        material: bumperPhysMat,
        shape: new CANNON.Cylinder(bp.radius, bp.radius, 1.3, 16),
        position: new CANNON.Vec3(...bp.pos)
      });
      (b as unknown as { isBumper: boolean }).isBumper = true;
      this.world.addBody(b);
    });

    // Destructible Glass Blocks
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      emissive: 0x0369a1,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.65,
      roughness: 0.08,
      metalness: 0.1
    });
    (level.glass ?? []).forEach(g => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...g.size), glassMat);
      m.position.set(...g.pos);
      m.castShadow = true;
      this.levelGroup.add(m);

      const b = new CANNON.Body({
        mass: 0,
        material: wallPhysMat,
        shape: new CANNON.Box(new CANNON.Vec3(g.size[0] / 2, g.size[1] / 2, g.size[2] / 2)),
        position: new CANNON.Vec3(...g.pos)
      });
      const item: GlassItem = { body: b, mesh: m, broken: false };
      (b as unknown as { glassItem: GlassItem }).glassItem = item;
      this.glassItems.push(item);
      this.world.addBody(b);
    });

    // Magnets
    (level.magnets ?? []).forEach(mg => {
      const isAttract = mg.strength > 0;
      const color = isAttract ? 0x34d399 : 0xfb7185;
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(mg.radius * 0.35, 0.12, 12, 32),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(mg.pos[0], 0.15, mg.pos[2]);
      this.levelGroup.add(ring);
      this.magnetMeshes.push(ring);

      const field = new THREE.Mesh(
        new THREE.RingGeometry(mg.radius * 0.85, mg.radius, 36),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
      );
      field.rotation.x = -Math.PI / 2;
      field.position.set(mg.pos[0], 0.04, mg.pos[2]);
      this.levelGroup.add(field);
    });

    // Portals
    (level.portals ?? []).forEach(p => {
      const makeRing = (pos: [number, number, number]) => {
        const mesh = new THREE.Mesh(
          new THREE.TorusGeometry(0.85, 0.14, 14, 32),
          new THREE.MeshStandardMaterial({ color: p.color, emissive: p.color, emissiveIntensity: 0.9 })
        );
        mesh.rotation.x = Math.PI / 2;
        mesh.position.set(pos[0], 0.15, pos[2]);
        this.levelGroup.add(mesh);
        this.portalMeshes.push(mesh);
      };
      makeRing(p.entry);
      makeRing(p.exit);
    });

    // Anti-Gravity Zones
    (level.antiGrav ?? []).forEach(ag => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(...ag.size),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.18 })
      );
      mesh.position.set(...ag.pos);
      this.levelGroup.add(mesh);
    });

    // Moving Walls
    const moverMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0x78350f,
      roughness: 0.3,
      metalness: 0.4
    });
    (level.movers ?? []).forEach(mv => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...mv.size), moverMat);
      m.position.set(...mv.start);
      m.castShadow = true;
      this.levelGroup.add(m);

      const b = new CANNON.Body({
        mass: 0,
        type: CANNON.Body.KINEMATIC,
        material: wallPhysMat,
        shape: new CANNON.Box(new CANNON.Vec3(mv.size[0] / 2, mv.size[1] / 2, mv.size[2] / 2)),
        position: new CANNON.Vec3(...mv.start)
      });
      this.world.addBody(b);
      this.moverItems.push({
        body: b,
        mesh: m,
        start: new THREE.Vector3(...mv.start),
        end: new THREE.Vector3(...mv.end),
        speed: mv.speed
      });
    });

    // Bounce Pads
    (level.bouncePads ?? []).forEach(bp => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(...bp.size),
        new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.6 })
      );
      mesh.position.set(...bp.pos);
      this.levelGroup.add(mesh);
    });

    // Goal Vortex
    this.goalPos.set(...level.goal);
    this.goalRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.16, 14, 32),
      new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.1 })
    );
    this.goalRing.rotation.x = Math.PI / 2;
    this.goalRing.position.set(this.goalPos.x, 0.14, this.goalPos.z);
    this.levelGroup.add(this.goalRing);

    this.goalCore = new THREE.Mesh(
      new THREE.CircleGeometry(0.85, 24),
      new THREE.MeshBasicMaterial({ color: 0x059669, transparent: true, opacity: 0.55 })
    );
    this.goalCore.rotation.x = -Math.PI / 2;
    this.goalCore.position.set(this.goalPos.x, 0.04, this.goalPos.z);
    this.levelGroup.add(this.goalCore);

    // Player Marble
    const marbleRadius = MARBLE_RADIUS;
    const marbleGeo = new THREE.SphereGeometry(marbleRadius, 28, 28);
    const marbleMat = new THREE.MeshStandardMaterial({
      color: skin.color,
      emissive: skin.emissive,
      emissiveIntensity: 0.45,
      metalness: skin.metalness,
      roughness: skin.roughness
    });
    this.marbleMesh = new THREE.Mesh(marbleGeo, marbleMat);
    this.marbleMesh.castShadow = true;
    this.marbleMesh.position.set(...level.start);
    this.levelGroup.add(this.marbleMesh);

    this.marbleBody = new CANNON.Body({
      mass: 1,
      material: marblePhysMat,
      shape: new CANNON.Sphere(marbleRadius),
      position: new CANNON.Vec3(...level.start),
      linearDamping: 0.34,
      angularDamping: 0.35
    });
    this.lastShotPos.set(...level.start);

    this.marbleBody.addEventListener('collide', (ev: { body: CANNON.Body; contact: CANNON.ContactEquation }) => {
      const impactVel = Math.abs(ev.contact.getImpactVelocityAlongNormal());
      const other = ev.body as unknown as { isBumper?: boolean; glassItem?: GlassItem };

      if (other.glassItem && !other.glassItem.broken && impactVel > 2.2) {
        this.shatterGlass(other.glassItem, true);
        return;
      }

      if (impactVel > 1.8) {
        soundEngine.playImpact(impactVel, Boolean(other.isBumper));
        if (other.isBumper) {
          this.shakeIntensity = Math.min(0.28, impactVel * 0.02);
          this.spawnBurst(this.marbleMesh.position, 0xf43f5e, 10);
        } else if (impactVel > 5) {
          this.shakeIntensity = Math.min(0.16, impactVel * 0.01);
          this.spawnBurst(this.marbleMesh.position, 0x38bdf8, 5);
        }
      }
    });

    this.world.addBody(this.marbleBody);
    this.onResize();
    this.callbacks.onShotsChanged(this.shotsLeft);
  }

  /**
   * Breaks glass just before a fast marble reaches it, so the shot smashes through
   * instead of bouncing off. Runs between physics steps, so the body can be removed directly.
   */
  private breakGlassAhead(): void {
    const v = this.marbleBody.velocity;
    if (v.length() < GLASS_BREAK_SPEED) return;

    const lookAhead = 0.05; // seconds
    const px = this.marbleBody.position.x + v.x * lookAhead;
    const py = this.marbleBody.position.y + v.y * lookAhead;
    const pz = this.marbleBody.position.z + v.z * lookAhead;

    for (const item of this.glassItems) {
      if (item.broken) continue;
      const box = item.body.shapes[0] as CANNON.Box;
      const c = item.body.position;
      const h = box.halfExtents;
      const dx = Math.max(Math.abs(px - c.x) - h.x, 0);
      const dy = Math.max(Math.abs(py - c.y) - h.y, 0);
      const dz = Math.max(Math.abs(pz - c.z) - h.z, 0);
      if (dx * dx + dy * dy + dz * dz < MARBLE_RADIUS * MARBLE_RADIUS) {
        this.shatterGlass(item, false);
      }
    }
  }

  private shatterGlass(item: GlassItem, duringStep: boolean): void {
    item.broken = true;
    if (duringStep) {
      // Removing a body mid-step crashes cannon-es (it is still dispatching contacts), so defer it
      item.body.collisionResponse = false;
      this.pendingBodyRemovals.push(item.body);
    } else {
      this.world.removeBody(item.body);
    }
    this.levelGroup.remove(item.mesh);
    soundEngine.playGlassShatter();
    this.shakeIntensity = 0.24;
    this.spawnBurst(item.mesh.position, 0x7dd3fc, 16);
  }

  private launchMarble(vx: number, vz: number): void {
    this.lastShotPos.set(this.marbleBody.position.x, this.marbleBody.position.y, this.marbleBody.position.z);
    this.marbleBody.velocity.set(vx, 0, vz);
    this.shotsLeft -= 1;
    this.shotsUsed += 1;
    this.state = 'rolling';
    this.settleTimer = 0;
    this.hideHint();
    soundEngine.playLaunch(Math.hypot(vx, vz) / 19);
    this.callbacks.onShotsChanged(this.shotsLeft);
  }

  public undoWithExtraShots(extraShots = 2): void {
    this.marbleBody.position.set(this.lastShotPos.x, Math.max(0.6, this.lastShotPos.y), this.lastShotPos.z);
    this.marbleBody.velocity.set(0, 0, 0);
    this.marbleBody.angularVelocity.set(0, 0, 0);
    this.shotsLeft = Math.max(1, this.shotsLeft + extraShots);
    this.state = 'aiming';
    this.callbacks.onShotsChanged(this.shotsLeft);
  }

  public grantExtraShots(count = 3): void {
    this.shotsLeft += count;
    this.state = 'aiming';
    this.callbacks.onShotsChanged(this.shotsLeft);
  }

  private spawnBurst(pos: THREE.Vector3, color: number, count: number): void {
    const geo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    const mat = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos);
      this.particleGroup.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 9,
          Math.random() * 6 + 2,
          (Math.random() - 0.5) * 9
        ),
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35
      });
    }
  }

  private spawnConfetti(): void {
    const colors = [0x38bdf8, 0xfbbf24, 0x34d399, 0xf43f5e, 0xa855f7];
    colors.forEach(c => this.spawnBurst(this.goalPos.clone().add(new THREE.Vector3(0, 0.8, 0)), c, 12));
  }

  private updateKeyboardAim(dt: number): void {
    if (this.state !== 'aiming' || this.keysDown.size === 0) return;
    if (this.keysDown.has('ArrowLeft') || this.keysDown.has('KeyA')) this.keyAimAngle -= 2.0 * dt;
    if (this.keysDown.has('ArrowRight') || this.keysDown.has('KeyD')) this.keyAimAngle += 2.0 * dt;
    if (this.keysDown.has('ArrowUp') || this.keysDown.has('KeyW')) this.keyAimPower = Math.min(1, this.keyAimPower + 0.8 * dt);
    if (this.keysDown.has('ArrowDown') || this.keysDown.has('KeyS')) this.keyAimPower = Math.max(0.2, this.keyAimPower - 0.8 * dt);

    const power = this.keyAimPower * 19;
    this.aimImpulse.set(Math.cos(this.keyAimAngle) * power, Math.sin(this.keyAimAngle) * power);
    this.updateAimVisuals();
  }

  private stepPhysics(dt: number): void {
    const scaledDt = Math.min(dt, 0.05) * this.timeScale;
    this.elapsed += scaledDt;
    if (this.portalCooldown > 0) this.portalCooldown -= scaledDt;

    // Moving walls
    this.moverItems.forEach(mv => {
      const alpha = (Math.sin(this.elapsed * mv.speed) + 1) * 0.5;
      const x = THREE.MathUtils.lerp(mv.start.x, mv.end.x, alpha);
      const y = THREE.MathUtils.lerp(mv.start.y, mv.end.y, alpha);
      const z = THREE.MathUtils.lerp(mv.start.z, mv.end.z, alpha);
      mv.body.position.set(x, y, z);
      mv.mesh.position.set(x, y, z);
    });

    // Magnets
    const mp = this.marbleBody.position;
    (this.currentLevel.magnets ?? []).forEach(mg => {
      const dx = mg.pos[0] - mp.x;
      const dz = mg.pos[2] - mp.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.3 && dist < mg.radius) {
        const f = (mg.strength * (1 - dist / mg.radius)) / dist;
        this.marbleBody.applyForce(new CANNON.Vec3(dx * f, 0, dz * f), mp);
      }
    });

    // Anti-gravity zones
    (this.currentLevel.antiGrav ?? []).forEach(ag => {
      if (
        Math.abs(mp.x - ag.pos[0]) < ag.size[0] / 2 &&
        Math.abs(mp.z - ag.pos[2]) < ag.size[2] / 2
      ) {
        this.marbleBody.applyForce(new CANNON.Vec3(0, ag.liftForce, 0), mp);
      }
    });

    // Bounce pads
    (this.currentLevel.bouncePads ?? []).forEach(bp => {
      if (
        Math.abs(mp.x - bp.pos[0]) < bp.size[0] / 2 &&
        Math.abs(mp.z - bp.pos[2]) < bp.size[2] / 2 &&
        mp.y < 1.0
      ) {
        this.marbleBody.velocity.set(
          this.marbleBody.velocity.x + bp.boost[0] * scaledDt * 8,
          this.marbleBody.velocity.y + bp.boost[1] * scaledDt * 8,
          this.marbleBody.velocity.z + bp.boost[2] * scaledDt * 8
        );
      }
    });

    // Portals
    if (this.portalCooldown <= 0) {
      (this.currentLevel.portals ?? []).forEach(p => {
        const dEntry = Math.hypot(mp.x - p.entry[0], mp.z - p.entry[2]);
        if (dEntry < 0.85) {
          this.marbleBody.position.set(p.exit[0], 0.6, p.exit[2]);
          this.portalCooldown = 0.65;
          soundEngine.playPortal();
          this.spawnBurst(new THREE.Vector3(...p.exit), p.color, 12);
        }
      });
    }

    this.breakGlassAhead();
    this.world.step(1 / 60, scaledDt, 3);

    // Safe point: the physics step is finished, so shattered glass bodies can be removed now
    while (this.pendingBodyRemovals.length > 0) {
      const body = this.pendingBodyRemovals.pop();
      if (body) this.world.removeBody(body);
    }

    // Sync marble mesh
    this.marbleMesh.position.set(mp.x, mp.y, mp.z);
    this.marbleMesh.quaternion.set(
      this.marbleBody.quaternion.x,
      this.marbleBody.quaternion.y,
      this.marbleBody.quaternion.z,
      this.marbleBody.quaternion.w
    );

    // Animate rings
    this.goalRing.rotation.z = this.elapsed * 2.2;
    this.portalMeshes.forEach(pm => (pm.rotation.z = this.elapsed * 3.0));
    this.magnetMeshes.forEach(mm => {
      const s = 1 + Math.sin(this.elapsed * 4) * 0.08;
      mm.scale.set(s, s, 1);
    });

    // Check Goal
    if (this.state === 'rolling' || this.state === 'aiming') {
      const distGoal = Math.hypot(mp.x - this.goalPos.x, mp.z - this.goalPos.z);
      if (distGoal < 0.92) {
        this.state = 'won';
        this.timeScale = 0.35; // Slow-motion finish!
        this.marbleBody.velocity.scale(0.3, this.marbleBody.velocity);
        soundEngine.playWin();
        this.spawnConfetti();
        setTimeout(() => {
          this.timeScale = 1;
          this.callbacks.onLevelComplete(this.shotsUsed, this.currentLevel.parShots);
        }, 650);
      }
    }

    // Check settle / out of shots
    if (this.state === 'rolling') {
      const speed = this.marbleBody.velocity.length();
      if (speed < 0.25) {
        this.settleTimer += scaledDt;
        if (this.settleTimer > 0.35) {
          this.marbleBody.velocity.set(0, 0, 0);
          this.marbleBody.angularVelocity.set(0, 0, 0);
          if (this.shotsLeft > 0) {
            this.state = 'aiming';
          } else {
            this.state = 'failed';
            soundEngine.playFail();
            this.callbacks.onOutOfShots();
          }
        }
      } else {
        this.settleTimer = 0;
      }

      // Fell off board
      if (mp.y < -4) {
        this.marbleBody.position.set(this.lastShotPos.x, 0.6, this.lastShotPos.z);
        this.marbleBody.velocity.set(0, 0, 0);
        this.state = this.shotsLeft > 0 ? 'aiming' : 'failed';
        if (this.state === 'failed') {
          soundEngine.playFail();
          this.callbacks.onOutOfShots();
        }
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        this.particleGroup.remove(pt.mesh);
        this.particles.splice(i, 1);
      } else {
        pt.vel.y -= 16 * dt;
        pt.mesh.position.addScaledVector(pt.vel, dt);
        pt.mesh.rotation.x += 6 * dt;
        pt.mesh.rotation.y += 6 * dt;
        pt.mesh.scale.setScalar(1 - pt.life / pt.maxLife);
      }
    }

    // Camera micro-shake
    if (this.shakeIntensity > 0.005) {
      this.camera.position.x = (Math.random() - 0.5) * this.shakeIntensity;
      this.shakeIntensity *= 0.86;
    } else {
      this.camera.position.x = 0;
    }
  }

  private loop = (): void => {
    this.animFrameId = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;

    if (!this.paused && this.currentLevel) {
      this.updateKeyboardAim(dt);
      this.stepPhysics(dt);
    }
    this.renderer.render(this.scene, this.camera);
  };

  public destroy(): void {
    cancelAnimationFrame(this.animFrameId);
    window.removeEventListener('resize', this.onResize);
  }
}
