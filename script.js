/**
 * ULTIMATE SNAKE SIMULATION ENGINE
 * Isolated Logic Matrix, GSAP Positional Smooth Interpolation, Native Audio Synthesis
 */

const MAP_THEMES = {
    CLASSIC: { darkGrass: '#aad751', lightGrass: '#a2d149', border: '#4a752c', hud: '#4a752c', appBg: '#578a34' },
    OASIS: { darkGrass: '#e9c46a', lightGrass: '#f4a261', border: '#e76f51', hud: '#264653', appBg: '#2a9d8f' },
    NEON: { darkGrass: '#0f172a', lightGrass: '#1e1b4b', border: '#020617', hud: '#4338ca', appBg: '#1e1e2f' }
};

const SKIN_THEMES = {
    BLUE: { head: '#2a60e4', body: '#4674e9', eye: '#ffffff' },
    RED: { head: '#b71c1c', body: '#d32f2f', eye: '#ffeb3b' },
    GOLD: { head: '#e6a100', body: '#ffb700', eye: '#ffffff' },
    ALBINO: { head: '#e0e0e0', body: '#f5f5f5', eye: '#ff1744' }
};

const CONFIG = {
    gridDimensions: 15,    // Standardized 15x15 balanced tile grid matrix
    initialSpeed: 180,     // Initial ticks speed millisecond spacing
    speedMaxLimit: 75,     // Hard limit speed multiplier boundary
    speedStep: 7           // Acceleration curve step per score point drop
};

class AudioSynthEngine {
    constructor() { this.ctx = null; }
    init() { if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    
    playEat() {
        this.init(); if (!this.ctx) return;
        let osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(); osc.stop(this.ctx.currentTime + 0.1);
    }

    playCrash() {
        this.init(); if (!this.ctx) return;
        let osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(40, this.ctx.currentTime + 0.35);
        gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(); osc.stop(this.ctx.currentTime + 0.35);
    }

    playUiClick() {
        this.init(); if (!this.ctx) return;
        let osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(280, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(); osc.stop(this.ctx.currentTime + 0.05);
    }
}

class UltimateSnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.audio = new AudioSynthEngine();
        
        this.activeMap = 'CLASSIC';
        this.activeSkin = 'BLUE';
        this.highScore = parseInt(localStorage.getItem('ULT_SNAKE_HIGHSCORE')) || 0;
        
        this.isPaused = false;
        this.isRunning = false;
        this.logicTimer = null;

        // Visual trailing position tracker array separate from physics grid loops
        this.visualSegments = [];

        this.initDOM();
        this.initControls();
        this.runMenuOpenAnimations();
    }

    initDOM() {
        document.getElementById('start-game-btn').addEventListener('click', () => this.startGame());
        document.getElementById('pause-btn').addEventListener('click', () => this.setPause(true));
        document.getElementById('resume-btn').addEventListener('click', () => this.setPause(false));
        document.getElementById('quit-btn').addEventListener('click', () => this.exitToMenu());
        document.getElementById('restart-btn').addEventListener('click', () => this.startGame());
        document.getElementById('menu-btn').addEventListener('click', () => this.exitToMenu());

        this.bindSelectorToggles('map-select-zone', (val) => this.activeMap = val);
        this.bindSelectorToggles('skin-select-zone', (val) => this.activeSkin = val);
    }

    bindSelectorToggles(zoneId, callback) {
        const zone = document.getElementById(zoneId);
        zone.addEventListener('click', (e) => {
            const btn = e.target.closest('.select-btn');
            if (!btn) return;
            this.audio.playUiClick();
            zone.querySelectorAll('.select-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            callback(btn.dataset.map || btn.dataset.skin);
        });
    }

    runMenuOpenAnimations() {
        document.getElementById('menu-high-score').innerText = this.highScore;
        document.getElementById('high-score-val').innerText = this.highScore;
        
        // Dynamic application base coloring updates based on choices layout frames
        document.getElementById('app-container').style.backgroundColor = MAP_THEMES[this.activeMap].appBg;

        gsap.fromTo('#menu-screen .title', { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'back.out(1.4)' });
        gsap.fromTo('.selection-container', { scale: 0.95, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, delay: 0.1 });
        gsap.fromTo('#start-game-btn', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, delay: 0.2 });
    }

    initControls() {
        // Desktop Keyboard Inputs
        window.addEventListener('keydown', (e) => {
            if (document.getElementById('game-screen').classList.contains('hidden') || this.isPaused) return;
            let targetDir = null;
            switch(e.key) {
                case 'ArrowUp': case 'w': case 'W': targetDir = { x: 0, y: -1 }; break;
                case 'ArrowDown': case 's': case 'S': targetDir = { x: 0, y: 1 }; break;
                case 'ArrowLeft': case 'a': case 'A': targetDir = { x: -1, y: 0 }; break;
                case 'ArrowRight': case 'd': case 'D': targetDir = { x: 1, y: 0 }; break;
                case ' ': e.preventDefault(); this.setPause(!this.isPaused); return;
            }
            if (targetDir) this.queueDirectionChange(targetDir);
        });

        // Precision Mobile Swipe Handler 
        let startX = 0, startY = 0;
        window.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX; startY = e.touches[0].clientY;
        }, { passive: true });

        window.addEventListener('touchmove', (e) => {
            if (this.isPaused || !startX || !startY) return;
            let diffX = e.touches[0].clientX - startX;
            let diffY = e.touches[0].clientY - startY;
            let targetDir = null;

            if (Math.abs(diffX) > Math.abs(diffY)) {
                if (Math.abs(diffX) > 20) {
                    targetDir = diffX > 0 ? { x: 1, y: 0 } : { x: -1, y: 0 };
                    startX = 0; startY = 0;
                }
            } else {
                if (Math.abs(diffY) > 20) {
                    targetDir = diffY > 0 ? { x: 0, y: 1 } : { x: 0, y: -1 };
                    startX = 0; startY = 0;
                }
            }
            if (targetDir) this.queueDirectionChange(targetDir);
        }, { passive: true });
    }

    queueDirectionChange(targetDir) {
        // Strict system rule: cannot perform instantaneous 180-degree self-reversed vectors turns
        if (targetDir.x !== -this.currentDirection.x || targetDir.y !== -this.currentDirection.y) {
            this.nextDirection = targetDir;
        }
    }

    resizeViewport() {
        const container = document.getElementById('canvas-container');
        const wrapper = document.getElementById('canvas-wrapper');
        
        // Calculate maximum safe pixel layout box size
        let maximumSize = Math.min(wrapper.clientWidth, wrapper.clientHeight);
        
        // Force explicit floor pixel rendering caps to prevent grid subpixel blurry lines artifacts
        maximumSize = Math.floor(maximumSize);

        this.canvas.width = maximumSize;
        this.canvas.height = maximumSize;
        this.tileSize = maximumSize / CONFIG.gridDimensions;
    }

    startGame() {
        this.audio.playUiClick();
        
        document.getElementById('gameover-overlay').classList.add('hidden');
        document.getElementById('pause-overlay').classList.add('hidden');

        gsap.to('#menu-screen', { opacity: 0, duration: 0.25, onComplete: () => {
            document.getElementById('menu-screen').classList.add('hidden');
            const gameScreen = document.getElementById('game-screen');
            gameScreen.classList.remove('hidden');
            gsap.fromTo(gameScreen, { opacity: 0 }, { opacity: 1, duration: 0.3 });
        }});

        const theme = MAP_THEMES[this.activeMap];
        document.getElementById('app-container').style.backgroundColor = theme.appBg;
        document.getElementById('hud-bar').style.backgroundColor = theme.hud;
        document.getElementById('canvas-wrapper').style.backgroundColor = theme.border;

        this.resizeViewport();
        this.resizeBoundRef = () => this.resizeViewport();
        window.addEventListener('resize', this.resizeBoundRef);

        // Reset state variables
        this.score = 0;
        this.gameSpeed = CONFIG.initialSpeed;
        this.currentDirection = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        this.isPaused = false;

        const centerIndex = Math.floor(CONFIG.gridDimensions / 2);
        this.snake = [
            { x: centerIndex, y: centerIndex },
            { x: centerIndex - 1, y: centerIndex },
            { x: centerIndex - 2, y: centerIndex }
        ];

        // Mirror data to visual coordinates array instantly on initialization
        this.visualSegments = this.snake.map(s => ({ x: s.x, y: s.y }));

        this.spawnApple();
        this.updateHUD();

        this.isRunning = true;
        this.scheduleNextLogicTick();
        
        // Fire rendering pipeline loop tracking pass
        this.renderPipeline();
    }

    scheduleNextLogicTick() {
        if (this.logicTimer) clearTimeout(this.logicTimer);
        if (!this.isRunning || this.isPaused) return;

        this.logicTimer = setTimeout(() => {
            this.processLogicTick();
            this.scheduleNextLogicTick();
        }, this.gameSpeed);
    }

    processLogicTick() {
        this.currentDirection = this.nextDirection;
        const headNode = {
            x: this.snake[0].x + this.currentDirection.x,
            y: this.snake[0].y + this.currentDirection.y
        };

        // Out of boundary detection checks
        if (headNode.x < 0 || headNode.x >= CONFIG.gridDimensions || headNode.y < 0 || headNode.y >= CONFIG.gridDimensions) {
            this.gameOver(); return;
        }
        // Core self collision validation tracking passes
        if (this.snake.some(segment => segment.x === headNode.x && segment.y === headNode.y)) {
            this.gameOver(); return;
        }

        this.snake.unshift(headNode);

        // Apple validation coordinates drops hit tracking check
        if (headNode.x === this.apple.x && headNode.y === this.apple.y) {
            this.score++;
            this.audio.playEat();
            this.gameSpeed = Math.max(CONFIG.speedMaxLimit, CONFIG.initialSpeed - (this.score * CONFIG.speedStep));
            this.spawnApple();
            this.updateHUD();
            gsap.fromTo('#score-val', { scale: 1.3, color: '#b1f064' }, { scale: 1, color: '#ffffff', duration: 0.2 });
        } else {
            this.snake.pop();
        }

        // SMOOTH THE SEGMETS: Animate visual coordinates over to structural coordinates via GSAP smoothly
        for (let i = 0; i < this.snake.length; i++) {
            if (!this.visualSegments[i]) {
                // If the snake grew, drop an item element into the trail array structure directly
                const fallback = this.visualSegments[this.visualSegments.length - 1] || headNode;
                this.visualSegments.push({ x: fallback.x, y: fallback.y });
            }
            // GSAP interpolates visual items perfectly toward structural positions over timeline frames
            gsap.to(this.visualSegments[i], {
                x: this.snake[i].x,
                y: this.snake[i].y,
                duration: this.gameSpeed / 1000,
                ease: 'none' // Absolute linear consistency prevents weird stretching behaviors
            });
        }
    }

    spawnApple() {
        let accurateSpot = false;
        while (!accurateSpot) {
            this.apple = {
                x: Math.floor(Math.random() * CONFIG.gridDimensions),
                y: Math.floor(Math.random() * CONFIG.gridDimensions)
            };
            accurateSpot = !this.snake.some(s => s.x === this.apple.x && s.y === this.apple.y);
        }
    }

    updateHUD() {
        document.getElementById('score-val').innerText = this.score;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('ULT_SNAKE_HIGHSCORE', this.highScore);
            document.getElementById('high-score-val').innerText = this.highScore;
        }
    }

    renderPipeline() {
        if (!this.isRunning) return;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        const map = MAP_THEMES[this.activeMap];
        const skin = SKIN_THEMES[this.activeSkin];

        // 1. DRAW CHECKERBOARD ARENA TILES
        for (let r = 0; r < CONFIG.gridDimensions; r++) {
            for (let c = 0; c < CONFIG.gridDimensions; c++) {
                this.ctx.fillStyle = (r + c) % 2 === 0 ? map.darkGrass : map.lightGrass;
                this.ctx.fillRect(c * this.tileSize, r * this.tileSize, this.tileSize + 0.2, this.tileSize + 0.2);
            }
        }

        // 2. DRAW FRUIT TARGET
        const apX = this.apple.x * this.tileSize + this.tileSize / 2;
        const apY = this.apple.y * this.tileSize + this.tileSize / 2;
        const apR = (this.tileSize / 2) - 1.5;

        this.ctx.beginPath(); this.ctx.fillStyle = '#e53935';
        this.ctx.arc(apX, apY, apR, 0, Math.PI * 2); this.ctx.fill();
        // Leaf Accent structure attachment
        this.ctx.beginPath(); this.ctx.fillStyle = '#7cb342';
        this.ctx.ellipse(apX + 2, apY - apR, 2, 4, Math.PI / 4, 0, Math.PI * 2); this.ctx.fill();

        // 3. RENDER HIGHER INTENSITY SMOOTHED SNAKE SEGMENTS INTERPOLATIONS
        // Step backward so body scales tuck under head elements properly
        for (let i = this.visualSegments.length - 1; i >= 0; i--) {
            const seg = this.visualSegments[i];
            if (!seg) continue;

            const cX = seg.x * this.tileSize + this.tileSize / 2;
            const cY = seg.y * this.tileSize + this.tileSize / 2;
            
            // Anatomical width tapering curve down length of segments trail
            const widthTaper = 1.0 - (i / this.visualSegments.length) * 0.35;
            const radius = (this.tileSize / 2) * widthTaper;

            if (i === 0) {
                // HEAD TRANSFORMS INTEGRATION MATRIX HOOKS
                this.ctx.save();
                this.ctx.translate(cX, cY);
                
                let angle = Math.atan2(this.currentDirection.y, this.currentDirection.x);
                this.ctx.rotate(angle);

                this.ctx.fillStyle = skin.head;
                this.ctx.beginPath(); this.ctx.arc(0, 0, radius + 1, 0, Math.PI * 2); this.ctx.fill();

                // DYNAMIC HEAD DIRECTION LOOK EYE BALLS TRACKERS
                this.ctx.fillStyle = skin.eye;
                const eyeSocketSize = radius * 0.35;
                const eyePupilSize = eyeSocketSize * 0.5;
                const displacementOffset = radius * 0.45;

                let eye1_Y = -displacementOffset;
                let eye2_Y = displacementOffset;
                let eye_X = displacementOffset * 0.4;

                this.ctx.beginPath(); this.ctx.arc(eye_X, eye1_Y, eyeSocketSize, 0, Math.PI * 2); this.ctx.fill();
                this.ctx.beginPath(); this.ctx.arc(eye_X, eye2_Y, eyeSocketSize, 0, Math.PI * 2); this.ctx.fill();

                this.ctx.fillStyle = '#000000';
                this.ctx.beginPath(); this.ctx.arc(eye_X + 1, eye1_Y, eyePupilSize, 0, Math.PI * 2); this.ctx.fill();
                this.ctx.beginPath(); this.ctx.arc(eye_X + 1, eye2_Y, eyePupilSize, 0, Math.PI * 2); this.ctx.fill();

                this.ctx.restore();
            } else {
                // STANDARD SCALES NODES COMPONENT
                this.ctx.fillStyle = skin.body;
                this.ctx.beginPath(); this.ctx.arc(cX, cY, radius, 0, Math.PI * 2); this.ctx.fill();
            }
        }

        requestAnimationFrame(() => this.renderPipeline());
    }

    setPause(pauseState) {
        if (!this.isRunning) return;
        this.audio.playUiClick();
        this.isPaused = pauseState;
        
        const overlay = document.getElementById('pause-overlay');
        if (this.isPaused) {
            clearTimeout(this.logicTimer);
            overlay.classList.remove('hidden');
            gsap.fromTo(overlay.querySelector('.overlay-box'), { scale: 0.75, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: 'back.out(1.4)' });
        } else {
            gsap.to(overlay.querySelector('.overlay-box'), { scale: 0.8, opacity: 0, duration: 0.15, onComplete: () => {
                overlay.classList.add('hidden');
                this.scheduleNextLogicTick();
            }});
        }
    }

    gameOver() {
        this.isRunning = false;
        if (this.logicTimer) clearTimeout(this.logicTimer);
        this.audio.playCrash();

        document.getElementById('final-score').innerText = this.score;
        const goOverlay = document.getElementById('gameover-overlay');
        goOverlay.classList.remove('hidden');
        
        gsap.fromTo(goOverlay.querySelector('.overlay-box'), { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(1.5)' });
    }

    exitToMenu() {
        this.audio.playUiClick();
        this.isRunning = false;
        if (this.logicTimer) clearTimeout(this.logicTimer);
        window.removeEventListener('resize', this.resizeBoundRef);

        document.getElementById('gameover-overlay').classList.add('hidden');
        document.getElementById('pause-overlay').classList.add('hidden');
        
        gsap.to('#game-screen', { opacity: 0, duration: 0.25, onComplete: () => {
            document.getElementById('game-screen').classList.add('hidden');
            document.getElementById('menu-screen').classList.remove('hidden');
            gsap.to('#menu-screen', { opacity: 1, duration: 0.25 });
            this.runMenuOpenAnimations();
        }});
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new UltimateSnakeGame();
});