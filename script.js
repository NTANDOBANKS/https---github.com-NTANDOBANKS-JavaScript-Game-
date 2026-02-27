const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const comboEl = document.getElementById('combo-tag');
const overlay = document.getElementById('overlay');
const startBtn = document.getElementById('startBtn');

canvas.width = 400; canvas.height = 600;

let state = {
    score: 0, lives: 3, combo: 0, 
    active: false, particles: [], items: []
};

class Player {
    constructor() {
        this.width = 70; this.height = 10;
        this.x = canvas.width / 2 - 35;
        this.y = canvas.height - 40;
    }
    draw() {
        ctx.fillStyle = '#00ff88';
        ctx.shadowBlur = 15; ctx.shadowColor = '#00ff88';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.shadowBlur = 0;
    }
}

class Item {
    constructor() {
        this.x = Math.random() * (canvas.width - 20) + 10;
        this.y = -20;
        this.size = Math.random() * 5 + 8;
        this.speed = 3 + (state.score / 15);
        this.type = Math.random() > 0.9 ? 'life' : 'point';
    }
    update() {
        this.y += this.speed;
    }
    draw() {
        ctx.fillStyle = this.type === 'life' ? '#ff3e3e' : '#fff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

const player = new Player();

function createParticles(x, y, color) {
    for(let i=0; i<8; i++) {
        state.particles.push({
            x, y, 
            vx: (Math.random()-0.5)*10, vy: (Math.random()-0.5)*10,
            life: 1, color
        });
    }
}

function update() {
    if (!state.active) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    player.draw();

    // Handle Particles
    state.particles.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy; p.life -= 0.02;
        if(p.life <= 0) state.particles.splice(i, 1);
        ctx.fillStyle = `rgba(0, 255, 136, ${p.life})`;
        ctx.fillRect(p.x, p.y, 3, 3);
    });

    // Handle Items
    state.items.forEach((item, i) => {
        item.update();
        item.draw();

        // Collision
        if (item.y + item.size > player.y && item.x > player.x && item.x < player.x + player.width) {
            if(item.type === 'life') state.lives = Math.min(state.lives + 1, 5);
            else {
                state.combo++;
                state.score += (1 * state.combo);
            }
            createParticles(item.x, item.y, '#00ff88');
            state.items.splice(i, 1);
            updateUI();
        } else if (item.y > canvas.height) {
            if(item.type === 'point') {
                state.lives--;
                state.combo = 0;
            }
            state.items.splice(i, 1);
            updateUI();
            if (state.lives <= 0) endGame();
        }
    });

    requestAnimationFrame(update);
}

function updateUI() {
    scoreEl.innerText = state.score;
    livesEl.innerText = state.lives;
    comboEl.style.opacity = state.combo > 1 ? 1 : 0;
    comboEl.innerText = `COMBO x${state.combo}`;
}

canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    player.x = e.clientX - rect.left - player.width / 2;
});

function spawn() {
    if (!state.active) return;
    state.items.push(new Item());
    setTimeout(spawn, Math.max(200, 800 - (state.score * 2)));
}

function startGame() {
    state = { score: 0, lives: 3, combo: 0, active: true, particles: [], items: [] };
    overlay.style.display = 'none';
    updateUI();
    spawn();
    update();
}

function endGame() {
    state.active = false;
    overlay.style.display = 'flex';
    document.getElementById('title').innerText = "WORKOUT OVER";
    document.getElementById('message').innerText = `Final Score: ${state.score}`;
}

startBtn.addEventListener('click', startGame);