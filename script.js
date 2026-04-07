const game = document.getElementById("game");
const playerScoreEl = document.getElementById("playerScore");
const aiScoreEl = document.getElementById("aiScore");
const playAgainBtn = document.getElementById("playAgainBtn");
const difficultySelect = document.getElementById("difficultySelect");

let symbols;
let flipped;
let matched;
let aiMemory;
let playerTurn;
let playerScore = 0;
let aiScore = 0;

startGame();

function startGame() {
  game.innerHTML = "";
  playAgainBtn.style.display = "none";

  symbols = ["🍎","🍎","🍌","🍌","🍇","🍇","🍒","🍒",
             "🍉","🍉","🥝","🥝","🍍","🍍","🍑","🍑"];

  symbols.sort(() => Math.random() - 0.5);

  flipped = [];
  matched = [];
  aiMemory = {};
  playerTurn = true;

  symbols.forEach((symbol, index) => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.dataset.symbol = symbol;
    card.dataset.index = index;

    card.addEventListener("click", () => {
      if (playerTurn) flipCard(card);
    });

    game.appendChild(card);
  });
}

function flipCard(card) {
  if (flipped.length === 2) return;
  if (card.classList.contains("flipped")) return;
  if (matched.includes(card)) return;

  card.classList.add("flipped");
  card.textContent = card.dataset.symbol;
  flipped.push(card);

  if (!aiMemory[card.dataset.symbol]) aiMemory[card.dataset.symbol] = [];
  if (!aiMemory[card.dataset.symbol].includes(card.dataset.index)) {
    aiMemory[card.dataset.symbol].push(card.dataset.index);
  }

  if (flipped.length === 2) {
    setTimeout(() => {
      checkMatch();

      if (!playerTurn) {
        setTimeout(aiTurn, 700);
      }
    }, 700);
  }
}

function checkMatch() {
  const [c1, c2] = flipped;

  const isMatch = c1.dataset.symbol === c2.dataset.symbol;

  if (isMatch) {
    matched.push(c1, c2);

    if (playerTurn) {
      playerScore++;
      playerScoreEl.textContent = playerScore;
    } else {
      aiScore++;
      aiScoreEl.textContent = aiScore;
    }
  } else {
    c1.classList.remove("flipped");
    c2.classList.remove("flipped");
    c1.textContent = "";
    c2.textContent = "";
  }

  flipped = [];

  for (let sym in aiMemory) {
    aiMemory[sym] = aiMemory[sym].filter(i => {
      const card = document.querySelector(`[data-index="${i}"]`);
      return card && !matched.includes(card);
    });
  }

  playerTurn = !playerTurn;

  if (matched.length === symbols.length) {
    playAgainBtn.style.display = "block";
  }
}

function aiTurn() {
  if (matched.length === symbols.length) return;

  const difficulty = difficultySelect.value;

  if (difficulty === "easy") {
    for (let sym in aiMemory) {
      if (Math.random() < 0.7) aiMemory[sym] = [];
    }
  }

  let knownMatch = null;

  for (let sym in aiMemory) {
    if (aiMemory[sym].length >= 2) {
      const [i1, i2] = aiMemory[sym];

      const c1 = document.querySelector(`[data-index="${i1}"]`);
      const c2 = document.querySelector(`[data-index="${i2}"]`);

      if (c1 && c2 &&
          !matched.includes(c1) &&
          !matched.includes(c2) &&
          !c1.classList.contains("flipped") &&
          !c2.classList.contains("flipped")) {
        knownMatch = [c1, c2];
        break;
      }
    }
  }

  if (knownMatch) {
    flipCard(knownMatch[0]);
    setTimeout(() => flipCard(knownMatch[1]), 500);
    return;
  }

  let available = Array.from(document.querySelectorAll(".card"))
    .filter(c => !c.classList.contains("flipped") && !matched.includes(c));

  if (available.length === 0) return;

  let c1 = available[Math.floor(Math.random() * available.length)];
  flipCard(c1);

  setTimeout(() => {
    available = available.filter(c => c !== c1);
    if (available.length === 0) return;

    let c2 = available[Math.floor(Math.random() * available.length)];
    flipCard(c2);
  }, 500);
}

playAgainBtn.addEventListener("click", startGame);

