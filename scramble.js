
document.addEventListener("DOMContentLoaded", function () {
    const startButton = document.getElementById("startScramble");
    const difficulty = document.getElementById("scrambleDifficulty");
    const board = document.getElementById("scrambleBoard");
    const timerDisplay = document.getElementById("scrambleTimer");
    const movesDisplay = document.getElementById("scrambleMoves");
    const scoreDisplay = document.getElementById("scrambleScore");
    const resultDisplay = document.getElementById("scrambleResult");

    if (!startButton || !difficulty || !board) {
        console.error("Picture Scramble elements not found.");
        return;
    }

    const pictures = [
        "images/gehlee1.jpg.jfif",
        "images/gehlee2.jpg.jfif",
        "images/gehlee3.jpg.jfif",
        "images/gehlee4.jpg.jfif",
        "images/gehlee5.jpg.jfif.jfif",
        "images/jeo1.jpg.jfif",
        "images/jeo2.jpg.jfif",
        "images/jeo3.jpg.jfif",
        "images/jeo4.jpg.jfif",
        "images/jeolee1.jpg.jfif"
    ];

    let size = 3;
    let tiles = [];
    let moves = 0;
    let seconds = 0;
    let timer = null;
    let gameStarted = false;
    let currentImage = "";

    // Create guide picture
    let guide = document.getElementById("scrambleGuide");

    if (!guide) {
        guide = document.createElement("div");
        guide.id = "scrambleGuide";
        guide.innerHTML = `
            <h3>♡ GUIDE PICTURE ♡</h3>
            <img id="guideImage" src="" alt="Picture Scramble Guide">
            <p>Use this picture as your reference!</p>
        `;
        board.parentNode.insertBefore(guide, board);
    }

    const guideImage = guide.querySelector("#guideImage");

    function updateStats() {
        timerDisplay.textContent =
            String(Math.floor(seconds / 60)).padStart(2, "0") +
            ":" +
            String(seconds % 60).padStart(2, "0");

        movesDisplay.textContent = moves;
        scoreDisplay.textContent = Math.max(0, 1000 - moves * 5 - seconds * 2);
    }

    function stopTimer() {
        clearInterval(timer);
        timer = null;
    }

    function startTimer() {
        stopTimer();

        timer = setInterval(function () {
            seconds++;
            updateStats();
        }, 1000);
    }

    function getBackgroundPosition(tile) {
        const row = Math.floor(tile / size);
        const column = tile % size;

        const x = (column / (size - 1)) * 100;
        const y = (row / (size - 1)) * 100;

        return `${x}% ${y}%`;
    }

    function renderBoard() {
        board.innerHTML = "";
        board.style.gridTemplateColumns = `repeat(${size}, minmax(0, 1fr))`;
        board.style.touchAction = "none";

        tiles.forEach(function (tile, index) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "scramble-tile";

            if (tile === size * size - 1) {
                button.classList.add("empty");
                button.disabled = true;
                button.setAttribute("aria-label", "Empty space");
            } else {
                button.style.backgroundImage = `url("${currentImage}")`;
                button.style.backgroundSize = `${size * 100}% ${size * 100}%`;
                button.style.backgroundPosition = getBackgroundPosition(tile);
                button.setAttribute("aria-label", `Tile ${tile + 1}`);

                let startX = 0;
                let startY = 0;
                let swiped = false;

                button.addEventListener("pointerdown", function (event) {
                    startX = event.clientX;
                    startY = event.clientY;
                    swiped = false;
                });

                button.addEventListener("pointerup", function (event) {
                    const dx = event.clientX - startX;
                    const dy = event.clientY - startY;

                    if (Math.abs(dx) < 25 && Math.abs(dy) < 25) return;

                    swiped = true;

                    let row = Math.floor(index / size);
                    let column = index % size;

                    if (Math.abs(dx) > Math.abs(dy)) {
                        column += dx > 0 ? 1 : -1;
                    } else {
                        row += dy > 0 ? 1 : -1;
                    }

                    if (
                        row >= 0 &&
                        row < size &&
                        column >= 0 &&
                        column < size
                    ) {
                        const targetIndex = row * size + column;

                        if (tiles[targetIndex] === size * size - 1) {
                            moveTile(index);
                        }
                    }
                });

                button.addEventListener("click", function (event) {
                    if (swiped) {
                        swiped = false;
                        event.preventDefault();
                        return;
                    }

                    moveTile(index);
                });
            }

            board.appendChild(button);
        });
    }

    function isAdjacent(index1, index2) {
        const row1 = Math.floor(index1 / size);
        const col1 = index1 % size;
        const row2 = Math.floor(index2 / size);
        const col2 = index2 % size;

        return Math.abs(row1 - row2) + Math.abs(col1 - col2) === 1;
    }

    function moveTile(index) {
        if (!gameStarted) return;

        const emptyIndex = tiles.indexOf(size * size - 1);

        if (!isAdjacent(index, emptyIndex)) return;

        [tiles[index], tiles[emptyIndex]] =
            [tiles[emptyIndex], tiles[index]];

        moves++;
        updateStats();
        renderBoard();

        if (tiles.every((tile, i) => tile === i)) {
            finishGame();
        }
    }

    function shuffleBoard() {
        tiles = Array.from({ length: size * size }, (_, i) => i);

        let previousEmpty = -1;

        for (let i = 0; i < size * size * 30; i++) {
            const emptyIndex = tiles.indexOf(size * size - 1);
            const possibleMoves = [];

            for (let j = 0; j < tiles.length; j++) {
                if (isAdjacent(j, emptyIndex) && j !== previousEmpty) {
                    possibleMoves.push(j);
                }
            }

            const randomMove =
                possibleMoves[Math.floor(Math.random() * possibleMoves.length)];

            [tiles[randomMove], tiles[emptyIndex]] =
                [tiles[emptyIndex], tiles[randomMove]];

            previousEmpty = emptyIndex;
        }
    }

    function finishGame() {
        gameStarted = false;
        stopTimer();

        const finalScore = Math.max(0, 1000 - moves * 5 - seconds * 2);

        resultDisplay.innerHTML = `
            <h2>🎉 YOU DID IT! ♡</h2>
            <p>You completed the JeoLee Picture Scramble!</p>
            <p>Time: ${timerDisplay.textContent}</p>
            <p>Moves: ${moves}</p>
            <p>Final Score: ${finalScore}</p>
            <button id="playAgainScramble" class="profile-btn" type="button">
                PLAY AGAIN
            </button>
        `;

        document.getElementById("playAgainScramble")
            .addEventListener("click", startGame);
    }

    function startGame() {
        size = Number(difficulty.value);

        if (![3, 4, 5].includes(size)) {
            size = 3;
        }

        currentImage = pictures[Math.floor(Math.random() * pictures.length)];

        const image = new Image();

        image.onload = function () {
            stopTimer();

            moves = 0;
            seconds = 0;
            gameStarted = true;

            guideImage.src = currentImage;
            guide.style.display = "block";

            resultDisplay.innerHTML = "";

            shuffleBoard();
            updateStats();
            renderBoard();
            startTimer();
        };

        image.onerror = function () {
            gameStarted = false;
            stopTimer();

            board.innerHTML = `
                <p class="game-message">
                    Image not found! Check your image filenames.
                </p>
            `;
        };

        image.src = currentImage;
    }

    startButton.addEventListener("click", startGame);

    updateStats();
});
