// import runnerAsset from "../public/assets/runner.png";

/* ============================================
   CUSTOMIZATION AND ADJUSTMENT — JAVASCRIPT
   Modify the values below to customize
   images, positions, sizes, and gameplay.
   ============================================ */

interface AssetsConfig {
    runner: string;
    obstacle1: string;
    obstacle2: string;
    background: string;
    doodad1: string;
    doodad2: string;
}

interface RunnerConfig {
    x: number;
    yOffset: number;
    maxWidth: number;
    maxHeight: number;
    imageOffsetX: number;
    imageOffsetY: number;
    jumpStrength: number;
    gravity: number;
    hitboxPaddingX: number;
    hitboxPaddingY: number;
}

interface ObstacleConfig {
    maxWidth: number;
    maxHeight: number;
    imageOffsetX: number;
    imageOffsetY: number;
    groundOffset: number;
    hitboxPaddingX: number;
    hitboxPaddingY: number;
}

interface BackgroundConfig {
    offsetX: number;
    offsetY: number;
    scale: number;
    scrollSpeed: number;
    fallbackColor: string;
    alignment: "top" | "center" | "bottom";
}

interface DoodadConfig {
    x: number;
    y: number;
    maxWidth: number;
    maxHeight: number;
    imageOffsetX: number;
    imageOffsetY: number;
    repeat: boolean;
    spacing: number;
    scrollSpeed: number;
}

interface GameplayConfig {
    startingSpeed: number;
    maxSpeed: number;
    difficultyIncrease: number;
    minObstacleSpacing: number;
    maxObstacleSpacing: number;
}

interface DebugConfig {
    showHitboxes: boolean;
    runnerHitboxColor: string;
    obstacleHitboxColor: string;
    hitboxLineWidth: number;
}

interface GameConfiguration {
    assets: AssetsConfig;
    runner: RunnerConfig;
    obstacle1: ObstacleConfig;
    obstacle2: ObstacleConfig;
    background: BackgroundConfig;
    doodad1: DoodadConfig;
    doodad2: DoodadConfig;
    gameplay: GameplayConfig;
    debug: DebugConfig;
}

const base = import.meta.env.BASE_URL;

const CONFIG: GameConfiguration = {
    // A. IMAGE ASSETS
    assets: {
        // Path to runner sprite PNG (uses Canvas art if missing)
        // runner: runnerAsset,//"assets/runner.png",
        runner: `${base}assets/runner.png`,
        // Path to first obstacle sprite PNG (uses Canvas art if missing)
        obstacle1: `${base}assets/obstacle1.png`,
        // Path to second obstacle sprite PNG (uses Canvas art if missing)
        obstacle2: `${base}assets/obstacle2.png`,
        // Path to city background PNG (uses Canvas art if missing)
        background: `${base}assets/background.png`,
        // Path to first decorative doodad PNG (uses Canvas art if missing)
        doodad1: `${base}assets/doodad1.png`,
        // Path to second decorative doodad PNG (uses Canvas art if missing)
        doodad2: `${base}assets/doodad2.png`
    },

    // B. RUNNER
    runner: {
        // Horizontal bottom-center anchor position near the left side
        x: 130,
        // Vertical adjustment relative to the ground line (negative moves up)
        yOffset: 0,
        // Maximum displayed width in pixels
        maxWidth: 56,
        // Maximum displayed height in pixels
        maxHeight: 84,
        // Fine-tune horizontal sprite/hitbox shift
        imageOffsetX: 0,
        // Fine-tune vertical sprite/hitbox shift
        imageOffsetY: 0,
        // Upward velocity applied on jump (pixels per second)
        jumpStrength: 680,
        // Downward pull of gravity (pixels per second squared)
        gravity: 1950,
        // Shrinks left/right collision edges for fairer gameplay
        hitboxPaddingX: 10,
        // Shrinks top/bottom collision edges for fairer gameplay
        hitboxPaddingY: 6
    },

    // C. OBSTACLE 1 (Wide Road Barrier)
    obstacle1: {
        // Maximum displayed width in pixels
        maxWidth: 74,
        // Maximum displayed height in pixels
        maxHeight: 54,
        // Fine-tune horizontal sprite/hitbox shift
        imageOffsetX: 0,
        // Fine-tune vertical sprite/hitbox shift
        imageOffsetY: 0,
        // Vertical adjustment relative to the ground line
        groundOffset: 0,
        // Shrinks left/right collision edges
        hitboxPaddingX: 6,
        // Shrinks top/bottom collision edges
        hitboxPaddingY: 4
    },

    // D. OBSTACLE 2 (Street Cones)
    obstacle2: {
        // Maximum displayed width in pixels
        maxWidth: 64,
        // Maximum displayed height in pixels
        maxHeight: 46,
        // Fine-tune horizontal sprite/hitbox shift
        imageOffsetX: 0,
        // Fine-tune vertical sprite/hitbox shift
        imageOffsetY: 0,
        // Vertical adjustment relative to the ground line
        groundOffset: 0,
        // Shrinks left/right collision edges
        hitboxPaddingX: 8,
        // Shrinks top/bottom collision edges
        hitboxPaddingY: 4
    },

    // E. BACKGROUND
    background: {
        // Horizontal starting offset for background rendering
        offsetX: 0,
        // Vertical offset for background alignment
        offsetY: 0,
        // Multiplier applied on top of cover-fit scaling
        scale: 1.0,
        // Parallax scroll speed relative to gameplay speed (0.25 = distant city)
        scrollSpeed: 0.25,
        // Solid base fill color behind the city scene
        fallbackColor: "#141a17",
        // Vertical anchor alignment ("top", "center", or "bottom")
        alignment: "bottom"
    },

    // F. DOODAD 1 (Distant Mind-Meld Swirl Graphics)
    doodad1: {
        // Initial top-left X coordinate
        x: 90,
        // Top-left Y coordinate in the upper sky
        y: 48,
        // Maximum displayed width in pixels
        maxWidth: 68,
        // Maximum displayed height in pixels
        maxHeight: 68,
        // Fine-tune horizontal offset
        imageOffsetX: 0,
        // Fine-tune vertical offset
        imageOffsetY: 0,
        // Repeat across the sky
        repeat: true,
        // Horizontal gap between repeated instances in pixels
        spacing: 260,
        // Parallax speed multiplier (slower distant layer)
        scrollSpeed: 0.35
    },

    // G. DOODAD 2 (Midground Mushroom Silhouette Graphics)
    doodad2: {
        // Initial top-left X coordinate
        x: 220,
        // Top-left Y coordinate above the street skyline
        y: 132,
        // Maximum displayed width in pixels
        maxWidth: 58,
        // Maximum displayed height in pixels
        maxHeight: 64,
        // Fine-tune horizontal offset
        imageOffsetX: 0,
        // Fine-tune vertical offset
        imageOffsetY: -50,
        // Repeat across the midground
        repeat: true,
        // Horizontal gap between repeated instances in pixels
        spacing: 340,
        // Parallax speed multiplier (faster closer layer)
        scrollSpeed: 0.55
    },

    // H. GAMEPLAY
    gameplay: {
        // Initial horizontal scroll speed in pixels per second
        startingSpeed: 360,
        // Maximum horizontal scroll speed cap in pixels per second
        maxSpeed: 840,
        // Speed gained per second of survival
        difficultyIncrease: 11,
        // Minimum horizontal distance between spawned obstacles
        minObstacleSpacing: 320,
        // Maximum horizontal distance between spawned obstacles
        maxObstacleSpacing: 640
    },

    // I. DEBUG — HITBOX VISUALIZATION
    debug: {
        // Set to true to display actual collision rectangles
        showHitboxes: false,
        // Outline color for the runner hitbox
        runnerHitboxColor: "#00FF00",
        // Outline color for obstacle hitboxes
        obstacleHitboxColor: "#FF0000",
        // Stroke thickness in pixels
        hitboxLineWidth: 2
    }
};

/* ============================================
   END OF CUSTOMIZATION AND ADJUSTMENT
   GAME LOGIC BELOW
   ============================================ */

type AssetKey = keyof AssetsConfig;
type ObstacleKind = "obstacle1" | "obstacle2";
type GameState = "ready" | "playing" | "gameover";

interface LoadedAsset {
    image: HTMLImageElement;
    loaded: boolean;
    width: number;
    height: number;
}

interface Dimensions {
    width: number;
    height: number;
}

interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}

interface RunnerState {
    x: number;
    y: number;
    velocityY: number;
    isGrounded: boolean;
    animTime: number;
}

interface ActiveObstacle {
    kind: ObstacleKind;
    x: number;
}

// ============================================
// DOM ELEMENT REFERENCES (EXACT HTML IDS)
// ============================================

const canvas = document.getElementById("gameCanvas") as HTMLCanvasElement;
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;

const scoreDisplay = document.getElementById("scoreDisplay") as HTMLElement;
const highScoreDisplay = document.getElementById("highScoreDisplay") as HTMLElement;
const gameOverlay = document.getElementById("gameOverlay") as HTMLElement;
const overlayTitle = document.getElementById("overlayTitle") as HTMLElement;
const overlayMessage = document.getElementById("overlayMessage") as HTMLElement;
const startButton = document.getElementById("startButton") as HTMLButtonElement;
const assetStatus = document.getElementById("assetStatus") as HTMLElement;

// Preserve static text defined in index.html
const INITIAL_TITLE: string = overlayTitle.textContent ?? "";
const INITIAL_MESSAGE: string = overlayMessage.textContent ?? "";
const GAMEOVER_TITLE: string = overlayTitle.dataset.gameoverTitle ?? "Game Over";
const GAMEOVER_MESSAGE: string = overlayMessage.dataset.gameoverMessage ?? "Try again!";
const START_BUTTON_TEXT: string = startButton.dataset.startText ?? "Start";
const RESTART_BUTTON_TEXT: string = startButton.dataset.restartText ?? "Restart";

// Logical Canvas & Ground Coordinates
const CANVAS_WIDTH: number = 960;
const CANVAS_HEIGHT: number = 450;
const GROUND_HEIGHT: number = 70;
const GROUND_Y: number = CANVAS_HEIGHT - GROUND_HEIGHT;
const STORAGE_KEY: string = "diMeAdikHighScore";

// Default Fallback Aspect Ratios
const FALLBACK_RATIOS: Record<AssetKey, Dimensions> = {
    runner: { width: 56, height: 84 },
    obstacle1: { width: 74, height: 54 },
    obstacle2: { width: 64, height: 46 },
    background: { width: 960, height: 450 },
    doodad1: { width: 68, height: 68 },
    doodad2: { width: 58, height: 64 }
};

// ============================================
// ASSET LOADING & RESIZING UTILITIES
// ============================================

const assets: Record<AssetKey, LoadedAsset> = {
    runner: { image: new Image(), loaded: false, ...FALLBACK_RATIOS.runner },
    obstacle1: { image: new Image(), loaded: false, ...FALLBACK_RATIOS.obstacle1 },
    obstacle2: { image: new Image(), loaded: false, ...FALLBACK_RATIOS.obstacle2 },
    background: { image: new Image(), loaded: false, ...FALLBACK_RATIOS.background },
    doodad1: { image: new Image(), loaded: false, ...FALLBACK_RATIOS.doodad1 },
    doodad2: { image: new Image(), loaded: false, ...FALLBACK_RATIOS.doodad2 }
};
function loadAllAssets(): void {
    const keys = Object.keys(CONFIG.assets) as AssetKey[];
    let settledCount = 0;
    let loadedCount = 0;
    assetStatus.textContent = "Loading graphics...";
    keys.forEach((key) => {
        const src = CONFIG.assets[key];
        if (!src || src.trim() === "") {
            settledCount++;
            updateAssetStatus(settledCount, keys.length, loadedCount);
            return;
        }
        const img = assets[key].image;
        img.onload = () => {
            assets[key].loaded = true;
            assets[key].width = img.naturalWidth || FALLBACK_RATIOS[key].width;
            assets[key].height = img.naturalHeight || FALLBACK_RATIOS[key].height;
            loadedCount++;
            settledCount++;
            updateAssetStatus(settledCount, keys.length, loadedCount);
            if (gameState === "ready") render();
        };
        img.onerror = () => {
            assets[key].loaded = false;
            settledCount++;
            updateAssetStatus(settledCount, keys.length, loadedCount);
            if (gameState === "ready") render();
        };
        img.src = src;
    });
}
function updateAssetStatus(settled: number, total: number, loaded: number): void {
    if (settled < total) {
        assetStatus.textContent = "Checking sprites (" + settled + "/" + total + ")...";
    } else if (loaded === 0) {
        assetStatus.textContent = "Using built-in Canvas graphics.";
    } else {
        assetStatus.textContent = "Loaded " + loaded + "/" + total + " custom sprites.";
    }
}
function getFittedDimensions(
    naturalWidth: number,
    naturalHeight: number,
    maxWidth: number,
    maxHeight: number
): Dimensions {
    const safeW = naturalWidth > 0 ? naturalWidth : maxWidth;
    const safeH = naturalHeight > 0 ? naturalHeight : maxHeight;
    const scale = Math.min(maxWidth / safeW, maxHeight / safeH);
    return {
        width: safeW * scale,
        height: safeH * scale
    };
}
function getAssetDisplayDimensions(
    key: AssetKey,
    maxWidth: number,
    maxHeight: number
): Dimensions {
    const asset = assets[key];
    const sourceW = asset.loaded ? asset.width : FALLBACK_RATIOS[key].width;
    const sourceH = asset.loaded ? asset.height : FALLBACK_RATIOS[key].height;
    return getFittedDimensions(sourceW, sourceH, maxWidth, maxHeight);
}
// ============================================
// ANCHOR & COLLISION RECTANGLE CALCULATIONS
// ============================================
function getRunnerDisplayRect(): Rect {
    const dims = getAssetDisplayDimensions(
        "runner",
        CONFIG.runner.maxWidth,
        CONFIG.runner.maxHeight
    );
// Bottom-center anchor
    const drawX = runner.x - dims.width / 2 + CONFIG.runner.imageOffsetX;
    const drawY = runner.y - dims.height + CONFIG.runner.imageOffsetY;
    return {
        x: drawX,
        y: drawY,
        width: dims.width,
        height: dims.height
    };
}
function getRunnerHitbox(): Rect {
    const rect = getRunnerDisplayRect();
    const padX = Math.min(CONFIG.runner.hitboxPaddingX, rect.width * 0.4);
    const padY = Math.min(CONFIG.runner.hitboxPaddingY, rect.height * 0.4);
    return {
        x: rect.x + padX,
        y: rect.y + padY,
        width: Math.max(4, rect.width - padX * 2),
        height: Math.max(4, rect.height - padY * 2)
    };
}
function getObstacleDisplayRect(obstacle: ActiveObstacle): Rect {
    const cfg = CONFIG[obstacle.kind];
    const dims = getAssetDisplayDimensions(
        obstacle.kind,
        cfg.maxWidth,
        cfg.maxHeight
    );
// Bottom-center anchor aligned to ground + groundOffset
    const bottomY = GROUND_Y + cfg.groundOffset;
    const drawX = obstacle.x - dims.width / 2 + cfg.imageOffsetX;
    const drawY = bottomY - dims.height + cfg.imageOffsetY;
    return {
        x: drawX,
        y: drawY,
        width: dims.width,
        height: dims.height
    };
}
function getObstacleHitbox(obstacle: ActiveObstacle): Rect {
    const cfg = CONFIG[obstacle.kind];
    const rect = getObstacleDisplayRect(obstacle);
    const padX = Math.min(cfg.hitboxPaddingX, rect.width * 0.4);
    const padY = Math.min(cfg.hitboxPaddingY, rect.height * 0.4);
    return {
        x: rect.x + padX,
        y: rect.y + padY,
        width: Math.max(4, rect.width - padX * 2),
        height: Math.max(4, rect.height - padY * 2)
    };
}
function rectsOverlap(a: Rect, b: Rect): boolean {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}
// ============================================
// SAFE LOCAL STORAGE HELPERS
// ============================================
function loadHighScore(): number {
    try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        const parsed = saved ? Number(saved) : 0;
        return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
        return 0;
    }
}
function saveHighScore(value: number): void {
    try {
        window.localStorage.setItem(STORAGE_KEY, Math.floor(value).toString());
    } catch {
// Ignore storage errors in restricted browser contexts
    }
}
// ============================================
// GAME STATE & LIFECYCLE
// ============================================
let gameState: GameState = "ready";
let currentScore: number = 0;
let highScore: number = loadHighScore();
let gameSpeed: number = CONFIG.gameplay.startingSpeed;
let nextSpawnGap: number = 420;
let distanceSinceLastSpawn: number = 0;
let backgroundScrollX: number = 0;
let doodad1ScrollX: number = 0;
let doodad2ScrollX: number = 0;
let groundScrollX: number = 0;
let activeObstacles: ActiveObstacle[] = [];
let animationFrameId: number | null = null;
let lastFrameTime: number = 0;
const runner: RunnerState = {
    x: CONFIG.runner.x,
    y: GROUND_Y + CONFIG.runner.yOffset,
    velocityY: 0,
    isGrounded: true,
    animTime: 0
};
highScoreDisplay.textContent = Math.floor(highScore).toString();
function resetGame(): void {
    currentScore = 0;
    gameSpeed = CONFIG.gameplay.startingSpeed;
    activeObstacles = [];
    distanceSinceLastSpawn = 0;
    nextSpawnGap = getRandomSpacing();
    runner.x = CONFIG.runner.x;
    runner.y = GROUND_Y + CONFIG.runner.yOffset;
    runner.velocityY = 0;
    runner.isGrounded = true;
    runner.animTime = 0;
    scoreDisplay.textContent = "0";
}
function startGame(): void {
    resetGame();
    gameState = "playing";
    gameOverlay.classList.add("hidden");
    if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
    lastFrameTime = performance.now();
    animationFrameId = requestAnimationFrame(gameLoop);
}
function endGame(): void {
    gameState = "gameover";

    const finalWholeScore = Math.floor(currentScore);
    if (finalWholeScore > highScore) {
        highScore = finalWholeScore;
        saveHighScore(highScore);
        highScoreDisplay.textContent = highScore.toString();
    }

    overlayTitle.textContent = GAMEOVER_TITLE;
    overlayMessage.textContent = GAMEOVER_MESSAGE + " Score: " + finalWholeScore;
    startButton.textContent = RESTART_BUTTON_TEXT;
    gameOverlay.classList.remove("hidden");
}

function triggerJump(): void {
    if (gameState !== "playing") return;
    if (!runner.isGrounded) return;
    runner.velocityY = -CONFIG.runner.jumpStrength;
    runner.isGrounded = false;
}
function getRandomSpacing(): number {
    const min = CONFIG.gameplay.minObstacleSpacing;
    const max = Math.max(min, CONFIG.gameplay.maxObstacleSpacing);
    return min + Math.random() * (max - min);
}
function spawnObstacle(): void {
    const kind: ObstacleKind = Math.random() < 0.5 ? "obstacle1" : "obstacle2";
    const cfg = CONFIG[kind];
    const dims = getAssetDisplayDimensions(kind, cfg.maxWidth, cfg.maxHeight);
    activeObstacles.push({
        kind,
        x: CANVAS_WIDTH + dims.width / 2 + 10
    });
}
// ============================================
// INPUT HANDLING (SINGLE REGISTRATION)
// ============================================
function handleKeyDown(event: KeyboardEvent): void {
    if (event.code === "Space" || event.code === "ArrowUp") {
        event.preventDefault();
        if (gameState === "playing") {
            triggerJump();
        } else if (gameState === "ready" || gameState === "gameover") {
            startGame();
        }
    }
}
function handleCanvasPointerDown(event: PointerEvent): void {
    event.preventDefault();
    if (gameState === "playing") {
        triggerJump();
    }
}
window.addEventListener("keydown", handleKeyDown);
canvas.addEventListener("pointerdown", handleCanvasPointerDown);
startButton.addEventListener("click", startGame);
// ============================================
// UPDATE SIMULATION (DELTA-TIME BASED)
// ============================================
function update(deltaSeconds: number): void {
// Increase difficulty speed gradually up to maxSpeed
    gameSpeed = Math.min(
        CONFIG.gameplay.maxSpeed,
        gameSpeed + CONFIG.gameplay.difficultyIncrease * deltaSeconds
    );
// Update score smoothly using speed
    currentScore += (gameSpeed * deltaSeconds) / 25;
    scoreDisplay.textContent = Math.floor(currentScore).toString();
// Runner vertical physics
    const groundAnchorY = GROUND_Y + CONFIG.runner.yOffset;
    runner.velocityY += CONFIG.runner.gravity * deltaSeconds;
    runner.y += runner.velocityY * deltaSeconds;
    if (runner.y >= groundAnchorY) {
        runner.y = groundAnchorY;
        runner.velocityY = 0;
        runner.isGrounded = true;
    }
    if (runner.isGrounded) {
        runner.animTime += deltaSeconds * (gameSpeed / 360) * 10;
    }
// Update scroll offsets
    const moveDelta = gameSpeed * deltaSeconds;
    backgroundScrollX += moveDelta * CONFIG.background.scrollSpeed;
    doodad1ScrollX += moveDelta * CONFIG.doodad1.scrollSpeed;
    doodad2ScrollX += moveDelta * CONFIG.doodad2.scrollSpeed;
    groundScrollX = (groundScrollX + moveDelta) % 64;
// Obstacle spawning
    distanceSinceLastSpawn += moveDelta;
    if (distanceSinceLastSpawn >= nextSpawnGap) {
        spawnObstacle();
        distanceSinceLastSpawn = 0;
        nextSpawnGap = getRandomSpacing();
    }
// Move obstacles & check collisions
    const runnerBox = getRunnerHitbox();
    for (let i = activeObstacles.length - 1; i >= 0; i--) {
        const obs = activeObstacles[i];
        obs.x -= moveDelta;
        const obsBox = getObstacleHitbox(obs);
        if (rectsOverlap(runnerBox, obsBox)) {
            endGame();
            return;
        }
        const displayRect = getObstacleDisplayRect(obs);
        if (displayRect.x + displayRect.width < -20) {
            activeObstacles.splice(i, 1);
        }
    }
}
// ============================================
// RENDERING FUNCTIONS
// ============================================
function renderBackground(): void {
// Base fallback fill
    ctx.fillStyle = CONFIG.background.fallbackColor;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    const bgAsset = assets.background;
    if (bgAsset.loaded && bgAsset.width > 0 && bgAsset.height > 0) {
// Cover-style scaling without distortion
        const coverScale = Math.max(
            CANVAS_WIDTH / bgAsset.width,
            CANVAS_HEIGHT / bgAsset.height
        ) * CONFIG.background.scale;
        const drawW = bgAsset.width * coverScale;
        const drawH = bgAsset.height * coverScale;
        let drawY = CONFIG.background.offsetY;
        if (CONFIG.background.alignment === "center") {
            drawY += (CANVAS_HEIGHT - drawH) / 2;
        } else if (CONFIG.background.alignment === "bottom") {
            drawY += CANVAS_HEIGHT - drawH;
        }
        const wrapOffset =
            (((backgroundScrollX - CONFIG.background.offsetX) % drawW) + drawW) % drawW;
        let startX = -wrapOffset;
        while (startX < CANVAS_WIDTH) {
            ctx.drawImage(bgAsset.image, startX, drawY, drawW, drawH);
            startX += drawW;
        }
        return;
    }
// Theme Fallback: Regular City Skyline at Dusk with Rasta Sky Accents
    const tileWidth = 960 * CONFIG.background.scale;
    const wrapOffset =
        (((backgroundScrollX - CONFIG.background.offsetX) % tileWidth) + tileWidth) %
        tileWidth;
    let startX = -wrapOffset;
    while (startX < CANVAS_WIDTH) {
        drawCityBackgroundTile(startX, CONFIG.background.offsetY, tileWidth);
        startX += tileWidth;
    }
}
function drawCityBackgroundTile(x: number, yOffset: number, tileWidth: number): void {
    const scale = tileWidth / 960;
    ctx.save();
    ctx.translate(x, yOffset);
    ctx.scale(scale, 1);
// Horizon Rasta bands (subtle flat sky layers)
    ctx.fillStyle = "#18221e";
    ctx.fillRect(0, 0, 960, 210);
    ctx.fillStyle = "#262218";
    ctx.fillRect(0, 210, 960, 100);
    ctx.fillStyle = "#2b1c1a";
    ctx.fillRect(0, 310, 960, GROUND_Y - 310);
// Distant Sun / Moon Circle
    ctx.fillStyle = "#fdd835";
    ctx.beginPath();
    ctx.arc(780, 82, 26, 0, Math.PI * 2);
    ctx.fill();
// City Buildings Row (connects seamlessly across tile boundary)
    const cityBlocks = [
        { bx: 0, bw: 110, bh: 175, color: "#1d2724" },
        { bx: 110, bw: 130, bh: 230, color: "#232f2b" },
        { bx: 240, bw: 105, bh: 150, color: "#1a2220" },
        { bx: 345, bw: 150, bh: 255, color: "#26332f" },
        { bx: 495, bw: 120, bh: 190, color: "#1d2724" },
        { bx: 615, bw: 140, bh: 220, color: "#232f2b" },
        { bx: 755, bw: 110, bh: 165, color: "#1a2220" },
        { bx: 865, bw: 95, bh: 205, color: "#26332f" }
    ];
    cityBlocks.forEach((b) => {
        const topY = GROUND_Y - b.bh;
        ctx.fillStyle = b.color;
        ctx.fillRect(b.bx, topY, b.bw, b.bh);
// Simple flat windows
        ctx.fillStyle = "#fdd835";
        for (let wy = topY + 18; wy < GROUND_Y - 24; wy += 28) {
            for (let wx = b.bx + 14; wx < b.bx + b.bw - 20; wx += 26) {
                ctx.fillRect(wx, wy, 10, 14);
            }
        }
    });
    ctx.restore();
}
function renderDoodadLayer(
    key: "doodad1" | "doodad2",
    cfg: DoodadConfig,
    scrollDistance: number
): void {
    const dims = getAssetDisplayDimensions(key, cfg.maxWidth, cfg.maxHeight);
    const baseY = cfg.y + cfg.imageOffsetY;
    const baseX = cfg.x + cfg.imageOffsetX;
    if (!cfg.repeat) {
        const drawX = baseX - scrollDistance;
        if (drawX + dims.width >= 0 && drawX <= CANVAS_WIDTH) {
            drawSingleDoodad(key, drawX, baseY, dims.width, dims.height);
        }
        return;
    }
    const step = Math.max(1, dims.width + cfg.spacing);
    const offset = (((scrollDistance - baseX) % step) + step) % step;
    let drawX = -offset;
    while (drawX < CANVAS_WIDTH) {
        drawSingleDoodad(key, drawX, baseY, dims.width, dims.height);
        drawX += step;
    }
}
function drawSingleDoodad(
    key: "doodad1" | "doodad2",
    x: number,
    y: number,
    width: number,
    height: number
): void {
    const asset = assets[key];
    if (asset.loaded) {
        ctx.drawImage(asset.image, x, y, width, height);
        return;
    }
    ctx.save();
    ctx.translate(x, y);
    const cx = width / 2;
    const cy = height / 2;
    const r = Math.min(width, height) / 2;

    if (key === "doodad1") {
        // Fallback Doodad 1: Ayahuasca Mind-Meld Concentric Rasta Rings
        ctx.strokeStyle = "#43a047";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 1.6);
        ctx.stroke();

        ctx.strokeStyle = "#fdd835";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.62, Math.PI * 0.4, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "#e53935";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.36, 0, Math.PI * 1.5);
        ctx.stroke();

        ctx.fillStyle = "#fdd835";
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.14, 0, Math.PI * 2);
        ctx.fill();
    } else {
        // Fallback Doodad 2: Psychedelic Wavy/Melting Mushroom Silhouette
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#43a047";

        // 1. Sinuous, groovy S-curve stem
        ctx.fillStyle = "#101614";
        ctx.beginPath();
        ctx.moveTo(cx - width * 0.08, cy);
        ctx.bezierCurveTo(
            cx - width * 0.25, cy + height * 0.18,
            cx + width * 0.15, cy + height * 0.32,
            cx - width * 0.16, height * 0.94
        );
        ctx.lineTo(cx + width * 0.12, height * 0.94);
        ctx.bezierCurveTo(
            cx + width * 0.32, cy + height * 0.32,
            cx - width * 0.05, cy + height * 0.18,
            cx + width * 0.08, cy
        );
        ctx.closePath();
        ctx.fill();

        // Stem neon red edge
        ctx.strokeStyle = "#e53935";
        ctx.lineWidth = 2;
        ctx.stroke();

        // 2. Wavy, flared psychedelic cap with dripping/melting underside
        ctx.beginPath();
        // Left upturned wing
        ctx.moveTo(width * 0.06, cy + height * 0.04);
        // Wavy dome with a distinct psychedelic nipple/umbo peak at the top
        ctx.bezierCurveTo(
            width * 0.15, height * 0.38,
            width * 0.38, height * 0.22,
            cx, height * 0.05
        );
        ctx.bezierCurveTo(
            width * 0.62, height * 0.22,
            width * 0.85, height * 0.38,
            width * 0.94, cy + height * 0.04
        );
        // Drippy, undulating gills/underside
        ctx.bezierCurveTo(
            width * 0.80, cy + height * 0.16,
            width * 0.72, cy - height * 0.03,
            width * 0.60, cy + height * 0.12
        );
        ctx.bezierCurveTo(
            cx, cy - height * 0.02,
            width * 0.40, cy + height * 0.12,
            width * 0.28, cy - height * 0.03
        );
        ctx.bezierCurveTo(
            width * 0.20, cy + height * 0.16,
            width * 0.12, cy + height * 0.08,
            width * 0.06, cy + height * 0.04
        );
        ctx.closePath();
        ctx.fill();

        // Vibrant Rasta neon green cap outline
        ctx.strokeStyle = "#435da0";// ctx.strokeStyle = "#43a047";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // 3. Trippy inner wave & glowing spots
        ctx.shadowBlur = 0; // Reset shadow for crisp inner details
        ctx.strokeStyle = "#e935fd";// ctx.strokeStyle = "#fdd835";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(width * 0.24, cy - height * 0.08);
        ctx.quadraticCurveTo(cx, cy - height * 0.22, width * 0.76, cy - height * 0.08);
        ctx.stroke();

        // Floating psychedelic spots on the cap
        ctx.fillStyle = "#fdd835";
        ctx.beginPath();
        ctx.arc(cx - width * 0.14, cy - height * 0.16, r * 0.05, 0, Math.PI * 2);
        ctx.arc(cx + width * 0.15, cy - height * 0.14, r * 0.04, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#e53935";
        ctx.beginPath();
        ctx.arc(cx, cy - height * 0.27, r * 0.045, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

// function drawSingleDoodad(
//     key: "doodad1" | "doodad2",
//     x: number,
//     y: number,
//     width: number,
//     height: number
// ): void {
//     const asset = assets[key];
//     if (asset.loaded) {
//         ctx.drawImage(asset.image, x, y, width, height);
//         return;
//     }
//     ctx.save();
//     ctx.translate(x, y);
//     const cx = width / 2;
//     const cy = height / 2;
//     const r = Math.min(width, height) / 2;
//     if (key === "doodad1") {
// // Fallback Doodad 1: Ayahuasca Mind-Meld Concentric Rasta Rings
//         ctx.strokeStyle = "#43a047";
//         ctx.lineWidth = 4;
//         ctx.beginPath();
//         ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 1.6);
//         ctx.stroke();
//         ctx.strokeStyle = "#fdd835";
//         ctx.lineWidth = 3.5;
//         ctx.beginPath();
//         ctx.arc(cx, cy, r * 0.62, Math.PI * 0.4, Math.PI * 2);
//         ctx.stroke();
//         ctx.strokeStyle = "#e53935";
//         ctx.lineWidth = 3;
//         ctx.beginPath();
//         ctx.arc(cx, cy, r * 0.36, 0, Math.PI * 1.5);
//         ctx.stroke();
//         ctx.fillStyle = "#fdd835";
//         ctx.beginPath();
//         ctx.arc(cx, cy, r * 0.14, 0, Math.PI * 2);
//         ctx.fill();
//     } else {
// // Fallback Doodad 2: Stylized Mushroom Mind-Meld Silhouette
// // Stem silhouette
//         ctx.fillStyle = "#101614";
//         ctx.beginPath();
//         ctx.moveTo(cx - width * 0.11, cy);
//         ctx.lineTo(cx - width * 0.14, height * 0.94);
//         ctx.lineTo(cx + width * 0.14, height * 0.94);
//         ctx.lineTo(cx + width * 0.11, cy);
//         ctx.closePath();
//         ctx.fill();
// // Bell cap silhouette
//         ctx.beginPath();
//         ctx.moveTo(width * 0.1, cy + height * 0.05);
//         ctx.quadraticCurveTo(width * 0.14, height * 0.12, cx, height * 0.06);
//         ctx.quadraticCurveTo(width * 0.86, height * 0.12, width * 0.9, cy + height * 0.05);
//         ctx.closePath();
//         ctx.fill();
// // Rasta neon outline around silhouette
//         ctx.strokeStyle = "#43a047";
//         ctx.lineWidth = 2.5;
//         ctx.stroke();
//         ctx.strokeStyle = "#fdd835";
//         ctx.lineWidth = 1.5;
//         ctx.beginPath();
//         ctx.moveTo(width * 0.2, cy + height * 0.02);
//         ctx.lineTo(width * 0.8, cy + height * 0.02);
//         ctx.stroke();
//     }
//     ctx.restore();
// }
function renderGround(): void {
// Street asphalt
    ctx.fillStyle = "#202422";
    ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, GROUND_HEIGHT);
// Rasta curb stripes (Red, Yellow, Green)
    ctx.fillStyle = "#e53935";
    ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 4);
    ctx.fillStyle = "#fdd835";
    ctx.fillRect(0, GROUND_Y + 4, CANVAS_WIDTH, 4);
    ctx.fillStyle = "#43a047";
    ctx.fillRect(0, GROUND_Y + 8, CANVAS_WIDTH, 4);
// Scrolling road dashes
    ctx.fillStyle = "#fdd835";
    for (let x = -groundScrollX; x < CANVAS_WIDTH; x += 64) {
        ctx.fillRect(x, GROUND_Y + 34, 34, 5);
    }
}
function renderRunner(): void {
    const rect = getRunnerDisplayRect();
    const asset = assets.runner;
    if (asset.loaded) {
        ctx.drawImage(asset.image, rect.x, rect.y, rect.width, rect.height);
        return;
    }
// Fallback Runner: Rhastaman Character
    ctx.save();
    ctx.translate(rect.x, rect.y);
    const w = rect.width;
    const h = rect.height;
    const stride = runner.isGrounded ? Math.sin(runner.animTime) * (w * 0.18) : w * 0.15;
// Dreadlocks behind head
    ctx.fillStyle = "#1b1410";
    ctx.fillRect(w * 0.14, h * 0.14, w * 0.24, h * 0.28);
// Legs
    ctx.fillStyle = "#1d3557";
    ctx.fillRect(w * 0.34 - stride, h * 0.62, w * 0.14, h * 0.36);
    ctx.fillRect(w * 0.5 + stride, h * 0.62, w * 0.14, h * 0.36);
// Shoes
    ctx.fillStyle = "#111111";
    ctx.fillRect(w * 0.32 - stride, h * 0.93, w * 0.2, h * 0.07);
    ctx.fillRect(w * 0.48 + stride, h * 0.93, w * 0.2, h * 0.07);
// Torso (Rasta Red, Yellow, Green stripes)
    ctx.fillStyle = "#43a047";
    ctx.fillRect(w * 0.3, h * 0.32, w * 0.38, h * 0.11);
    ctx.fillStyle = "#fdd835";
    ctx.fillRect(w * 0.3, h * 0.43, w * 0.38, h * 0.1);
    ctx.fillStyle = "#e53935";
    ctx.fillRect(w * 0.3, h * 0.53, w * 0.38, h * 0.11);
// Head
    ctx.fillStyle = "#6d4c3d";
    ctx.beginPath();
    ctx.arc(w * 0.52, h * 0.2, w * 0.2, 0, Math.PI * 2);
    ctx.fill();
// Eye
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(w * 0.58, h * 0.17, w * 0.07, h * 0.04);
// Rasta Tam Hat
    ctx.fillStyle = "#e53935";
    ctx.beginPath();
    ctx.arc(w * 0.46, h * 0.13, w * 0.24, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#fdd835";
    ctx.fillRect(w * 0.24, h * 0.11, w * 0.46, h * 0.03);
    ctx.fillStyle = "#43a047";
    ctx.fillRect(w * 0.24, h * 0.14, w * 0.46, h * 0.03);
// Arm
    ctx.fillStyle = "#6d4c3d";
    ctx.fillRect(w * 0.44 - stride * 0.6, h * 0.36, w * 0.13, h * 0.22);
    ctx.restore();
}
function renderObstacles(): void {
    activeObstacles.forEach((obs) => {
        const rect = getObstacleDisplayRect(obs);
        const asset = assets[obs.kind];
        if (asset.loaded) {
            ctx.drawImage(asset.image, rect.x, rect.y, rect.width, rect.height);
            return;
        }
        ctx.save();
        ctx.translate(rect.x, rect.y);
        const w = rect.width;
        const h = rect.height;
        if (obs.kind === "obstacle1") {
// Fallback Obstacle 1: Police Barricade
// Metal support legs
            ctx.fillStyle = "#90a4ae";
            ctx.fillRect(w * 0.12, h * 0.22, w * 0.09, h * 0.78);
            ctx.fillRect(w * 0.79, h * 0.22, w * 0.09, h * 0.78);
// Horizontal blue barrier board
            ctx.fillStyle = "#1565c0";
            ctx.fillRect(0, h * 0.18, w, h * 0.38);
// White reflective stripes
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(w * 0.14, h * 0.18, w * 0.16, h * 0.38);
            ctx.fillRect(w * 0.44, h * 0.18, w * 0.16, h * 0.38);
            ctx.fillRect(w * 0.74, h * 0.18, w * 0.14, h * 0.38);
// Top beacon light
            ctx.fillStyle = "#e53935";
            ctx.beginPath();
            ctx.arc(w * 0.5, h * 0.11, Math.min(w, h) * 0.11, 0, Math.PI * 2);
            ctx.fill();
        } else {
// Fallback Obstacle 2: Pair of Orange Traffic Cones
            drawTrafficCone(0, 0, w * 0.46, h);
            drawTrafficCone(w * 0.54, 0, w * 0.46, h);
        }
        ctx.restore();
    });
}
function drawTrafficCone(x: number, y: number, w: number, h: number): void {
// Cone body
    ctx.fillStyle = "#ff6d00";
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y);
    ctx.lineTo(x + w * 0.88, y + h * 0.88);
    ctx.lineTo(x + w * 0.12, y + h * 0.88);
    ctx.closePath();
    ctx.fill();
// White stripe
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + w * 0.28, y + h * 0.42, w * 0.44, h * 0.16);
// Rubber base
    ctx.fillStyle = "#263238";
    ctx.fillRect(x, y + h * 0.88, w, h * 0.12);
}
function renderHitboxes(): void {
    if (!CONFIG.debug.showHitboxes) return;
    ctx.save();
    ctx.lineWidth = CONFIG.debug.hitboxLineWidth;
// Runner actual collision box
    const runnerBox = getRunnerHitbox();
    ctx.strokeStyle = CONFIG.debug.runnerHitboxColor;
    ctx.strokeRect(runnerBox.x, runnerBox.y, runnerBox.width, runnerBox.height);
// Obstacles actual collision boxes
    ctx.strokeStyle = CONFIG.debug.obstacleHitboxColor;
    activeObstacles.forEach((obs) => {
        const obsBox = getObstacleHitbox(obs);
        ctx.strokeRect(obsBox.x, obsBox.y, obsBox.width, obsBox.height);
    });
    ctx.restore();
}
function render(): void {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    renderBackground();
    renderDoodadLayer("doodad1", CONFIG.doodad1, doodad1ScrollX);
    renderDoodadLayer("doodad2", CONFIG.doodad2, doodad2ScrollX);
    renderGround();
    renderObstacles();
    renderRunner();
    renderHitboxes();
}
// ============================================
// MAIN ANIMATION LOOP & BOOTSTRAP
// ============================================
function gameLoop(timestamp: number): void {
    if (gameState !== "playing") return;
// Clamp delta time to avoid giant jumps if browser tab was inactive
    const rawDelta = (timestamp - lastFrameTime) / 1000;
    const deltaSeconds = Math.min(Math.max(rawDelta, 0), 0.05);
    lastFrameTime = timestamp;
    update(deltaSeconds);
    render();
    if (gameState === "playing") {
        animationFrameId = requestAnimationFrame(gameLoop);
    }
}
// Initialize static overlay labels from HTML attributes
overlayTitle.textContent = INITIAL_TITLE;
overlayMessage.textContent = INITIAL_MESSAGE;
startButton.textContent = START_BUTTON_TEXT;
loadAllAssets();
render();