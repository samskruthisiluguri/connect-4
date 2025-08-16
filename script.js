const ROWS = 6, COLS = 7;
let grid, currentPlayer, gameOver;
let moveHistory = [];
let scores = { 1: 0, 2: 0, draw: 0 };

const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const newGameBtn = document.getElementById('newGameBtn');
const resetBtn = document.getElementById('resetBtn');
const undoBtn = document.getElementById('undoBtn');
const themeBtn = document.getElementById('themeBtn');
const scoreP1 = document.getElementById('scoreP1');
const scoreP2 = document.getElementById('scoreP2');
const drawsEl = document.getElementById('draws');

initAll();

function initAll() {
  boardEl.style.setProperty('--cols', COLS);
  boardEl.style.setProperty('--rows', ROWS);
  createBoardCells();
  newRound();
  attachEvents();
}

function createBoardCells() {
  boardEl.innerHTML = '';
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      const dropzone = document.createElement('div');
      dropzone.className = 'dropzone';
      dropzone.tabIndex = 0;
      dropzone.setAttribute('role', 'button');
      dropzone.setAttribute('aria-label', `Drop disc in column ${c+1}`);
      dropzone.addEventListener('click', () => handleMove(c));
      dropzone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleMove(c); } });
      const disc = document.createElement('div');
      disc.className = 'disc';
      cell.appendChild(disc);
      cell.appendChild(dropzone);
      boardEl.appendChild(cell);
    }
  }
}

function newRound() {
  grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  currentPlayer = 1;
  gameOver = false;
  moveHistory = [];
  render();
  setStatus(`Player <strong style="color: var(--p1)">Red</strong> to move.`);
  enableInputs(true);
}

function resetAll() {
  scores = { 1: 0, 2: 0, draw: 0 };
  updateScoreLabels();
  newRound();
}

function attachEvents() {
  newGameBtn.addEventListener('click', newRound);
  resetBtn.addEventListener('click', resetAll);
  undoBtn.addEventListener('click', undoMove);
  themeBtn.addEventListener('click', toggleTheme);
}

function toggleTheme() {
  document.documentElement.classList.toggle('light-theme');
}

function handleMove(col) {
  if (gameOver) return;
  const row = findAvailableRow(col);
  if (row === -1) return;
  grid[row][col] = currentPlayer;
  moveHistory.push({ row, col, player: currentPlayer });
  animateDisc(row, col, currentPlayer);
  const winData = checkWin(row, col, currentPlayer);
  const isBoardFull = grid.every(r => r.every(v => v !== 0));
  if (winData.win) {
    gameOver = true;
    highlightWin(winData.cells);
    scores[currentPlayer]++;
    updateScoreLabels();
    const color = currentPlayer === 1 ? 'var(--p1)' : 'var(--p2)';
    const name = currentPlayer === 1 ? 'Red' : 'Yellow';
    setStatus(`🎉 <strong style="color:${color}">${name}</strong> wins! Start a new round?`);
    enableInputs(false);
    return;
  }
  if (isBoardFull) {
    gameOver = true;
    scores.draw++;
    updateScoreLabels();
    setStatus('🤝 It\'s a draw! Start a new round?');
    enableInputs(false);
    return;
  }
  currentPlayer = currentPlayer === 1 ? 2 : 1;
  setStatus(currentPlayer === 1 ? 'Player <strong style="color: var(--p1)">Red</strong> to move.' : 'Player <strong style="color: var(--p2)">Yellow</strong> to move.');
}

function undoMove() {
  if (moveHistory.length === 0 || gameOver) return;
  const last = moveHistory.pop();
  grid[last.row][last.col] = 0;
  const disc = getDiscEl(last.row, last.col);
  disc.className = 'disc';
  disc.style.opacity = '0';
  disc.style.transform = 'translateY(-160%)';
  currentPlayer = last.player;
  setStatus(currentPlayer === 1 ? 'Undo ✓ — Player <strong style="color: var(--p1)">Red</strong> to move.' : 'Undo ✓ — Player <strong style="color: var(--p2)">Yellow</strong> to move.');
}

function findAvailableRow(col) { for (let r = ROWS - 1; r >= 0; r--) { if (grid[r][col] === 0) return r; } return -1; }
function animateDisc(row, col, player) { const disc = getDiscEl(row, col); disc.classList.add(player === 1 ? 'p1' : 'p2'); requestAnimationFrame(() => disc.classList.add('show')); }
function getDiscEl(row, col) { return boardEl.children[row * COLS + col].querySelector('.disc'); }
function render() { for (let r = 0; r < ROWS; r++) { for (let c = 0; c < COLS; c++) { const v = grid[r][c]; const disc = getDiscEl(r, c); disc.className = 'disc'; if (v === 1) disc.classList.add('p1', 'show'); if (v === 2) disc.classList.add('p2', 'show'); } } }
function setStatus(html) { statusEl.innerHTML = html; }
function enableInputs(enabled) { const zones = boardEl.querySelectorAll('.dropzone'); zones.forEach(z => z.style.pointerEvents = enabled ? 'auto' : 'none'); undoBtn.disabled = !enabled || moveHistory.length === 0; }
function updateScoreLabels() { scoreP1.textContent = `Red: ${scores[1]}`; scoreP2.textContent = `Yellow: ${scores[2]}`; drawsEl.textContent = `Draws: ${scores.draw}`; }
function checkWin(row, col, player) { const dirs = [[0, 1],[1, 0],[1, 1],[1, -1]]; for (const [dr, dc] of dirs) { const cells = [[row, col]]; let r = row + dr, c = col + dc; while (inBounds(r, c) && grid[r][c] === player) { cells.push([r, c]); r += dr; c += dc; } r = row - dr; c = col - dc; while (inBounds(r, c) && grid[r][c] === player) { cells.unshift([r, c]); r -= dr; c -= dc; } if (cells.length >= 4) return { win: true, cells: cells.slice(0, 4) }; } return { win: false, cells: [] }; }
function inBounds(r, c) { return r >= 0 && r < ROWS && c >= 0 && c < COLS; }
function highlightWin(cells) { cells.forEach(([r, c]) => { const disc = getDiscEl(r, c); disc.classList.add('win'); }); }
