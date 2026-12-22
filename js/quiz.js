/**
 * QuizMaster Quiz Engine
 * Controls quiz session state, question randomization, countdown timer,
 * answer selection, pre-submission review, scoring, and auto-submission.
 */

(function (global) {
  'use strict';

  const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

  let state = {
    active: false,
    submitted: false,
    category: null,
    questions: [],
    currentIndex: 0,
    selectedAnswers: {},
    durationSeconds: 360,
    remainingSeconds: 360,
    startedAt: 0,
    timerId: null,
    lastAttempt: null,
    announcedLowTime: false
  };

  let callbacks = {
    onTick: null,
    onAutoSubmit: null
  };

  function shuffleArray(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function stopTimer() {
    if (state.timerId !== null) {
      global.clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function formatTime(totalSeconds) {
    const clamped = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const minutes = Math.floor(clamped / 60);
    const seconds = clamped % 60;
    return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
  }

  function getPerformanceMessage(percentage) {
    if (percentage >= 90) {
      return {
        heading: 'Excellent!',
        detail: 'Outstanding mastery of the material. Keep challenging yourself with new categories.'
      };
    }
    if (percentage >= 75) {
      return {
        heading: 'Very Good!',
        detail: 'Strong command across most topics. Review the missed questions to hit perfection.'
      };
    }
    if (percentage >= 50) {
      return {
        heading: 'Good effort!',
        detail: 'You passed the assessment. Revisiting the explanations below will strengthen weak areas.'
      };
    }
    return {
      heading: 'Keep Practicing!',
      detail: 'Study the detailed explanations in Answer Review and try again when you are ready.'
    };
  }

  function startQuiz(categoryId, options) {
    stopTimer();
    const category = global.QuizData.getCategoryById(categoryId);
    if (!category) {
      return null;
    }

    const pool = global.QuizData.getQuestionsByCategory(categoryId);
    if (!pool.length) {
      return null;
    }

    const shuffledQuestions = shuffleArray(pool);
    const durationSeconds =
      options && Number.isFinite(options.durationSeconds) && options.durationSeconds > 0
        ? Math.floor(options.durationSeconds)
        : category.timeLimitMinutes * 60;

    state = {
      active: true,
      submitted: false,
      category: category,
      questions: shuffledQuestions,
      currentIndex: 0,
      selectedAnswers: {},
      durationSeconds: durationSeconds,
      remainingSeconds: durationSeconds,
      startedAt: Date.now(),
      timerId: null,
      lastAttempt: null,
      announcedLowTime: false
    };

    callbacks.onTick = options && typeof options.onTick === 'function' ? options.onTick : null;
    callbacks.onAutoSubmit =
      options && typeof options.onAutoSubmit === 'function' ? options.onAutoSubmit : null;

    state.timerId = global.setInterval(function () {
      if (!state.active || state.submitted) {
        stopTimer();
        return;
      }

      const elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
      const nextRemaining = Math.max(0, state.durationSeconds - elapsed);
      state.remainingSeconds = nextRemaining;

      const justEnteredWarning = !state.announcedLowTime && nextRemaining <= 60 && nextRemaining > 0;
      if (justEnteredWarning) {
        state.announcedLowTime = true;
      }

      if (callbacks.onTick) {
        callbacks.onTick(nextRemaining, justEnteredWarning);
      }

      if (nextRemaining <= 0) {
        const result = submitQuiz(true);
        if (callbacks.onAutoSubmit) {
          callbacks.onAutoSubmit(result);
        }
      }
    }, 250);

    return getState();
  }

  function selectAnswer(optionIndex) {
    if (!state.active || state.submitted) {
      return false;
    }
    const question = state.questions[state.currentIndex];
    if (!question || optionIndex < 0 || optionIndex >= question.options.length) {
      return false;
    }
    state.selectedAnswers[state.currentIndex] = optionIndex;
    return true;
  }

  function clearCurrentAnswer() {
    if (!state.active || state.submitted) {
      return false;
    }
    delete state.selectedAnswers[state.currentIndex];
    return true;
  }

  function goToQuestion(index) {
    if (!state.active || state.submitted) {
      return false;
    }
    if (index < 0 || index >= state.questions.length) {
      return false;
    }
    state.currentIndex = index;
    return true;
  }

  function nextQuestion() {
    return goToQuestion(state.currentIndex + 1);
  }

  function prevQuestion() {
    return goToQuestion(state.currentIndex - 1);
  }

  function getAnsweredCount() {
    let count = 0;
    for (let i = 0; i < state.questions.length; i++) {
      if (Object.prototype.hasOwnProperty.call(state.selectedAnswers, i)) {
        count += 1;
      }
    }
    return count;
  }

  function submitQuiz(autoSubmitted) {
    if (!state.active || state.submitted) {
      return state.lastAttempt;
    }

    stopTimer();
    state.submitted = true;
    state.active = false;

    const student = global.QuizStorage.getStudent() || {
      name: 'Guest Student',
      email: ''
    };

    const totalQuestions = state.questions.length;
    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;

    const answerDetails = state.questions.map(function (q, idx) {
      const hasAnswer = Object.prototype.hasOwnProperty.call(state.selectedAnswers, idx);
      const selectedIndex = hasAnswer ? state.selectedAnswers[idx] : null;
      const isCorrect = hasAnswer && selectedIndex === q.correctIndex;

      if (!hasAnswer) {
        unansweredCount += 1;
      } else if (isCorrect) {
        correctCount += 1;
      } else {
        incorrectCount += 1;
      }

      return {
        questionId: q.id,
        question: q.question,
        options: q.options.slice(),
        correctIndex: q.correctIndex,
        selectedIndex: selectedIndex,
        isCorrect: isCorrect,
        explanation: q.explanation,
        difficulty: q.difficulty
      };
    });

    const elapsedSeconds = Math.min(
      state.durationSeconds,
      Math.max(1, Math.round((Date.now() - state.startedAt) / 1000))
    );
    const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const passed = percentage >= state.category.passPercentage;

    const attempt = {
      id: 'att-' + Date.now() + '-' + Math.floor(Math.random() * 10000),
      studentName: student.name,
      studentEmail: student.email,
      categoryId: state.category.id,
      categoryName: state.category.name,
      totalQuestions: totalQuestions,
      correctCount: correctCount,
      incorrectCount: incorrectCount,
      unansweredCount: unansweredCount,
      score: correctCount,
      percentage: percentage,
      passed: passed,
      timeTakenSeconds: autoSubmitted ? state.durationSeconds : elapsedSeconds,
      durationSeconds: state.durationSeconds,
      autoSubmitted: Boolean(autoSubmitted),
      completedAt: new Date().toISOString(),
      answers: answerDetails
    };

    state.lastAttempt = attempt;
    global.QuizStorage.saveAttempt(attempt);
    return attempt;
  }

  function abandonQuiz() {
    stopTimer();
    state.active = false;
    state.submitted = false;
    state.questions = [];
    state.selectedAnswers = {};
    state.category = null;
  }

  function getCurrentQuestion() {
    return state.questions[state.currentIndex] || null;
  }

  function getState() {
    return {
      active: state.active,
      submitted: state.submitted,
      category: state.category,
      questions: state.questions,
      currentIndex: state.currentIndex,
      selectedAnswers: Object.assign({}, state.selectedAnswers),
      answeredCount: getAnsweredCount(),
      totalQuestions: state.questions.length,
      durationSeconds: state.durationSeconds,
      remainingSeconds: state.remainingSeconds,
      lastAttempt: state.lastAttempt
    };
  }

  global.QuizEngine = {
    OPTION_LETTERS: OPTION_LETTERS,
    formatTime: formatTime,
    getPerformanceMessage: getPerformanceMessage,
    startQuiz: startQuiz,
    selectAnswer: selectAnswer,
    clearCurrentAnswer: clearCurrentAnswer,
    goToQuestion: goToQuestion,
    nextQuestion: nextQuestion,
    prevQuestion: prevQuestion,
    getAnsweredCount: getAnsweredCount,
    submitQuiz: submitQuiz,
    abandonQuiz: abandonQuiz,
    getCurrentQuestion: getCurrentQuestion,
    getState: getState
  };
})(window);
