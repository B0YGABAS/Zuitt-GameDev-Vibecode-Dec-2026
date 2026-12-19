// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
// src/script.ts
var base = "./";
var CONFIG = {
	assets: {
		runner: `${base}assets/runner.png`,
		obstacle1: `${base}assets/obstacle1.png`,
		obstacle2: `${base}assets/obstacle2.png`,
		background: `${base}assets/background.png`,
		doodad1: `${base}assets/doodad1.png`,
		doodad2: `${base}assets/doodad2.png`
	},
	runner: {
		x: 130,
		yOffset: 0,
		maxWidth: 56,
		maxHeight: 84,
		imageOffsetX: 0,
		imageOffsetY: 0,
		jumpStrength: 680,
		gravity: 1950,
		hitboxPaddingX: 10,
		hitboxPaddingY: 6
	},
	obstacle1: {
		maxWidth: 74,
		maxHeight: 54,
		imageOffsetX: 0,
		imageOffsetY: 0,
		groundOffset: 0,
		hitboxPaddingX: 6,
		hitboxPaddingY: 4
	},
	obstacle2: {
		maxWidth: 64,
		maxHeight: 46,
		imageOffsetX: 0,
		imageOffsetY: 0,
		groundOffset: 0,
		hitboxPaddingX: 8,
		hitboxPaddingY: 4
	},
	background: {
		offsetX: 0,
		offsetY: 0,
		scale: 1,
		scrollSpeed: .25,
		fallbackColor: "#141a17",
		alignment: "bottom"
	},
	doodad1: {
		x: 90,
		y: 48,
		maxWidth: 68,
		maxHeight: 68,
		imageOffsetX: 0,
		imageOffsetY: 0,
		repeat: true,
		spacing: 260,
		scrollSpeed: .35
	},
	doodad2: {
		x: 220,
		y: 132,
		maxWidth: 58,
		maxHeight: 64,
		imageOffsetX: 0,
		imageOffsetY: -50,
		repeat: true,
		spacing: 340,
		scrollSpeed: .55
	},
	gameplay: {
		startingSpeed: 360,
		maxSpeed: 840,
		difficultyIncrease: 11,
		minObstacleSpacing: 320,
		maxObstacleSpacing: 640
	},
	debug: {
		showHitboxes: false,
		runnerHitboxColor: "#00FF00",
		obstacleHitboxColor: "#FF0000",
		hitboxLineWidth: 2
	}
};
var canvas = document.getElementById("gameCanvas");
var ctx = canvas.getContext("2d");
var scoreDisplay = document.getElementById("scoreDisplay");
var highScoreDisplay = document.getElementById("highScoreDisplay");
var gameOverlay = document.getElementById("gameOverlay");
var overlayTitle = document.getElementById("overlayTitle");
var overlayMessage = document.getElementById("overlayMessage");
var startButton = document.getElementById("startButton");
var assetStatus = document.getElementById("assetStatus");
var INITIAL_TITLE = overlayTitle.textContent ?? "";
var INITIAL_MESSAGE = overlayMessage.textContent ?? "";
var GAMEOVER_TITLE = overlayTitle.dataset.gameoverTitle ?? "Game Over";
var GAMEOVER_MESSAGE = overlayMessage.dataset.gameoverMessage ?? "Try again!";
var START_BUTTON_TEXT = startButton.dataset.startText ?? "Start";
var RESTART_BUTTON_TEXT = startButton.dataset.restartText ?? "Restart";
var CANVAS_WIDTH = 960;
var CANVAS_HEIGHT = 450;
var GROUND_HEIGHT = 70;
var GROUND_Y = 380;
var STORAGE_KEY = "diMeAdikHighScore";
var FALLBACK_RATIOS = {
	runner: {
		width: 56,
		height: 84
	},
	obstacle1: {
		width: 74,
		height: 54
	},
	obstacle2: {
		width: 64,
		height: 46
	},
	background: {
		width: 960,
		height: 450
	},
	doodad1: {
		width: 68,
		height: 68
	},
	doodad2: {
		width: 58,
		height: 64
	}
};
var assets = {
	runner: {
		image: new Image(),
		loaded: false,
		...FALLBACK_RATIOS.runner
	},
	obstacle1: {
		image: new Image(),
		loaded: false,
		...FALLBACK_RATIOS.obstacle1
	},
	obstacle2: {
		image: new Image(),
		loaded: false,
		...FALLBACK_RATIOS.obstacle2
	},
	background: {
		image: new Image(),
		loaded: false,
		...FALLBACK_RATIOS.background
	},
	doodad1: {
		image: new Image(),
		loaded: false,
		...FALLBACK_RATIOS.doodad1
	},
	doodad2: {
		image: new Image(),
		loaded: false,
		...FALLBACK_RATIOS.doodad2
	}
};
function loadAllAssets() {
	const keys = Object.keys(CONFIG.assets);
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
function updateAssetStatus(settled, total, loaded) {
	if (settled < total) assetStatus.textContent = "Checking sprites (" + settled + "/" + total + ")...";
	else if (loaded === 0) assetStatus.textContent = "Using built-in Canvas graphics.";
	else assetStatus.textContent = "Loaded " + loaded + "/" + total + " custom sprites.";
}
function getFittedDimensions(naturalWidth, naturalHeight, maxWidth, maxHeight) {
	const safeW = naturalWidth > 0 ? naturalWidth : maxWidth;
	const safeH = naturalHeight > 0 ? naturalHeight : maxHeight;
	const scale = Math.min(maxWidth / safeW, maxHeight / safeH);
	return {
		width: safeW * scale,
		height: safeH * scale
	};
}
function getAssetDisplayDimensions(key, maxWidth, maxHeight) {
	const asset = assets[key];
	return getFittedDimensions(asset.loaded ? asset.width : FALLBACK_RATIOS[key].width, asset.loaded ? asset.height : FALLBACK_RATIOS[key].height, maxWidth, maxHeight);
}
function getRunnerDisplayRect() {
	const dims = getAssetDisplayDimensions("runner", CONFIG.runner.maxWidth, CONFIG.runner.maxHeight);
	return {
		x: runner.x - dims.width / 2 + CONFIG.runner.imageOffsetX,
		y: runner.y - dims.height + CONFIG.runner.imageOffsetY,
		width: dims.width,
		height: dims.height
	};
}
function getRunnerHitbox() {
	const rect = getRunnerDisplayRect();
	const padX = Math.min(CONFIG.runner.hitboxPaddingX, rect.width * .4);
	const padY = Math.min(CONFIG.runner.hitboxPaddingY, rect.height * .4);
	return {
		x: rect.x + padX,
		y: rect.y + padY,
		width: Math.max(4, rect.width - padX * 2),
		height: Math.max(4, rect.height - padY * 2)
	};
}
function getObstacleDisplayRect(obstacle) {
	const cfg = CONFIG[obstacle.kind];
	const dims = getAssetDisplayDimensions(obstacle.kind, cfg.maxWidth, cfg.maxHeight);
	const bottomY = GROUND_Y + cfg.groundOffset;
	return {
		x: obstacle.x - dims.width / 2 + cfg.imageOffsetX,
		y: bottomY - dims.height + cfg.imageOffsetY,
		width: dims.width,
		height: dims.height
	};
}
function getObstacleHitbox(obstacle) {
	const cfg = CONFIG[obstacle.kind];
	const rect = getObstacleDisplayRect(obstacle);
	const padX = Math.min(cfg.hitboxPaddingX, rect.width * .4);
	const padY = Math.min(cfg.hitboxPaddingY, rect.height * .4);
	return {
		x: rect.x + padX,
		y: rect.y + padY,
		width: Math.max(4, rect.width - padX * 2),
		height: Math.max(4, rect.height - padY * 2)
	};
}
function rectsOverlap(a, b) {
	return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
function loadHighScore() {
	try {
		const saved = window.localStorage.getItem(STORAGE_KEY);
		const parsed = saved ? Number(saved) : 0;
		return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
	} catch {
		return 0;
	}
}
function saveHighScore(value) {
	try {
		window.localStorage.setItem(STORAGE_KEY, Math.floor(value).toString());
	} catch {}
}
var gameState = "ready";
var currentScore = 0;
var highScore = loadHighScore();
var gameSpeed = CONFIG.gameplay.startingSpeed;
var nextSpawnGap = 420;
var distanceSinceLastSpawn = 0;
var backgroundScrollX = 0;
var doodad1ScrollX = 0;
var doodad2ScrollX = 0;
var groundScrollX = 0;
var activeObstacles = [];
var animationFrameId = null;
var lastFrameTime = 0;
var runner = {
	x: CONFIG.runner.x,
	y: GROUND_Y + CONFIG.runner.yOffset,
	velocityY: 0,
	isGrounded: true,
	animTime: 0
};
highScoreDisplay.textContent = Math.floor(highScore).toString();
function resetGame() {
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
function startGame() {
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
function endGame() {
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
function triggerJump() {
	if (gameState !== "playing") return;
	if (!runner.isGrounded) return;
	runner.velocityY = -CONFIG.runner.jumpStrength;
	runner.isGrounded = false;
}
function getRandomSpacing() {
	const min = CONFIG.gameplay.minObstacleSpacing;
	const max = Math.max(min, CONFIG.gameplay.maxObstacleSpacing);
	return min + Math.random() * (max - min);
}
function spawnObstacle() {
	const kind = Math.random() < .5 ? "obstacle1" : "obstacle2";
	const cfg = CONFIG[kind];
	const dims = getAssetDisplayDimensions(kind, cfg.maxWidth, cfg.maxHeight);
	activeObstacles.push({
		kind,
		x: CANVAS_WIDTH + dims.width / 2 + 10
	});
}
function handleKeyDown(event) {
	if (event.code === "Space" || event.code === "ArrowUp") {
		event.preventDefault();
		if (gameState === "playing") triggerJump();
		else if (gameState === "ready" || gameState === "gameover") startGame();
	}
}
function handleCanvasPointerDown(event) {
	event.preventDefault();
	if (gameState === "playing") triggerJump();
}
window.addEventListener("keydown", handleKeyDown);
canvas.addEventListener("pointerdown", handleCanvasPointerDown);
startButton.addEventListener("click", startGame);
function update(deltaSeconds) {
	gameSpeed = Math.min(CONFIG.gameplay.maxSpeed, gameSpeed + CONFIG.gameplay.difficultyIncrease * deltaSeconds);
	currentScore += gameSpeed * deltaSeconds / 25;
	scoreDisplay.textContent = Math.floor(currentScore).toString();
	const groundAnchorY = GROUND_Y + CONFIG.runner.yOffset;
	runner.velocityY += CONFIG.runner.gravity * deltaSeconds;
	runner.y += runner.velocityY * deltaSeconds;
	if (runner.y >= groundAnchorY) {
		runner.y = groundAnchorY;
		runner.velocityY = 0;
		runner.isGrounded = true;
	}
	if (runner.isGrounded) runner.animTime += deltaSeconds * (gameSpeed / 360) * 10;
	const moveDelta = gameSpeed * deltaSeconds;
	backgroundScrollX += moveDelta * CONFIG.background.scrollSpeed;
	doodad1ScrollX += moveDelta * CONFIG.doodad1.scrollSpeed;
	doodad2ScrollX += moveDelta * CONFIG.doodad2.scrollSpeed;
	groundScrollX = (groundScrollX + moveDelta) % 64;
	distanceSinceLastSpawn += moveDelta;
	if (distanceSinceLastSpawn >= nextSpawnGap) {
		spawnObstacle();
		distanceSinceLastSpawn = 0;
		nextSpawnGap = getRandomSpacing();
	}
	const runnerBox = getRunnerHitbox();
	for (let i = activeObstacles.length - 1; i >= 0; i--) {
		const obs = activeObstacles[i];
		obs.x -= moveDelta;
		if (rectsOverlap(runnerBox, getObstacleHitbox(obs))) {
			endGame();
			return;
		}
		const displayRect = getObstacleDisplayRect(obs);
		if (displayRect.x + displayRect.width < -20) activeObstacles.splice(i, 1);
	}
}
function renderBackground() {
	ctx.fillStyle = CONFIG.background.fallbackColor;
	ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
	const bgAsset = assets.background;
	if (bgAsset.loaded && bgAsset.width > 0 && bgAsset.height > 0) {
		const coverScale = Math.max(CANVAS_WIDTH / bgAsset.width, CANVAS_HEIGHT / bgAsset.height) * CONFIG.background.scale;
		const drawW = bgAsset.width * coverScale;
		const drawH = bgAsset.height * coverScale;
		let drawY = CONFIG.background.offsetY;
		if (CONFIG.background.alignment === "center") drawY += (CANVAS_HEIGHT - drawH) / 2;
		else if (CONFIG.background.alignment === "bottom") drawY += CANVAS_HEIGHT - drawH;
		let startX = -(((backgroundScrollX - CONFIG.background.offsetX) % drawW + drawW) % drawW);
		while (startX < CANVAS_WIDTH) {
			ctx.drawImage(bgAsset.image, startX, drawY, drawW, drawH);
			startX += drawW;
		}
		return;
	}
	const tileWidth = 960 * CONFIG.background.scale;
	let startX = -(((backgroundScrollX - CONFIG.background.offsetX) % tileWidth + tileWidth) % tileWidth);
	while (startX < CANVAS_WIDTH) {
		drawCityBackgroundTile(startX, CONFIG.background.offsetY, tileWidth);
		startX += tileWidth;
	}
}
function drawCityBackgroundTile(x, yOffset, tileWidth) {
	const scale = tileWidth / 960;
	ctx.save();
	ctx.translate(x, yOffset);
	ctx.scale(scale, 1);
	ctx.fillStyle = "#18221e";
	ctx.fillRect(0, 0, 960, 210);
	ctx.fillStyle = "#262218";
	ctx.fillRect(0, 210, 960, 100);
	ctx.fillStyle = "#2b1c1a";
	ctx.fillRect(0, 310, 960, 70);
	ctx.fillStyle = "#fdd835";
	ctx.beginPath();
	ctx.arc(780, 82, 26, 0, Math.PI * 2);
	ctx.fill();
	[
		{
			bx: 0,
			bw: 110,
			bh: 175,
			color: "#1d2724"
		},
		{
			bx: 110,
			bw: 130,
			bh: 230,
			color: "#232f2b"
		},
		{
			bx: 240,
			bw: 105,
			bh: 150,
			color: "#1a2220"
		},
		{
			bx: 345,
			bw: 150,
			bh: 255,
			color: "#26332f"
		},
		{
			bx: 495,
			bw: 120,
			bh: 190,
			color: "#1d2724"
		},
		{
			bx: 615,
			bw: 140,
			bh: 220,
			color: "#232f2b"
		},
		{
			bx: 755,
			bw: 110,
			bh: 165,
			color: "#1a2220"
		},
		{
			bx: 865,
			bw: 95,
			bh: 205,
			color: "#26332f"
		}
	].forEach((b) => {
		const topY = GROUND_Y - b.bh;
		ctx.fillStyle = b.color;
		ctx.fillRect(b.bx, topY, b.bw, b.bh);
		ctx.fillStyle = "#fdd835";
		for (let wy = topY + 18; wy < 356; wy += 28) for (let wx = b.bx + 14; wx < b.bx + b.bw - 20; wx += 26) ctx.fillRect(wx, wy, 10, 14);
	});
	ctx.restore();
}
function renderDoodadLayer(key, cfg, scrollDistance) {
	const dims = getAssetDisplayDimensions(key, cfg.maxWidth, cfg.maxHeight);
	const baseY = cfg.y + cfg.imageOffsetY;
	const baseX = cfg.x + cfg.imageOffsetX;
	if (!cfg.repeat) {
		const drawX = baseX - scrollDistance;
		if (drawX + dims.width >= 0 && drawX <= CANVAS_WIDTH) drawSingleDoodad(key, drawX, baseY, dims.width, dims.height);
		return;
	}
	const step = Math.max(1, dims.width + cfg.spacing);
	let drawX = -(((scrollDistance - baseX) % step + step) % step);
	while (drawX < CANVAS_WIDTH) {
		drawSingleDoodad(key, drawX, baseY, dims.width, dims.height);
		drawX += step;
	}
}
function drawSingleDoodad(key, x, y, width, height) {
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
		ctx.strokeStyle = "#43a047";
		ctx.lineWidth = 4;
		ctx.beginPath();
		ctx.arc(cx, cy, r * .88, 0, Math.PI * 1.6);
		ctx.stroke();
		ctx.strokeStyle = "#fdd835";
		ctx.lineWidth = 3.5;
		ctx.beginPath();
		ctx.arc(cx, cy, r * .62, Math.PI * .4, Math.PI * 2);
		ctx.stroke();
		ctx.strokeStyle = "#e53935";
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.arc(cx, cy, r * .36, 0, Math.PI * 1.5);
		ctx.stroke();
		ctx.fillStyle = "#fdd835";
		ctx.beginPath();
		ctx.arc(cx, cy, r * .14, 0, Math.PI * 2);
		ctx.fill();
	} else {
		ctx.shadowBlur = 10;
		ctx.shadowColor = "#43a047";
		ctx.fillStyle = "#101614";
		ctx.beginPath();
		ctx.moveTo(cx - width * .08, cy);
		ctx.bezierCurveTo(cx - width * .25, cy + height * .18, cx + width * .15, cy + height * .32, cx - width * .16, height * .94);
		ctx.lineTo(cx + width * .12, height * .94);
		ctx.bezierCurveTo(cx + width * .32, cy + height * .32, cx - width * .05, cy + height * .18, cx + width * .08, cy);
		ctx.closePath();
		ctx.fill();
		ctx.strokeStyle = "#e53935";
		ctx.lineWidth = 2;
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(width * .06, cy + height * .04);
		ctx.bezierCurveTo(width * .15, height * .38, width * .38, height * .22, cx, height * .05);
		ctx.bezierCurveTo(width * .62, height * .22, width * .85, height * .38, width * .94, cy + height * .04);
		ctx.bezierCurveTo(width * .8, cy + height * .16, width * .72, cy - height * .03, width * .6, cy + height * .12);
		ctx.bezierCurveTo(cx, cy - height * .02, width * .4, cy + height * .12, width * .28, cy - height * .03);
		ctx.bezierCurveTo(width * .2, cy + height * .16, width * .12, cy + height * .08, width * .06, cy + height * .04);
		ctx.closePath();
		ctx.fill();
		ctx.strokeStyle = "#435da0";
		ctx.lineWidth = 2.5;
		ctx.stroke();
		ctx.shadowBlur = 0;
		ctx.strokeStyle = "#e935fd";
		ctx.lineWidth = 1.5;
		ctx.beginPath();
		ctx.moveTo(width * .24, cy - height * .08);
		ctx.quadraticCurveTo(cx, cy - height * .22, width * .76, cy - height * .08);
		ctx.stroke();
		ctx.fillStyle = "#fdd835";
		ctx.beginPath();
		ctx.arc(cx - width * .14, cy - height * .16, r * .05, 0, Math.PI * 2);
		ctx.arc(cx + width * .15, cy - height * .14, r * .04, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#e53935";
		ctx.beginPath();
		ctx.arc(cx, cy - height * .27, r * .045, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.restore();
}
function renderGround() {
	ctx.fillStyle = "#202422";
	ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, GROUND_HEIGHT);
	ctx.fillStyle = "#e53935";
	ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 4);
	ctx.fillStyle = "#fdd835";
	ctx.fillRect(0, 384, CANVAS_WIDTH, 4);
	ctx.fillStyle = "#43a047";
	ctx.fillRect(0, 388, CANVAS_WIDTH, 4);
	ctx.fillStyle = "#fdd835";
	for (let x = -groundScrollX; x < CANVAS_WIDTH; x += 64) ctx.fillRect(x, 414, 34, 5);
}
function renderRunner() {
	const rect = getRunnerDisplayRect();
	const asset = assets.runner;
	if (asset.loaded) {
		ctx.drawImage(asset.image, rect.x, rect.y, rect.width, rect.height);
		return;
	}
	ctx.save();
	ctx.translate(rect.x, rect.y);
	const w = rect.width;
	const h = rect.height;
	const stride = runner.isGrounded ? Math.sin(runner.animTime) * (w * .18) : w * .15;
	ctx.fillStyle = "#1b1410";
	ctx.fillRect(w * .14, h * .14, w * .24, h * .28);
	ctx.fillStyle = "#1d3557";
	ctx.fillRect(w * .34 - stride, h * .62, w * .14, h * .36);
	ctx.fillRect(w * .5 + stride, h * .62, w * .14, h * .36);
	ctx.fillStyle = "#111111";
	ctx.fillRect(w * .32 - stride, h * .93, w * .2, h * .07);
	ctx.fillRect(w * .48 + stride, h * .93, w * .2, h * .07);
	ctx.fillStyle = "#43a047";
	ctx.fillRect(w * .3, h * .32, w * .38, h * .11);
	ctx.fillStyle = "#fdd835";
	ctx.fillRect(w * .3, h * .43, w * .38, h * .1);
	ctx.fillStyle = "#e53935";
	ctx.fillRect(w * .3, h * .53, w * .38, h * .11);
	ctx.fillStyle = "#6d4c3d";
	ctx.beginPath();
	ctx.arc(w * .52, h * .2, w * .2, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(w * .58, h * .17, w * .07, h * .04);
	ctx.fillStyle = "#e53935";
	ctx.beginPath();
	ctx.arc(w * .46, h * .13, w * .24, Math.PI, 0);
	ctx.fill();
	ctx.fillStyle = "#fdd835";
	ctx.fillRect(w * .24, h * .11, w * .46, h * .03);
	ctx.fillStyle = "#43a047";
	ctx.fillRect(w * .24, h * .14, w * .46, h * .03);
	ctx.fillStyle = "#6d4c3d";
	ctx.fillRect(w * .44 - stride * .6, h * .36, w * .13, h * .22);
	ctx.restore();
}
function renderObstacles() {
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
			ctx.fillStyle = "#90a4ae";
			ctx.fillRect(w * .12, h * .22, w * .09, h * .78);
			ctx.fillRect(w * .79, h * .22, w * .09, h * .78);
			ctx.fillStyle = "#1565c0";
			ctx.fillRect(0, h * .18, w, h * .38);
			ctx.fillStyle = "#ffffff";
			ctx.fillRect(w * .14, h * .18, w * .16, h * .38);
			ctx.fillRect(w * .44, h * .18, w * .16, h * .38);
			ctx.fillRect(w * .74, h * .18, w * .14, h * .38);
			ctx.fillStyle = "#e53935";
			ctx.beginPath();
			ctx.arc(w * .5, h * .11, Math.min(w, h) * .11, 0, Math.PI * 2);
			ctx.fill();
		} else {
			drawTrafficCone(0, 0, w * .46, h);
			drawTrafficCone(w * .54, 0, w * .46, h);
		}
		ctx.restore();
	});
}
function drawTrafficCone(x, y, w, h) {
	ctx.fillStyle = "#ff6d00";
	ctx.beginPath();
	ctx.moveTo(x + w * .5, y);
	ctx.lineTo(x + w * .88, y + h * .88);
	ctx.lineTo(x + w * .12, y + h * .88);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(x + w * .28, y + h * .42, w * .44, h * .16);
	ctx.fillStyle = "#263238";
	ctx.fillRect(x, y + h * .88, w, h * .12);
}
function renderHitboxes() {
	if (!CONFIG.debug.showHitboxes) return;
	ctx.save();
	ctx.lineWidth = CONFIG.debug.hitboxLineWidth;
	const runnerBox = getRunnerHitbox();
	ctx.strokeStyle = CONFIG.debug.runnerHitboxColor;
	ctx.strokeRect(runnerBox.x, runnerBox.y, runnerBox.width, runnerBox.height);
	ctx.strokeStyle = CONFIG.debug.obstacleHitboxColor;
	activeObstacles.forEach((obs) => {
		const obsBox = getObstacleHitbox(obs);
		ctx.strokeRect(obsBox.x, obsBox.y, obsBox.width, obsBox.height);
	});
	ctx.restore();
}
function render() {
	ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
	renderBackground();
	renderDoodadLayer("doodad1", CONFIG.doodad1, doodad1ScrollX);
	renderDoodadLayer("doodad2", CONFIG.doodad2, doodad2ScrollX);
	renderGround();
	renderObstacles();
	renderRunner();
	renderHitboxes();
}
function gameLoop(timestamp) {
	if (gameState !== "playing") return;
	const rawDelta = (timestamp - lastFrameTime) / 1e3;
	const deltaSeconds = Math.min(Math.max(rawDelta, 0), .05);
	lastFrameTime = timestamp;
	update(deltaSeconds);
	render();
	if (gameState === "playing") animationFrameId = requestAnimationFrame(gameLoop);
}
overlayTitle.textContent = INITIAL_TITLE;
overlayMessage.textContent = INITIAL_MESSAGE;
startButton.textContent = START_BUTTON_TEXT;
loadAllAssets();
render();
