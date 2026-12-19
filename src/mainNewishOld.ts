// ============================================
// CUSTOMIZATION AND ADJUSTMENT — TYPESCRIPT
// Change the values below to customize
// gameplay physics, speeds, and PNG sprites.
// ============================================

interface AssetPaths {
    runner: string;
    obstacle1: string;
    obstacle2: string;
    background: string;
    doodad1: string;
    doodad2: string;
}

interface GameConfig {
    gravity: number;
    jumpForce: number;
    baseSpeed: number;
    maxSpeed: number;
    speedIncrement: number;
    groundHeight: number;
    minSpawnGap: number;
    maxSpawnGap: number;
    scoreMultiplier: number;
    assets: AssetPaths;
}

const GAME_CONFIG: GameConfig = {
    // Physics & Jumping
    gravity: 0.72,
    jumpForce: -14.5,

    // Speed & Difficulty Progression
    baseSpeed: 6.5,
    maxSpeed: 15,
    speedIncrement: 0.0015,

    // Ground & Spawning
    groundHeight: 70,
    minSpawnGap: 320,
    maxSpawnGap: 620,
    scoreMultiplier: 0.15,

    // Optional PNG Sprite Paths (leave as "" to use built-in Canvas art)
    assets: {
        runner: "",     // e.g., "assets/rhastaman.png"
        obstacle1: "",  // e.g., "assets/barricade.png"
        obstacle2: "",  // e.g., "assets/cones.png"
        background: "", // e.g., "assets/city-bg.png"
        doodad1: "",    // e.g., "assets/ayahuasca.png"
        doodad2: ""     // e.g., "assets/mushrooms.png"
    }
};

// ============================================
// END OF CUSTOMIZATION AND ADJUSTMENT
// GAME ENGINE & CANVAS RENDERING BELOW
// ============================================

type GameState = "START" | "PLAYING" | "GAMEOVER";
type ObstacleType = "barricade" | "cones";
type DoodadType = "ayahuasca" | "mushroom";

interface Player {
    x: number;
    y: number;
    width: number;
    height: number;
    velocityY: number;
    isGrounded: boolean;
    runFrame: number;
}

interface Obstacle {
    type: ObstacleType;
    x: number;
    y: number;
    width: number;
    height: number;
}

interface Doodad {
    type: DoodadType;
    x: number;
    y: number;
    size: number;
    phase: number;
    speedFactor: number;
}

interface Building {
    x: number;
    width: number;
    height: number;
    color: string;
    windows: boolean[][];
}

// DOM Elements (Matching exact IDs from index.html)
const canvas = document.getElementById("gameCanvas") as HTMLCanvasElement;
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;

const scoreDisplay = document.getElementById("scoreDisplay") as HTMLElement;
const highScoreDisplay = document.getElementById("highScoreDisplay") as HTMLElement;
const gameOverlay = document.getElementById("gameOverlay") as HTMLElement;
const overlayTitle = document.getElementById("overlayTitle") as HTMLElement;
const overlayMessage = document.getElementById("overlayMessage") as HTMLElement;
const startButton = document.getElementById("startButton") as HTMLButtonElement;
const assetStatus = document.getElementById("assetStatus") as HTMLElement;

// Store initial HTML text so it remains the single source of truth
const INITIAL_OVERLAY_TITLE: string = overlayTitle.textContent ?? "Di Me Adik";
const INITIAL_OVERLAY_MESSAGE: string = overlayMessage.textContent ?? "";
const GAMEOVER_TITLE: string = overlayTitle.dataset.gameoverTitle ?? "Busted! Game Over";
const GAMEOVER_MESSAGE: string = overlayMessage.dataset.gameoverMessage ?? "You hit an obstacle!";
const START_BTN_TEXT: string = startButton.dataset.startText ?? "Start Run";
const RESTART_BTN_TEXT: string = startButton.dataset.restartText ?? "Run Again";

// Optional Loaded Images
const loadedImages: Partial<Record<keyof AssetPaths, HTMLImageElement>> = {};

// Game State Variables
let gameState: GameState = "START";
let score: number = 0;
let highScore: number = Number(localStorage.getItem("diMeAdikHighScore")) || 0;
let currentSpeed: number = GAME_CONFIG.baseSpeed;
let nextSpawnDistance: number = 400;
let roadOffset: number = 0;
let bgOffset: number = 0;
let frameCount: number = 0;
let animationFrameId: number | null = null;

const groundY: number = canvas.height - GAME_CONFIG.groundHeight;

const player: Player = {
    x: 110,
    y: groundY - 68,
    width: 44,
    height: 68,
    velocityY: 0,
    isGrounded: true,
    runFrame: 0
};

let obstacles: Obstacle[] = [];
let doodads: Doodad[] = [];
let buildings: Building[] = [];

// Initialize High Score Display
highScoreDisplay.textContent = Math.floor(highScore).toString();

// ============================================
// ASSET LOADER (OPTIONAL PNG SUPPORT)
// ============================================

function loadOptionalAssets(): void {
    const entries = Object.entries(GAME_CONFIG.assets) as [keyof AssetPaths, string][];
    const validEntries = entries.filter(([, path]) => path.trim() !== "");

    if (validEntries.length === 0) {
        assetStatus.textContent = "Ready to run!";
        return;
    }

    let loadedCount = 0;
    assetStatus.textContent = `Loading custom sprites (0/${validEntries.length})...`;

    validEntries.forEach(([key, src]) => {
        const img = new Image();
        img.src = src;
        img.onload = () => {
            loadedImages[key] = img;
            loadedCount++;
            assetStatus.textContent =
                loadedCount === validEntries.length
                    ? "Custom sprites loaded!"
                    : `Loading custom sprites (${loadedCount}/${validEntries.length})...`;
        };
        img.onerror = () => {
            loadedCount++;
            assetStatus.textContent = "Some sprites failed to load — using Canvas art.";
        };
    });
}

// ============================================
// CITY SKYLINE & MIND-MELD DOODADS SETUP
// ============================================

function initCitySkyline(): void {
    buildings = [];
    let currentX = 0;
    const buildingColors = ["#1c2321", "#232b28", "#181e1c", "#2a3330"];

    while (currentX < canvas.width + 200) {
        const width = 70 + Math.floor(Math.random() * 65);
        const height = 110 + Math.floor(Math.random() * 140);
        const rows = Math.floor((height - 25) / 22);
        const cols = Math.floor((width - 20) / 18);
        const windows: boolean[][] = [];

        for (let r = 0; r < rows; r++) {
            const rowArr: boolean[] = [];
            for (let c = 0; c < cols; c++) {
                rowArr.push(Math.random() > 0.45);
            }
            windows.push(rowArr);
        }

        buildings.push({
            x: currentX,
            width,
            height,
            color: buildingColors[Math.floor(Math.random() * buildingColors.length)],
            windows
        });

        currentX += width + 8;
    }
}

function initDoodads(): void {
    doodads = [];
    for (let i = 0; i < 6; i++) {
        doodads.push({
            type: i % 2 === 0 ? "ayahuasca" : "mushroom",
            x: 140 + i * 175,
            y: 65 + (i % 3) * 48,
            size: 26 + (i % 2) * 8,
            phase: i * 1.1,
            speedFactor: 0.35 + (i % 2) * 0.15
        });
    }
}

// ============================================
// GAME LIFECYCLE & CONTROLS
// ============================================

function resetGame(): void {
    score = 0;
    currentSpeed = GAME_CONFIG.baseSpeed;
    nextSpawnDistance = 420;
    obstacles = [];

    player.y = groundY - player.height;
    player.velocityY = 0;
    player.isGrounded = true;
    player.runFrame = 0;

    scoreDisplay.textContent = "0";
    initCitySkyline();
    initDoodads();
}

function startGame(): void {
    resetGame();
    gameState = "PLAYING";
    gameOverlay.classList.add("hidden");

    if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
    }
    gameLoop();
}

function triggerGameOver(): void {
    gameState = "GAMEOVER";

    const finalScore = Math.floor(score);
    if (finalScore > highScore) {
        highScore = finalScore;
        localStorage.setItem("diMeAdikHighScore", highScore.toString());
        highScoreDisplay.textContent = highScore.toString();
    }

    overlayTitle.textContent = GAMEOVER_TITLE;
    overlayMessage.textContent = `${GAMEOVER_MESSAGE} Final Score: ${finalScore}`;
    startButton.textContent = RESTART_BTN_TEXT;
    gameOverlay.classList.remove("hidden");
}

function jump(): void {
    if (gameState !== "PLAYING") return;

    if (player.isGrounded) {
        player.velocityY = GAME_CONFIG.jumpForce;
        player.isGrounded = false;
    }
}

// Input Listeners
window.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.code === "Space" || event.code === "ArrowUp") {
        event.preventDefault();
        if (gameState === "START" || gameState === "GAMEOVER") {
            startGame();
        } else {
            jump();
        }
    }
});

canvas.addEventListener("pointerdown", (event: PointerEvent) => {
    event.preventDefault();
    if (gameState === "PLAYING") {
        jump();
    }
});

startButton.addEventListener("click", () => {
    startGame();
});

// ============================================
// OBSTACLE SPAWNING & COLLISION
// ============================================

function spawnObstacle(): void {
    const isBarricade = Math.random() > 0.45;

    if (isBarricade) {
        obstacles.push({
            type: "barricade",
            x: canvas.width + 20,
            y: groundY - 46,
            width: 58,
            height: 46
        });
    } else {
        obstacles.push({
            type: "cones",
            x: canvas.width + 20,
            y: groundY - 36,
            width: 52,
            height: 36
        });
    }

    nextSpawnDistance =
        GAME_CONFIG.minSpawnGap +
        Math.random() * (GAME_CONFIG.maxSpawnGap - GAME_CONFIG.minSpawnGap);
}

function checkCollision(a: Player, b: Obstacle): boolean {
    // Forgiving hitbox padding so near-misses feel fair
    const padX = 8;
    const padY = 6;

    return (
        a.x + padX < b.x + b.width - padX &&
        a.x + a.width - padX > b.x + padX &&
        a.y + padY < b.y + b.height - padY &&
        a.y + a.height - padY > b.y + padY
    );
}

// ============================================
// UPDATE LOOP
// ============================================

function update(): void {
    frameCount++;

    // Increase speed gradually
    if (currentSpeed < GAME_CONFIG.maxSpeed) {
        currentSpeed += GAME_CONFIG.speedIncrement;
    }

    // Update Score
    score += currentSpeed * GAME_CONFIG.scoreMultiplier;
    scoreDisplay.textContent = Math.floor(score).toString();

    // Update Player Physics
    player.velocityY += GAME_CONFIG.gravity;
    player.y += player.velocityY;
    if (player.y >= groundY - player.height) {
        player.y = groundY - player.height;
        player.velocityY = 0;
        player.isGrounded = true;
    }
    if (player.isGrounded) {
        player.runFrame += currentSpeed * 0.04;
    }
// Scroll City Buildings
    buildings.forEach((b) => {
        b.x -= currentSpeed * 0.25;
    });
    if (buildings.length > 0 && buildings[0].x + buildings[0].width < -20) {
        const first = buildings.shift();
        const last = buildings[buildings.length - 1];
        if (first && last) {
            first.x = last.x + last.width + 8;
            buildings.push(first);
        }
    }
// Float & Scroll Mind-Meld Doodads
    doodads.forEach((d) => {
        d.x -= currentSpeed * d.speedFactor;
        d.phase += 0.04;
        if (d.x < -60) {
            d.x = canvas.width + 60;
            d.y = 55 + Math.random() * 120;
        }
    });
// Scroll Street & Background
    roadOffset = (roadOffset + currentSpeed) % 60;
    bgOffset = (bgOffset + currentSpeed * 0.25) % canvas.width;
// Spawn & Move Obstacles
    nextSpawnDistance -= currentSpeed;
    if (nextSpawnDistance <= 0) {
        spawnObstacle();
    }
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obs = obstacles[i];
        obs.x -= currentSpeed;
        if (checkCollision(player, obs)) {
            triggerGameOver();
            return;
        }
        if (obs.x + obs.width < -20) {
            obstacles.splice(i, 1);
        }
    }
}
// ============================================
// CANVAS RENDERING (CUSTOM ART + PNG FALLBACK)
// ============================================
function drawBackground(): void {
    if (loadedImages.background) {
        ctx.drawImage(loadedImages.background, -bgOffset, 0, canvas.width, groundY);
        ctx.drawImage(
            loadedImages.background,
            canvas.width - bgOffset,
            0,
            canvas.width,
            groundY
        );
        return;
    }
// Twilight Rasta-tinted city sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
    skyGrad.addColorStop(0, "#101614");
    skyGrad.addColorStop(0.55, "#1f2b24");
    skyGrad.addColorStop(1, "#332918");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, canvas.width, groundY);
// Subtle Rasta Moon / Aura
    ctx.save();
    ctx.beginPath();
    ctx.arc(820, 80, 34, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(253, 216, 53, 0.18)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(820, 80, 22, 0, Math.PI * 2);
    ctx.fillStyle = "#fdd835";
    ctx.fill();
    ctx.restore();
// City Buildings
    buildings.forEach((b) => {
        const topY = groundY - b.height;
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, topY, b.width, b.height);
// Building Windows
        b.windows.forEach((row, rIdx) => {
            row.forEach((lit, cIdx) => {
                if (!lit) return;
                ctx.fillStyle =
                    (rIdx + cIdx) % 3 === 0
                        ? "rgba(253, 216, 53, 0.45)"
                        : "rgba(255, 255, 255, 0.15)";
                ctx.fillRect(b.x + 10 + cIdx * 18, topY + 14 + rIdx * 22, 10, 12);
            });
        });
    });
}
function drawDoodads(): void {
    doodads.forEach((d) => {
        const floatY = d.y + Math.sin(d.phase) * 8;
        if (d.type === "ayahuasca") {
            if (loadedImages.doodad1) {
                ctx.drawImage(
                    loadedImages.doodad1,
                    d.x - d.size,
                    floatY - d.size,
                    d.size * 2,
                    d.size * 2
                );
                return;
            }
// Ayahuasca Psychedelic Swirl Vine Doodad
            ctx.save();
            ctx.translate(d.x, floatY);
            ctx.rotate(d.phase * 0.5);
            const colors = ["#e53935", "#fdd835", "#43a047"];
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.strokeStyle = colors[i];
                ctx.lineWidth = 2.5;
                ctx.arc(0, 0, d.size * (0.4 + i * 0.25), i * 1.2, i * 1.2 + Math.PI * 1.35);
                ctx.stroke();
            }
// Glowing Eye / Leaf Center
            ctx.fillStyle = "#fdd835";
            ctx.beginPath();
            ctx.arc(0, 0, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        } else {
            if (loadedImages.doodad2) {
                ctx.drawImage(
                    loadedImages.doodad2,
                    d.x - d.size,
                    floatY - d.size,
                    d.size * 2,
                    d.size * 2
                );
                return;
            }
// Trippy Mushroom Mind-Meld Doodad
            ctx.save();
            ctx.translate(d.x, floatY);
            ctx.rotate(Math.sin(d.phase) * 0.15);
// Stem
            ctx.fillStyle = "#f5f5f5";
            ctx.fillRect(-5, 0, 10, 16);
// Cap
            ctx.beginPath();
            ctx.arc(0, 2, 16, Math.PI, 0);
            ctx.fillStyle = "#e53935";
            ctx.fill();
// Glowing Spots
            ctx.fillStyle = "#fdd835";
            ctx.beginPath();
            ctx.arc(-6, -5, 3, 0, Math.PI * 2);
            ctx.arc(5, -6, 3.5, 0, Math.PI * 2);
            ctx.arc(0, -10, 2.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    });
}
function drawGround(): void {
// Asphalt Street
    ctx.fillStyle = "#222524";
    ctx.fillRect(0, groundY, canvas.width, GAME_CONFIG.groundHeight);
// Rasta Curb Stripe (Red, Yellow, Green)
    ctx.fillStyle = "#e53935";
    ctx.fillRect(0, groundY, canvas.width, 4);
    ctx.fillStyle = "#fdd835";
    ctx.fillRect(0, groundY + 4, canvas.width, 4);
    ctx.fillStyle = "#43a047";
    ctx.fillRect(0, groundY + 8, canvas.width, 4);
// Dashed Street Lines
    ctx.fillStyle = "#fdd835";
    for (let x = -roadOffset; x < canvas.width; x += 60) {
        ctx.fillRect(x, groundY + 34, 32, 5);
    }
}
function drawPlayer(): void {
    if (loadedImages.runner) {
        ctx.drawImage(loadedImages.runner, player.x, player.y, player.width, player.height);
        return;
    }
    ctx.save();
    const px = player.x;
    const py = player.y;
    const legSwing = player.isGrounded ? Math.sin(player.runFrame * 2) * 8 : 6;
// Dreadlocks flowing behind
    ctx.strokeStyle = "#1b1410";
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(px + 14, py + 12 + i * 3);
        ctx.quadraticCurveTo(
            px - 6,
            py + 16 + i * 4 + Math.sin(frameCount * 0.2 + i) * 3,
            px - 14,
            py + 24 + i * 4
        );
        ctx.stroke();
    }
// Legs (Running animation)
    ctx.strokeStyle = "#1e3a5f";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
// Back Leg
    ctx.beginPath();
    ctx.moveTo(px + 20, py + 44);
    ctx.lineTo(px + 14 - legSwing, py + 64);
    ctx.stroke();
// Front Leg
    ctx.beginPath();
    ctx.moveTo(px + 24, py + 44);
    ctx.lineTo(px + 28 + legSwing, py + 64);
    ctx.stroke();
// Torso (Rasta Striped Shirt)
    ctx.fillStyle = "#43a047";
    ctx.fillRect(px + 12, py + 22, 20, 8);
    ctx.fillStyle = "#fdd835";
    ctx.fillRect(px + 12, py + 30, 20, 8);
    ctx.fillStyle = "#e53935";
    ctx.fillRect(px + 12, py + 38, 20, 8);
// Head
    ctx.fillStyle = "#6d4c3d";
    ctx.beginPath();
    ctx.arc(px + 23, py + 13, 10, 0, Math.PI * 2);
    ctx.fill();
// Rasta Tam / Beanie Hat
    ctx.beginPath();
    ctx.arc(px + 20, py + 9, 12, Math.PI, 0);
    ctx.fillStyle = "#e53935";
    ctx.fill();
    ctx.fillStyle = "#fdd835";
    ctx.fillRect(px + 9, py + 7, 23, 3);
    ctx.fillStyle = "#43a047";
    ctx.fillRect(px + 9, py + 10, 23, 3);
// Pumping Arm
    ctx.strokeStyle = "#6d4c3d";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(px + 22, py + 26);
    ctx.lineTo(px + 30 - legSwing * 0.6, py + 38);
    ctx.stroke();
    ctx.restore();
}
function drawObstacles(): void {
    obstacles.forEach((obs) => {
        if (obs.type === "barricade") {
            if (loadedImages.obstacle1) {
                ctx.drawImage(loadedImages.obstacle1, obs.x, obs.y, obs.width, obs.height);
                return;
            }
// Police Barricade
            ctx.save();
// Metal Legs
            ctx.fillStyle = "#90a4ae";
            ctx.fillRect(obs.x + 6, obs.y + 10, 5, obs.height - 10);
            ctx.fillRect(obs.x + obs.width - 11, obs.y + 10, 5, obs.height - 10);
// Horizontal Board
            ctx.fillStyle = "#1565c0";
            ctx.fillRect(obs.x, obs.y + 8, obs.width, 18);
// White Caution Stripes
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(obs.x + 8, obs.y + 8, 10, 18);
            ctx.fillRect(obs.x + 28, obs.y + 8, 10, 18);
            ctx.fillRect(obs.x + 46, obs.y + 8, 8, 18);
// Flashing Police Siren Light on Top
            const sirenRed = Math.floor(frameCount / 10) % 2 === 0;
            ctx.fillStyle = sirenRed ? "#ff1744" : "#2979ff";
            ctx.beginPath();
            ctx.arc(obs.x + obs.width / 2, obs.y + 5, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        } else {
            if (loadedImages.obstacle2) {
                ctx.drawImage(loadedImages.obstacle2, obs.x, obs.y, obs.width, obs.height);
                return;
            }
// Pair of Traffic Cones
            const coneOffsets: number[] = [0, 26];
            coneOffsets.forEach((offsetX) => {
                const cx = obs.x + offsetX;
                const cy = obs.y;
                const cw = 26;
                const ch = obs.height;
// Orange Cone Body
                ctx.fillStyle = "#ff6d00";
                ctx.beginPath();
                ctx.moveTo(cx + cw / 2, cy);
                ctx.lineTo(cx + cw - 3, cy + ch - 4);
                ctx.lineTo(cx + 3, cy + ch - 4);
                ctx.closePath();
                ctx.fill();
// Reflective White Stripe
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(cx + 7, cy + 14, cw - 14, 6);
// Dark Base
                ctx.fillStyle = "#263238";
                ctx.fillRect(cx, cy + ch - 4, cw, 4);
            });
        }
    });
}
function render(): void {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackground();
    drawDoodads();
    drawGround();
    drawObstacles();
    drawPlayer();
}
// ============================================
// MAIN ANIMATION LOOP & INITIALIZATION
// ============================================
function gameLoop(): void {
    if (gameState !== "PLAYING") return;
    update();
    render();
    if (gameState === "PLAYING") {
        animationFrameId = requestAnimationFrame(gameLoop);
    }
}
// Initial Setup on Page Load
overlayTitle.textContent = INITIAL_OVERLAY_TITLE;
overlayMessage.textContent = INITIAL_OVERLAY_MESSAGE;
startButton.textContent = START_BTN_TEXT;
loadOptionalAssets();
initCitySkyline();
initDoodads();
render();