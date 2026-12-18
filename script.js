const DAILY_REWARD = 500;
const COOLDOWN_MS = 24 * 60 * 60 * 1000;
const SYMBOLS = ["🍒", "🍋", "🔔", "💎", "7️⃣"];

let state = JSON.parse(localStorage.getItem("neon_vault_state")) || {
  coins: 1000,
  tokens: 0,
  lastClaim: 0,
};

const coinsEl = document.getElementById("coins");
const tokensEl = document.getElementById("tokens");
const dailyBtn = document.getElementById("daily-btn");
const dailyStatus = document.getElementById("daily-status");
const exchangeInput = document.getElementById("exchange-amount");
const slotMsg = document.getElementById("slot-msg");
const flipMsg = document.getElementById("flip-msg");

function saveAndRender() {
  localStorage.setItem("neon_vault_state", JSON.stringify(state));
  coinsEl.textContent = state.coins;
  tokensEl.textContent = state.tokens;
  updateDailyStatus();
}

function updateDailyStatus() {
  const now = Date.now();
  const elapsed = now - state.lastClaim;

  if (elapsed >= COOLDOWN_MS) {
    dailyBtn.disabled = false;
    dailyStatus.textContent = "Daily bonus available! (+500 Coins)";
  } else {
    dailyBtn.disabled = true;
    const left = COOLDOWN_MS - elapsed;
    const hrs = Math.floor(left / (1000 * 60 * 60));
    const mins = Math.floor((left % (1000 * 60 * 60)) / (1000 * 60));
    dailyStatus.textContent = `Next daily bonus in ${hrs}h ${mins}m`;
  }
}

dailyBtn.addEventListener("click", () => {
  if (Date.now() - state.lastClaim < COOLDOWN_MS) return;
  state.coins += DAILY_REWARD;
  state.lastClaim = Date.now();
  saveAndRender();
});

// Cambio Monete <-> Gettoni
document.getElementById("to-tokens-btn").addEventListener("click", () => {
  const amt = Math.floor(Number(exchangeInput.value));
  if (amt <= 0 || amt > state.coins) {
    slotMsg.innerHTML = `<span class="lose">Not enough Coins to exchange!</span>`;
    return;
  }
  state.coins -= amt;
  state.tokens += amt;
  saveAndRender();
  slotMsg.innerHTML = `<span class="win">Converted ${amt} Coins into ${amt} Tokens!</span>`;
});

document.getElementById("to-coins-btn").addEventListener("click", () => {
  const amt = Math.floor(Number(exchangeInput.value));
  if (amt <= 0 || amt > state.tokens) {
    slotMsg.innerHTML = `<span class="lose">Not enough Tokens to cash out!</span>`;
    return;
  }
  state.tokens -= amt;
  state.coins += amt;
  saveAndRender();
  slotMsg.innerHTML = `<span class="win">Cashed out ${amt} Tokens into ${amt} Coins!</span>`;
});

// Gioco 1: Slot Machine
const reels = [
  document.getElementById("reel-1"),
  document.getElementById("reel-2"),
  document.getElementById("reel-3"),
];
const spinBtn = document.getElementById("spin-btn");

spinBtn.addEventListener("click", () => {
  const bet = Number(document.getElementById("slot-bet").value);
  if (state.tokens < bet) {
    slotMsg.innerHTML = `<span class="lose">Not enough Tokens! Convert some Coins first.</span>`;
    return;
  }

  state.tokens -= bet;
  saveAndRender();
  spinBtn.disabled = true;
  slotMsg.textContent = "Spinning...";

  let ticks = 0;
  const interval = setInterval(() => {
    reels.forEach((r) => {
      r.textContent = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    });
    ticks++;
    if (ticks > 12) {
      clearInterval(interval);
      finalizeSpin(bet);
      spinBtn.disabled = false;
    }
  }, 70);
});

function finalizeSpin(bet) {
  const results = reels.map((r) => r.textContent);
  const [a, b, c] = results;

  if (a === b && b === c) {
    const win = bet * 5;
    state.tokens += win;
    slotMsg.innerHTML = `<span class="win">JACKPOT! 3x ${a} — You won ${win} Tokens!</span>`;
  } else if (a === b || b === c || a === c) {
    const win = Math.floor(bet * 1.5);
    state.tokens += win;
    slotMsg.innerHTML = `<span class="win">Nice pair! You won ${win} Tokens!</span>`;
  } else {
    slotMsg.innerHTML = `<span class="lose">No match. Lost ${bet} Tokens.</span>`;
  }
  saveAndRender();
}

// Gioco 2: Testa o Croce (Double or Nothing)
document.querySelectorAll("[data-side]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const bet = Number(document.getElementById("flip-bet").value);
    if (state.tokens < bet) {
      flipMsg.innerHTML = `<span class="lose">Not enough Tokens! Convert some Coins first.</span>`;
      return;
    }

    const choice = btn.dataset.side;
    const outcome = Math.random() < 0.5 ? "Heads" : "Tails";

    if (choice === outcome) {
      state.tokens += bet;
      flipMsg.innerHTML = `<span class="win">It landed on ${outcome}! You won +${bet} Tokens!</span>`;
    } else {
      state.tokens -= bet;
      flipMsg.innerHTML = `<span class="lose">It landed on ${outcome}. Lost ${bet} Tokens.</span>`;
    }
    saveAndRender();
  });
});

saveAndRender();
setInterval(updateDailyStatus, 60000);
