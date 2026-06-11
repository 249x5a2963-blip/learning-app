const canvas = document.querySelector('#labCanvas');
const ctx = canvas.getContext('2d');

const labs = {
  pendulum: {
    title: 'Simple Pendulum',
    canvasTitle: 'Pendulum Motion',
    summary: 'Explore how string length and gravity control oscillation period.',
    concepts: ['Periodic motion', 'Gravity', 'Energy transfer', 'T = 2π√(L/g)'],
    controls: [
      { key: 'length', label: 'Length', min: 0.4, max: 2.2, step: 0.1, value: 1.2, unit: 'm' },
      { key: 'gravity', label: 'Gravity', min: 1.6, max: 24.8, step: 0.1, value: 9.8, unit: 'm/s²' },
      { key: 'angle', label: 'Release Angle', min: 8, max: 42, step: 1, value: 25, unit: '°' }
    ],
    quiz: {
      q: 'What happens to the period when pendulum length increases?',
      options: ['The period increases', 'The period decreases', 'The period becomes zero'],
      answer: 0,
      why: 'A longer pendulum has a larger period because T is proportional to the square root of length.'
    },
    mastery: ['Oscillation', 'Measurement', 'Formula Use']
  },
  ohm: {
    title: "Ohm's Law Circuit",
    canvasTitle: 'Voltage, Current, and Resistance',
    summary: 'Build intuition for V = IR by adjusting voltage and resistance.',
    concepts: ['Electric current', 'Resistance', 'Voltage', 'V = IR'],
    controls: [
      { key: 'voltage', label: 'Voltage', min: 1, max: 18, step: 1, value: 9, unit: 'V' },
      { key: 'resistance', label: 'Resistance', min: 2, max: 30, step: 1, value: 12, unit: 'Ω' },
      { key: 'switchOn', label: 'Switch', min: 0, max: 1, step: 1, value: 1, unit: '' }
    ],
    quiz: {
      q: 'If resistance is doubled while voltage stays constant, current will...',
      options: ['Be cut in half', 'Double', 'Stay the same'],
      answer: 0,
      why: 'Current is inversely proportional to resistance when voltage is constant.'
    },
    mastery: ['Circuit Reading', 'Ohm Law', 'Prediction']
  },
  lens: {
    title: 'Convex Lens Optics',
    canvasTitle: 'Ray Diagram Simulator',
    summary: 'Move an object and observe image position, size, and inversion.',
    concepts: ['Refraction', 'Focal length', 'Real image', '1/f = 1/u + 1/v'],
    controls: [
      { key: 'objectDistance', label: 'Object Distance', min: 18, max: 90, step: 1, value: 55, unit: 'cm' },
      { key: 'focalLength', label: 'Focal Length', min: 10, max: 32, step: 1, value: 20, unit: 'cm' },
      { key: 'objectHeight', label: 'Object Height', min: 10, max: 34, step: 1, value: 24, unit: 'cm' }
    ],
    quiz: {
      q: 'For a convex lens, an object beyond 2F usually forms an image that is...',
      options: ['Real, inverted, and smaller', 'Virtual and upright', 'Real, upright, and larger'],
      answer: 0,
      why: 'Beyond 2F, a convex lens forms a diminished real inverted image between F and 2F.'
    },
    mastery: ['Ray Diagrams', 'Image Formation', 'Lens Formula']
  }
};

const state = {
  activeLab: 'pendulum',
  values: {},
  xp: 0,
  correct: 0,
  attempts: 0,
  seconds: 0,
  mastery: {
    Oscillation: 15,
    Measurement: 20,
    'Formula Use': 10,
    'Circuit Reading': 10,
    'Ohm Law': 14,
    Prediction: 12,
    'Ray Diagrams': 16,
    'Image Formation': 12,
    'Lens Formula': 10
  }
};

const elements = {
  labTitle: document.querySelector('#labTitle'),
  labSummary: document.querySelector('#labSummary'),
  canvasTitle: document.querySelector('#canvasTitle'),
  badges: document.querySelector('#conceptBadges'),
  controls: document.querySelector('#controls'),
  readout: document.querySelector('#simReadout'),
  quizQuestion: document.querySelector('#quizQuestion'),
  quizOptions: document.querySelector('#quizOptions'),
  quizFeedback: document.querySelector('#quizFeedback'),
  tutorFeed: document.querySelector('#tutorFeed'),
  askForm: document.querySelector('#askForm'),
  askInput: document.querySelector('#askInput'),
  xp: document.querySelector('#xpValue'),
  score: document.querySelector('#scoreValue'),
  time: document.querySelector('#timeValue'),
  level: document.querySelector('#learnerLevel'),
  levelFill: document.querySelector('#levelFill'),
  mastery: document.querySelector('#masteryList')
};

let animationTime = 0;

function setLab(id) {
  state.activeLab = id;
  const lab = labs[id];
  state.values = Object.fromEntries(lab.controls.map((control) => [control.key, control.value]));
  animationTime = 0;

  document.querySelectorAll('.nav-item').forEach((button) => {
    button.classList.toggle('active', button.dataset.lab === id);
  });

  elements.labTitle.textContent = lab.title;
  elements.labSummary.textContent = lab.summary;
  elements.canvasTitle.textContent = lab.canvasTitle;
  elements.badges.innerHTML = lab.concepts.map((concept) => `<span>${concept}</span>`).join('');
  renderControls();
  renderQuiz();
  explain('experiment');
}

function renderControls() {
  const lab = labs[state.activeLab];
  elements.controls.innerHTML = lab.controls
    .map((control) => {
      const display = control.key === 'switchOn'
        ? state.values[control.key] ? 'Closed' : 'Open'
        : `${state.values[control.key]} ${control.unit}`;
      return `
        <div class="control-group">
          <label for="${control.key}">
            <span>${control.label}</span>
            <strong id="${control.key}Value">${display}</strong>
          </label>
          <input id="${control.key}" type="range" min="${control.min}" max="${control.max}" step="${control.step}" value="${state.values[control.key]}" />
        </div>
      `;
    })
    .join('');

  lab.controls.forEach((control) => {
    document.querySelector(`#${control.key}`).addEventListener('input', (event) => {
      const rawValue = Number(event.target.value);
      state.values[control.key] = control.step < 1 ? Number(rawValue.toFixed(1)) : rawValue;
      renderControls();
      explain(control.key);
    });
  });
}

function renderQuiz() {
  const quiz = labs[state.activeLab].quiz;
  elements.quizQuestion.textContent = quiz.q;
  elements.quizFeedback.textContent = '';
  elements.quizOptions.innerHTML = quiz.options
    .map((option, index) => `<button type="button" data-index="${index}">${option}</button>`)
    .join('');

  elements.quizOptions.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => answerQuiz(Number(button.dataset.index)));
  });
}

function answerQuiz(index) {
  const lab = labs[state.activeLab];
  const correct = index === lab.quiz.answer;
  state.attempts += 1;
  if (correct) {
    state.correct += 1;
    state.xp += 20;
    lab.mastery.forEach((skill) => {
      state.mastery[skill] = Math.min(100, state.mastery[skill] + 12);
    });
  } else {
    state.xp += 5;
    lab.mastery.forEach((skill) => {
      state.mastery[skill] = Math.min(100, state.mastery[skill] + 4);
    });
  }
  elements.quizFeedback.textContent = `${correct ? 'Correct.' : 'Not quite.'} ${lab.quiz.why}`;
  updateProgress();
  renderMastery();
  explain(correct ? 'quiz-correct' : 'quiz-miss');
}

function explain(trigger) {
  const lab = labs[state.activeLab];
  const messages = {
    pendulum: {
      experiment: `This lab models periodic motion. Change length, gravity, or release angle, then watch how the period responds.`,
      length: `Length changed. Longer pendulums swing more slowly because the period grows with √L.`,
      gravity: `Gravity changed. Stronger gravity pulls the bob back faster, reducing the period.`,
      angle: `Release angle changed. For small angles the period is nearly constant, but large angles reveal nonlinear motion.`
    },
    ohm: {
      experiment: `This circuit visualizes Ohm's law. Current is calculated from voltage divided by resistance.`,
      voltage: `Voltage changed. More voltage creates a stronger electric push, so current rises if resistance stays fixed.`,
      resistance: `Resistance changed. Higher resistance limits charge flow, so current drops.`,
      switchOn: `The switch controls whether the circuit path is complete. An open circuit stops current.`
    },
    lens: {
      experiment: `This optics lab traces principal rays through a convex lens to estimate image position and size.`,
      objectDistance: `Object distance changed. Moving the object changes image distance and magnification.`,
      focalLength: `Focal length changed. A stronger lens has a shorter focal length and bends rays more sharply.`,
      objectHeight: `Object height changed. Image height scales by magnification.`
    }
  };

  const generic = {
    'quiz-correct': `Your answer matches the concept. The adaptive engine raises mastery and unlocks deeper questions.`,
    'quiz-miss': `The answer exposed a weak spot. Review the simulation pattern, then try predicting before changing the controls.`
  };

  const text = messages[state.activeLab][trigger] || generic[trigger] || lab.summary;
  addTutorMessage('AI Tutor', text);
}

function addTutorMessage(author, text) {
  const message = document.createElement('div');
  message.className = 'message';
  const strong = document.createElement('strong');
  strong.textContent = author;
  message.append(strong, document.createTextNode(text));
  elements.tutorFeed.prepend(message);
}

function updateProgress() {
  const percent = state.attempts ? Math.round((state.correct / state.attempts) * 100) : 0;
  const level = percent < 50 ? 'Beginner' : percent < 80 ? 'Intermediate' : 'Advanced';
  elements.xp.textContent = state.xp;
  elements.score.textContent = `${percent}%`;
  elements.level.textContent = level;
  elements.levelFill.style.width = `${Math.max(16, percent)}%`;
}

function renderMastery() {
  elements.mastery.innerHTML = Object.entries(state.mastery)
    .map(([skill, value]) => `
      <div class="mastery-item">
        <div class="mastery-row"><span>${skill}</span><strong>${value}%</strong></div>
        <div class="mastery-track"><span style="width:${value}%"></span></div>
      </div>
    `)
    .join('');
}

function drawGrid() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#07101c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'rgba(188, 203, 231, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 45) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 45) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

function drawPendulum() {
  const { length, gravity, angle } = state.values;
  const pivot = { x: canvas.width / 2, y: 80 };
  const pixelLength = 115 + length * 110;
  const period = 2 * Math.PI * Math.sqrt(length / gravity);
  const theta = (angle * Math.PI / 180) * Math.cos((animationTime / period) * 2 * Math.PI);
  const bob = {
    x: pivot.x + pixelLength * Math.sin(theta),
    y: pivot.y + pixelLength * Math.cos(theta)
  };

  drawGrid();
  ctx.strokeStyle = '#2ee6c8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(pivot.x, pivot.y);
  ctx.lineTo(bob.x, bob.y);
  ctx.stroke();

  ctx.fillStyle = '#ffbf5b';
  ctx.beginPath();
  ctx.arc(bob.x, bob.y, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#edf4ff';
  ctx.font = '22px Segoe UI';
  ctx.fillText('Pivot', pivot.x - 26, pivot.y - 18);
  renderReadout([
    ['Period', `${period.toFixed(2)} s`],
    ['Length', `${length.toFixed(1)} m`],
    ['Gravity', `${gravity.toFixed(1)} m/s²`]
  ]);
}

function drawOhm() {
  const { voltage, resistance, switchOn } = state.values;
  const current = switchOn ? voltage / resistance : 0;
  drawGrid();

  ctx.strokeStyle = switchOn ? '#2ee6c8' : '#53627a';
  ctx.lineWidth = 8;
  ctx.strokeRect(170, 150, 560, 260);

  ctx.fillStyle = '#4d8dff';
  ctx.fillRect(130, 230, 80, 100);
  ctx.fillStyle = '#edf4ff';
  ctx.font = '22px Segoe UI';
  ctx.fillText(`${voltage}V`, 145, 288);

  ctx.fillStyle = '#ffbf5b';
  ctx.fillRect(430, 128, 140, 44);
  ctx.fillStyle = '#07101c';
  ctx.fillText(`${resistance}Ω`, 466, 158);

  ctx.strokeStyle = '#ff6f91';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(680, 280);
  ctx.lineTo(switchOn ? 730 : 715, switchOn ? 280 : 248);
  ctx.stroke();

  for (let i = 0; i < Math.round(current * 8); i += 1) {
    const x = 230 + ((animationTime * 90 + i * 72) % 420);
    ctx.fillStyle = '#72e06a';
    ctx.beginPath();
    ctx.arc(x, 150, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  renderReadout([
    ['Current', `${current.toFixed(2)} A`],
    ['Voltage', `${voltage} V`],
    ['Resistance', `${resistance} Ω`]
  ]);
}

function drawLens() {
  const { objectDistance, focalLength, objectHeight } = state.values;
  const scale = 5;
  const lensX = 450;
  const axisY = 280;
  const objectX = lensX - objectDistance * scale;
  const imageDistance = 1 / (1 / focalLength - 1 / objectDistance);
  const imageX = lensX + imageDistance * scale;
  const magnification = -imageDistance / objectDistance;
  const imageHeight = objectHeight * magnification;

  drawGrid();
  ctx.strokeStyle = '#aab8cd';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(70, axisY);
  ctx.lineTo(830, axisY);
  ctx.stroke();

  ctx.strokeStyle = '#2ee6c8';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(lensX, axisY, 28, 170, 0, 0, Math.PI * 2);
  ctx.stroke();

  [lensX - focalLength * scale, lensX + focalLength * scale].forEach((x) => {
    ctx.fillStyle = '#ffbf5b';
    ctx.beginPath();
    ctx.arc(x, axisY, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  drawArrow(objectX, axisY, objectX, axisY - objectHeight * scale, '#4d8dff', 'Object');
  if (imageDistance > 0 && imageX < 850) {
    drawArrow(imageX, axisY, imageX, axisY - imageHeight * scale, '#ff6f91', 'Image');
    drawRay(objectX, axisY - objectHeight * scale, lensX, axisY - objectHeight * scale, imageX, axisY - imageHeight * scale);
    drawRay(objectX, axisY - objectHeight * scale, lensX, axisY, imageX, axisY - imageHeight * scale);
  }

  renderReadout([
    ['Image Distance', `${imageDistance.toFixed(1)} cm`],
    ['Magnification', `${magnification.toFixed(2)}x`],
    ['Focal Length', `${focalLength} cm`]
  ]);
}

function drawArrow(x1, y1, x2, y2, color, label) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 10, y2 + (y2 < y1 ? 18 : -18));
  ctx.lineTo(x2 + 10, y2 + (y2 < y1 ? 18 : -18));
  ctx.closePath();
  ctx.fill();
  ctx.font = '20px Segoe UI';
  ctx.fillText(label, x2 - 34, y2 < y1 ? y2 - 14 : y2 + 32);
}

function drawRay(x1, y1, x2, y2, x3, y3) {
  ctx.strokeStyle = 'rgba(255, 191, 91, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.stroke();
}

function renderReadout(items) {
  elements.readout.innerHTML = items
    .map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong></div>`)
    .join('');
}

function draw() {
  animationTime += 0.016;
  if (state.activeLab === 'pendulum') drawPendulum();
  if (state.activeLab === 'ohm') drawOhm();
  if (state.activeLab === 'lens') drawLens();
  requestAnimationFrame(draw);
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');
  return `${minutes}:${secs}`;
}

document.querySelectorAll('.nav-item').forEach((button) => {
  button.addEventListener('click', () => setLab(button.dataset.lab));
});

document.querySelector('#resetButton').addEventListener('click', () => setLab(state.activeLab));

elements.askForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const question = elements.askInput.value.trim();
  if (!question) return;
  addTutorMessage('You', question);
  const lab = labs[state.activeLab];
  addTutorMessage('AI Tutor', `For ${lab.title}, connect your question to the live variables first. Change one control, observe the readout, then compare it with ${lab.concepts.at(-1)}.`);
  elements.askInput.value = '';
});

document.querySelector('#voiceButton').addEventListener('click', () => {
  const latest = elements.tutorFeed.querySelector('.message')?.innerText || labs[state.activeLab].summary;
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(latest.replace('AI Tutor', ''));
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  } else {
    addTutorMessage('AI Tutor', 'Voice output is not available in this browser.');
  }
});

setInterval(() => {
  state.seconds += 1;
  elements.time.textContent = formatTime(state.seconds);
}, 1000);

setLab('pendulum');
renderMastery();
updateProgress();
draw();
