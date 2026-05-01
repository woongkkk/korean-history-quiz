// allQuestions는 이제 questions.js 파일에서 불러옵니다.

let questions = [];
let currentQuestionIndex = 0;
let userAnswers = [];
let timeElapsed = 0;
let timerInterval;

// DOM Elements
const screens = {
    start: document.getElementById('start-screen'),
    quiz: document.getElementById('quiz-screen'),
    result: document.getElementById('result-screen')
};

const ui = {
    startBtn: document.getElementById('start-btn'),
    checkBtn: document.getElementById('check-btn'),
    nextBtn: document.getElementById('next-btn'),
    submitBtn: document.getElementById('submit-btn'),
    restartBtn: document.getElementById('restart-btn'),
    
    qNum: document.getElementById('current-question-num'),
    qTotal: document.getElementById('total-question-num'),
    qText: document.getElementById('question-text'),
    qSource: document.getElementById('question-source'),
    optionsContainer: document.getElementById('options-container'),
    progressBar: document.getElementById('progress-bar-fill'),
    timeDisplay: document.getElementById('time-display'),
    
    feedbackContainer: document.getElementById('feedback-container'),
    feedbackTitle: document.getElementById('feedback-title'),
    feedbackExpl: document.getElementById('feedback-expl'),
    
    scoreDisplay: document.getElementById('score-display'),
    resultMsg: document.getElementById('result-message')
};

// Initialize
function init() {
    ui.startBtn.addEventListener('click', startQuiz);
    ui.checkBtn.addEventListener('click', checkAnswer);
    ui.nextBtn.addEventListener('click', () => loadQuestion(currentQuestionIndex + 1));
    ui.submitBtn.addEventListener('click', finishQuiz);
    ui.restartBtn.addEventListener('click', startQuiz);
}

function getRandomQuestions(num) {
    const shuffled = [...allQuestions].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, num);
}

function switchScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    screens[screenName].classList.add('active');
}

function startTimer() {
    timeElapsed = 0;
    updateTimeDisplay();
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeElapsed++;
        updateTimeDisplay();
    }, 1000);
}

function updateTimeDisplay() {
    const mins = Math.floor(timeElapsed / 60).toString().padStart(2, '0');
    const secs = (timeElapsed % 60).toString().padStart(2, '0');
    ui.timeDisplay.textContent = `${mins}:${secs}`;
}

function startQuiz() {
    questions = getRandomQuestions(5); // Pick 5 random questions for variety
    userAnswers = new Array(questions.length).fill(null);
    currentQuestionIndex = 0;
    
    ui.qTotal.textContent = questions.length;
    switchScreen('quiz');
    loadQuestion(0);
    startTimer();
}

function loadQuestion(index) {
    currentQuestionIndex = index;
    const q = questions[index];
    
    // Reset UI
    ui.feedbackContainer.style.display = 'none';
    ui.checkBtn.style.display = 'block';
    ui.checkBtn.disabled = true;
    ui.nextBtn.style.display = 'none';
    ui.submitBtn.style.display = 'none';
    
    // Update Header
    ui.qNum.textContent = index + 1;
    ui.progressBar.style.width = `${(index / questions.length) * 100}%`; // Fill up to current
    
    // Text update
    // Update question numbering to match 1~5 dynamically
    ui.qText.textContent = q.text.replace(/^\d+\.\s*/, `${index + 1}. `);
    
    if (q.source) {
        ui.qSource.style.display = 'block';
        ui.qSource.innerHTML = q.source.replace(/\n/g, '<br>');
    } else {
        ui.qSource.style.display = 'none';
    }
    
    // Generate Options
    ui.optionsContainer.innerHTML = '';
    q.options.forEach((optText, i) => {
        const optDiv = document.createElement('div');
        optDiv.className = 'option';
        optDiv.innerHTML = `
            <div class="option-num">${i + 1}</div>
            <div class="option-text">${optText}</div>
        `;
        optDiv.addEventListener('click', () => {
            if (userAnswers[currentQuestionIndex] !== null) return; // Locked after checking
            selectOption(i);
        });
        ui.optionsContainer.appendChild(optDiv);
    });
}

function selectOption(optIndex) {
    const options = ui.optionsContainer.children;
    for (let i = 0; i < options.length; i++) {
        options[i].classList.remove('selected');
    }
    options[optIndex].classList.add('selected');
    ui.checkBtn.disabled = false;
    
    // Temporarily store the choice until checked
    userAnswers[currentQuestionIndex] = optIndex;
}

function checkAnswer() {
    const selectedAns = userAnswers[currentQuestionIndex];
    const q = questions[currentQuestionIndex];
    const isCorrect = selectedAns === q.answer;
    
    // Lock options
    const options = ui.optionsContainer.children;
    for (let i = 0; i < options.length; i++) {
        options[i].classList.add('disabled');
        if (i === q.answer) {
            options[i].classList.add('is-correct'); // Always highlight correct answer
        } else if (i === selectedAns && !isCorrect) {
            options[i].classList.add('is-wrong'); // Highlight wrong selection
        }
    }
    
    // Show Feedback
    ui.feedbackContainer.style.display = 'block';
    ui.feedbackContainer.className = 'feedback-container ' + (isCorrect ? 'correct' : 'incorrect');
    ui.feedbackTitle.innerHTML = isCorrect ? '⭕ 정답입니다!' : '❌ 오답입니다!';
    ui.feedbackTitle.className = 'feedback-title ' + (isCorrect ? 'correct' : 'incorrect');
    ui.feedbackExpl.innerHTML = `<strong>정답: ${q.answer + 1}번.</strong><br>${q.explanation}`;
    
    // Scroll to feedback gently
    setTimeout(() => {
        ui.feedbackContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);

    // Update buttons
    ui.checkBtn.style.display = 'none';
    
    if (currentQuestionIndex === questions.length - 1) {
        ui.submitBtn.style.display = 'block';
    } else {
        ui.nextBtn.style.display = 'block';
    }
    
    ui.progressBar.style.width = `${((currentQuestionIndex + 1) / questions.length) * 100}%`;
}

function finishQuiz() {
    clearInterval(timerInterval);
    
    let correctCount = 0;
    questions.forEach((q, i) => {
        if (userAnswers[i] === q.answer) correctCount++;
    });
    
    const score = Math.round((correctCount / questions.length) * 100);
    
    ui.scoreDisplay.textContent = score;
    
    if (score === 100) {
        ui.resultMsg.textContent = "완벽합니다! 심화 1급 확정입니다! 🏅";
        ui.scoreDisplay.style.color = "var(--success)";
        document.querySelector('.score-circle').style.background = `conic-gradient(var(--success) 100%, var(--secondary-color) 0)`;
    } else if (score >= 60) {
        ui.resultMsg.textContent = "훌륭합니다! 조금만 다듬으면 만점도 가능해요! ✨";
        ui.scoreDisplay.style.color = "var(--primary-color)";
        document.querySelector('.score-circle').style.background = `conic-gradient(var(--primary-color) ${score}%, var(--secondary-color) 0)`;
    } else {
        ui.resultMsg.textContent = "수고하셨습니다. 해설을 복습하면 더 잘할 수 있어요! 💪";
        ui.scoreDisplay.style.color = "var(--danger)";
        document.querySelector('.score-circle').style.background = `conic-gradient(var(--danger) ${score}%, var(--secondary-color) 0)`;
    }
    
    switchScreen('result');
}

// Start app
init();
