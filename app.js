document.addEventListener('DOMContentLoaded', () => {
    // --- STATE & DOM ELEMENTS ---
    let state = {
        players: [],
        calledNumbers: new Set(),
        gameActive: false,
        winner: null,
    };

    const setupScreen = document.getElementById('setup-screen');
    const gameScreen = document.getElementById('game-screen');
    const playerCountInput = document.getElementById('player-count');
    const startGameBtn = document.getElementById('start-game');
    const generateNumberBtn = document.getElementById('generate-number');
    const calledNumberDisplay = document.getElementById('called-number');
    const bingoCardsContainer = document.getElementById('bingo-cards');
    const winnerMessage = document.getElementById('winner-message');
    const winnerText = document.getElementById('winner-text');
    const newGameBtn = document.getElementById('new-game');

    // --- EVENT LISTENERS ---
    startGameBtn.addEventListener('click', startGame);
    generateNumberBtn.addEventListener('click', handleTurn);
    newGameBtn.addEventListener('click', resetGame);

    // --- GAME LOGIC ---

    function startGame() {
        const playerCount = parseInt(playerCountInput.value, 10);
        if (isNaN(playerCount) || playerCount < 1 || playerCount > 6) {
            alert('Please enter a number of players between 1 and 6.');
            return;
        }

        // Initialize state for a new game
        state.players = [];
        for (let i = 0; i < playerCount; i++) {
            state.players.push(createPlayer(i + 1));
        }
        state.calledNumbers.clear();
        state.gameActive = true;
        state.winner = null;

        // Update UI
        setupScreen.classList.remove('active');
        gameScreen.classList.add('active');
        winnerMessage.classList.add('hidden');
        generateNumberBtn.classList.remove('hidden');
        generateNumberBtn.disabled = false;
        updateDisplays();
        renderAllCards();
    }

    function createPlayer(id) {
        const numbers = new Set();
        while (numbers.size < 25) {
            numbers.add(Math.floor(Math.random() * 25) + 1);
        }
        return {
            id,
            numbers: Array.from(numbers),
            completedLines: 0,
        };
    }

    function handleTurn() {
        if (!state.gameActive) return;

        // Generate a new, unique number
        let newNumber;
        if (state.calledNumbers.size >= 25) {
            alert('All numbers have been called!');
            generateNumberBtn.disabled = true;
            return;
        }
        do {
            newNumber = Math.floor(Math.random() * 25) + 1;
        } while (state.calledNumbers.has(newNumber));

        state.calledNumbers.add(newNumber);

        // Check for wins and update UI
        checkForCompletedLines();
        renderAllCards();
        updateDisplays();
        checkForWinner();
    }
    
    function checkForCompletedLines() {
        state.players.forEach(player => {
            const markedIndices = new Set();
            player.numbers.forEach((num, index) => {
                if (state.calledNumbers.has(num)) {
                    markedIndices.add(index);
                }
            });

            let completedLineCount = 0;
            const lines = [
                // Rows
                [0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14], [15, 16, 17, 18, 19], [20, 21, 22, 23, 24],
                // Columns
                [0, 5, 10, 15, 20], [1, 6, 11, 16, 21], [2, 7, 12, 17, 22], [3, 8, 13, 18, 23], [4, 9, 14, 19, 24],
                // Diagonals
                [0, 6, 12, 18, 24], [4, 8, 12, 16, 20]
            ];

            lines.forEach(line => {
                if (line.every(index => markedIndices.has(index))) {
                    completedLineCount++;
                }
            });

            player.completedLines = Math.min(completedLineCount, 5); // Cap at 5 for BINGO
        });
    }

    function checkForWinner() {
        // Collect all players who reached BINGO
        const winners = state.players.filter(p => p.completedLines >= 5);

        if (winners.length === 0) {
            return; // no winner yet
        }

        // Stop the game and hide generate button
        state.gameActive = false;
        generateNumberBtn.classList.add('hidden');

        if (winners.length === 1) {
            // Single winner (original behavior)
            const winner = winners[0];
            state.winner = winner;
            winnerText.textContent = `Player ${winner.id} wins!`;
        } else {
            // Multiple winners → draw
            state.winner = null; // optional: no single winner
            const list = winners.map(w => `Player ${w.id}`).join(', ');
            winnerText.textContent = `Game is a draw! ${list} won simultaneously.`;
        }

        winnerMessage.classList.remove('hidden');
        showCssConfetti(1500, 150);
    }


    function resetGame() {
        gameScreen.classList.remove('active');
        setupScreen.classList.add('active');
        generateNumberBtn.disabled = false; // Re-enable button for next game
    }

    // --- UI RENDERING ---

    function renderAllCards() {
        bingoCardsContainer.innerHTML = '';
        state.players.forEach(player => {
            const cardElement = document.createElement('div');
            cardElement.className = 'bingo-card';

            // Build grid cells
            const grid = document.createElement('div');
            grid.className = 'bingo-grid';
            player.numbers.forEach(num => {
                const cell = document.createElement('div');
                cell.className = 'cell';
                if (state.calledNumbers.has(num)) cell.classList.add('marked');
                cell.textContent = num;
                grid.appendChild(cell);
            });

            // Build letters container
            const lettersWrap = document.createElement('div');
            lettersWrap.className = 'bingo-letters';
            const bingoLetters = ['B', 'I', 'N', 'G', 'O'];
            bingoLetters.forEach((letter, i) => {
                const span = document.createElement('span');
                span.textContent = letter;
                if (i < player.completedLines) {
                    // Re-trigger animation: remove/add 'completed' with a forced reflow
                    span.classList.remove('completed');
                    // Force reflow before adding (to replay keyframes reliably)
                    // eslint-disable-next-line no-unused-expressions
                    span.offsetWidth;
                    span.classList.add('completed');
                }
                lettersWrap.appendChild(span);
            });

            // Title
            const title = document.createElement('h3');
            title.textContent = `Player ${player.id}`;

            // Compose card
            cardElement.appendChild(title);
            cardElement.appendChild(grid);
            cardElement.appendChild(lettersWrap);
            bingoCardsContainer.appendChild(cardElement);
        });
    }

    function updateDisplays() {
        const calledArr = Array.from(state.calledNumbers);
        const lastCalled = calledArr[calledArr.length - 1] || '-';
        calledNumberDisplay.textContent = lastCalled;
    }
});
function showCssConfetti(duration = 1500, pieces = 120) {
  const overlay = document.getElementById('confetti-overlay');
  overlay.innerHTML = ''; // clear previous
  overlay.classList.remove('hidden');
  overlay.classList.add('show');

  // Create random pieces from all sides
  for (let i = 0; i < pieces; i++) {
    const span = document.createElement('span');
    span.className = 'piece';
    // random horizontal start (some off-screen edges)
    const x = Math.random();
    span.style.left = `${x * 100}vw`;
    // random color hue
    span.style.setProperty('--hue', Math.floor(Math.random() * 360));
    // random delay and speed
    span.style.animationDelay = `${Math.random() * 0.4}s`;
    span.style.animationDuration = `${1000 + Math.random() * 900}ms`;
    // small random size
    span.style.width = `${6 + Math.random() * 6}px`;
    span.style.height = `${10 + Math.random() * 10}px`;
    overlay.appendChild(span);
  }

  // Hide after duration
  setTimeout(() => {
    overlay.classList.remove('show');
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  }, duration);
}
