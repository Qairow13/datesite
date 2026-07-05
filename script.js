// Основная логика интерфейса и интерактивных анимаций.
const typewriterLine1 = document.getElementById('typewriter-line-1');
const typewriterLine2 = document.getElementById('typewriter-line-2');
const yesButton = document.getElementById('yes-btn');
const noButton = document.getElementById('no-btn');
const successPanel = document.getElementById('success-panel');
const dressSelect = document.getElementById('dress-select');
const confirmButton = document.getElementById('confirm-btn');
const statusMessage = document.getElementById('status-message');
const heroCard = document.getElementById('hero-card');
const heartsLayer = document.getElementById('hearts-layer');

const state = {
  attempts: 0,
  confirmed: false,
  telegramSent: false,
};

const noPhrases = [
  'Точно нет? 🥺',
  'Может всё-таки? ❤️',
  'Ну пожалуйста 😊',
  'Попробуй ещё 😅',
  'Ты почти поймала меня 😂',
  'Не сдавайся 🙈',
  'Я всё ещё здесь 😏',
];

const typewriterSequence = [
  'У меня есть к тебе один очень важный вопрос...',
  'Пойдешь со мной гулять? ❤️',
];

// Печатает текст по одной букве, создавая эффект появления.
async function typeText(element, text, speed = 45) {
  element.textContent = '';
  for (let i = 0; i < text.length; i += 1) {
    element.textContent += text[i];
    await new Promise((resolve) => setTimeout(resolve, speed));
  }
}

// Создаёт лёгкий фон из летающих сердечек.
function createFloatingHearts() {
  const count = 16;

  for (let i = 0; i < count; i += 1) {
    const heart = document.createElement('span');
    heart.className = 'heart-float';
    heart.textContent = '💗';
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.top = `${Math.random() * 100}%`;
    heart.style.animationDelay = `${Math.random() * 6}s`;
    heart.style.animationDuration = `${7 + Math.random() * 5}s`;
    heartsLayer.appendChild(heart);
  }
}

// Создаёт эффект «взрыва» сердечек рядом с кнопкой.
function burstHearts(x, y) {
  for (let i = 0; i < 10; i += 1) {
    const heart = document.createElement('div');
    heart.className = 'heart-burst';
    heart.textContent = ['💖', '💗', '💘', '💕'][i % 4];
    heart.style.left = `${x}px`;
    heart.style.top = `${y}px`;
    heart.style.setProperty('--move-x', `${(Math.random() - 0.5) * 180}px`);
    heart.style.setProperty('--move-y', `${(Math.random() - 0.8) * 220}px`);
    document.body.appendChild(heart);

    setTimeout(() => heart.remove(), 900);
  }
}

// Создаёт конфетти для красивого перехода.
function createConfetti() {
  for (let i = 0; i < 42; i += 1) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.top = '-20px';
    piece.style.background = ['#ff6b9d', '#a855f7', '#fbbf24', '#ffffff'][i % 4];
    piece.style.setProperty('--x', `${(Math.random() - 0.5) * 220}px`);
    piece.style.setProperty('--y', `${140 + Math.random() * 220}px`);
    document.body.appendChild(piece);

    setTimeout(() => piece.remove(), 1400);
  }
}

// Добавляет ripple-эффект на кнопки.
function addRipple(event, button) {
  const rect = button.getBoundingClientRect();
  const circle = document.createElement('span');
  circle.className = 'ripple';
  circle.style.width = circle.style.height = `${Math.max(rect.width, rect.height) * 0.8}px`;
  circle.style.left = `${event.clientX - rect.left}px`;
  circle.style.top = `${event.clientY - rect.top}px`;
  button.appendChild(circle);

  setTimeout(() => circle.remove(), 700);
}

// Инициализирует начальное положение кнопки «Нет».
function placeNoButton() {
  noButton.style.position = 'fixed';
  noButton.style.left = '58%';
  noButton.style.top = '59%';
  noButton.style.transform = 'translate(-50%, -50%) scale(1)';
  noButton.style.zIndex = '10';
  noButton.style.opacity = '1';
  noButton.classList.remove('is-fading');
  noButton.style.pointerEvents = 'auto';
}

// Перемещает кнопку «Нет» в случайное место и меняет размер постепенно.
function escapeNoButton(x = null, y = null) {
  const rect = noButton.getBoundingClientRect();
  const maxX = Math.max(24, window.innerWidth - rect.width - 24);
  const maxY = Math.max(24, window.innerHeight - rect.height - 24);
  const nextX = x ?? Math.random() * maxX;
  const nextY = y ?? Math.random() * maxY;

  let scale = 1;
  if (state.attempts > 5) {
    scale = Math.max(0.4, 1 - (state.attempts - 5) * 0.08);
  }

  noButton.classList.add('is-escaping');
  noButton.style.left = `${Math.min(nextX, maxX)}px`;
  noButton.style.top = `${Math.min(nextY, maxY)}px`;
  noButton.style.transform = `translate(-50%, -50%) scale(${scale})`;
  noButton.style.zIndex = '10';
  noButton.textContent = noPhrases[state.attempts % noPhrases.length];

  if (state.attempts >= 12) {
    noButton.classList.add('is-fading');
    noButton.style.opacity = '0';
    noButton.style.pointerEvents = 'none';
  }
}

// Увеличивает кнопку «Да» после каждой попытки.
function boostYesButton() {
  yesButton.classList.add('is-boosted');
  yesButton.style.transform = `scale(${1.08 + Math.min(0.18, state.attempts * 0.01)})`;
  setTimeout(() => {
    yesButton.classList.remove('is-boosted');
    yesButton.style.transform = '';
  }, 240);
}

// Показывает карточку подтверждения после согласия.
function showSuccessState() {
  heroCard.classList.add('is-celebrating');
  successPanel.classList.add('show');
}

// Отправляет подтверждение в Telegram через отдельный конфиг.
async function sendTelegramConfirmation() {
  if (!BOT_TOKEN || !CHAT_ID || BOT_TOKEN.includes('YOUR_') || CHAT_ID.includes('YOUR_')) {
    statusMessage.className = 'status-message error';
    statusMessage.textContent = 'Сначала вставь реальный BOT_TOKEN и CHAT_ID в config.js';
    return;
  }

  const selectedDress = dressSelect.value;
  const now = new Date();
  const message = `❤️ Она согласилась пойти гулять!\n\n👗 Дресс-код:\n${selectedDress}\n\n🕛 Время:\n12:00 (после универа)\n\n📅 Дата подтверждения:\n${now.toLocaleDateString('ru-RU')}\n\n⏰ Время подтверждения:\n${now.toLocaleTimeString('ru-RU')}`;

  try {
    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: message,
        parse_mode: 'HTML',
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.ok) {
      throw new Error(data.description || 'Не удалось отправить сообщение');
    }

    state.telegramSent = true;
    statusMessage.className = 'status-message success';
    statusMessage.innerHTML = '<span class="status-icon">✓</span> 💖 Спасибо!<br>До встречи в 12:00 после универа ❤️';
  } catch (error) {
    statusMessage.className = 'status-message error';
    statusMessage.textContent = `Не удалось отправить: ${error.message}`;
  }
}

// Инициализация основных эффектов на старте.
async function init() {
  createFloatingHearts();
  placeNoButton();
  await typeText(typewriterLine1, typewriterSequence[0], 33);
  await new Promise((resolve) => setTimeout(resolve, 700));
  await typeText(typewriterLine2, typewriterSequence[1], 45);
}

// События кнопок.
noButton.addEventListener('mouseenter', (event) => {
  state.attempts += 1;
  escapeNoButton(event.clientX, event.clientY);
  boostYesButton();
  burstHearts(event.clientX, event.clientY);
});

noButton.addEventListener('click', (event) => {
  state.attempts += 1;
  escapeNoButton(event.clientX, event.clientY);
  boostYesButton();
  burstHearts(event.clientX, event.clientY);
});

yesButton.addEventListener('click', (event) => {
  addRipple(event, yesButton);
  if (state.confirmed) return;

  state.confirmed = true;
  createConfetti();
  burstHearts(event.clientX, event.clientY);
  showSuccessState();
});

yesButton.addEventListener('pointerdown', (event) => addRipple(event, yesButton));

confirmButton.addEventListener('click', async (event) => {
  addRipple(event, confirmButton);
  if (!dressSelect.value) {
    statusMessage.className = 'status-message info';
    statusMessage.textContent = 'Сначала выбери дресс-код';
    return;
  }

  confirmButton.disabled = true;
  confirmButton.textContent = 'Отправляю...';
  statusMessage.className = 'status-message info';
  statusMessage.textContent = 'Отправляю подтверждение…';
  await sendTelegramConfirmation();
  confirmButton.textContent = 'Подтвердить ❤️';
  confirmButton.disabled = false;
});

dressSelect.addEventListener('change', () => {
  confirmButton.disabled = !dressSelect.value;
});

[yesButton, noButton, confirmButton].forEach((button) => {
  button.addEventListener('pointerdown', (event) => addRipple(event, button));
});

window.addEventListener('resize', () => {
  if (state.attempts > 0) {
    escapeNoButton();
  }
});

init();
