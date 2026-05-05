(function(){
    const canvas = document.getElementById('snakeCanvas');
    const ctx = canvas.getContext('2d');
    
    const GRID_SIZE = 20;
    const CELL_SIZE = canvas.width / GRID_SIZE;
    
    let snake = [];
    let food = { x: 12, y: 10 };
    let direction = 'RIGHT';
    let nextDirection = 'RIGHT';
    let score = 0;
    let bestScore = 0;
    let gameLoop = null;
    let isGameActive = false;
    let isPaused = false;
    let gameOverFlag = false;
    
    try {
        const savedBest = localStorage.getItem('snakeBestScore');
        if(savedBest !== null && !isNaN(parseInt(savedBest))) {
            bestScore = parseInt(savedBest);
            document.getElementById('bestValue').innerText = bestScore;
        }
    } catch(e) { }
    
    function updateScoreUI() {
        document.getElementById('scoreValue').innerText = score;
        if(score > bestScore) {
            bestScore = score;
            document.getElementById('bestValue').innerText = bestScore;
            try {
                localStorage.setItem('snakeBestScore', bestScore);
            } catch(e) {}
        }
    }
    
    function isCellOccupiedBySnake(x, y) {
        return snake.some(segment => segment.x === x && segment.y === y);
    }
    
    function generateValidFood() {
        const maxAttempts = 5000;
        for(let attempt = 0; attempt < maxAttempts; attempt++) {
            const randX = Math.floor(Math.random() * GRID_SIZE);
            const randY = Math.floor(Math.random() * GRID_SIZE);
            if(!isCellOccupiedBySnake(randX, randY)) {
                food = { x: randX, y: randY };
                return;
            }
        }
        for(let i = 0; i < GRID_SIZE; i++) {
            for(let j = 0; j < GRID_SIZE; j++) {
                if(!isCellOccupiedBySnake(i, j)) {
                    food = { x: i, y: j };
                    return;
                }
            }
        }
        if(snake.length >= GRID_SIZE * GRID_SIZE) {
            gameWinByFullness();
        }
        food = { x: 0, y: 0 };
    }
    
    function gameWinByFullness() {
        if(gameLoop) clearInterval(gameLoop);
        gameLoop = null;
        isGameActive = false;
        gameOverFlag = true;
        document.getElementById('gameStatusText').innerHTML = `✨ ПОБЕДА! СЧЕТ: ${score} ✨`;
        document.getElementById('gameStatusText').style.color = "#ffec80";
        draw();
    }
    
    function gameOver() {
        if(!isGameActive) return;
        if(gameLoop) {
            clearInterval(gameLoop);
            gameLoop = null;
        }
        isGameActive = false;
        gameOverFlag = true;
        isPaused = false;
        document.getElementById('gameStatusText').innerHTML = `💀 ИГРА ОКОНЧЕНА 💀 Счёт: ${score} | Рекорд: ${bestScore}`;
        document.getElementById('gameStatusText').style.color = "#ffb7b7";
        draw();
    }
    
    function togglePause() {
        if(!isGameActive || gameOverFlag) return;
        isPaused = !isPaused;
        if(isPaused) {
            document.getElementById('gameStatusText').innerHTML = "⏸ ПАУЗА | пробел чтобы продолжить ⏸";
            document.getElementById('gameStatusText').style.color = "#ffd966";
        } else {
            document.getElementById('gameStatusText').innerHTML = "🎮 ИГРА АКТИВНА | ▲ ▼ ◀ ▶";
            document.getElementById('gameStatusText').style.color = "#c7ffb1";
        }
        draw();
    }
    
    function gameTick() {
        if(!isGameActive || isPaused) {
            draw();
            return;
        }
        
        const oppMap = { 'UP': 'DOWN', 'DOWN': 'UP', 'LEFT': 'RIGHT', 'RIGHT': 'LEFT' };
        if(nextDirection && oppMap[nextDirection] !== direction) {
            direction = nextDirection;
        }
        
        let newHead = { ...snake[0] };
        switch(direction) {
            case 'RIGHT': newHead.x += 1; break;
            case 'LEFT':  newHead.x -= 1; break;
            case 'UP':    newHead.y -= 1; break;
            case 'DOWN':  newHead.y += 1; break;
        }
        
        const willEat = (newHead.x === food.x && newHead.y === food.y);
        let newSnake = [newHead, ...snake];
        if(!willEat) {
            newSnake.pop();
        }
        
        let collision = false;
        if(newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
            collision = true;
        }
        for(let i = 1; i < newSnake.length; i++) {
            if(newSnake[i].x === newHead.x && newSnake[i].y === newHead.y) {
                collision = true;
                break;
            }
        }
        
        if(collision) {
            gameOver();
            return;
        }
        
        snake = newSnake;
        
        if(willEat) {
            score++;
            updateScoreUI();
            generateValidFood();
            if(snake.length === GRID_SIZE * GRID_SIZE) {
                gameWinByFullness();
                draw();
                return;
            }
        }
        
        draw();
    }
    
    function initGame() {
        if(gameLoop) {
            clearInterval(gameLoop);
            gameLoop = null;
        }
        
        snake = [
            { x: 10, y: 10 },
            { x: 9, y: 10 },
            { x: 8, y: 10 }
        ];
        direction = 'RIGHT';
        nextDirection = 'RIGHT';
        score = 0;
        isGameActive = true;
        isPaused = false;
        gameOverFlag = false;
        updateScoreUI();
        document.getElementById('gameStatusText').innerHTML = '🎮 ИГРА АКТИВНА | ▲ ▼ ◀ ▶';
        document.getElementById('gameStatusText').style.color = "#c7ffb1";
        
        generateValidFood();
        gameLoop = setInterval(gameTick, 120);
    }
    
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        ctx.strokeStyle = "#2c4930";
        ctx.lineWidth = 0.6;
        for(let i = 0; i <= GRID_SIZE; i++) {
            ctx.beginPath();
            ctx.moveTo(i * CELL_SIZE, 0);
            ctx.lineTo(i * CELL_SIZE, canvas.height);
            ctx.stroke();
            ctx.moveTo(0, i * CELL_SIZE);
            ctx.lineTo(canvas.width, i * CELL_SIZE);
            ctx.stroke();
        }
        
        const fx = food.x * CELL_SIZE;
        const fy = food.y * CELL_SIZE;
        ctx.fillStyle = "#ff4f4f";
        ctx.beginPath();
        ctx.arc(fx + CELL_SIZE/2, fy + CELL_SIZE/2, CELL_SIZE * 0.38, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = "#e63900";
        ctx.beginPath();
        ctx.arc(fx + CELL_SIZE/2, fy + CELL_SIZE/2, CELL_SIZE * 0.26, 0, Math.PI*2);
        ctx.fill();
        
        for(let i = 0; i < snake.length; i++) {
            const seg = snake[i];
            const sx = seg.x * CELL_SIZE;
            const sy = seg.y * CELL_SIZE;
            const grad = ctx.createLinearGradient(sx, sy, sx + CELL_SIZE, sy + CELL_SIZE);
            if(i === 0) {
                grad.addColorStop(0, '#63b53e');
                grad.addColorStop(1, '#3d8620');
            } else {
                grad.addColorStop(0, '#4cae2c');
                grad.addColorStop(1, '#308014');
            }
            ctx.fillStyle = grad;
            ctx.fillRect(sx + 1, sy + 1, CELL_SIZE - 2, CELL_SIZE - 2);
            
            if(i === 0) {
                ctx.fillStyle = "#ffffff";
                const eyeSize = CELL_SIZE * 0.18;
                const eyeOffsetX = CELL_SIZE * 0.25;
                const eyeOffsetY = CELL_SIZE * 0.3;
                ctx.beginPath();
                ctx.arc(sx + eyeOffsetX, sy + eyeOffsetY, eyeSize, 0, Math.PI*2);
                ctx.arc(sx + CELL_SIZE - eyeOffsetX, sy + eyeOffsetY, eyeSize, 0, Math.PI*2);
                ctx.fill();
                ctx.fillStyle = "#1f2a0e";
                ctx.beginPath();
                ctx.arc(sx + eyeOffsetX + 1, sy + eyeOffsetY + 1, eyeSize*0.5, 0, Math.PI*2);
                ctx.arc(sx + CELL_SIZE - eyeOffsetX + 1, sy + eyeOffsetY + 1, eyeSize*0.5, 0, Math.PI*2);
                ctx.fill();
            }
        }
        
        if(isPaused && isGameActive && !gameOverFlag) {
            ctx.fillStyle = "rgba(0,0,0,0.65)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.font = `bold ${Math.floor(CELL_SIZE * 1.6)}px monospace`;
            ctx.fillStyle = "#ffeaa7";
            ctx.textAlign = "center";
            ctx.fillText("⏸", canvas.width/2, canvas.height/2);
        }
        
        if(gameOverFlag && !isGameActive) {
            ctx.fillStyle = "rgba(0,0,0,0.7)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.font = `bold ${Math.floor(CELL_SIZE * 1.5)}px monospace`;
            ctx.fillStyle = "#ffb7a0";
            ctx.textAlign = "center";
            ctx.fillText("GAME OVER", canvas.width/2, canvas.height/2);
        }
    }
    
    function handleKeydown(e) {
        const key = e.key;
        if(!isGameActive || gameOverFlag) {
            if(key === ' ' || key === 'Space' || key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight') {
                e.preventDefault();
            }
            return;
        }
        
        const newDir = {
            'ArrowUp': 'UP',
            'ArrowDown': 'DOWN',
            'ArrowLeft': 'LEFT',
            'ArrowRight': 'RIGHT'
        }[key];
        
        if(newDir) {
            e.preventDefault();
            const opposite = {
                'UP': 'DOWN', 'DOWN': 'UP', 'LEFT': 'RIGHT', 'RIGHT': 'LEFT'
            };
            if(opposite[newDir] !== direction) {
                nextDirection = newDir;
            }
        }
        
        if(key === ' ' || key === 'Space') {
            e.preventDefault();
            togglePause();
        }
    }
    
    window.addEventListener('load', () => {
        initGame();
        window.addEventListener('keydown', handleKeydown);
        document.getElementById('restartButton').addEventListener('click', () => {
            if(gameLoop) clearInterval(gameLoop);
            initGame();
        });
    });
})();