
document.addEventListener("DOMContentLoaded", function () {
    const startButton = document.getElementById("startGame");
    const difficulty = document.getElementById("difficulty");
    const gameBoard = document.getElementById("gameBoard");
    const timerDisplay = document.getElementById("timer");
    const movesDisplay = document.getElementById("moves");
    const scoreDisplay = document.getElementById("score");
    const resultDisplay = document.getElementById("result");

    if (!startButton || !difficulty || !gameBoard) {
        console.error("Memory Match elements not found.");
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

    let cards = [];
    let firstCard = null;
    let secondCard = null;
    let lockBoard = false;
    let moves = 0;
    let matches = 0;
    let seconds = 0;
    let timer = null;
    let gameStarted = false;

    function updateStats() {
        timerDisplay.textContent =
            String(Math.floor(seconds / 60)).padStart(2, "0") +
            ":" +
            String(seconds % 60).padStart(2, "0");

        movesDisplay.textContent = moves;
        scoreDisplay.textContent = Math.max(0, 1000 - moves * 10 - seconds * 2);
    }

    function startTimer() {
        clearInterval(timer);

        timer = setInterval(function () {
            seconds++;
            updateStats();
        }, 1000);
    }

    function stopTimer() {
        clearInterval(timer);
        timer = null;
    }

    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }

        return array;
    }

    function startGame() {
        stopTimer();

        const pairCount = Number(difficulty.value);
        const selectedPictures = shuffle([...pictures]).slice(0, pairCount);

        cards = shuffle(
            selectedPictures.flatMap(function (picture, index) {
                return [
                    { id: index, image: picture },
                    { id: index, image: picture }
                ];
            })
        );

        firstCard = null;
        secondCard = null;
        lockBoard = false;
        moves = 0;
        matches = 0;
        seconds = 0;
        gameStarted = true;

        resultDisplay.innerHTML = "";
        gameBoard.innerHTML = "";

        cards.forEach(function (card, index) {
            const cardButton = document.createElement("button");

            cardButton.type = "button";
            cardButton.className = "memory-card";
            cardButton.dataset.id = card.id;
            cardButton.dataset.index = index;
            cardButton.setAttribute("aria-label", "Hidden card");

            cardButton.innerHTML = `
                <span class="card-inner">
                    <span class="card-front">♡</span>
                    <span class="card-back">
                        <img src="${card.image}" alt="JeoLee picture">
                    </span>
                </span>
            `;

            cardButton.addEventListener("click", function () {
                flipCard(cardButton, card);
            });

            gameBoard.appendChild(cardButton);
        });

        updateStats();
        startTimer();
    }

    function flipCard(cardElement, card) {
        if (
            !gameStarted ||
            lockBoard ||
            cardElement.classList.contains("flipped") ||
            cardElement.classList.contains("matched")
        ) {
            return;
        }

        cardElement.classList.add("flipped");
        cardElement.setAttribute("aria-label", "Revealed card");

        if (!firstCard) {
            firstCard = { element: cardElement, card: card };
            return;
        }

        secondCard = { element: cardElement, card: card };
        moves++;

        updateStats();
        checkMatch();
    }

    function checkMatch() {
        lockBoard = true;

        if (firstCard.card.id === secondCard.card.id) {
            firstCard.element.classList.add("matched");
            secondCard.element.classList.add("matched");

            firstCard.element.setAttribute("aria-label", "Matched card");
            secondCard.element.setAttribute("aria-label", "Matched card");

            matches++;
            resetTurn();

            if (matches === cards.length / 2) {
                finishGame();
            }
        } else {
            setTimeout(function () {
                firstCard.element.classList.remove("flipped");
                secondCard.element.classList.remove("flipped");

                firstCard.element.setAttribute("aria-label", "Hidden card");
                secondCard.element.setAttribute("aria-label", "Hidden card");

                resetTurn();
            }, 900);
        }
    }

    function resetTurn() {
        firstCard = null;
        secondCard = null;
        lockBoard = false;
    }

    function finishGame() {
        gameStarted = false;
        stopTimer();

        const finalScore = Math.max(0, 1000 - moves * 10 - seconds * 2);

        resultDisplay.innerHTML = `
            <h2>🎉 YOU DID IT! ♡</h2>
            <p>You completed JeoLee Memory Match!</p>
            <p>Time: ${timerDisplay.textContent}</p>
            <p>Moves: ${moves}</p>
            <p>Final Score: ${finalScore}</p>
            <button id="playAgainMemory" class="profile-btn" type="button">
                PLAY AGAIN
            </button>
        `;

        document.getElementById("playAgainMemory")
            .addEventListener("click", startGame);
    }

    startButton.addEventListener("click", startGame);

    updateStats();
});
