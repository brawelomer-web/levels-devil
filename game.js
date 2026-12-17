import { GRAVITY, JUMP_FORCE, SPEED } from './constants.js';
import { images, playerSkins } from './assets.js';
import { initControls } from './controls.js';
import { levels } from './levels.js';
import { gameState, player, keys } from './state.js';
import { playFailureSound, playJumpSound, playLevelCompleteSound, toggleSoundMuted } from './sound.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const CAMPAIGN_CANVAS_WIDTH = canvas.width;
const CAMPAIGN_CANVAS_HEIGHT = canvas.height;
const ICE_WORLD_START = levels.findIndex(level => level.world === 'ice');
const ICE_WORLD_UNLOCK_KEY = 'level-devil-ice-world-unlocked';
const WORLD_RANGES = {
    first: { start: 0, end: ICE_WORLD_START - 1, label: 'העולם הראשון' },
    ice: { start: ICE_WORLD_START, end: levels.length - 1, label: 'עולם הקרח' }
};
const TAG_CANVAS_WIDTH = 1200;
const TAG_CANVAS_HEIGHT = 900;
const TAG_SCALE_X = TAG_CANVAS_WIDTH / CAMPAIGN_CANVAS_WIDTH;
const TAG_SCALE_Y = TAG_CANVAS_HEIGHT / CAMPAIGN_CANVAS_HEIGHT;
const TAG_PLAYER_SIZE = 42;
const TAG_SPEED = SPEED * TAG_SCALE_X;
const TAG_GRAVITY = GRAVITY * TAG_SCALE_Y;
const TAG_JUMP_FORCE = JUMP_FORCE * TAG_SCALE_Y;
const TAG_BOUNCE_FORCE = -15 * TAG_SCALE_Y;
const TAG_POWER_DURATION = 7000;
const TAG_POWER_RESPAWN = 9000;
const ADMIN_PIN_HASH = 'ba9fd8e78661767d5a4e24b6f1c1b952bb09f7807da0671051d8d56f9dea7991';
let brickPattern = null;
let gameFinished = false;
let doorTransition = null;
let gameStarted = false;
let selectedSkinIndex = 0;
let adminAuthenticated = false;
let gameMode = 'levels';
let activeWorld = 'first';
let iceWorldUnlocked = false;
let tagMode = null;
let weaponShots = [];
let nextWeaponShotAt = 0;
let bossDeathEffect = null;
const DOOR_OPEN_DURATION = 1200;
const WEAPON_COOLDOWN = 550;
const TAG_PLAYER_COLORS = ['#e34b43', '#3989e6', '#f2d13d', '#47b86a'];
const TAG_PLAYER_CONTROLS = [
    { left: 'KeyA', right: 'KeyD', jump: 'KeyW' },
    { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp' },
    { left: 'KeyJ', right: 'KeyL', jump: 'KeyI' },
    { left: 'KeyF', right: 'KeyH', jump: 'KeyT' }
];
const TAG_MAPS = {
    yard: {
        name: 'החצר',
        theme: {
            skyTop: '#8ccdb5', skyBottom: '#dce8a4', far: '#76ae7d', near: '#5b936b',
            ground: '#405b49', platform: '#477459', platformTop: '#a5d183', outline: '#243c33', backdrop: 'hills'
        },
        platforms: [
            { x: 0, y: 350, w: 800, h: 100 },
            { x: 25, y: 270, w: 90, h: 16 },
            { x: 145, y: 325, w: 100, h: 16 },
            { x: 190, y: 225, w: 80, h: 16 },
            { x: 300, y: 300, w: 100, h: 16 },
            { x: 345, y: 160, w: 90, h: 16 },
            { x: 460, y: 250, w: 95, h: 16 },
            { x: 585, y: 320, w: 95, h: 16 },
            { x: 650, y: 195, w: 90, h: 16 },
            { x: 55, y: 155, w: 85, h: 16 },
            { x: 245, y: 110, w: 85, h: 16 },
            { x: 475, y: 115, w: 85, h: 16 },
            { x: 690, y: 85, w: 80, h: 16 }
        ],
        spawns: [{ x: 95, y: 322 }, { x: 675, y: 322 }, { x: 360, y: 132 }, { x: 495, y: 222 }],
        bouncePads: [{ x: 18, y: 334, w: 56, h: 16 }, { x: 726, y: 334, w: 56, h: 16 }],
        powerups: [
            { x: 210, y: 270, type: 'speed' },
            { x: 400, y: 225, type: 'jump' },
            { x: 600, y: 270, type: 'shield' }
        ]
    },
    rooftops: {
        name: 'הגגות',
        theme: {
            skyTop: '#537fbb', skyBottom: '#badde1', far: '#3e5a80', near: '#34445f',
            ground: '#303b4f', platform: '#405573', platformTop: '#91b5d4', outline: '#202e43', backdrop: 'city'
        },
        platforms: [
            { x: 0, y: 350, w: 800, h: 100 },
            { x: 15, y: 260, w: 75, h: 16 },
            { x: 125, y: 320, w: 100, h: 16 },
            { x: 195, y: 220, w: 90, h: 16 },
            { x: 300, y: 290, w: 85, h: 16 },
            { x: 370, y: 145, w: 100, h: 16 },
            { x: 500, y: 240, w: 85, h: 16 },
            { x: 620, y: 320, w: 100, h: 16 },
            { x: 710, y: 200, w: 70, h: 16 },
            { x: 50, y: 135, w: 85, h: 16 },
            { x: 245, y: 95, w: 85, h: 16 },
            { x: 535, y: 105, w: 90, h: 16 },
            { x: 665, y: 75, w: 75, h: 16 }
        ],
        spawns: [{ x: 90, y: 322 }, { x: 650, y: 322 }, { x: 390, y: 117 }, { x: 520, y: 212 }],
        bouncePads: [{ x: 18, y: 334, w: 56, h: 16 }, { x: 726, y: 334, w: 56, h: 16 }],
        powerups: [
            { x: 140, y: 275, type: 'shield' },
            { x: 390, y: 230, type: 'speed' },
            { x: 590, y: 280, type: 'jump' }
        ]
    },
    ruins: {
        name: 'החורבות',
        theme: {
            skyTop: '#bb786e', skyBottom: '#eed092', far: '#88646a', near: '#695157',
            ground: '#473a3d', platform: '#65504a', platformTop: '#d5a06a', outline: '#382e32', backdrop: 'ruins'
        },
        platforms: [
            { x: 0, y: 350, w: 800, h: 100 },
            { x: 30, y: 300, w: 90, h: 16 },
            { x: 145, y: 220, w: 80, h: 16 },
            { x: 240, y: 280, w: 100, h: 16 },
            { x: 345, y: 195, w: 80, h: 16 },
            { x: 400, y: 320, w: 90, h: 16 },
            { x: 470, y: 245, w: 105, h: 16 },
            { x: 585, y: 300, w: 90, h: 16 },
            { x: 690, y: 235, w: 80, h: 16 },
            { x: 70, y: 140, w: 90, h: 16 },
            { x: 260, y: 110, w: 85, h: 16 },
            { x: 490, y: 125, w: 90, h: 16 },
            { x: 665, y: 85, w: 85, h: 16 }
        ],
        spawns: [{ x: 90, y: 322 }, { x: 670, y: 322 }, { x: 365, y: 167 }, { x: 510, y: 217 }],
        bouncePads: [{ x: 18, y: 334, w: 56, h: 16 }, { x: 726, y: 334, w: 56, h: 16 }],
        powerups: [
            { x: 170, y: 250, type: 'jump' },
            { x: 390, y: 175, type: 'shield' },
            { x: 625, y: 270, type: 'speed' }
        ]
    }
};

function scaleTagMap(map) {
    return {
        name: map.name,
        theme: map.theme,
        platforms: map.platforms.map((platform, index) => {
            const platformScale = index === 0 ? 1 : 0.8;
            const width = platform.w * TAG_SCALE_X * platformScale;
            return {
                x: platform.x * TAG_SCALE_X + (platform.w * TAG_SCALE_X - width) / 2,
                y: platform.y * TAG_SCALE_Y,
                w: width,
                h: platform.h * (index === 0 ? TAG_SCALE_Y : TAG_SCALE_X)
            };
        }),
        spawns: map.spawns.map(spawn => ({
            x: spawn.x * TAG_SCALE_X,
            y: spawn.y * TAG_SCALE_Y + (56 - TAG_PLAYER_SIZE)
        })),
        bouncePads: map.bouncePads.map(pad => ({
            x: pad.x * TAG_SCALE_X,
            y: pad.y * TAG_SCALE_Y,
            w: pad.w * TAG_SCALE_X,
            h: pad.h * TAG_SCALE_Y
        })),
        powerups: map.powerups.map(powerup => ({
            x: powerup.x * TAG_SCALE_X,
            y: powerup.y * TAG_SCALE_Y,
            r: 22 * TAG_SCALE_X,
            type: powerup.type,
            available: true,
            respawnAt: 0,
            randomized: false
        }))
    };
}

function randomizePowerupLocations(map, selectedPowerup = null) {
    const minX = TAG_PLAYER_SIZE;
    const maxX = TAG_CANVAS_WIDTH - TAG_PLAYER_SIZE;
    const powerupsToMove = selectedPowerup ? [selectedPowerup] : map.powerups;
    const floorY = map.platforms[0].y;

    powerupsToMove.forEach(powerup => {
        let candidate = null;
        const reachablePlatforms = map.platforms.filter(platform =>
            platform.w >= powerup.r * 2 + TAG_PLAYER_SIZE &&
            platform.y >= floorY - TAG_PLAYER_SIZE * 7
        );

        for (let attempt = 0; attempt < 80; attempt++) {
            if (reachablePlatforms.length === 0) break;

            const platform = reachablePlatforms[Math.floor(Math.random() * reachablePlatforms.length)];
            const left = Math.max(platform.x + powerup.r, minX);
            const right = Math.min(platform.x + platform.w - powerup.r, maxX);
            if (right <= left) continue;

            const x = left + Math.random() * (right - left);
            const y = platform.y - powerup.r;
            const overlapsOtherPowerup = map.powerups.some(other =>
                other !== powerup && other.randomized &&
                Math.hypot(other.x - x, other.y - y) < (other.r + powerup.r) * 1.5
            );

            if (!overlapsOtherPowerup) {
                candidate = { x, y, platform };
                break;
            }
        }

        if (candidate) {
            powerup.x = candidate.x;
            powerup.y = candidate.y;
            powerup.randomized = true;
        }
    });
}

function resizeCanvas(width, height) {
    if (canvas.width === width && canvas.height === height) return;

    canvas.width = width;
    canvas.height = height;
    brickPattern = images.brick.complete ? ctx.createPattern(images.brick, 'repeat') : null;
}

function restoreCampaignCanvas() {
    resizeCanvas(CAMPAIGN_CANVAS_WIDTH, CAMPAIGN_CANVAS_HEIGHT);
    player.w = 28;
    player.h = 28;
}

images.brick.onload = () => {
    brickPattern = ctx.createPattern(images.brick, 'repeat');
};

function updateIceWorldButton() {
    const button = document.getElementById('startIceWorld');
    document.getElementById('iceWorldLock').classList.toggle('locked', !iceWorldUnlocked);
    button.disabled = !iceWorldUnlocked;
    button.textContent = 'עולם הקרח';
    button.title = iceWorldUnlocked ? 'התחל את עולם הקרח' : 'השלימו את העולם הראשון כדי לפתוח';
    button.setAttribute('aria-label', iceWorldUnlocked ? 'עולם הקרח' : 'עולם הקרח נעול עד לסיום העולם הראשון');
}

function loadIceWorldProgress() {
    try {
        iceWorldUnlocked = localStorage.getItem(ICE_WORLD_UNLOCK_KEY) === 'true';
    } catch (error) {
        console.error('Could not load ice-world progress.', error);
    }

    updateIceWorldButton();
}

function unlockIceWorld() {
    iceWorldUnlocked = true;
    try {
        localStorage.setItem(ICE_WORLD_UNLOCK_KEY, 'true');
    } catch (error) {
        console.error('Could not save ice-world progress.', error);
    }

    updateIceWorldButton();
}

function loadLevel(index) {
    if (index > WORLD_RANGES[activeWorld].end || index >= levels.length) {
        gameFinished = true;
        document.getElementById('finalDeaths').textContent = gameState.deaths;
        document.getElementById('endKicker').textContent = WORLD_RANGES[activeWorld].label;
        document.getElementById('endTitle').textContent = 'ניצחת!';
        if (activeWorld === 'first') {
            unlockIceWorld();
            document.getElementById('endMessage').textContent = 'השלמת את העולם הראשון ופתחת את עולם הקרח!';
        } else {
            document.getElementById('endMessage').textContent = `השלמת את כל השלבים ב${WORLD_RANGES[activeWorld].label}.`;
        }
        document.getElementById('endScreen').hidden = false;
        document.getElementById('playAgain').focus();
        return;
    }

    bossDeathEffect = null;
    gameState.activeLevel = JSON.parse(JSON.stringify(levels[index]));
    player.x = gameState.activeLevel.spawn.x;
    player.y = gameState.activeLevel.spawn.y;
    player.vx = 0;
    player.vy = 0;
    player.facing = 'right';
    updateUI();
}

function resetLevel() {
    if (!gameStarted || gameFinished || gameMode === 'tag') return;

    gameState.deaths++;
    playFailureSound();
    loadLevel(gameState.currentLevel);
}

function updateUI() {
    if (gameMode === 'tag') {
        document.getElementById('levelDisplay').textContent = `תופסת: ${tagMode.map.name}`;
        document.getElementById('deathDisplay').textContent = `התופס: שחקן ${tagMode.itIndex + 1}`;
        document.getElementById('modeDisplay').hidden = false;
        return;
    }

    document.getElementById('modeDisplay').hidden = true;
    document.getElementById('controlsText').textContent = 'שליטה: A (שמאלה) | D (ימינה) | W (קפיצה) | J (נשק) | R (איפוס) | 1 (כפתורי מסך)';
    const worldRange = WORLD_RANGES[activeWorld];
    const worldLevel = gameState.currentLevel - worldRange.start + 1;
    document.getElementById('levelDisplay').innerText =
        `${worldRange.label} · שלב: ${worldLevel} / ${worldRange.end - worldRange.start + 1}`;
    document.getElementById('deathDisplay').innerText = `פסילות: ${gameState.deaths}`;
}

function checkCollision(first, second) {
    return first.x < second.x + second.w &&
           first.x + first.w > second.x &&
           first.y < second.y + second.h &&
           first.y + first.h > second.y;
}

function startBossDeathEffect(boss, timestamp) {
    if (bossDeathEffect) return;

    const centerX = boss.x + boss.w / 2;
    const centerY = boss.y + boss.h / 2;
    const colors = boss.type === 'yeti'
        ? ['#ffffff', '#c8f3ff', '#85d6f0', '#789cc9', '#d6e8ff']
        : ['#fff1a8', '#ffb84a', '#ff6948', '#d94a55', '#7d3238'];
    const particles = [];

    for (let index = 0; index < 64; index++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 140 + Math.random() * 280;
        particles.push({
            x: centerX,
            y: centerY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 110,
            size: 5 + Math.random() * 10,
            life: 800 + Math.random() * 900,
            maxLife: 1700,
            color: colors[index % colors.length],
            gravity: 180 + Math.random() * 180
        });
    }

    bossDeathEffect = {
        startedAt: timestamp,
        duration: 1800,
        centerX,
        centerY,
        color: boss.type === 'yeti' ? '#bcefff' : '#fff1a8',
        particles
    };
}

function damageBoss(boss, timestamp) {
    if (boss.health <= 0 || boss.phase === 'formOneDeath' || boss.phase === 'transforming') return;

    boss.health = Math.max(0, boss.health - 1);
    if (boss.type === 'yeti' && boss.form === 1 && boss.health <= boss.formTwoAtHealth) {
        boss.phase = 'formOneDeath';
        boss.formOneDeathStartedAt = timestamp;
        boss.timer = boss.formOneDeathDuration ?? 1000;
        boss.wave = null;
        return;
    }

    boss.phase = 'stunned';
    boss.timer = boss.form === 2
        ? boss.formTwoStunDuration ?? boss.stunDuration ?? 900
        : boss.stunDuration ?? 900;
    boss.wave = null;

    if (boss.health === 0) {
        boss.phase = 'dead';
        startBossDeathEffect(boss, timestamp);
    }
}

function updateBossDeathEffect(timestamp) {
    if (!bossDeathEffect) return;

    const elapsed = Math.min(timestamp - (bossDeathEffect.lastUpdate ?? timestamp), 50);
    bossDeathEffect.lastUpdate = timestamp;
    const seconds = elapsed / 1000;

    bossDeathEffect.particles.forEach(particle => {
        particle.life -= elapsed;
        particle.vy += particle.gravity * seconds;
        particle.x += particle.vx * seconds;
        particle.y += particle.vy * seconds;
    });

    if (timestamp - bossDeathEffect.startedAt >= bossDeathEffect.duration) {
        bossDeathEffect = null;
    }
}

function updateBoss(boss, timestamp) {
    if (boss.health <= 0) return false;

    const elapsed = Math.min(timestamp - (boss.lastUpdate ?? timestamp), 50);
    boss.lastUpdate = timestamp;

    if (boss.phase === 'idle') {
        boss.timer -= elapsed;
        if (boss.timer <= 0) {
            boss.phase = 'windup';
            boss.timer = boss.form === 2
                ? boss.formTwoWindupDuration ?? boss.windupDuration ?? 600
                : boss.windupDuration ?? 600;
        }
    } else if (boss.phase === 'windup') {
        boss.timer -= elapsed;
        if (boss.timer <= 0) {
            boss.phase = 'wave';
            const secondForm = boss.type === 'yeti' && boss.form === 2;
            boss.wave = {
                x: boss.x - 4,
                y: secondForm ? 318 : 322,
                w: secondForm ? 52 : 42,
                h: secondForm ? 36 : 28
            };
        }
    } else if (boss.phase === 'wave') {
        const secondForm = boss.type === 'yeti' && boss.form === 2;
        const waveSpeed = secondForm
            ? boss.formTwoWaveSpeed ?? boss.waveSpeed ?? 390
            : boss.waveSpeed ?? 390;
        boss.wave.x -= waveSpeed * elapsed / 1000;
        if (checkCollision(player, boss.wave)) return true;
        if (boss.wave.x + boss.wave.w < 0) {
            boss.wave = null;
            boss.phase = 'recover';
            boss.timer = secondForm
                ? boss.formTwoRecoveryDuration ?? boss.recoveryDuration ?? 1200
                : boss.recoveryDuration ?? 1200;
        }
    } else if (boss.phase === 'recover') {
        boss.timer -= elapsed;
        if (boss.timer <= 0) {
            boss.phase = 'idle';
            boss.timer = boss.form === 2
                ? boss.formTwoIdleDuration ?? boss.idleDuration ?? 800
                : boss.idleDuration ?? 800;
        }
    } else if (boss.phase === 'transforming') {
        boss.timer -= elapsed;
        if (boss.timer <= 0) {
            boss.phase = 'idle';
            boss.timer = boss.formTwoIdleDuration ?? boss.idleDuration ?? 800;
        }
    } else if (boss.phase === 'formOneDeath') {
        boss.timer -= elapsed;
        if (boss.timer <= 0) {
            const nextWidth = boss.formTwoWidth ?? boss.w * 1.25;
            const nextHeight = boss.formTwoHeight ?? boss.h * 1.25;
            boss.x -= (nextWidth - boss.w) / 2;
            boss.y -= nextHeight - boss.h;
            boss.w = nextWidth;
            boss.h = nextHeight;
            boss.form = 2;
            boss.phase = 'transforming';
            boss.timer = boss.formTransitionDuration ?? 1400;
        }
    } else if (boss.phase === 'stunned') {
        boss.timer -= elapsed;
        if (boss.timer <= 0 && boss.health > 0) {
            boss.phase = 'idle';
            boss.timer = boss.form === 2
                ? boss.formTwoIdleDuration ?? boss.idleDuration ?? 800
                : boss.idleDuration ?? 800;
        }
    }

    if (
        boss.phase === 'formOneDeath' ||
        boss.phase === 'transforming' ||
        boss.health <= 0 ||
        !checkCollision(player, boss)
    ) return false;

    const landingOnTop = player.vy > 0 && player.y + player.h <= boss.y + 22;
    if (boss.phase === 'recover' && landingOnTop) {
        damageBoss(boss, timestamp);
        player.y = boss.y - player.h;
        player.vy = -8.5;
        player.grounded = false;
        return false;
    }

    if (boss.phase === 'stunned' && landingOnTop) {
        player.y = boss.y - player.h;
        player.vy = -7;
        player.grounded = false;
        return false;
    }

    return true;
}

function updateWeapon(activeLevel, timestamp) {
    if (!activeLevel.boss) {
        weaponShots = [];
        return;
    }

    if (keys['KeyJ'] && timestamp >= nextWeaponShotAt) {
        const shotX = player.facing === 'right' ? player.x + player.w : player.x - 16;
        weaponShots.push({
            x: shotX,
            y: player.y + player.h / 2 - 7,
            w: 16,
            h: 14,
            vx: player.facing === 'right' ? 520 : -520
        });
        nextWeaponShotAt = timestamp + WEAPON_COOLDOWN;
    }

    for (let index = weaponShots.length - 1; index >= 0; index--) {
        const shot = weaponShots[index];
        shot.x += shot.vx * Math.min(timestamp - (shot.lastUpdate ?? timestamp), 50) / 1000;
        shot.lastUpdate = timestamp;

        if (shot.x > canvas.width || shot.x + shot.w < 0) {
            weaponShots.splice(index, 1);
            continue;
        }

        const boss = activeLevel.boss;
        if (checkCollision(shot, boss)) {
            damageBoss(boss, timestamp);
            weaponShots.splice(index, 1);
        }
    }
}

function update(timestamp) {
    if (!gameStarted || gameFinished) return;

    if (doorTransition) {
        if (timestamp - doorTransition.startedAt >= DOOR_OPEN_DURATION) {
            const nextLevel = doorTransition.nextLevel;
            doorTransition = null;
            gameState.currentLevel = nextLevel;
            loadLevel(gameState.currentLevel);
        }
        return;
    }

    if (gameMode === 'tag') {
        updateTagMode(timestamp);
        return;
    }

    const activeLevel = gameState.activeLevel;
    updateBossDeathEffect(timestamp);
    updateWeapon(activeLevel, timestamp);

    if (keys['KeyA']) {
        player.vx = -SPEED;
        player.facing = 'left';
    } else if (keys['KeyD']) {
        player.vx = SPEED;
        player.facing = 'right';
    } else {
        player.vx = 0;
    }

    if (keys['KeyW'] && player.grounded) {
        player.vy = JUMP_FORCE;
        player.grounded = false;
        playJumpSound();
    }

    player.vy += GRAVITY;
    player.x += player.vx;

    if (player.x < 0) player.x = 0;
    if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;

    activeLevel.platforms.forEach(platform => {
        if (platform.hidden) return;
        if (checkCollision(player, platform)) {
            if (player.vx > 0) player.x = platform.x - player.w;
            if (player.vx < 0) player.x = platform.x + platform.w;
        }
    });

    player.y += player.vy;
    player.grounded = false;

    activeLevel.platforms.forEach(platform => {
        if (platform.hidden) return;

        if (platform.trap === 'fall' && player.x > platform.triggerX) platform.triggered = true;
        if (platform.trap === 'fall' && platform.triggered) platform.y += platform.fallSpeed ?? 8;

        if (platform.trap === 'slideRight' && player.x > platform.triggerX && platform.x < 600) {
            platform.x += 4;
            if (platform.x >= 600) {
                platform.x = 600;
                platform.hidden = true;
                return;
            }
        }

        if (checkCollision(player, platform)) {
            if (player.vy > 0) {
                player.y = platform.y - player.h;
                player.vy = 0;
                player.grounded = true;
            } else if (player.vy < 0) {
                player.y = platform.y + platform.h;
                player.vy = 0;
            }
        }
    });

    activeLevel.spikes.forEach(spike => {
        if (spike.trap === 'popup' && player.x > spike.triggerX) spike.triggered = true;
        if (spike.trap === 'popup' && spike.triggered && spike.y > spike.targetY) {
            spike.y -= 5;
        }

        if (spike.trap === 'drop' && player.x > spike.triggerX) spike.triggered = true;
        if (spike.trap === 'drop' && spike.triggered) {
            spike.y += 6;
        }

        const hitbox = { x: spike.x + 5, y: spike.y + 5, w: spike.w - 10, h: spike.h - 5 };
        if (checkCollision(player, hitbox)) resetLevel();
    });

    if (activeLevel.boss && updateBoss(activeLevel.boss, timestamp)) {
        resetLevel();
        return;
    }

    const door = activeLevel.door;
    if (door.trap === 'moveLeft' && player.x > door.triggerX) door.triggered = true;
    if (door.triggered && door.x > door.targetX) door.x -= 6;

    if (checkCollision(player, door) && (!activeLevel.boss || activeLevel.boss.health <= 0)) {
        const nextLevel = gameState.currentLevel + 1;
        playLevelCompleteSound(nextLevel === levels.length);
        doorTransition = {
            door,
            nextLevel,
            startedAt: timestamp,
            playerStart: { x: player.x, y: player.y }
        };
    }

    if (player.y > canvas.height) resetLevel();
}

function drawIceBackground(timestamp) {
    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, '#12213e');
    sky.addColorStop(1, '#719bb5');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.strokeStyle = '#7ce5d2';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(-20, canvas.height * 0.3);
    ctx.bezierCurveTo(
        canvas.width * 0.25, canvas.height * (0.12 + Math.sin(timestamp / 1500) * 0.04),
        canvas.width * 0.55, canvas.height * (0.45 + Math.sin(timestamp / 1800) * 0.04),
        canvas.width + 20, canvas.height * 0.22
    );
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#d9f3ff';
    ctx.beginPath();
    ctx.arc(canvas.width * 0.78, canvas.height * 0.18, 25, 0, Math.PI * 2);
    ctx.fill();

    for (let index = 0; index < 36; index++) {
        const x = (index * 97 + 31) % canvas.width;
        const y = (index * 53 + 19) % (canvas.height * 0.55);
        const alpha = 0.35 + (Math.sin(timestamp / 500 + index) + 1) * 0.25;
        ctx.fillStyle = `rgba(235, 250, 255, ${alpha})`;
        ctx.fillRect(x, y, 2, 2);
    }

    const ridgeY = canvas.height * 0.78;
    ctx.fillStyle = '#284967';
    ctx.beginPath();
    ctx.moveTo(0, ridgeY);
    ctx.lineTo(canvas.width * 0.12, ridgeY - 95);
    ctx.lineTo(canvas.width * 0.25, ridgeY);
    ctx.lineTo(canvas.width * 0.43, ridgeY - 125);
    ctx.lineTo(canvas.width * 0.62, ridgeY);
    ctx.lineTo(canvas.width * 0.8, ridgeY - 90);
    ctx.lineTo(canvas.width, ridgeY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#456f8d';
    ctx.beginPath();
    ctx.moveTo(0, ridgeY);
    ctx.lineTo(canvas.width * 0.2, ridgeY - 45);
    ctx.lineTo(canvas.width * 0.38, ridgeY - 82);
    ctx.lineTo(canvas.width * 0.57, ridgeY - 30);
    ctx.lineTo(canvas.width * 0.78, ridgeY - 70);
    ctx.lineTo(canvas.width, ridgeY - 35);
    ctx.lineTo(canvas.width, ridgeY);
    ctx.closePath();
    ctx.fill();
}

function draw(timestamp) {
    const activeLevel = gameState.activeLevel;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (activeLevel.world === 'ice') {
        drawIceBackground(timestamp);
    } else {
        ctx.drawImage(images.bg, 0, 0, canvas.width, canvas.height);
    }

    if (gameMode === 'tag') {
        drawTagMode(timestamp);
        return;
    }

    activeLevel.spikes.forEach(spike => {
        const spikeImage = spike.upsideDown ? images.spikeDown : images.spike;
        ctx.drawImage(spikeImage, spike.x, spike.y, spike.w, spike.h);
    });

    const iceWorld = activeLevel.world === 'ice';
    activeLevel.platforms.forEach(platform => {
        if (platform.hidden) return;

        ctx.save();
        if (iceWorld) {
            const ice = ctx.createLinearGradient(0, platform.y, 0, platform.y + platform.h);
            ice.addColorStop(0, '#bcecff');
            ice.addColorStop(1, '#587fa5');
            ctx.fillStyle = ice;
        } else {
            ctx.fillStyle = brickPattern || '#6e471b';
        }
        ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
        ctx.strokeStyle = iceWorld ? '#dff8ff' : '#3b2108';
        ctx.lineWidth = 2;
        ctx.strokeRect(platform.x, platform.y, platform.w, platform.h);
        if (iceWorld) {
            ctx.fillStyle = '#f2fcff';
            ctx.fillRect(platform.x + 2, platform.y + 2, platform.w - 4, 3);
        }
        ctx.restore();
    });

    if (activeLevel.boss) drawBoss(activeLevel.boss, timestamp);
    drawBossDeathEffect(timestamp);
    weaponShots.forEach(shot => {
        ctx.fillStyle = '#ffbd4a';
        ctx.shadowColor = '#ff6b35';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.ellipse(shot.x + shot.w / 2, shot.y + shot.h / 2, shot.w / 2, shot.h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    });

    const door = activeLevel.door;
    const opening = doorTransition ? Math.min((timestamp - doorTransition.startedAt) / DOOR_OPEN_DURATION, 1) : 0;
    const doorOpenProgress = Math.min(opening / 0.35, 1);
    const easedDoorOpen = doorOpenProgress * doorOpenProgress * (3 - 2 * doorOpenProgress);
    const enterProgress = Math.max(0, Math.min((opening - 0.18) / 0.67, 1));
    const easedEnter = enterProgress * enterProgress * (3 - 2 * enterProgress);
    const fadeProgress = Math.max(0, Math.min((opening - 0.78) / 0.22, 1));
    const doorCenterX = door.x + door.w / 2;
    const doorCenterY = door.y + door.h / 2;

    if (doorTransition) {
        const pulse = 1 + Math.sin(timestamp / 55) * 0.08;
        const portalRadius = (24 + easedDoorOpen * 30 + enterProgress * 18) * pulse;
        const portalGlow = ctx.createRadialGradient(
            doorCenterX, doorCenterY, 2,
            doorCenterX, doorCenterY, portalRadius
        );
        portalGlow.addColorStop(0, '#fffbe0');
        portalGlow.addColorStop(0.35, '#ffe18a');
        portalGlow.addColorStop(1, 'rgba(255, 164, 52, 0)');
        ctx.save();
        ctx.globalAlpha = 1 - fadeProgress * 0.35;
        ctx.fillStyle = portalGlow;
        ctx.fillRect(
            doorCenterX - portalRadius,
            doorCenterY - portalRadius,
            portalRadius * 2,
            portalRadius * 2
        );
        ctx.strokeStyle = '#fff0a8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(
            doorCenterX,
            doorCenterY,
            door.w * 0.65 + Math.sin(timestamp / 90) * 3,
            door.h * 0.62 + Math.cos(timestamp / 110) * 3,
            timestamp / 800,
            0.2,
            Math.PI * 1.8
        );
        ctx.stroke();
        ctx.restore();
    }

    if (!doorTransition) {
        ctx.drawImage(images.door, door.x, door.y, door.w, door.h);
    } else {
        const panelWidth = door.w / 2;
        const panelGap = easedDoorOpen * panelWidth;
        const visiblePanelWidth = panelWidth - panelGap;
        if (visiblePanelWidth > 0) {
            ctx.drawImage(
                images.door,
                0, 0, 18, 46,
                door.x, door.y, visiblePanelWidth, door.h
            );
            ctx.drawImage(
                images.door,
                18, 0, 18, 46,
                door.x + panelWidth + panelGap, door.y, visiblePanelWidth, door.h
            );
        }
    }

    const selectedSkin = playerSkins[selectedSkinIndex];
    const playerImage = player.facing === 'left' ? selectedSkin.left : selectedSkin.right;
    if (doorTransition) {
        const start = doorTransition.playerStart;
        const targetX = door.x + (door.w - player.w) / 2;
        const targetY = door.y + door.h - player.h;
        const width = player.w * (1 - easedEnter * 0.92);
        const height = player.h * (1 - easedEnter * 0.92);
        const x = start.x + (targetX - start.x) * easedEnter;
        const y = start.y + (targetY - start.y) * easedEnter - Math.sin(easedEnter * Math.PI) * 8;
        ctx.save();
        ctx.globalAlpha = 1 - easedEnter;
        ctx.translate(x + player.w / 2, y + player.h / 2);
        ctx.rotate(easedEnter * Math.PI * 2);
        ctx.drawImage(playerImage, -width / 2, -height / 2, width, height);
        ctx.restore();

        if (fadeProgress > 0) {
            ctx.fillStyle = `rgba(255, 244, 204, ${fadeProgress * 0.9})`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
    } else {
        ctx.drawImage(playerImage, player.x, player.y, player.w, player.h);
    }
}

function drawBossDeathEffect(timestamp) {
    if (!bossDeathEffect) return;

    const progress = Math.min((timestamp - bossDeathEffect.startedAt) / bossDeathEffect.duration, 1);
    const pulse = 1 - progress;
    const effectColor = bossDeathEffect.color;

    if (progress < 0.25) {
        ctx.save();
        ctx.globalAlpha = (1 - progress / 0.25) * 0.85;
        ctx.fillStyle = effectColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = Math.max(0, pulse);
    ctx.fillStyle = effectColor;
    ctx.beginPath();
    ctx.arc(
        bossDeathEffect.centerX,
        bossDeathEffect.centerY,
        18 + progress * 95,
        0,
        Math.PI * 2
    );
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = effectColor;
    ctx.lineWidth = 5 * (1 - progress);
    ctx.globalAlpha = 1 - progress;
    ctx.beginPath();
    ctx.arc(
        bossDeathEffect.centerX,
        bossDeathEffect.centerY,
        24 + progress * 125,
        0,
        Math.PI * 2
    );
    ctx.stroke();
    ctx.restore();

    bossDeathEffect.particles.forEach(particle => {
        if (particle.life <= 0) return;
        const alpha = Math.min(1, particle.life / 300);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = particle.color;
        ctx.shadowColor = particle.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });
}

function drawYetiBoss(boss, furColor) {
    const { x, y, w, h } = boss;
    const centerX = x + w / 2;
    const secondForm = boss.form === 2;

    ctx.fillStyle = secondForm ? '#537e9a' : '#7998a8';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.28, y + h * 0.91, w * 0.23, h * 0.1, 0, 0, Math.PI * 2);
    ctx.ellipse(x + w * 0.72, y + h * 0.91, w * 0.23, h * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = furColor;
    ctx.beginPath();
    if (secondForm) {
        ctx.moveTo(x + w * 0.18, y + h * 0.88);
        ctx.lineTo(x + w * 0.12, y + h * 0.58);
        ctx.lineTo(x + w * 0.03, y + h * 0.43);
        ctx.lineTo(x + w * 0.2, y + h * 0.35);
        ctx.lineTo(x + w * 0.25, y + h * 0.19);
        ctx.lineTo(x + w * 0.39, y + h * 0.27);
        ctx.lineTo(centerX, y + h * 0.02);
        ctx.lineTo(x + w * 0.61, y + h * 0.27);
        ctx.lineTo(x + w * 0.75, y + h * 0.19);
        ctx.lineTo(x + w * 0.8, y + h * 0.35);
        ctx.lineTo(x + w * 0.97, y + h * 0.43);
        ctx.lineTo(x + w * 0.88, y + h * 0.58);
        ctx.lineTo(x + w * 0.82, y + h * 0.88);
        ctx.closePath();
    } else {
        ctx.ellipse(x + w * 0.14, y + h * 0.59, w * 0.2, h * 0.27, -0.18, 0, Math.PI * 2);
        ctx.ellipse(x + w * 0.86, y + h * 0.59, w * 0.2, h * 0.27, 0.18, 0, Math.PI * 2);
        ctx.ellipse(centerX, y + h * 0.64, w * 0.38, h * 0.36, 0, 0, Math.PI * 2);
        ctx.ellipse(centerX, y + h * 0.3, w * 0.34, h * 0.31, 0, 0, Math.PI * 2);
    }
    ctx.fill();

    if (secondForm) {
        ctx.fillStyle = '#2c7296';
        ctx.strokeStyle = '#a8f0ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.24, y + h * 0.52);
        ctx.lineTo(x + w * 0.5, y + h * 0.44);
        ctx.lineTo(x + w * 0.76, y + h * 0.52);
        ctx.lineTo(x + w * 0.7, y + h * 0.78);
        ctx.lineTo(x + w * 0.5, y + h * 0.86);
        ctx.lineTo(x + w * 0.3, y + h * 0.78);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#75dfff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.36, y + h * 0.59);
        ctx.lineTo(x + w * 0.64, y + h * 0.59);
        ctx.moveTo(x + w * 0.33, y + h * 0.69);
        ctx.lineTo(x + w * 0.67, y + h * 0.69);
        ctx.stroke();

        ctx.fillStyle = '#dffaff';
        ctx.strokeStyle = '#319bc5';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.14, y + h * 0.52);
        ctx.lineTo(x + w * 0.03, y + h * 0.34);
        ctx.lineTo(x + w * 0.24, y + h * 0.43);
        ctx.closePath();
        ctx.moveTo(x + w * 0.86, y + h * 0.52);
        ctx.lineTo(x + w * 0.97, y + h * 0.34);
        ctx.lineTo(x + w * 0.76, y + h * 0.43);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    } else {
        ctx.beginPath();
        ctx.ellipse(x + w * 0.18, y + h * 0.32, w * 0.12, h * 0.14, 0, 0, Math.PI * 2);
        ctx.ellipse(x + w * 0.82, y + h * 0.32, w * 0.12, h * 0.14, 0, 0, Math.PI * 2);
        ctx.fill();

        for (let tuft = 0; tuft < 5; tuft++) {
            const tuftX = x + w * (0.25 + tuft * 0.125);
            ctx.beginPath();
            ctx.moveTo(tuftX - 7, y + h * 0.18);
            ctx.lineTo(tuftX, y + h * 0.03);
            ctx.lineTo(tuftX + 8, y + h * 0.2);
            ctx.closePath();
            ctx.fill();
        }
    }

    ctx.fillStyle = secondForm ? '#99d8ed' : '#c9e2ed';
    ctx.beginPath();
    ctx.ellipse(
        centerX,
        y + h * 0.45,
        w * (secondForm ? 0.18 : 0.21),
        h * (secondForm ? 0.1 : 0.13),
        0,
        0,
        Math.PI * 2
    );
    ctx.fill();

    ctx.fillStyle = secondForm ? '#ffdb69' : '#27475a';
    if (secondForm) {
        ctx.shadowColor = '#ff923f';
        ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    ctx.ellipse(x + w * 0.39, y + h * 0.29, w * 0.045, h * 0.055, 0, 0, Math.PI * 2);
    ctx.ellipse(x + w * 0.61, y + h * 0.29, w * 0.045, h * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = secondForm ? '#153a52' : '#ffffff';
    ctx.beginPath();
    ctx.arc(x + w * 0.4, y + h * 0.275, 2, 0, Math.PI * 2);
    ctx.arc(x + w * 0.62, y + h * 0.275, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = secondForm ? '#1e5675' : '#47768b';
    ctx.beginPath();
    ctx.ellipse(centerX, y + h * 0.42, w * 0.075, h * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = secondForm ? '#163d57' : '#42677a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.43, y + h * 0.51);
    ctx.quadraticCurveTo(centerX, y + h * 0.56, x + w * 0.57, y + h * 0.51);
    ctx.stroke();

    ctx.fillStyle = secondForm ? '#dffaff' : '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.43, y + h * 0.5);
    ctx.lineTo(x + w * 0.47, y + h * 0.5);
    ctx.lineTo(x + w * 0.45, y + h * 0.57);
    ctx.closePath();
    ctx.moveTo(x + w * 0.57, y + h * 0.5);
    ctx.lineTo(x + w * 0.61, y + h * 0.5);
    ctx.lineTo(x + w * 0.59, y + h * 0.57);
    ctx.closePath();
    ctx.fill();
}

function drawBoss(boss, timestamp) {
    if (boss.health <= 0 && !bossDeathEffect) return;

    const pulse = 1 + Math.sin(timestamp / 120) * 0.035;
    const vulnerable = boss.phase === 'recover';
    const deathProgress = boss.health <= 0 && bossDeathEffect
        ? Math.min((timestamp - bossDeathEffect.startedAt) / bossDeathEffect.duration, 1)
        : boss.health <= 0 ? 1 : 0;
    const firstFormDeathProgress = boss.phase === 'formOneDeath'
        ? Math.min((timestamp - boss.formOneDeathStartedAt) / (boss.formOneDeathDuration ?? 1000), 1)
        : 0;
    const yeti = boss.type === 'yeti';
    const secondForm = yeti && boss.form === 2;
    const bodyColor = yeti
        ? boss.health <= 0 ? '#8b9eaa'
            : boss.phase === 'transforming' ? '#f5ffff'
                : boss.phase === 'stunned' ? '#c3a9ed'
                    : vulnerable ? '#a6f0d7'
                        : boss.phase === 'windup' ? secondForm ? '#72e0ff' : '#b6e8f7'
                            : secondForm ? '#4f91b2' : '#f0f9ff'
        : boss.health <= 0 ? '#59605e'
            : boss.phase === 'stunned' ? '#d38ce6'
                : vulnerable ? '#84c987' : boss.phase === 'windup' ? '#e5a13b' : '#a83232';

    if (secondForm) {
        ctx.save();
        ctx.globalAlpha = boss.phase === 'transforming'
            ? 0.52 + Math.sin(timestamp / 55) * 0.28
            : 0.25 + Math.sin(timestamp / 180) * 0.08;
        ctx.strokeStyle = '#7ce8ff';
        ctx.lineWidth = boss.phase === 'transforming' ? 5 : 3;
        ctx.shadowColor = '#66ddff';
        ctx.shadowBlur = boss.phase === 'transforming' ? 22 : 12;
        ctx.beginPath();
        ctx.ellipse(
            boss.x + boss.w / 2,
            boss.y + boss.h / 2,
            boss.w * 0.57,
            boss.h * 0.58,
            0,
            0,
            Math.PI * 2
        );
        ctx.stroke();
        ctx.restore();
    }

    if (boss.wave && boss.type === 'yeti') {
        ctx.fillStyle = secondForm ? '#85dfff' : '#e8fbff';
        ctx.strokeStyle = secondForm ? '#2b8fc1' : '#68bde0';
        ctx.lineWidth = 3;
        ctx.shadowColor = secondForm ? '#63dfff' : 'transparent';
        ctx.shadowBlur = secondForm ? 12 : 0;
        ctx.beginPath();
        ctx.arc(
            boss.wave.x + boss.wave.w / 2,
            boss.wave.y + boss.wave.h / 2,
            secondForm ? 18 : 15,
            0,
            Math.PI * 2
        );
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        if (secondForm) {
            ctx.fillStyle = '#d9faff';
            ctx.beginPath();
            ctx.moveTo(boss.wave.x + 7, boss.wave.y + 9);
            ctx.lineTo(boss.wave.x - 3, boss.wave.y + 3);
            ctx.lineTo(boss.wave.x + 5, boss.wave.y + 17);
            ctx.closePath();
            ctx.moveTo(boss.wave.x + boss.wave.w - 8, boss.wave.y + 24);
            ctx.lineTo(boss.wave.x + boss.wave.w + 3, boss.wave.y + 30);
            ctx.lineTo(boss.wave.x + boss.wave.w - 7, boss.wave.y + 13);
            ctx.closePath();
            ctx.fill();
        }
        ctx.fillStyle = '#a8e7f7';
        ctx.beginPath();
        ctx.arc(boss.wave.x + 14, boss.wave.y + 9, 3, 0, Math.PI * 2);
        ctx.arc(boss.wave.x + 27, boss.wave.y + 18, 2, 0, Math.PI * 2);
        ctx.fill();
    } else if (boss.wave) {
        ctx.fillStyle = '#ff784c';
        ctx.beginPath();
        ctx.moveTo(boss.wave.x, boss.wave.y + boss.wave.h);
        ctx.lineTo(boss.wave.x + boss.wave.w * 0.25, boss.wave.y + 5);
        ctx.lineTo(boss.wave.x + boss.wave.w * 0.5, boss.wave.y + boss.wave.h);
        ctx.lineTo(boss.wave.x + boss.wave.w * 0.75, boss.wave.y + 3);
        ctx.lineTo(boss.wave.x + boss.wave.w, boss.wave.y + boss.wave.h);
        ctx.closePath();
        ctx.fill();
    }

    ctx.save();
    ctx.translate(boss.x + boss.w / 2, boss.y + boss.h);
    if (boss.health <= 0) {
        ctx.globalAlpha = Math.max(0, 1 - deathProgress);
        ctx.translate(0, deathProgress * 32);
        ctx.rotate(deathProgress * 1.25);
        ctx.scale(1 - deathProgress * 0.35, 1 - deathProgress * 0.75);
    } else if (boss.phase === 'formOneDeath') {
        ctx.globalAlpha = Math.max(0, 1 - firstFormDeathProgress);
        ctx.translate(0, firstFormDeathProgress * 28);
        ctx.rotate(firstFormDeathProgress * 0.9);
        ctx.scale(1 - firstFormDeathProgress * 0.3, 1 - firstFormDeathProgress * 0.6);
    } else {
        const growthProgress = boss.phase === 'transforming'
            ? 1 - boss.timer / (boss.formTransitionDuration ?? 1400)
            : 1;
        const growthScale = 0.62 + Math.max(0, Math.min(growthProgress, 1)) * 0.38;
        ctx.scale(pulse * growthScale, pulse * growthScale);
    }
    ctx.translate(-(boss.x + boss.w / 2), -(boss.y + boss.h));

    if (yeti) {
        drawYetiBoss(boss, bodyColor);
    } else {
        ctx.fillStyle = '#551d26';
        ctx.beginPath();
        ctx.moveTo(boss.x + 8, boss.y + 13);
        ctx.lineTo(boss.x + 2, boss.y - 5);
        ctx.lineTo(boss.x + 24, boss.y + 7);
        ctx.lineTo(boss.x + boss.w - 24, boss.y + 7);
        ctx.lineTo(boss.x + boss.w - 2, boss.y - 5);
        ctx.lineTo(boss.x + boss.w - 8, boss.y + 18);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = bodyColor;
        ctx.fillRect(boss.x, boss.y + 8, boss.w, boss.h - 8);
        ctx.fillStyle = '#f6e8cd';
        ctx.fillRect(boss.x + 18, boss.y + 21, 10, 8);
        ctx.fillRect(boss.x + boss.w - 28, boss.y + 21, 10, 8);
        ctx.fillStyle = '#25191a';
        ctx.fillRect(boss.x + 21, boss.y + 23, 4, 5);
        ctx.fillRect(boss.x + boss.w - 25, boss.y + 23, 4, 5);
        ctx.fillStyle = '#35161b';
        ctx.fillRect(boss.x + 27, boss.y + 41, 22, 6);
    }
    ctx.restore();

    if (boss.health > 0) {
        const segmentWidth = boss.maxHealth > 6 ? 18 : 28;
        const segmentGap = boss.maxHealth > 6 ? 3 : 4;
        const barWidth = boss.maxHealth * (segmentWidth + segmentGap) - segmentGap;
        const barX = boss.x + (boss.w - barWidth) / 2;
        const barY = boss.y - 20;
        ctx.fillStyle = '#241719';
        ctx.fillRect(barX - 2, barY - 2, barWidth + 4, 12);
        for (let segment = 0; segment < boss.maxHealth; segment++) {
            ctx.fillStyle = yeti
                ? segment < boss.health ? '#81d9f3' : '#466b85'
                : segment < boss.health ? '#e34b43' : '#59383a';
            ctx.fillRect(barX + segment * (segmentWidth + segmentGap), barY, segmentWidth, 8);
        }
    }

    if (boss.phase === 'windup') {
        ctx.fillStyle = yeti ? secondForm ? '#7ce8ff' : '#d9f8ff' : '#ffe58a';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', boss.x + boss.w / 2, boss.y - 27);
    }
}

function updateTagMode(timestamp) {
    const elapsed = Math.min(timestamp - (tagMode.lastUpdate ?? timestamp), 50) / 1000;
    tagMode.lastUpdate = timestamp;
    if (tagMode.startedAt === null) tagMode.startedAt = timestamp;

    if (keys['Escape'] && !tagMode.escapeHeld) {
        tagMode.escapeHeld = true;
        if (tagMode.paused) {
            tagMode.startedAt += timestamp - tagMode.pausedAt;
            tagMode.paused = false;
        } else {
            tagMode.paused = true;
            tagMode.pausedAt = timestamp;
        }
    }
    if (!keys['Escape']) tagMode.escapeHeld = false;
    if (tagMode.paused) return;

    const secondsLeft = Math.max(0, tagMode.duration - Math.floor((timestamp - tagMode.startedAt) / 1000));
    document.getElementById('modeDisplay').textContent = `זמן: ${secondsLeft}`;

    if (secondsLeft <= 0) {
        finishTagMode(tagMode.itIndex);
        return;
    }

    tagMode.players.forEach((tagPlayer, index) => {
        updateTagPlayer(tagPlayer, TAG_PLAYER_CONTROLS[index], elapsed, timestamp);
    });

    if (timestamp >= tagMode.safeUntil) {
        const tagger = tagMode.players[tagMode.itIndex];
        const taggedIndex = tagMode.players.findIndex((tagPlayer, index) =>
            index !== tagMode.itIndex && checkCollision(tagger, tagPlayer)
        );

        if (taggedIndex !== -1) {
            tagMode.safeUntil = timestamp + 850;
            const taggedPlayer = tagMode.players[taggedIndex];
            if (taggedPlayer.shieldCharges > 0 && taggedPlayer.shieldUntil > timestamp) {
                taggedPlayer.shieldCharges--;
            } else {
                tagMode.itIndex = taggedIndex;
            }
            updateUI();
        }
    }

    tagMode.map.powerups.forEach(powerup => {
        if (!powerup.available && timestamp >= powerup.respawnAt) {
            powerup.available = true;
            randomizePowerupLocations(tagMode.map, powerup);
        }
    });
}

function updateTagPlayer(tagPlayer, controls, elapsed, timestamp) {
    const speedMultiplier = tagPlayer.speedUntil > timestamp ? 1.65 : 1;
    if (keys[controls.left]) {
        tagPlayer.vx = -TAG_SPEED * speedMultiplier;
        tagPlayer.facing = 'left';
    } else if (keys[controls.right]) {
        tagPlayer.vx = TAG_SPEED * speedMultiplier;
        tagPlayer.facing = 'right';
    } else {
        tagPlayer.vx = 0;
    }

    if (keys[controls.jump] && tagPlayer.grounded) {
        const jumpMultiplier = tagPlayer.jumpUntil > timestamp ? 1.45 : 1;
        tagPlayer.vy = TAG_JUMP_FORCE * jumpMultiplier;
        tagPlayer.grounded = false;
        playJumpSound();
    }

    const previousY = tagPlayer.y;
    tagPlayer.vy += TAG_GRAVITY;
    tagPlayer.x = Math.max(0, Math.min(canvas.width - tagPlayer.w, tagPlayer.x + tagPlayer.vx * elapsed * 60));
    tagPlayer.y += tagPlayer.vy;
    if (tagPlayer.bounceJump && tagPlayer.vy >= 0) tagPlayer.bounceJump = false;
    tagPlayer.grounded = false;

    for (const platform of tagMode.map.platforms) {
        const overlapsX = tagPlayer.x + tagPlayer.w > platform.x && tagPlayer.x < platform.x + platform.w;
        const previousBottom = previousY + tagPlayer.h;
        const currentBottom = tagPlayer.y + tagPlayer.h;

        if (overlapsX && tagPlayer.vy >= 0 && previousBottom <= platform.y && currentBottom >= platform.y) {
            tagPlayer.y = platform.y - tagPlayer.h;
            tagPlayer.vy = 0;
            tagPlayer.grounded = true;
        } else if (overlapsX && tagPlayer.vy < 0 && !tagPlayer.bounceJump &&
            previousY >= platform.y + platform.h && tagPlayer.y <= platform.y + platform.h) {
            tagPlayer.y = platform.y + platform.h;
            tagPlayer.vy = 0;
        }
    }

    if (tagPlayer.y > canvas.height) {
        tagPlayer.x = tagPlayer.spawnX;
        tagPlayer.y = tagPlayer.spawnY;
        tagPlayer.vx = 0;
        tagPlayer.vy = 0;
        tagPlayer.grounded = false;
        tagPlayer.bounceJump = false;
        return;
    }

    if (tagMode.buffs && tagPlayer.grounded) {
        const pad = tagMode.map.bouncePads.find(item =>
            tagPlayer.x + tagPlayer.w > item.x && tagPlayer.x < item.x + item.w &&
            Math.abs(tagPlayer.y + tagPlayer.h - (item.y + item.h)) < 1
        );
        if (pad) {
            tagPlayer.vy = TAG_BOUNCE_FORCE;
            tagPlayer.grounded = false;
            tagPlayer.bounceJump = true;
        }
    }

    if (tagMode.buffs) {
        for (const powerup of tagMode.map.powerups) {
            if (!powerup.available) continue;

            const powerRadius = powerup.r;
            const pickup = {
                x: powerup.x - powerRadius,
                y: powerup.y - powerRadius,
                w: powerRadius * 2,
                h: powerRadius * 2
            };

            if (!checkCollision(tagPlayer, pickup)) continue;

            powerup.available = false;
            powerup.respawnAt = timestamp + TAG_POWER_RESPAWN;
            if (powerup.type === 'speed') tagPlayer.speedUntil = timestamp + TAG_POWER_DURATION;
            if (powerup.type === 'jump') tagPlayer.jumpUntil = timestamp + TAG_POWER_DURATION;
            if (powerup.type === 'shield') {
                tagPlayer.shieldCharges = 1;
                tagPlayer.shieldUntil = timestamp + TAG_POWER_DURATION;
            }
            tagMode.powerNotice = {
                text: powerup.type === 'speed' ? 'SPEED BOOST!' : powerup.type === 'jump' ? 'SUPER JUMP!' : 'SHIELD READY!',
                color: powerup.type === 'speed' ? '#f5dc57' : powerup.type === 'jump' ? '#55e5eb' : '#f392ed',
                until: timestamp + 1400
            };
        }
    }

}

function drawTagMode(timestamp) {
    const theme = tagMode.map.theme;
    const floorY = tagMode.map.platforms[0].y;
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, theme.skyTop);
    sky.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (theme.backdrop === 'hills') {
        ctx.fillStyle = theme.far;
        ctx.beginPath();
        ctx.moveTo(0, floorY);
        ctx.lineTo(canvas.width * 0.12, floorY - canvas.height * 0.2);
        ctx.lineTo(canvas.width * 0.25, floorY - canvas.height * 0.06);
        ctx.lineTo(canvas.width * 0.43, floorY - canvas.height * 0.26);
        ctx.lineTo(canvas.width * 0.62, floorY - canvas.height * 0.08);
        ctx.lineTo(canvas.width * 0.8, floorY - canvas.height * 0.22);
        ctx.lineTo(canvas.width, floorY - canvas.height * 0.05);
        ctx.lineTo(canvas.width, floorY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = theme.near;
        ctx.beginPath();
        ctx.moveTo(0, floorY);
        ctx.lineTo(canvas.width * 0.2, floorY - canvas.height * 0.1);
        ctx.lineTo(canvas.width * 0.38, floorY - canvas.height * 0.18);
        ctx.lineTo(canvas.width * 0.57, floorY - canvas.height * 0.04);
        ctx.lineTo(canvas.width * 0.78, floorY - canvas.height * 0.13);
        ctx.lineTo(canvas.width, floorY - canvas.height * 0.08);
        ctx.lineTo(canvas.width, floorY);
        ctx.closePath();
        ctx.fill();
    } else if (theme.backdrop === 'city') {
        const buildingWidth = canvas.width / 9;
        for (let buildingIndex = 0; buildingIndex < 9; buildingIndex++) {
            const heightFactor = 0.18 + ((buildingIndex * 7) % 4) * 0.035;
            const buildingX = buildingIndex * buildingWidth;
            const buildingHeight = canvas.height * heightFactor;
            ctx.fillStyle = buildingIndex % 2 === 0 ? theme.far : theme.near;
            ctx.fillRect(buildingX, floorY - buildingHeight, buildingWidth - 3, buildingHeight);

            ctx.fillStyle = theme.platformTop;
            for (let row = floorY - buildingHeight + 18; row < floorY - 12; row += 26) {
                ctx.fillRect(buildingX + 10, row, 8, 11);
                ctx.fillRect(buildingX + 27, row, 8, 11);
            }
        }
    } else {
        ctx.fillStyle = theme.far;
        ctx.fillRect(0, floorY - canvas.height * 0.2, canvas.width, canvas.height * 0.2);
        for (let pillarIndex = 0; pillarIndex < 6; pillarIndex++) {
            const pillarX = canvas.width * (0.06 + pillarIndex * 0.17);
            const pillarHeight = canvas.height * (0.12 + (pillarIndex % 3) * 0.045);
            const pillarWidth = canvas.width * 0.055;
            ctx.fillStyle = pillarIndex % 2 === 0 ? theme.near : theme.far;
            ctx.fillRect(pillarX, floorY - pillarHeight, pillarWidth, pillarHeight);
            ctx.fillRect(pillarX - 6, floorY - pillarHeight, pillarWidth + 12, 9);
        }
    }

    tagMode.map.platforms.forEach((platform, index) => {
        ctx.fillStyle = index === 0 ? theme.ground : theme.platform;
        ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
        ctx.fillStyle = theme.platformTop;
        ctx.fillRect(platform.x, platform.y, platform.w, Math.min(5, platform.h));
        ctx.strokeStyle = theme.outline;
        ctx.lineWidth = 2;
        ctx.strokeRect(platform.x, platform.y, platform.w, platform.h);
    });

    if (tagMode.buffs) {
        tagMode.map.bouncePads.forEach(pad => {
            ctx.fillStyle = '#4ccbc2';
            ctx.fillRect(pad.x, pad.y, pad.w, pad.h);
            ctx.fillStyle = '#c9ffed';
            ctx.fillRect(pad.x + 5, pad.y + 2, pad.w - 10, 4);
        });

        tagMode.map.powerups.forEach(powerup => {
            if (!powerup.available) return;

            const color = powerup.type === 'speed' ? '#f5dc57' : powerup.type === 'jump' ? '#55e5eb' : '#f392ed';
            ctx.save();
            ctx.shadowColor = color;
            ctx.shadowBlur = 18;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(powerup.x, powerup.y, powerup.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#18201e';
            ctx.font = `bold ${powerup.r}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(powerup.type === 'speed' ? 'S' : powerup.type === 'jump' ? 'J' : '+', powerup.x, powerup.y + 1);
            ctx.restore();
        });

    }

    tagMode.players.forEach((tagPlayer, index) => {
        drawTagAvatar(tagPlayer, index, timestamp);
    });

    if (tagMode.powerNotice && timestamp < tagMode.powerNotice.until) {
        const bannerWidth = Math.min(canvas.width - 40, 440);
        const bannerX = (canvas.width - bannerWidth) / 2;
        ctx.fillStyle = 'rgba(20, 25, 23, 0.9)';
        ctx.fillRect(bannerX, 24, bannerWidth, 56);
        ctx.strokeStyle = tagMode.powerNotice.color;
        ctx.lineWidth = 3;
        ctx.strokeRect(bannerX, 24, bannerWidth, 56);
        ctx.fillStyle = tagMode.powerNotice.color;
        ctx.font = 'bold 25px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tagMode.powerNotice.text, canvas.width / 2, 52);
    }

    const itPlayer = tagMode.players[tagMode.itIndex];
    const markerScale = itPlayer.w / 28;
    const markerCenter = itPlayer.x + itPlayer.w / 2;
    ctx.fillStyle = '#fff0a8';
    ctx.beginPath();
    ctx.moveTo(markerCenter, itPlayer.y - 4 * markerScale);
    ctx.lineTo(markerCenter - 7 * markerScale, itPlayer.y - 13 * markerScale);
    ctx.lineTo(markerCenter + 7 * markerScale, itPlayer.y - 13 * markerScale);
    ctx.closePath();
    ctx.fill();

    if (tagMode.paused) {
        ctx.fillStyle = 'rgba(12, 16, 15, 0.72)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#fff3d6';
        ctx.font = 'bold 38px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('המשחק מושהה', canvas.width / 2, canvas.height / 2);
        ctx.font = '18px sans-serif';
        ctx.fillText('לחצו Esc כדי להמשיך', canvas.width / 2, canvas.height / 2 + 38);
    }
}

function drawTagAvatar(tagPlayer, index, timestamp) {
    const scale = tagPlayer.w / 28;
    const color = TAG_PLAYER_COLORS[index];
    const footColor = index === 2 ? '#7c6012' : '#212323';
    ctx.fillStyle = '#171a19';
    ctx.fillRect(tagPlayer.x + 2 * scale, tagPlayer.y + 2 * scale, tagPlayer.w - 4 * scale, tagPlayer.h - 2 * scale);
    ctx.fillStyle = color;
    ctx.fillRect(tagPlayer.x + 3 * scale, tagPlayer.y + 3 * scale, tagPlayer.w - 6 * scale, tagPlayer.h - 5 * scale);
    ctx.fillStyle = '#fff';
    ctx.fillRect(tagPlayer.x + 7 * scale, tagPlayer.y + 7 * scale, 5 * scale, 6 * scale);
    ctx.fillRect(tagPlayer.x + 17 * scale, tagPlayer.y + 7 * scale, 5 * scale, 6 * scale);
    ctx.fillStyle = '#171a19';
    const eyeShift = tagPlayer.facing === 'right' ? 2 * scale : 0;
    ctx.fillRect(tagPlayer.x + 8 * scale + eyeShift, tagPlayer.y + 9 * scale, 2 * scale, 3 * scale);
    ctx.fillRect(tagPlayer.x + 18 * scale + eyeShift, tagPlayer.y + 9 * scale, 2 * scale, 3 * scale);
    ctx.fillStyle = footColor;
    ctx.fillRect(tagPlayer.x + 5 * scale, tagPlayer.y + tagPlayer.h - 3 * scale, 6 * scale, 4 * scale);
    ctx.fillRect(tagPlayer.x + 17 * scale, tagPlayer.y + tagPlayer.h - 3 * scale, 6 * scale, 4 * scale);

    const powerColor = tagPlayer.shieldCharges > 0 && tagPlayer.shieldUntil > timestamp
        ? '#f392ed'
        : tagPlayer.speedUntil > timestamp
            ? '#f5dc57'
            : tagPlayer.jumpUntil > timestamp ? '#55e5eb' : null;

    if (powerColor) {
        ctx.strokeStyle = powerColor;
        ctx.lineWidth = 3 * scale;
        ctx.beginPath();
        ctx.arc(tagPlayer.x + tagPlayer.w / 2, tagPlayer.y + tagPlayer.h / 2, tagPlayer.w * 0.68, 0, Math.PI * 2);
        ctx.stroke();
    }
}

function finishTagMode(loserIndex) {
    gameFinished = true;
    document.getElementById('endKicker').textContent = 'מצב תופסת';
    document.getElementById('endTitle').textContent = `שחקן ${loserIndex + 1} נשאר התופס`;
    document.getElementById('endMessage').textContent = `שחקן ${loserIndex + 1} הפסיד. שאר השחקנים הצליחו לא להיות תופסים כשהזמן נגמר.`;
    document.getElementById('endStatLabel').textContent = 'המפה';
    document.getElementById('finalDeaths').textContent = tagMode.map.name;
    document.getElementById('endScreen').hidden = false;
    document.getElementById('playAgain').focus();
}

function startTagMode() {
    const playerCount = Number(document.getElementById('tagPlayerCount').value);
    const baseMap = TAG_MAPS[document.getElementById('tagMap').value] || TAG_MAPS.yard;
    const duration = Number(document.getElementById('tagDuration').value);

    resizeCanvas(TAG_CANVAS_WIDTH, TAG_CANVAS_HEIGHT);
    const map = scaleTagMap(baseMap);
    randomizePowerupLocations(map);
    gameMode = 'tag';
    document.querySelector('.home-panel').classList.remove('tag-config-open');
    document.getElementById('tagSettings').hidden = true;
    document.getElementById('tagSettingsToggle').textContent = 'מצב תופסת - משחק מקומי';
    document.getElementById('tagSettingsToggle').setAttribute('aria-expanded', 'false');
    document.body.classList.add('tag-mode');
    gameStarted = true;
    gameFinished = false;
    doorTransition = null;
    weaponShots = [];
    nextWeaponShotAt = 0;
    tagMode = {
        map,
        duration: [60, 120, 180].includes(duration) ? duration : 120,
        buffs: document.getElementById('tagBuffs').checked,
        players: [],
        itIndex: Math.floor(Math.random() * playerCount),
        safeUntil: 0,
        startedAt: null,
        lastUpdate: null,
        paused: false,
        pausedAt: 0,
        escapeHeld: false
    };

    tagMode.players = Array.from({ length: playerCount }, (_, index) => {
        const spawn = map.spawns[index];
        const tagPlayer = index === 0 ? player : {};
        Object.assign(tagPlayer, {
            x: spawn.x,
            y: spawn.y,
            spawnX: spawn.x,
            spawnY: spawn.y,
            w: TAG_PLAYER_SIZE,
            h: TAG_PLAYER_SIZE,
            vx: 0,
            vy: 0,
            grounded: true,
            bounceJump: false,
            facing: index === 0 || index === 2 ? 'right' : 'left',
            speedUntil: 0,
            jumpUntil: 0,
            shieldUntil: 0,
            shieldCharges: 0
        });
        return tagPlayer;
    });

    document.getElementById('playerThreeControls').hidden = playerCount < 3;
    document.getElementById('playerFourControls').hidden = playerCount < 4;
    document.getElementById('controlsText').textContent = 'ש1: A/D/W | ש2: חצים | ש3: J/L/I | ש4: F/H/T | אספו S למהירות, J לקפיצה או + למגן | 1: כפתורי מסך | Esc: השהיה';
    Object.keys(keys).forEach(key => delete keys[key]);
    document.getElementById('endScreen').hidden = true;
    document.getElementById('homeScreen').hidden = true;
    updateUI();
}

function gameLoop(timestamp) {
    update(timestamp);
    draw(timestamp);
    requestAnimationFrame(gameLoop);
}

function restartGame() {
    if (gameMode === 'tag') {
        startTagMode();
        return;
    }

    startGame(WORLD_RANGES[activeWorld].start, activeWorld);
}

function returnToMenu() {
    gameStarted = false;
    gameFinished = false;
    gameMode = 'levels';
    restoreCampaignCanvas();
    document.body.classList.remove('tag-mode');
    tagMode = null;
    doorTransition = null;
    weaponShots = [];
    Object.keys(keys).forEach(key => delete keys[key]);
    document.getElementById('endScreen').hidden = true;
    document.getElementById('homeScreen').hidden = false;
    updateUI();
    document.getElementById('startGame').focus();
}

function updateSkinPreview() {
    const skin = playerSkins[selectedSkinIndex];
    document.getElementById('skinPreview').src = skin.right.src;
    document.getElementById('skinName').textContent = skin.name;
}

function startGame(levelIndex = 0, world = null) {
    activeWorld = world || (levels[levelIndex].world === 'ice' ? 'ice' : 'first');
    restoreCampaignCanvas();
    gameMode = 'levels';
    document.body.classList.remove('tag-mode');
    gameStarted = true;
    gameFinished = false;
    gameState.currentLevel = levelIndex;
    gameState.deaths = 0;
    weaponShots = [];
    nextWeaponShotAt = 0;
    document.getElementById('endKicker').textContent = WORLD_RANGES[activeWorld].label;
    document.getElementById('endTitle').textContent = 'ניצחת!';
    document.getElementById('endMessage').textContent = `השלמת את כל השלבים ב${WORLD_RANGES[activeWorld].label}.`;
    document.getElementById('endStatLabel').textContent = 'פסילות';
    Object.keys(keys).forEach(key => delete keys[key]);
    document.getElementById('homeScreen').hidden = true;
    loadLevel(levelIndex);
}

function toggleAdminPanel() {
    const panel = document.getElementById('adminPanel');
    const isOpen = panel.hidden;
    panel.hidden = !isOpen;
    document.getElementById('openAdmin').setAttribute('aria-expanded', String(isOpen));
    if (isOpen) document.getElementById('adminPin').focus();
}

async function hashAdminPin(value) {
    const bytes = new TextEncoder().encode(value.trim().toUpperCase());
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function unlockAdmin() {
    const pinInput = document.getElementById('adminPin');
    const message = document.getElementById('adminMessage');

    if (!crypto.subtle) {
        message.textContent = 'האימות אינו נתמך בדפדפן זה';
        return;
    }

    const pinHash = await hashAdminPin(pinInput.value);
    if (pinHash !== ADMIN_PIN_HASH) {
        message.textContent = 'קוד מנהל שגוי';
        pinInput.select();
        return;
    }

    adminAuthenticated = true;
    document.getElementById('adminLoginRow').hidden = true;
    message.textContent = 'גישה אושרה';

    const levelSelect = document.getElementById('adminLevelSelect');
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'בחר שלב';
    placeholder.disabled = true;
    placeholder.selected = true;

    levelSelect.replaceChildren(placeholder, ...levels.map((level, index) => {
        const option = document.createElement('option');
        option.value = index;
        const worldLabel = level.world === 'ice' ? 'עולם הקרח' : 'העולם הראשון';
        const stageLabel = level.boss
            ? level.boss.type === 'yeti' ? 'בוס יטי סופי' : 'בוס'
            : `שלב ${index + 1}`;
        option.textContent = `${worldLabel} - ${stageLabel}`;
        return option;
    }));
    document.getElementById('adminStageControls').hidden = false;
    levelSelect.focus();
}

function startSelectedStage() {
    if (!adminAuthenticated) return;

    const levelIndex = Number(document.getElementById('adminLevelSelect').value);
    if (Number.isInteger(levelIndex) && levelIndex >= 0 && levelIndex < levels.length) {
        startGame(levelIndex);
    }
}

function toggleSound() {
    const muted = toggleSoundMuted();
    const button = document.getElementById('toggleSound');
    button.textContent = muted ? 'צלילים: מושתקים' : 'צלילים: פועלים';
    button.setAttribute('aria-pressed', String(muted));
}

function setMobileMode(enabled) {
    document.body.classList.toggle('mobile-mode', enabled);
    const button = document.getElementById('mobileModeToggle');
    button.textContent = enabled ? 'מצב נייד: פועל' : 'הפעל מצב משחק בנייד';
    button.setAttribute('aria-pressed', String(enabled));
}

function toggleMobileMode() {
    setMobileMode(!document.body.classList.contains('mobile-mode'));
}

function switchSkin() {
    selectedSkinIndex = (selectedSkinIndex + 1) % playerSkins.length;
    updateSkinPreview();
}

function toggleTagSettings() {
    const settings = document.getElementById('tagSettings');
    const isOpen = settings.hidden;
    settings.hidden = !isOpen;
    const homePanel = document.querySelector('.home-panel');
    const toggleButton = document.getElementById('tagSettingsToggle');
    homePanel.classList.toggle('tag-config-open', isOpen);
    toggleButton.setAttribute('aria-expanded', String(isOpen));
    toggleButton.textContent = isOpen ? 'חזרה לתפריט' : 'מצב תופסת - משחק מקומי';

    if (isOpen) {
        document.getElementById('adminPanel').hidden = true;
        document.getElementById('openAdmin').setAttribute('aria-expanded', 'false');
        document.getElementById('tagPlayerCount').focus();
    }
}

function updateFullscreenButton() {
    const button = document.getElementById('fullscreenToggle');
    const fullscreenActive = Boolean(document.fullscreenElement);
    const label = fullscreenActive ? 'יציאה ממסך מלא' : 'הפעל מסך מלא';
    button.textContent = fullscreenActive ? 'יציאה' : '⛶ מסך מלא';
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(fullscreenActive));
    button.title = label;
}

async function toggleFullscreen() {
    try {
        if (document.fullscreenElement) {
            await document.exitFullscreen();
        } else if (document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen();
        } else {
            throw new Error('Fullscreen is not supported');
        }
    } catch {
        const button = document.getElementById('fullscreenToggle');
        button.title = 'מסך מלא אינו נתמך בדפדפן זה';
        button.setAttribute('aria-label', 'מסך מלא אינו נתמך בדפדפן זה');
    }
}

export function initGame() {
    initControls(resetLevel, () => gameMode === 'tag');
    loadIceWorldProgress();
    setMobileMode(window.matchMedia('(pointer: coarse)').matches);
    document.getElementById('fullscreenToggle').addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', updateFullscreenButton);
    document.getElementById('startGame').addEventListener('click', () => startGame(0));
    document.getElementById('startIceWorld').addEventListener('click', () => {
        if (iceWorldUnlocked) startGame(ICE_WORLD_START, 'ice');
    });
    document.getElementById('mobileModeToggle').addEventListener('click', toggleMobileMode);
    document.getElementById('tagSettingsToggle').addEventListener('click', toggleTagSettings);
    document.getElementById('startTagMode').addEventListener('click', startTagMode);
    document.getElementById('toggleSound').addEventListener('click', toggleSound);
    document.getElementById('switchSkin').addEventListener('click', switchSkin);
    document.getElementById('openAdmin').addEventListener('click', toggleAdminPanel);
    document.getElementById('unlockAdmin').addEventListener('click', unlockAdmin);
    document.getElementById('adminLevelSelect').addEventListener('change', startSelectedStage);
    document.getElementById('adminPin').addEventListener('keydown', event => {
        if (event.key === 'Enter') unlockAdmin();
    });
    document.getElementById('startSelectedStage').addEventListener('click', startSelectedStage);
    document.getElementById('playAgain').addEventListener('click', restartGame);
    document.getElementById('btnMenu').addEventListener('click', returnToMenu);
    document.getElementById('endMenu').addEventListener('click', returnToMenu);
    updateSkinPreview();
    loadLevel(0);
    gameLoop();
}