const state = {
  activeScreen: 1,
  faceVerified: false,
  storyIndex: 0,
  memoryIndex: 0,
  evidenceIndex: 0,
  reasonIndex: 0,
  quizIndex: 0,
  quizPassed: false,
  miniGameUnlocked: false,
  finalTyped: false,
  toastTimer: null,
  moonClicks: 0,
  cameraStream: null
};

const referenceLabel = "Reference";
let faceMatcher = null;
let referenceDescriptor = null;
let modelsLoaded = false;
const modelBaseUrl = "https://justadudewhohacks.github.io/face-api.js/models";
const faceMatchThreshold = 0.55;
const faceScanDurationMs = 9000;
const faceScanIntervalMs = 450;

let bgMusic = null;
let musicOn = false;
const defaultMusicVolume = 0.5;

const storyEntries = [
  { title: "First Outing & Chat 💬", date: "19 June 2024", text: "The day we went out for the first time, I didn't know it would become one of my favorite memories. We spent time together, laughed about random things, and discussed about private things. That simple outing and our late-night chat became the beginning of something beautiful." },
  { title: "First Travel together 🌸", date: "15 Aug 2024", text: "Our first journey together on the bus was more than just a trip home. Sitting beside you, sharing little conversations, looking out the window, and enjoying every moment made the ride feel special. I secretly wished the journey would never end because every mile with you felt like a memory worth keeping forever." },
  { title: "First Trip 📸", date: "20 Sep 2024", text: "Our first hiking trip was an adventure I'll never forget. We walked together, enjoyed the beautiful views, took countless pictures, and created disasters and memories that still make me smile and furious sometimes though. Realizing that every adventure is better when you're by my side." },
  { title: "Our Comfort Era 🌙", date: "Every day since", text: "You became my favorite person to laugh with, tease, and love." }
];

const memoryEntries = [
  { title: "Rainy Walk", date: "Jun 2024", message: "Even the little rain looked romantic that day.", image: "assets/rainywalk.jpg.png", gradient: "linear-gradient(135deg,#6046b7,#3f2a88)" },
  { title: "Late Night Calls", date: "Jul 2024", message: "Sleep lost, memories gained.", image: "assets/latenightcalls.jpg", gradient: "linear-gradient(135deg,#5247ce,#242468)" },
  { title: "Desserts + Chaos", date: "Sep 2024", message: "You, me, and endless conversations.", image: "assets/desserts.jpg.png", gradient: "linear-gradient(135deg,#9658d9,#512d7c)" },
  { title: "Perfectly Us", date: "Today", message: "No filters. No script. Just us being us.", image: "assets/perfectlyus.jpg.png", gradient: "linear-gradient(135deg,#ff8cbf,#ff5f9b)" }
];

const evidenceList = [
  "🧸 Evidence #1: Acts tough, melts instantly with one kiss.",
  "😒 Evidence #2: Gets jealous when my phone gets more attention.",
  "📸 Evidence #3: Has way too many of my photos saved.",
  "💖 Evidence #4: Tries to win every argument but still apologizes first.",
  "🥺 Evidence #5: Can't stay angry with me for long.",
  "❤️ Final Verdict: Hopelessly, completely, and permanently in love with me."
];

const quizQuestions = [
  {
    question: "Who fell in love first? 😏",
    options: ["You ❤️", "Me ❤️", "Both at the same time 🤭", "Still under investigation 🔍"],
    answer: "Me ❤️"
  },
  {
    question: "Who sends the better selfies? 📸",
    options: ["You", "Me", "Obviously me 🤭", "Why is this even a question?"],
    answer: "Obviously me 🤭"
  },
  {
    question: "Who gets jealous more? 👀",
    options: ["You", "Me", "Neither (Biggest Lie Ever)", "Classified Information 🤐" , "Jealousy is a myth in our relationship"],
    answer: "Me"
  },
  {
    question: "How long can you stay angry with me? ❤️",
    options: ["One day","One hour","Five minutes","I was never really angry", "One Eternity"],
    answer: "One Eternity"
  },
  {
    question: "Who usually misses the other more? 🥺",
    options: ["You", "Me", "Both","Me, but you will not admit it like hell 😏"],
    answer: "Me, but you will not admit it like hell 😏"
  },
  {
    question: "Who usually wins arguments? 😂",
    options: ["You", "Me", "Neither, we just end up laughing", "It's a tie, but I let you win sometimes 😉"],
    answer: "Neither, we just end up laughing"
  },
  {
    question: "Who is cuter? 🥰",
    options: ["You ❤️", "You ❤️", "Definitely You ❤️", "There is no wrong answer because it's You ❤️"],
    answer: "There is no wrong answer because it's You ❤️"
  },
  {
    question: "What should you do if I am upset? 🥺",
    options: ["Give me a hug", "Bring snacks", "Say sorry", "Do all of the above"],
    answer: "Do all of the above"
  },
  {
    question: "Can you ever escape this relationship? 😈",
    options: ["No", "No", "No", "Nice try, but still No"],
    answer: "Nice try, but still No"
  }
  
];

const finalResult = `
❤️ RELATIONSHIP TEST COMPLETE ❤️

Accuracy: 100%

Analysis:
✔ Loves me.
✔ Misses me.
✔ Gets jealous.
✔ Pretends not to.
✔ Has absolutely no escape.

Final Verdict:
You are officially sentenced to loving me forever. ❤️
`;

const coreReasons = [
  "You always know how to make me smile.",
  "Your hugs feel like home.",
  "You make ordinary moments magical.",
  "You listen to my heart, not just my words.",
  "You make me laugh even when I'm stressed.",
  "You stay, even in the messy moments.",
  "You make me feel seen and safe.",
  "You love me in your own beautiful way.",
  "You are my calm and my chaos.",
  "You make forever feel possible.",
  "You celebrate my little wins.",
  "You understand my silence.",
  "You are my favorite notification.",
  "You bring out my softest and hardest and furious side.",
  "You make every plan more exciting as far as i can say as of now .",
  "You still give me butterflies.",
  "You believe in us.",
  "You hold my hand through everything that too when I told to.",
  "You are my best friend and my biggest crush.",
  "You make me feel like the luckiest person alive.",
  "You are my favorite hello and hardest goodbye.",
  "You make me feel loved in ways I never knew possible but that sometimes i feel like i dont deserve or might misunderstand.",
  "You are my home and my adventure all at once.",
  "You make me want to be a better person.",
  "You are my today and all of my tomorrows.",
  "You are the best part of my every day.",
  "You are my heart's favorite song."
];

const reasonLead = [
  "Your smile",
  "Your voice",
  "Your patience",
  "Your honesty",
  "Your loyalty",
  "Your kindness",
  "Your sense of humor",
  "The way you care",
  "The way you look at me",
  "The way you protect us",
  "The way you support me and had confident in me",
];

const reasonEnd = [
  "makes me fall in love all over again.",
  "turns difficult days into lighter ones.",
  "makes me feel at peace if you are at peace.",
  "is my favorite part of every day.",
  "reminds me I chose right.",
  "is something I thank the universe for.",
  "keeps our love strong.",
  "makes life sweeter.",
  "is my comfort place.",
  "is one of my hundred reasons.",
  "is the reason I believe in us."
];

const reasons = [...coreReasons];
while (reasons.length < 27) {
  const n = reasons.length;
  reasons.push(`${reasonLead[n % reasonLead.length]} ${reasonEnd[n % reasonEnd.length]}`);
}

const togetherSince = new Date("2024-06-19T00:00:00");

function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function setMusicState(on) {
  if (!bgMusic) return;
  musicOn = Boolean(on);
  const musicToggle = document.getElementById("musicToggle");
  if (musicOn) {
    bgMusic.muted = false;
    bgMusic.volume = defaultMusicVolume;
    bgMusic.play().then(() => {
      musicToggle?.classList.add("active");
      musicToggle?.setAttribute("aria-pressed", "true");
      musicToggle?.setAttribute("title", "Mute background music");
    }).catch(() => {
      musicOn = false;
      musicToggle?.classList.remove("active");
      musicToggle?.setAttribute("aria-pressed", "false");
      showToast("Tap the music button to play audio.");
    });
  } else {
    bgMusic.pause();
    musicToggle?.classList.remove("active");
    musicToggle?.setAttribute("aria-pressed", "false");
    musicToggle?.setAttribute("title", "Play background music");
  }
}

function toggleMusic() {
  setMusicState(!musicOn);
}

function updateStepIndicator(step) {
  document.getElementById("stepIndicator").textContent = `Step ${step} / 11`;
}

function go(step) {
  if (step === 9 && !state.quizPassed) {
    showToast("Finish the quiz first 😏");
    return;
  }
  if (step === 10 && !state.miniGameUnlocked) {
    showToast("Win the mini game to unlock this 🎯");
    return;
  }
  const target = document.getElementById(`s${step}`);
  if (!target) return;
  document.querySelectorAll(".screen").forEach(screen => screen.classList.remove("active"));
  target.classList.add("active");
  state.activeScreen = step;
  updateStepIndicator(step);
  if (step === 11) startFinalType();
  if (step === 9) renderMiniGame();
}

function attachSwipe(element, onLeft, onRight) {
  let startX = null;
  element.addEventListener("touchstart", event => {
    startX = event.changedTouches[0].clientX;
  }, { passive: true });
  element.addEventListener("touchend", event => {
    if (startX === null) return;
    const diff = event.changedTouches[0].clientX - startX;
    if (Math.abs(diff) > 45) {
      if (diff < 0) onLeft();
      else onRight();
    }
    startX = null;
  }, { passive: true });
}
function waitForVideoReady(video) {
  return new Promise(resolve => {
    if (video.readyState >= 3) return resolve();
    const onLoaded = () => {
      video.removeEventListener("loadeddata", onLoaded);
      resolve();
    };
    video.addEventListener("loadeddata", onLoaded);
  });
}

async function startCameraPreview() {
  const preview = document.getElementById("cameraPreview");
  if (!preview || !navigator.mediaDevices?.getUserMedia) {
    throw new Error("Camera not supported");
  }
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
  preview.srcObject = stream;
  state.cameraStream = stream;
  await waitForVideoReady(preview);
  await preview.play();
  return stream;
}

function stopCameraPreview() {
  if (!state.cameraStream) return;
  state.cameraStream.getTracks().forEach(track => track.stop());
  state.cameraStream = null;
  const preview = document.getElementById("cameraPreview");
  if (preview) preview.srcObject = null;
}

function faceApiSupported() {
  return window.faceapi && typeof window.faceapi.nets !== "undefined";
}

async function loadFaceApiModels() {
  if (modelsLoaded) return;
  if (!faceApiSupported()) throw new Error("Face API not loaded");
  await Promise.all([
    faceapi.nets.ssdMobilenetv1.loadFromUri(modelBaseUrl),
    faceapi.nets.faceLandmark68Net.loadFromUri(modelBaseUrl),
    faceapi.nets.faceRecognitionNet.loadFromUri(modelBaseUrl)
  ]);
  modelsLoaded = true;
}

async function loadReferenceDescriptor() {
  const img = await loadImage("assets/reference-photo.JPG");
  const result = await faceapi.detectSingleFace(img).withFaceLandmarks().withFaceDescriptor();
  if (!result) {
    throw new Error("No face found in reference photo.");
  }
  referenceDescriptor = result.descriptor;
  faceMatcher = new faceapi.FaceMatcher([
    new faceapi.LabeledFaceDescriptors(referenceLabel, [referenceDescriptor])
  ], faceMatchThreshold);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Unable to load reference image."));
    img.src = src;
  });
}

async function ensureReferenceDescriptor() {
  if (referenceDescriptor) return;
  await loadFaceApiModels();
  await loadReferenceDescriptor();
}

async function checkLiveFaceMatch() {
  const video = document.getElementById("cameraPreview");
  const result = await faceapi.detectSingleFace(video).withFaceLandmarks().withFaceDescriptor();
  if (!result) return null;
  return faceMatcher.findBestMatch(result.descriptor);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function findMatchingLiveFace(onAttempt) {
  const deadline = Date.now() + faceScanDurationMs;
  let bestMatch = null;
  let attempts = 0;

  while (Date.now() < deadline) {
    attempts += 1;
    const match = await checkLiveFaceMatch();

    if (match) {
      if (!bestMatch || match.distance < bestMatch.distance) {
        bestMatch = match;
      }
      onAttempt?.(match, attempts);

      if (match.label === referenceLabel && match.distance <= faceMatchThreshold) {
        return { matched: true, match, attempts };
      }
    } else {
      onAttempt?.(null, attempts);
    }

    await sleep(faceScanIntervalMs);
  }

  return { matched: false, match: bestMatch, attempts };
}

function setFaceVerificationLoading(isLoading) {
  const verifyButton = document.getElementById("verifyBtn");
  verifyButton.disabled = isLoading;
  verifyButton.textContent = isLoading ? "Scanning..." : "Start Face ID";
}

function completeFaceVerification() {
  const scanner = document.getElementById("scanner");
  const status = document.getElementById("faceStatus");

  state.faceVerified = true;
  scanner.classList.remove("scanning");
  scanner.classList.add("verified");
  status.textContent = "Face match confirmed. Opening your universe...";
  document.getElementById("faceContinue").classList.remove("hidden");
  showToast("Identity confirmed");
  stopCameraPreview();

  setTimeout(() => go(3), 900);
}

function updateCounter() {
  const diffMs = Date.now() - togetherSince.getTime();
  const days = Math.max(0, Math.floor(diffMs / (24 * 60 * 60 * 1000)));
  const hours = Math.max(0, Math.floor(diffMs / (60 * 60 * 1000)));
  const minutes = Math.max(0, Math.floor(diffMs / (60 * 1000)));
  document.getElementById("daysTogether").textContent = days.toLocaleString();
  document.getElementById("hoursTogether").textContent = hours.toLocaleString();
  document.getElementById("minutesTogether").textContent = minutes.toLocaleString();
}

function renderStory() {
  const entry = storyEntries[state.storyIndex];
  document.getElementById("storyTitle").textContent = entry.title;
  document.getElementById("storyDate").textContent = entry.date;
  document.getElementById("storyText").textContent = entry.text;
}

function nextStory() {
  state.storyIndex = (state.storyIndex + 1) % storyEntries.length;
  renderStory();
}

function prevStory() {
  state.storyIndex = (state.storyIndex - 1 + storyEntries.length) % storyEntries.length;
  renderStory();
}

function renderMemory() {
  const memory = memoryEntries[state.memoryIndex];
  const photo = document.getElementById("memoryPhoto");
  photo.textContent = memory.image ? "" : memory.emoji;
  photo.classList.toggle("has-image", Boolean(memory.image));
  photo.style.background = memory.image
    ? `url("${memory.image}") center / contain no-repeat, ${memory.gradient}`
    : memory.gradient;
  document.getElementById("memoryTitle").textContent = memory.title;
  document.getElementById("memoryDate").textContent = memory.date;
  document.getElementById("memoryMessage").textContent = memory.message;
  const bars = document.getElementById("memoryBars");
  bars.innerHTML = "";
  memoryEntries.forEach((_, index) => {
    const bar = document.createElement("span");
    if (index === state.memoryIndex) bar.classList.add("active");
    bars.appendChild(bar);
  });
}

function nextMemory() {
  state.memoryIndex = (state.memoryIndex + 1) % memoryEntries.length;
  renderMemory();
}

function prevMemory() {
  state.memoryIndex = (state.memoryIndex - 1 + memoryEntries.length) % memoryEntries.length;
  renderMemory();
}

function renderEvidence() {
  const idx = state.evidenceIndex % evidenceList.length;
  document.getElementById("evidenceTitle").textContent = `Evidence ${idx + 1}`;
  document.getElementById("evidenceText").textContent = evidenceList[idx];
}

function nextEvidence() {
  state.evidenceIndex = (state.evidenceIndex + 1) % evidenceList.length;
  renderEvidence();
}

function revealReason() {
  const current = state.reasonIndex % reasons.length;
  const reasonIndex = document.getElementById("reasonIndex");
  const reasonText = document.getElementById("reasonText");
  reasonIndex.textContent = `Reason #${current + 1}`;
  reasonText.textContent = reasons[current];
  reasonIndex.classList.remove("reason-pop");
  reasonText.classList.remove("reason-pop");
  requestAnimationFrame(() => {
    reasonIndex.classList.add("reason-pop");
    reasonText.classList.add("reason-pop");
  });
  state.reasonIndex += 1;
}

function renderQuiz() {
  if (state.quizIndex >= quizQuestions.length) {
    state.quizPassed = true;
    document.getElementById("quizQuestion").textContent = "Unlocked: Boyfriend-certified genius ✓";
    document.getElementById("quizOptions").innerHTML = "";
    document.getElementById("quizFeedback").textContent = "You passed. Secret page access is now possible.";
    document.getElementById("quizProgress").textContent = "Completed";
    document.getElementById("quizContinue").classList.remove("hidden");
    return;
  }
  const current = quizQuestions[state.quizIndex];
  document.getElementById("quizQuestion").textContent = current.question;
  document.getElementById("quizFeedback").textContent = "";
  document.getElementById("quizProgress").textContent = `Question ${state.quizIndex + 1} / ${quizQuestions.length}`;
  const options = document.getElementById("quizOptions");
  options.innerHTML = "";
  current.options.forEach((label, index) => {
    const button = document.createElement("button");
    button.textContent = label;
    button.addEventListener("click", () => answerQuiz(label));
    options.appendChild(button);
  });
}

function answerQuiz(selectedAnswer) {
  const current = quizQuestions[state.quizIndex];
  const feedback = document.getElementById("quizFeedback");
  if (selectedAnswer === current.answer) {
    feedback.textContent = "Correct 😍";
    state.quizIndex += 1;
    setTimeout(renderQuiz, 450);
  } else {
    feedback.textContent = "Interesting choice... but the investigation still concludes that you're completely in love with me. ❤️";
  }
}

function renderMiniGame() {
  const grid = document.getElementById("gameGrid");
  const feedback = document.getElementById("gameFeedback");
  const continueButton = document.getElementById("gameContinue");
  if (state.miniGameUnlocked) {
    feedback.textContent = "Already unlocked: Unlimited Hugs ❤️";
    continueButton.classList.remove("hidden");
    return;
  }
  feedback.textContent = "";
  continueButton.classList.add("hidden");
  grid.innerHTML = "";
  const correctHeart = Math.floor(Math.random() * 9);
  for (let i = 0; i < 9; i += 1) {
    const heart = document.createElement("button");
    heart.textContent = "💖";
    heart.addEventListener("click", () => {
      if (i === correctHeart) {
        feedback.textContent = "You unlocked Unlimited Hugs ❤️";
        state.miniGameUnlocked = true;
        continueButton.classList.remove("hidden");
      } else {
        feedback.textContent = "Nope 😜 Try again.";
      }
    });
    grid.appendChild(heart);
  }
}

function startFinalType() {
  if (state.finalTyped) return;
  state.finalTyped = true;
  const message = "If I had to choose again...\n\nI would still choose you.\n\nIn every universe.\nEvery lifetime.\n\n❤️Would you still choose me?❤️";
  const target = document.getElementById("finalMessage");
  let i = 0;
  const timer = setInterval(() => {
    const char = message[i];
    if (!char) {
      clearInterval(timer);
      return;
    }
    target.innerHTML += char === "\n" ? "<br>" : char;
    i += 1;
  }, 36);
}

function dodgeNoButton() {
  const button = document.getElementById("noBtn");
  const x = Math.random() * 180 - 90;
  const y = Math.random() * 72 - 36;
  button.style.transform = `translate(${x}px,${y}px)`;
}

function buildBackgroundParticles() {
  const stars = document.getElementById("stars");
  for (let i = 0; i < 85; i += 1) {
    const star = document.createElement("span");
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.setProperty("--d", `${2 + Math.random() * 4}s`);
    star.style.setProperty("--delay", `${Math.random() * 3}s`);
    stars.appendChild(star);
  }
  const hearts = document.getElementById("floatingHearts");
  for (let i = 0; i < 11; i += 1) {
    const heart = document.createElement("span");
    heart.textContent = "♥";
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.setProperty("--floatD", `${8 + Math.random() * 6}s`);
    heart.style.setProperty("--floatDelay", `${Math.random() * 6}s`);
    heart.style.setProperty("--size", `${12 + Math.random() * 16}px`);
    hearts.appendChild(heart);
  }
}

function bindEvents() {
  document.querySelectorAll("[data-next]").forEach(button => {
    button.addEventListener("click", () => go(Number(button.dataset.next)));
  });

  document.getElementById("verifyBtn").addEventListener("click", async () => {
    const scanner = document.getElementById("scanner");
    const status = document.getElementById("faceStatus");

    scanner.classList.remove("verified");
    scanner.classList.add("scanning");
    document.getElementById("faceContinue").classList.add("hidden");
    setFaceVerificationLoading(true);
    status.textContent = "Starting camera and loading face model...";

    try {
      await Promise.all([ensureReferenceDescriptor(), startCameraPreview()]);
      status.textContent = "Look at the camera. Comparing with the reference photo...";

      const result = await findMatchingLiveFace((match, attempts) => {
        if (!match) {
          status.textContent = `Looking for a face... attempt ${attempts}`;
          return;
        }
        status.textContent = `Comparing face... match score ${(1 - match.distance).toFixed(2)}`;
      });

      if (result.matched) {
        completeFaceVerification();
      } else if (result.match) {
        scanner.classList.remove("scanning");
        status.textContent = `Face found, but it did not match the reference photo. Best score ${(1 - result.match.distance).toFixed(2)}.`;
        stopCameraPreview();
      } else {
        scanner.classList.remove("scanning");
        status.textContent = "No face detected. Move closer, improve lighting, and try again.";
        stopCameraPreview();
      }
    } catch (err) {
      scanner.classList.remove("scanning");
      status.textContent = err?.message || "Camera or model unavailable.";
      stopCameraPreview();
    } finally {
      setFaceVerificationLoading(false);
    }
  });

  document.getElementById("faceContinue").addEventListener("click", () => {
    if (!state.faceVerified) {
      showToast("Verification required first.");
      return;
    }
    go(3);
  });

  document.getElementById("storyPrev").addEventListener("click", prevStory);
  document.getElementById("storyNext").addEventListener("click", nextStory);
  document.getElementById("memoryPrev").addEventListener("click", prevMemory);
  document.getElementById("memoryNext").addEventListener("click", nextMemory);
  document.getElementById("evidenceNext").addEventListener("click", nextEvidence);
  document.getElementById("reasonButton").addEventListener("click", revealReason);
  document.getElementById("quizContinue").addEventListener("click", () => go(9));
  document.getElementById("gameContinue").addEventListener("click", () => go(10));
  document.getElementById("yesBtn").addEventListener("click", () => {
    document.getElementById("yesMessage").classList.remove("hidden");
    showToast("Infinite lifetime contract activated ❤️");
  });
  document.getElementById("noBtn").addEventListener("mouseover", dodgeNoButton);
  document.getElementById("noBtn").addEventListener("touchstart", dodgeNoButton, { passive: true });

  const moon = document.getElementById("moon");
  moon.addEventListener("click", () => {
    state.moonClicks += 1;
    if (state.moonClicks === 5) {
      showToast("Easter egg unlocked: Unlimited Hugs Mode 💫");
      state.moonClicks = 0;
    }
  });

  attachSwipe(document.getElementById("storyZone"), nextStory, prevStory);
  attachSwipe(document.getElementById("memoryZone"), nextMemory, prevMemory);
  attachSwipe(document.getElementById("evidenceZone"), nextEvidence, () => {
    state.evidenceIndex = (state.evidenceIndex - 1 + evidenceList.length) % evidenceList.length;
    renderEvidence();
  });

  const musicToggle = document.getElementById("musicToggle");
  bgMusic = document.getElementById("bgMusic");
  if (bgMusic) {
    bgMusic.volume = defaultMusicVolume;
    bgMusic.loop = true;
  }

  musicToggle?.addEventListener("click", () => {
    if (!bgMusic) {
      showToast("Add assets/background-music.mp3 to enable music.");
      return;
    }
    toggleMusic();
    showToast(musicOn ? "Music playing" : "Music muted");
  });
}

function attemptAutoplayMusic() {
  if (!bgMusic || musicOn) return;
  setMusicState(true);
}

function init() {
  buildBackgroundParticles();
  bindEvents();
  renderStory();
  renderMemory();
  renderEvidence();
  renderQuiz();
  updateCounter();
  setInterval(updateCounter, 1000);

  attemptAutoplayMusic();
  window.addEventListener("click", attemptAutoplayMusic, { once: true, passive: true });
}

init();
