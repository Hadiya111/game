(function(){
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const questionOverlay = document.getElementById('questionOverlay');
    const answerInput = document.getElementById('answerInput');
    const submitBtn = document.getElementById('submitAnswer');
    const questionHint = document.getElementById('questionHint');
    const restartBtn = document.getElementById('restartButton');
    const scoreSpan = document.getElementById('scoreValue');
    const bestSpan = document.getElementById('bestValue');
    const difficultyTag = document.getElementById('difficultyTag');
    const gameStatus = document.getElementById('gameStatusText');
    
    const W = canvas.width = 800;
    const H = canvas.height = 400;
    let gameRunning = false;
    let animationId = null;
    let score = 0;
    let bestScore = 0;
    let difficulty = 'normal';
    
    const player = {
        x: 120,
        y: 0,
        width: 28,
        height: 28,
        isOnGround: true,
        velocityY: 0,
        gravity: 0.8,
        jumpPower: -11
    };
    
    const groundY = H - 50;
    let obstacles = [];
    let frameCounter = 0;
    let spawnGap = 65;
    let gameSpeed = 5;
    
    try {
        const saved = localStorage.getItem('parkourBest');
        if(saved) bestScore = parseInt(saved);
        bestSpan.innerText = bestScore;
    } catch(e) {}
    
    function updateScoreUI() {
        scoreSpan.innerText = score;
        if(score > bestScore) {
            bestScore = score;
            bestSpan.innerText = bestScore;
            localStorage.setItem('parkourBest', bestScore);
        }
    }
    
    function handleIdentity() {
        const userName = answerInput.value.trim().toLowerCase();
        
        if(userName === "алия" || userName === "fgjk") {
            questionHint.innerHTML = '❓ Алия и Кайрат канон? (напишите "да" или "нет")';
            answerInput.value = '';
            answerInput.placeholder = 'да / нет';
            
            submitBtn.onclick = () => {
                const secondAnswer = answerInput.value.trim().toLowerCase();
                if(secondAnswer === 'да') {
                    difficulty = 'normal';
                    gameSpeed = 5;
                    spawnGap = 68;
                    difficultyTag.innerText = '⭐ НОРМАЛЬНЫЙ';
                    startGameAfterAuth();
                } else {
                    difficulty = 'hard';
                    gameSpeed = 8;
                    spawnGap = 45;
                    difficultyTag.innerText = '💀 СЛОЖНЫЙ (НАКАЗАНИЕ)';
                    startGameAfterAuth();
                }
                questionHint.innerHTML = '';
            };
            return;
        }
        
        difficulty = 'hard';
        gameSpeed = 8;
        spawnGap = 45;
        difficultyTag.innerText = '💀 СЛОЖНЫЙ (ЧУЖАК)';
        startGameAfterAuth();
    }
    
    function startGameAfterAuth() {
        questionOverlay.style.display = 'none';
        initGame();
    }
    
    submitBtn.onclick = () => {
        if(answerInput.value.trim() === "") {
            questionHint.innerHTML = '⚠️ Введите имя!';
            return;
        }
        handleIdentity();
    };
    
    answerInput.addEventListener('keypress', (e) => {
        if(e.key === 'Enter') submitBtn.click();
    });
    
    function initGame() {
        if(animationId) cancelAnimationFrame(animationId);
        gameRunning = true;
        score = 0;
        updateScoreUI();
        obstacles = [];
        frameCounter = 0;
        player.y = groundY - player.height;
        player.isOnGround = true;
        player.velocityY = 0;
        gameStatus.innerText = '🏃‍♂️ БЕГИ! ПРОБЕЛ/КЛИК — ПРЫЖОК';
        gameStatus.style.color = '#c7ffb1';
        animationId = requestAnimationFrame(gameLoop);
    }
    
    function gameLoop() {
        if(!gameRunning) return;
        updateGame();
        draw();
        animationId = requestAnimationFrame(gameLoop);
    }
    
    function updateGame() {
        player.velocityY += player.gravity;
        player.y += player.velocityY;
        
        if(player.y + player.height >= groundY) {
            player.y = groundY - player.height;
            player.velocityY = 0;
            player.isOnGround = true;
        } else {
            player.isOnGround = false;
        }
        
        frameCounter++;
        let currentSpawnGap = Math.max(35, spawnGap - Math.floor(score / 300));
        if(frameCounter >= currentSpawnGap) {
            frameCounter = 0;
            spawnObstacle();
        }
        
        for(let i = 0; i < obstacles.length; i++) {
            const obs = obstacles[i];
            obs.x -= gameSpeed;
            
            if(player.x < obs.x + obs.w &&
                player.x + player.width > obs.x &&
                player.y < obs.y + obs.h &&
                player.y + player.height > obs.y) {
                gameOver();
                return;
            }
            
            if(!obs.counted && obs.x + obs.w < player.x) {
                obs.counted = true;
                score++;
                updateScoreUI();
            }
        }
        
        obstacles = obstacles.filter(obs => obs.x + obs.w > 0);
    }
    
    function spawnObstacle() {
        const type = Math.floor(Math.random() * 3);
        let w = 22, h = 28;
        let yOffset = groundY - h;
        if(type === 1) {
            w = 30;
            h = 18;
            yOffset = groundY - h - 2;
        } else if(type === 2) {
            w = 20;
            h = 42;
            yOffset = groundY - h;
        }
        
        obstacles.push({
            x: W,
            y: yOffset,
            w: w,
            h: h,
            type: type,
            counted: false
        });
    }
    
    function gameOver() {
        gameRunning = false;
        if(animationId) cancelAnimationFrame(animationId);
        gameStatus.innerText = `💀 ПРОИГРЫШ! Счёт: ${score} | Нажмите НОВАЯ ИГРА 💀`;
        gameStatus.style.color = "#ffb7b7";
        drawGameOver();
    }
    
    function jump() {
        if(!gameRunning) return;
        if(player.isOnGround) {
            player.velocityY = player.jumpPower;
            player.isOnGround = false;
        }
    }
    
    function restartGame() {
        if(animationId) cancelAnimationFrame(animationId);
        gameRunning = false;
        score = 0;
        updateScoreUI();
        obstacles = [];
        frameCounter = 0;
        player.y = groundY - player.height;
        player.velocityY = 0;
        player.isOnGround = true;
        gameRunning = true;
        animationId = requestAnimationFrame(gameLoop);
        gameStatus.innerText = '🏃‍♂️ БЕГИ! ПРОБЕЛ/КЛИК — ПРЫЖОК';
        gameStatus.style.color = '#c7ffb1';
    }
    
    function draw() {
        ctx.clearRect(0, 0, W, H);
        
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, '#95b8d4');
        grad.addColorStop(1, '#cfe4b0');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
        
        ctx.fillStyle = '#FFD966';
        ctx.beginPath();
        ctx.arc(70, 60, 35, 0, Math.PI*2);
        ctx.fill();
        
        ctx.fillStyle = '#6b4c3b';
        ctx.fillRect(0, groundY, W, H - groundY);
        ctx.fillStyle = '#5d8c48';
        ctx.fillRect(0, groundY-7, W, 9);
        
        for(let obs of obstacles) {
            ctx.fillStyle = '#5a3a2a';
            ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
            if(obs.type === 1) {
                ctx.fillStyle = '#b87c4f';
                ctx.fillRect(obs.x+4, obs.y-4, obs.w-8, 6);
            } else if(obs.type === 2) {
                ctx.fillStyle = '#96663b';
                ctx.fillRect(obs.x+3, obs.y-8, obs.w-6, 8);
            }
        }
        
        ctx.fillStyle = '#3c8f40';
        ctx.fillRect(player.x, player.y, player.width, player.height);
        ctx.fillStyle = '#2c6e2c';
        ctx.fillRect(player.x+4, player.y-6, 20, 8);
        ctx.fillStyle = '#ffbc6e';
        ctx.beginPath();
        ctx.arc(player.x+22, player.y+8, 6, 0, Math.PI*2);
        ctx.fill();
        
        if(difficulty === 'hard') {
            ctx.fillStyle = '#aa2e1ecc';
            ctx.fillRect(0, 0, W, 8);
        }
        
        ctx.font = "bold 22px 'Courier New'";
        ctx.fillStyle = '#1a2f1a';
        ctx.fillText(`${score}`, W-60, 55);
    }
    
    function drawGameOver() {
        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.fillRect(0, 0, W, H);
        ctx.font = "bold 28px monospace";
        ctx.fillStyle = "#ffbe8c";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER", W/2, H/2);
        ctx.textAlign = "left";
    }
    
    function handleJump(e) {
        if(e.type === 'keydown') {
            if(e.code === 'Space' || e.code === 'ArrowUp') {
                e.preventDefault();
                jump();
            }
        } else if(e.type === 'click') {
            if(e.target === canvas || e.target.closest('canvas')) {
                jump();
            }
        }
    }
    
    window.addEventListener('keydown', handleJump);
    canvas.addEventListener('click', handleJump);
    restartBtn.addEventListener('click', () => {
        if(questionOverlay.style.display !== 'none') return;
        restartGame();
    });
    
    questionOverlay.style.display = 'flex';
})();