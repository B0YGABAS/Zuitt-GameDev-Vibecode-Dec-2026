const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

// Game Constants
const GRAVITY = 1800;      // pixels per second squared
const JUMP_FORCE = -650;   // upward velocity
const GROUND_Y = 350;      // floor height
const GAME_SPEED = 400;    // obstacle speed

// Player State
const player = {
    x: 100,
    y: GROUND_Y - 40,
    width: 40,
    height: 40,
    vy: 0,
    isGrounded: true
};

// Obstacle Management
interface Obstacle {
    x: number;
    y: number;
    width: number;
    height: number;
}

let obstacles: Obstacle[] = [];
let spawnTimer = 0;
let score = 0;
let isGameOver = false;
let lastTime = 0;

// Input Handling
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        if (isGameOver) {
            resetGame();
        } else if (player.isGrounded) {
            player.vy = JUMP_FORCE;
            player.isGrounded = false;
        }
    }
});

function resetGame() {
    obstacles = [];
    score = 0;
    player.y = GROUND_Y - player.height;
    player.vy = 0;
    isGameOver = false;
    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
}

// Axis-Aligned Bounding Box (AABB) Collision
function checkCollision(a: typeof player, b: Obstacle): boolean {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function update(dt: number) {
    // 1. Apply Gravity to Player
    player.vy += GRAVITY * dt;
    player.y += player.vy * dt;

    // Ground Check
    if (player.y + player.height >= GROUND_Y) {
        player.y = GROUND_Y - player.height;
        player.vy = 0;
        player.isGrounded = true;
    }

    // 2. Spawn Obstacles
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
        const height = 30 + Math.random() * 40;
        obstacles.push({
            x: canvas.width,
            y: GROUND_Y - height,
            width: 25,
            height: height
        });
        // Randomize next spawn between 0.8s and 1.8s
        spawnTimer = 0.8 + Math.random();
    }

    // 3. Move Obstacles & Check Collisions
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obs = obstacles[i];
        obs.x -= GAME_SPEED * dt;

        if (checkCollision(player, obs)) {
            isGameOver = true;
        }

        // Remove off-screen obstacles and add score
        if (obs.x + obs.width < 0) {
            obstacles.splice(i, 1);
            score += 10;
        }
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Ground
    ctx.fillStyle = '#333';
    ctx.fillRect(0, GROUND_Y, canvas.width, canvas.height - GROUND_Y);

    // Draw Player
    ctx.fillStyle = '#007acc';
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Draw Obstacles
    ctx.fillStyle = '#e63946';
    for (const obs of obstacles) {
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    }

    // Draw UI
    ctx.fillStyle = '#000';
    ctx.font = '20px sans-serif';
    ctx.fillText(`Score: ${score}`, 20, 30);

    if (isGameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#fff';
        ctx.font = '36px sans-serif';
        ctx.fillText('GAME OVER - Press Space to Restart', 130, 200);
    }
}

function gameLoop(timestamp: number) {
    if (isGameOver) {
        draw();
        return;
    }

    // Calculate delta time in seconds (capped at 0.1s to prevent huge jumps if tab is inactive)
    const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
    lastTime = timestamp;

    update(dt);
    draw();

    requestAnimationFrame(gameLoop);
}

// Start Game
lastTime = performance.now();
requestAnimationFrame(gameLoop);
