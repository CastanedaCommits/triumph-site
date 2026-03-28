const PASSWORD = "audition";
const GATE_KEY = "triumph-site-gate";
const PROGRESS_KEY = "triumph-site-progress";
const STARTED_KEY = "triumph-site-started";

const questions = [
  {
    title: "Transmisión 01",
    prompt: "¿Cuál es el anime que han tratado de ver desde el inicio de su relación, pero aún no lo han hecho?",
    hint: "Empecemos con una sencilla. Si no sabes esta, realmente Paulina no tiene oportunidad de sobrevivir.",
    answers: ["full metal panic"],
    image: "./media/2.webp",
    imageAlt: "Segunda imagen del examen",
  },
  {
    title: "Transmisión 02",
    prompt: "¿Quiénes han pasado por Girasoles? Escribe todos sus nombres separados por comas. Ojo: no todos estuvieron en el Ziggu.",
    hint: "Tiene sentido que te acordaras de algo tan sencillo, pero ¿qué tal si vamos más atrás, eh? Esto tiene que ver con el inicio de su historia: todas las personas que ella cree 'maravillosas' que conoció gracias a TU campaña. Me da risa. Seguramente ni te acuerdas tú de todos ellos.",
    answerMode: "all",
    requiredAnswers: ["Rela", "Vless", "Epic", "Esmeralda", "Abby", "Emi", "Kisko", "Possu"],
    image: "./media/3.webp",
    imageAlt: "Tercera imagen del examen",
  },
  {
    title: "Transmisión 03",
    prompt: "¿Cuál es la marca de cigarros favorita de Paulina?",
    hint: "Bueno, supongo que te subestimé. Pero ¿qué tanto te fijas en lo común del día a día? ¿Siquiera te acuerdas de lo que solía quitarle el estrés diariamente? Claro, tú la ayudaste a dejar ese asqueroso hábito, pero ¿realmente estabas invirtiendo tiempo en entenderlo?",
    answers: ["camel"],
    image: "./media/4.webp",
    imageAlt: "Cuarta imagen del examen",
  },
  {
    title: "Transmisión 04",
    prompt: "¿Quién era el antagonista y final boss de Scotiabank?",
    hint: "Me conmueves un poco. Realmente la conoces, al parecer. Puede ser que se me esté ablandando el corazón. Pero, oh, yo no he sido la única que has derrotado junto con ella. Mientras está encerrada, se la pasa diciendo que la ayudaste en sus momentos más difíciles el año pasado, blah blah blah. Conmovedor, pero qué aburrido. ¿Cómo se llamaba el o la desalmada que torturaba tanto a tu amada en su proyecto más difícil?",
    answers: ["gabo", "mike", "susana"],
    image: "./media/5.webp",
    imageAlt: "Quinta imagen del examen",
  },
  {
    title: "Transmisión 05",
    prompt: "¿De quién está enamorada Paulina?",
    hint: "BIEN, CHICO LISTO. ENTIENDO QUE SABES TODO DE ELLA Y RECUERDAS TODA SU HISTORIA. PERO ¿CÓMO PUEDES ESTAR SEGURO DE QUE ELLA SE SIENTE IGUAL? NI YO SÉ LA RESPUESTA A ESTA, ASÍ QUE ADELANTE, CHICO LISTO. DALE. SORPRÉNDEME.",
    answers: ["mateo"],
    image: "./media/6.png",
    imageAlt: "Sexta imagen del examen",
  },
];

const gatePanel = document.querySelector("#gate-panel");
const quizPanel = document.querySelector("#quiz-panel");
const landingStage = document.querySelector("#landing-stage");
const quizStage = document.querySelector("#quiz-stage");
const revealStage = document.querySelector("#reveal-stage");
const gateForm = document.querySelector("#gate-form");
const gateInput = document.querySelector("#gate-input");
const gateFeedback = document.querySelector("#gate-feedback");
const startQuestionsButton = document.querySelector("#start-questions");
const answerForm = document.querySelector("#answer-form");
const answerInput = document.querySelector("#answer-input");
const answerFeedback = document.querySelector("#answer-feedback");
const questionTitle = document.querySelector("#question-title");
const questionCount = document.querySelector("#question-count");
const questionPrompt = document.querySelector("#question-prompt");
const questionHint = document.querySelector("#question-hint");
const questionImage = document.querySelector("#question-image");
const progressFill = document.querySelector("#progress-fill");
const progressDots = document.querySelector("#progress-dots");
const resetProgressButton = document.querySelector("#reset-progress");
const bgAudio = document.querySelector("#bg-audio");
const audioToggle = document.querySelector("#audio-toggle");

function normalize(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ");
}

function tokenizeList(value) {
  return normalize(value)
    .split(/[,\s]+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

function getSavedProgress() {
  const rawValue = Number.parseInt(localStorage.getItem(PROGRESS_KEY) || "0", 10);

  if (Number.isNaN(rawValue)) {
    return 0;
  }

  return Math.max(0, Math.min(rawValue, questions.length));
}

function saveProgress(value) {
  localStorage.setItem(PROGRESS_KEY, String(value));
}

function hasStarted() {
  return localStorage.getItem(STARTED_KEY) === "yes";
}

function setStarted(value) {
  if (value) {
    localStorage.setItem(STARTED_KEY, "yes");
    return;
  }

  localStorage.removeItem(STARTED_KEY);
}

function isUnlocked() {
  return sessionStorage.getItem(GATE_KEY) === "open";
}

function setUnlocked() {
  sessionStorage.setItem(GATE_KEY, "open");
}

function setFeedback(element, message, type = "") {
  element.textContent = message;
  element.className = "feedback";

  if (type) {
    element.classList.add(type);
  }
}

function updateAudioButton() {
  if (!audioToggle || !bgAudio) {
    return;
  }

  audioToggle.textContent = bgAudio.paused ? "Activar audio" : "Pausar audio";
}

async function playBackgroundAudio() {
  if (!bgAudio) {
    return;
  }

  bgAudio.volume = 0.22;

  try {
    await bgAudio.play();
  } catch {
    // The button remains available if autoplay is blocked.
  }

  updateAudioButton();
}

function drawProgress(currentIndex) {
  progressDots.replaceChildren();

  for (let index = 0; index < questions.length; index += 1) {
    const dot = document.createElement("span");
    dot.className = "progress-dot";

    if (index < currentIndex) {
      dot.classList.add("done");
    } else if (index === currentIndex && currentIndex < questions.length) {
      dot.classList.add("current");
    }

    progressDots.appendChild(dot);
  }

  progressFill.style.width = `${(currentIndex / questions.length) * 100}%`;
}

function showStage(stage) {
  landingStage.classList.toggle("hidden", stage !== "landing");
  quizStage.classList.toggle("hidden", stage !== "quiz");
  revealStage.classList.toggle("hidden", stage !== "reveal");
}

function renderQuestion() {
  const currentIndex = getSavedProgress();
  const question = questions[currentIndex];

  questionTitle.textContent = question.title;
  questionCount.textContent = `Pregunta ${currentIndex + 1} de ${questions.length}`;
  questionPrompt.textContent = question.prompt;
  questionHint.textContent = question.hint;
  questionImage.src = question.image;
  questionImage.alt = question.imageAlt;
  answerInput.value = "";
  answerInput.focus();
}

function matchesQuestionAnswer(question, rawValue) {
  const submittedAnswer = normalize(rawValue);

  if (question.answerMode === "all") {
    const providedAnswers = new Set(tokenizeList(rawValue));
    return question.requiredAnswers.every((answer) => providedAnswers.has(normalize(answer)));
  }

  const acceptedAnswers = question.answers.map(normalize);
  return acceptedAnswers.includes(submittedAnswer);
}

function renderUnlockedFlow() {
  const currentIndex = getSavedProgress();

  if (currentIndex >= questions.length) {
    drawProgress(questions.length);
    showStage("reveal");
    return;
  }

  if (!hasStarted()) {
    drawProgress(0);
    showStage("landing");
    return;
  }

  drawProgress(currentIndex);
  showStage("quiz");
  renderQuestion();
}

function showQuiz() {
  gatePanel.classList.add("hidden");
  quizPanel.classList.remove("hidden");
  renderUnlockedFlow();
  void playBackgroundAudio();
}

gateForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (normalize(gateInput.value) === PASSWORD) {
    setUnlocked();
    setFeedback(gateFeedback, "Acceso concedido.", "success");
    showQuiz();
    return;
  }

  setFeedback(gateFeedback, "Contrasena incorrecta. Intenta otra vez.", "error");
});

startQuestionsButton.addEventListener("click", () => {
  setStarted(true);
  renderUnlockedFlow();
});

answerForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const currentIndex = getSavedProgress();

  if (!hasStarted() || currentIndex >= questions.length) {
    return;
  }

  if (!matchesQuestionAnswer(questions[currentIndex], answerInput.value)) {
    setFeedback(answerFeedback, "Pendejo. Incorrecto, unca llegaras Paulina", "error");
    return;
  }

  setFeedback(answerFeedback, "Hmmmm Correcto.", "success");
  saveProgress(currentIndex + 1);

  window.setTimeout(() => {
    setFeedback(answerFeedback, "");
    renderUnlockedFlow();
  }, 420);
});

resetProgressButton.addEventListener("click", () => {
  saveProgress(0);
  setStarted(false);
  setFeedback(answerFeedback, "");
  renderUnlockedFlow();
});

audioToggle.addEventListener("click", async () => {
  if (!bgAudio) {
    return;
  }

  if (bgAudio.paused) {
    await playBackgroundAudio();
    return;
  }

  bgAudio.pause();
  updateAudioButton();
});

if (isUnlocked()) {
  showQuiz();
} else {
  gateInput.focus();
}
