(function(){
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreSpan = document.getElementById('scoreValue');
    const bestSpan = document.getElementById('bestValue');
    const livesSpan = document.getElementById('livesValue');
    const restartBtn = document.getElementById('restartButton');
    const gameStatus = document.getElementById('gameStatusText');
    
    const W = canvas.width = 900;
    const H = canvas.height = 600;
    
    const player = {
        x: W/2,
        y: H - 70,
        width: 38,
        height: 38,
        lives: 3,
        invincibleFrames: 0,
        shotCooldown: 0
    };
    
    let playerBullets = [];
    const BULLET_SPEED = -7;
    const PLAYER_SHOOT_DELAY = 10;
    
    let enemies = [];
    let enemyBullets = [];
    let score = 0;
    let bestScore = 0;
    let gameRunning = true;
    let animationId = null;
    let enemySpawnCounter = 0;
    
    let stars = [];
    for(let i = 0; i < 200; i++) {
        stars.push({
            x: Math.random() * W,
            y: Math.random() * H,
            size: Math.random() * 2 + 1,
            alpha: Math.random() * 0.7 + 0.3
        });
    }
    
    try {
        const saved = localStorage.getItem('starWarsShooterBest');
        if(saved) bestScore = parseInt(saved);
        bestSpan.innerText = bestScore;
    } catch(e) {}
    
    function updateUI() {
        scoreSpan.innerText = score;
        livesSpan.innerText = player.lives;
        if(score > bestScore) {
            bestScore = score;
            bestSpan.innerText = bestScore;
            localStorage.setItem('starWarsShooterBest', bestScore);
        }
    }
    
    function spawnEnemy() {
        const type = Math.floor(Math.random() * 3);
        let hp = 1;
        let color = '#8b8b8b';
        let scoreValue = 10;
        let width = 32;
        let height = 32;
        let shootDelay = 45 + Math.random() * 30;
        
        if(type === 0) {
            hp = 1;
            scoreValue = 10;
            width = 32;
            height = 32;
            color = '#6c7a89';
        } else if(type === 1) {
            hp = 2;
            scoreValue = 25;
            width = 40;
            height = 36;
            color = '#bd8a4a';
            shootDelay = 35;
        } else {
            hp = 1;
            scoreValue = 15;
            width = 28;
            height = 28;
            color = '#5aa9dd';
        }
        
        enemies.push({
            x: Math.random() * (W - width) + width/2,
            y: -height,
            width: width,
            height: height,
            hp: hp,
            maxHp: hp,
            type: type,
            color: color,
            score: scoreValue,
            shootTimer: Math.floor(Math.random() * 30),
            shootDelay: shootDelay,
            speedY: 2 + Math.random() * 2.2 + (score/500)
        });
    }
    
    function enemyShoot(e) {
        enemyBullets.push({
            x: e.x + e.width/2 - 3,
            y: e.y + e.height/2,
            w: 5,
            h: 12,
            speedY: 5
        });
    }
    
    function shootFromPlayer() {
        if(player.shotCooldown > 0) return;
        playerBullets.push({
            x: player.x + player.width/2 - 3,
            y: player.y - 8,
            w: 6,
            h: 14,
            speedY: BULLET_SPEED
        });
        player.shotCooldown = PLAYER_SHOOT_DELAY;
    }
    
    function updateGame() {
        if(!gameRunning) return;
        
        if(player.shotCooldown > 0) player.shotCooldown--;
        if(player.invincibleFrames > 0) player.invincibleFrames--;
        
        for(let i = 0; i < playerBullets.length; i++) {
            playerBullets[i].y += playerBullets[i].speedY;
            if(playerBullets[i].y + playerBullets[i].h < 0 || playerBullets[i].y > H) {
                playerBullets.splice(i,1);
                i--;
            }
        }
        
        for(let i = 0; i < enemies.length; i++) {
            const e = enemies[i];
            e.y += e.speedY;
            
            if(e.y > 0 && e.y < H) {
                e.shootTimer = (e.shootTimer || 0) + 1;
                if(e.shootTimer >= e.shootDelay) {
                    e.shootTimer = 0;
                    enemyShoot(e);
                }
            }
            
            if(e.y + e.height > H + 100 || e.y + e.height < -100) {
                enemies.splice(i,1);
                i--;
                continue;
            }
            
            if(player.invincibleFrames === 0 && 
                player.x < e.x + e.width && player.x + player.width > e.x &&
                player.y < e.y + e.height && player.y + player.height > e.y) {
                player.lives--;
                updateUI();
                if(player.lives <= 0) {
                    gameOver();
                    return;
                }
                player.invincibleFrames = 45;
                enemies.splice(i,1);
                i--;
                continue;
            }
            
            for(let j = 0; j < playerBullets.length; j++) {
                const bullet = playerBullets[j];
                if(bullet.x < e.x + e.width && bullet.x + bullet.w > e.x &&
                   bullet.y < e.y + e.height && bullet.y + bullet.h > e.y) {
                    playerBullets.splice(j,1);
                    e.hp--;
                    if(e.hp <= 0) {
                        score += e.score;
                        updateUI();
                        enemies.splice(i,1);
                        i--;
                    }
                    break;
                }
            }
        }
        
        for(let i = 0; i < enemyBullets.length; i++) {
            const eb = enemyBullets[i];
            eb.y += eb.speedY;
            if(eb.y + eb.h > H + 50 || eb.y < -50) {
                enemyBullets.splice(i,1);
                i--;
                continue;
            }
            if(player.invincibleFrames === 0 && 
               eb.x < player.x + player.width && eb.x + eb.w > player.x &&
               eb.y < player.y + player.height && eb.y + eb.h > player.y) {
                player.lives--;
                updateUI();
                enemyBullets.splice(i,1);
                if(player.lives <= 0) {
                    gameOver();
                    return;
                }
                player.invincibleFrames = 40;
                i--;
            }
        }
        
        enemySpawnCounter++;
        let spawnRate = Math.max(25, 48 - Math.floor(score / 350));
        if(enemySpawnCounter >= spawnRate) {
            enemySpawnCounter = 0;
            if(enemies.length < 12) spawnEnemy();
        }
        
        if(mouseDown || spaceDown) {
            shootFromPlayer();
        }
    }
    
    function gameOver() {
        gameRunning = false;
        gameStatus.innerText = `💥 ИГРА ОКОНЧЕНА! Счёт: ${score} | Нажмите "НОВАЯ ИГРА" 💥`;
        gameStatus.style.color = "#ffaa88";
        if(animationId) cancelAnimationFrame(animationId);
        drawGameOverScreen();
    }
    
    function restartGame() {
        gameRunning = true;
        score = 0;
        player.lives = 3;
        player.invincibleFrames = 0;
        player.x = W/2;
        player.y = H - 70;
        playerBullets = [];
        enemies = [];
        enemyBullets = [];
        enemySpawnCounter = 5;
        updateUI();
        gameStatus.innerText = '🚀 МЫШЬ — ДВИЖЕНИЕ | ЛКМ / ПРОБЕЛ — СТРЕЛЬБА';
        gameStatus.style.color = "#ffeca2";
        if(animationId) cancelAnimationFrame(animationId);
        animationId = requestAnimationFrame(gameLoop);
    }
    
    function drawStars() {
        for(let s of stars) {
            ctx.fillStyle = `rgba(255, 240, 200, ${s.alpha})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI*2);
            ctx.fill();
        }
    }
    
    function drawPlayer() {
        ctx.save();
        ctx.shadowBlur = 8;
        ctx.shadowColor = "#2ad4ff";
        ctx.fillStyle = '#bcbc9a';
        ctx.beginPath();
        ctx.moveTo(player.x + player.width/2, player.y - 8);
        ctx.lineTo(player.x + player.width-6, player.y + player.height-10);
        ctx.lineTo(player.x + player.width-12, player.y + player.height-4);
        ctx.lineTo(player.x + player.width/2, player.y + player.height-12);
        ctx.lineTo(player.x + 12, player.y + player.height-4);
        ctx.lineTo(player.x + 6, player.y + player.height-10);
        ctx.fill();
        ctx.fillStyle = '#7e8c8d';
        ctx.fillRect(player.x+12, player.y-4, 14, 12);
        ctx.fillStyle = '#9eae86';
        ctx.fillRect(player.x-6, player.y+12, 8, 14);
        ctx.fillRect(player.x+player.width-2, player.y+12, 8, 14);
        
        if(player.invincibleFrames > 0 && (Math.floor(Date.now()/50) % 3 === 0)) {
            ctx.globalAlpha = 0.5;
        }
        ctx.fillStyle = '#ffcc55';
        ctx.beginPath();
        ctx.arc(player.x+player.width/2, player.y+player.height-6, 6, 0, Math.PI*2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.restore();
    }
    
    function drawEnemies() {
        for(let e of enemies) {
            ctx.save();
            ctx.shadowBlur = 4;
            ctx.shadowColor = "#a00";
            ctx.fillStyle = e.color;
            ctx.fillRect(e.x, e.y, e.width, e.height);
            ctx.fillStyle = '#333';
            ctx.fillRect(e.x+ e.width*0.3, e.y-5, e.width*0.4, 8);
            if(e.type === 1) {
                ctx.fillStyle = '#aa6f3c';
                ctx.fillRect(e.x+5, e.y+6, e.width-10, 6);
            } else if(e.type === 2) {
                ctx.fillStyle = '#5f9eff';
                ctx.beginPath();
                ctx.moveTo(e.x+e.width/2, e.y-6);
                ctx.lineTo(e.x+8, e.y+4);
                ctx.lineTo(e.x+e.width-8, e.y+4);
                ctx.fill();
            }
            if(e.maxHp > 1) {
                ctx.fillStyle = '#dd4444';
                ctx.fillRect(e.x, e.y-8, e.width, 5);
                ctx.fillStyle = '#44ff44';
                ctx.fillRect(e.x, e.y-8, e.width * (e.hp/e.maxHp), 5);
            }
            ctx.restore();
        }
    }
    
    function drawBullets() {
        for(let b of playerBullets) {
            ctx.fillStyle = '#f0f05a';
            ctx.shadowBlur = 6;
            ctx.fillRect(b.x, b.y, b.w, b.h);
        }
        for(let eb of enemyBullets) {
            ctx.fillStyle = '#ff5555';
            ctx.fillRect(eb.x, eb.y, eb.w, eb.h);
        }
        ctx.shadowBlur = 0;
    }
    
    function drawGameOverScreen() {
        ctx.fillStyle = "rgba(0,0,0,0.75)";
        ctx.fillRect(0, 0, W, H);
        ctx.font = "bold 32px 'Orbitron'";
        ctx.fillStyle = "#ffaa66";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER", W/2, H/2-30);
        ctx.font = "18px monospace";
        ctx.fillStyle = "#ddbb88";
        ctx.fillText("Нажмите 'НОВАЯ ИГРА'", W/2, H/2+30);
        ctx.textAlign = "left";
    }
    
    function draw() {
        ctx.clearRect(0, 0, W, H);
        drawStars();
        ctx.fillStyle = "#16203a30";
        ctx.fillRect(0, 0, W, H);
        drawEnemies();
        drawBullets();
        drawPlayer();
        ctx.font = "bold 26px 'Orbitron'";
        ctx.fillStyle = "#fed97a";
        ctx.shadowBlur = 3;
        ctx.fillText("⚡"+score, W-100, 55);
        ctx.font = "14px monospace";
        ctx.fillStyle = "#bbd9ff";
        ctx.fillText("IMPERIAL FORCES", W-150, 90);
        ctx.shadowBlur = 0;
    }
    
    function gameLoop() {
        if(!gameRunning) {
            drawGameOverScreen();
            animationId = requestAnimationFrame(gameLoop);
            return;
        }
        updateGame();
        draw();
        animationId = requestAnimationFrame(gameLoop);
    }
    
    let mouseDown = false;
    let spaceDown = false;
    
    function handleMouseMove(e) {
        if(!gameRunning) return;
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        let mouseX = (e.clientX - rect.left) * scaleX;
        mouseX = Math.min(Math.max(mouseX, 10), W - player.width - 10);
        player.x = mouseX;
    }
    
    function handleMouseDown(e) {
        e.preventDefault();
        mouseDown = true;
        if(gameRunning) shootFromPlayer();
    }
    function handleMouseUp() { mouseDown = false; }
    function handleKeyDown(e) {
        if(e.code === 'Space') {
            e.preventDefault();
            spaceDown = true;
            if(gameRunning) shootFromPlayer();
        }
    }
    function handleKeyUp(e) {
        if(e.code === 'Space') spaceDown = false;
    }
    
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    restartBtn.addEventListener('click', () => restartGame());
    
    player.x = W/2;
    player.y = H - 70;
    updateUI();
    animationId = requestAnimationFrame(gameLoop);
})();