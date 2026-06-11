/**
 * ULTIMATE SNAKE SIMULATION ENGINE V3.2 PREMIUM
 * Preloader Control, Dynamic Favicon Generator, Isolated Logic Matrix & Audio Loops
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
    gridDimensions: 15,    
    initialSpeed: 180,     
    speedMaxLimit: 72,     
    speedStep: 7           
};

// --- AUDIO FREQUENCY SYNTHESIZER ---
class AdvancedSynthAudio {
    constructor() {
        this.ctx = null;
        this.musicInterval = null;
        this.musicStep = 0;
        this.motiveMelody = [110, 130, 146, 165, 110, 130, 196, 165]; 
    }
    
    init() { 
        if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); 
    }
    
    startMusicLoop(speedMs) {
        this.init(); if (!this.ctx) return;
        this.stopMusicLoop();
        this.musicInterval = setInterval(() => {
            if (this.ctx.state === 'suspended') return;
            this.playMusicNote(this.motiveMelody[this.musicStep % this.motiveMelody.length]);
            this.musicStep++;
        }, speedMs * 1.5);
    }

    stopMusicLoop() {
        if (this.musicInterval) clearInterval(this.musicInterval);
    }

    playMusicNote(freq) {
        let osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(); osc.stop(this.ctx.currentTime + 0.18);
    }
    
    playEat() {
        this.init(); if (!this.ctx) return;
        let osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(987.77, this.ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(); osc.stop(this.ctx.currentTime + 0.12);
    }

    playCrash() {
        this.init(); if (!this.ctx) return;
        let osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(30, this.ctx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.22, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(); osc.stop(this.ctx.currentTime + 0.4);
    }

    playUiClick() {
        this.init(); if (!this.ctx) return;
        let osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(349.23, this.ctx.currentTime);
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
        this.audio = new AdvancedSynthAudio();
        
        this.activeMap = 'CLASSIC';
        this.activeSkin = 'BLUE';
        this.highScore = parseInt(localStorage.getItem('V3_SNAKE_HIGHSCORE')) || 0;
        
        this.isPaused = false;
        this.isRunning = false;
        this.logicTimer = null;
        this.visualSegments = [];

        this.generatePremiumFavicon();
        this.initDOM();
        this.initControls();
        this.handlePreloaderShutdown();
    }

    // Natively draws a beautiful high-res Apple favicon directly into browser tabs
    generatePremiumFavicon() {
        const favCanvas = document.createElement('canvas');
        favCanvas.width = 32; favCanvas.height = 32;
        const fCtx = favCanvas.getContext('2d');

        // Draw glossy red apple base
        fCtx.beginPath(); fCtx.fillStyle = '#e53935';
        fCtx.arc(16, 18, 11, 0, Math.PI * 2); fCtx.fill();
        // Leaf stem accent
        fCtx.beginPath(); fCtx.fillStyle = '#7cb342';
        fCtx.ellipse(18, 6, 3, 5, Math.PI / 4, 0, Math.PI * 2); fCtx.fill();

        document.getElementById('dynamic-favicon').href = favCanvas.toDataURL('image/png');
    }

    handlePreloaderShutdown() {
        // Deliberately allow a brief delay for setup to look premium and deliberate
        setTimeout(() => {
            const preloader = document.getElementById('premium-preloader');
            preloader.style.opacity = '0';
            setTimeout(() => {
                preloader.style.display = 'none';
                this.runMenuOpenAnimations();
            }, 500);
        }, 1800);
    }

    initDOM() {
        document.getElementById('start-game-btn').addEventListener('click', () => this.startGame());
        document.getElementById('pause-btn').addEventListener('click', () => this.setPause(true));
        document.getElementById('resume-btn').addEventListener('click', () => this.setPause(false));
        document.getElementById('quit-btn').addEventListener('click', () => this.exitToMenu());
        document.getElementById('restart-btn').addEventListener('click', () => this.startGame());
        document.getElementById('menu-btn').addEventListener('click', () => this.exitToMenu());
        document.getElementById('hud-back-btn').addEventListener('click', () => this.exitToMenu());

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
            document.getElementById('app-container').style.backgroundColor = MAP_THEMES[this.activeMap].appBg;
        });
    }

    runMenuOpenAnimations() {
        document.getElementById('menu-high-score').innerText = this.highScore;
        document.getElementById('high-score-val').innerText = this.highScore;
        document.getElementById('app-container').style.backgroundColor = MAP_THEMES[this.activeMap].appBg;

        gsap.fromTo('#menu-screen .title', { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'back.out(1.4)' });
        gsap.fromTo('.selection-container', { scale: 0.95, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, delay: 0.1 });
        gsap.fromTo('#start-game-btn', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, delay: 0.2 });
    }

    initControls() {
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

        let startX = 0, startY = 0;
        window.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX; startY = e.touches[0].clientY;
        }, { passive: true });

        window.addEventListener('touchmove', (e) => {
            if (this.isPaused || !startX || !startY) return;
            let diffX = e.touches[0].clientX - startX; let diffY = e.touches[0].clientY - startY;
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
        if (targetDir.x !== -this.currentDirection.x || targetDir.y !== -this.currentDirection.y) {
            this.nextDirection = targetDir;
        }
    }

    calibrateCanvasViewport() {
        const wrapper = document.getElementById('canvas-wrapper');
        let optimalSquare = Math.floor(Math.min(wrapper.clientWidth, wrapper.clientHeight));
        if (optimalSquare < 200) optimalSquare = 280;

        this.canvas.width = optimalSquare;
        this.canvas.height = optimalSquare;
        this.tileSize = optimalSquare / CONFIG.gridDimensions;
    }

    startGame() {
        this.audio.playUiClick();
        document.getElementById('gameover-overlay').classList.add('hidden');
        document.getElementById('pause-overlay').classList.add('hidden');

        gsap.to('#menu-screen', { opacity: 0, duration: 0.2, onComplete: () => {
            document.getElementById('menu-screen').classList.add('hidden');
            const gameScreen = document.getElementById('game-screen');
            gameScreen.classList.remove('hidden');
            this.calibrateCanvasViewport();
            gsap.fromTo(gameScreen, { opacity: 0 }, { opacity: 1, duration: 0.25 });
        }});

        const theme = MAP_THEMES[this.activeMap];
        document.getElementById('app-container').style.backgroundColor = theme.appBg;
        document.getElementById('hud-bar').style.backgroundColor = theme.hud;
        document.getElementById('canvas-wrapper').style.backgroundColor = theme.border;

        this.resizeRef = () => this.calibrateCanvasViewport();
        window.addEventListener('resize', this.resizeRef);

        this.score = 0;
        this.gameSpeed = CONFIG.initialSpeed;
        this.currentDirection = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        this.isPaused = false;

        const mid = Math.floor(CONFIG.gridDimensions / 2);
        this.snake = [
            { x: mid, y: mid },
            { x: mid - 1, y: mid },
            { x: mid - 2, y: mid }
        ];

        this.visualSegments = this.snake.map(s => ({ x: s.x, y: s.y }));
        this.spawnApple();
        this.updateHUD();

        this.isRunning = true;
        this.audio.startMusicLoop(this.gameSpeed);
        this.executeNextLogicTick();
        this.renderPipeline();
    }

    executeNextLogicTick() {
        if (this.logicTimer) clearTimeout(this.logicTimer);
        if (!this.isRunning || this.isPaused) return;

        this.logicTimer = setTimeout(() => {
            this.stepForwardGameLogic();
            this.executeNextLogicTick();
        }, this.gameSpeed);
    }

    stepForwardGameLogic() {
        this.currentDirection = this.nextDirection;
        const upcomingHead = {
            x: this.snake[0].x + this.currentDirection.x,
            y: this.snake[0].y + this.currentDirection.y
        };

        if (upcomingHead.x < 0 || upcomingHead.x >= CONFIG.gridDimensions || upcomingHead.y < 0 || upcomingHead.y >= CONFIG.gridDimensions) {
            this.triggerGameOver(); return;
        }
        if (this.snake.some(s => s.x === upcomingHead.x && s.y === upcomingHead.y)) {
            this.triggerGameOver(); return;
        }

        this.snake.unshift(upcomingHead);

        if (upcomingHead.x === this.apple.x && upcomingHead.y === this.apple.y) {
            this.score++;
            this.audio.playEat();
            this.gameSpeed = Math.max(CONFIG.speedMaxLimit, CONFIG.initialSpeed - (this.score * CONFIG.speedStep));
            this.spawnApple();
            this.updateHUD();
            this.audio.startMusicLoop(this.gameSpeed);
            gsap.fromTo('#score-val', { scale: 1.4, color: '#b1f064' }, { scale: 1, color: '#ffffff', duration: 0.2 });
        } else {
            this.snake.pop();
        }

        for (let i = 0; i < this.snake.length; i++) {
            if (!this.visualSegments[i]) {
                const tailFallback = this.visualSegments[this.visualSegments.length - 1] || upcomingHead;
                this.visualSegments.push({ x: tailFallback.x, y: tailFallback.y });
            }
            gsap.to(this.visualSegments[i], {
                x: this.snake[i].x,
                y: this.snake[i].y,
                duration: this.gameSpeed / 1005, 
                ease: 'none'
            });
        }
    }

    spawnApple() {
        let uniqueSpot = false;
        while (!uniqueSpot) {
            this.apple = {
                x: Math.floor(Math.random() * CONFIG.gridDimensions),
                y: Math.floor(Math.random() * CONFIG.gridDimensions)
            };
            uniqueSpot = !this.snake.some(s => s.x === this.apple.x && s.y === this.apple.y);
        }
    }

    updateHUD() {
        document.getElementById('score-val').innerText = this.score;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('V3_SNAKE_HIGHSCORE', this.highScore);
            document.getElementById('high-score-val').innerText = this.highScore;
        }
    }

    renderPipeline() {
        if (!this.isRunning) return;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        const theme = MAP_THEMES[this.activeMap];
        const skin = SKIN_THEMES[this.activeSkin];

        for (let r = 0; r < CONFIG.gridDimensions; r++) {
            for (let c = 0; c < CONFIG.gridDimensions; c++) {
                this.ctx.fillStyle = (r + c) % 2 === 0 ? theme.darkGrass : theme.lightGrass;
                this.ctx.fillRect(c * this.tileSize, r * this.tileSize, this.tileSize + 0.2, this.tileSize + 0.2);
            }
        }

        const targetX = this.apple.x * this.tileSize + this.tileSize / 2;
        const targetY = this.apple.y * this.tileSize + this.tileSize / 2;
        const targetR = (this.tileSize / 2) - 1.5;

        this.ctx.beginPath(); this.ctx.fillStyle = '#e53935';
        this.ctx.arc(targetX, targetY, targetR, 0, Math.PI * 2); this.ctx.fill();
        this.ctx.beginPath(); this.ctx.fillStyle = '#7cb342';
        this.ctx.ellipse(targetX + 2, targetY - targetR, 2, 4, Math.PI / 4, 0, Math.PI * 2); this.ctx.fill();

        for (let i = this.visualSegments.length - 1; i >= 0; i--) {
            const node = this.visualSegments[i];
            if (!node) continue;

            const drawX = node.x * this.tileSize + this.tileSize / 2;
            const drawY = node.y * this.tileSize + this.tileSize / 2;
            const taperFactor = 1.0 - (i / this.visualSegments.length) * 0.35;
            const computedRadius = (this.tileSize / 2) * taperFactor;

            if (i === 0) {
                this.ctx.save();
                this.ctx.translate(drawX, drawY);
                let angle = Math.atan2(this.currentDirection.y, this.currentDirection.x);
                this.ctx.rotate(angle);

                this.ctx.fillStyle = skin.head;
                this.ctx.beginPath(); this.ctx.arc(0, 0, computedRadius + 1, 0, Math.PI * 2); this.ctx.fill();

                this.ctx.fillStyle = skin.eye;
                const socketRadius = computedRadius * 0.35;
                const pupilRadius = socketRadius * 0.5;
                const offset = computedRadius * 0.45;

                this.ctx.beginPath(); this.ctx.arc(offset * 0.4, -offset, socketRadius, 0, Math.PI * 2); this.ctx.fill();
                this.ctx.beginPath(); this.ctx.arc(offset * 0.4, offset, socketRadius, 0, Math.PI * 2); this.ctx.fill();

                this.ctx.fillStyle = '#000000';
                this.ctx.beginPath(); this.ctx.arc(offset * 0.4 + 1, -offset, pupilRadius, 0, Math.PI * 2); this.ctx.fill();
                this.ctx.beginPath(); this.ctx.arc(offset * 0.4 + 1, offset, pupilRadius, 0, Math.PI * 2); this.ctx.fill();
                this.ctx.restore();
            } else {
                this.ctx.fillStyle = skin.body;
                this.ctx.beginPath(); this.ctx.arc(drawX, drawY, computedRadius, 0, Math.PI * 2); this.ctx.fill();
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
            this.audio.stopMusicLoop();
            overlay.classList.remove('hidden');
            gsap.fromTo(overlay.querySelector('.overlay-box'), { scale: 0.75, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.2, ease: 'back.out(1.2)' });
        } else {
            gsap.to(overlay.querySelector('.overlay-box'), { scale: 0.8, opacity: 0, duration: 0.15, onComplete: () => {
                overlay.classList.add('hidden');
                this.audio.startMusicLoop(this.gameSpeed);
                this.executeNextLogicTick();
            }});
        }
    }

    triggerGameOver() {
        this.isRunning = false;
        if (this.logicTimer) clearTimeout(this.logicTimer);
        this.audio.stopMusicLoop();
        this.audio.playCrash();

        document.getElementById('final-score').innerText = this.score;
        const goOverlay = document.getElementById('gameover-overlay');
        goOverlay.classList.remove('hidden');
        gsap.fromTo(goOverlay.querySelector('.overlay-box'), { scale: 0.75, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(1.4)' });
    }

    exitToMenu() {
        this.audio.playUiClick();
        this.isRunning = false;
        if (this.logicTimer) clearTimeout(this.logicTimer);
        this.audio.stopMusicLoop();
        window.removeEventListener('resize', this.resizeRef);

        document.getElementById('gameover-overlay').classList.add('hidden');
        document.getElementById('pause-overlay').classList.add('hidden');
        
        gsap.to('#game-screen', { opacity: 0, duration: 0.2, onComplete: () => {
            document.getElementById('game-screen').classList.add('hidden');
            document.getElementById('menu-screen').classList.remove('hidden');
            gsap.to('#menu-screen', { opacity: 1, duration: 0.2 });
            this.runMenuOpenAnimations();
        }});
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new UltimateSnakeGame();
});