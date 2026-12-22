/**
 * QuizMaster Main Application Controller
 * Coordinates routing, registration, category cards, live quiz interface,
 * results, answer review, confirmation modals, and responsive navigation.
 */

(function (global) {
  'use strict';

  const VIEWS = [
    'home',
    'register',
    'categories',
    'quiz',
    'results',
    'review',
    'dashboard',
    'leaderboard',
    'history'
  ];

  const appState = {
    currentView: 'home',
    pendingCategoryId: null,
    activeAttempt: null,
    reviewFilter: 'all',
    leaderboardFilter: 'all',
    historyFilter: 'all',
    historySearch: '',
    modalConfirmCallback: null,
    lastFocusedElement: null
  };

  function esc(value) {
    return global.QuizDashboard.escapeHtml(value);
  }

  function $(selector) {
    return document.querySelector(selector);
  }

  function $$(selector) {
    return Array.prototype.slice.call(document.querySelectorAll(selector));
  }

  // ---------- Toast notifications ----------
  let toastTimeout = null;
  function showToast(message, type) {
    const el = $('#appToast');
    if (!el) return;
    el.textContent = message;
    el.className = 'toast is-visible' + (type ? ' toast-' + type : '');
    if (toastTimeout) {
      global.clearTimeout(toastTimeout);
    }
    toastTimeout = global.setTimeout(function () {
      el.classList.remove('is-visible');
    }, 3400);
  }

  // ---------- Accessible Confirmation Modal ----------
  function openModal(options) {
    const backdrop = $('#confirmModal');
    if (!backdrop) return;
    appState.lastFocusedElement = document.activeElement;
    $('#modalTitle').textContent = options.title || 'Confirm action';
    $('#modalMessage').textContent = options.message || '';
    const confirmBtn = $('#modalConfirmBtn');
    confirmBtn.textContent = options.confirmLabel || 'Confirm';
    confirmBtn.className = 'btn ' + (options.danger ? 'btn-danger' : 'btn-primary');
    $('#modalCancelBtn').textContent = options.cancelLabel || 'Cancel';
    appState.modalConfirmCallback = typeof options.onConfirm === 'function' ? options.onConfirm : null;
    backdrop.hidden = false;
    backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    confirmBtn.focus();
  }

  function closeModal() {
    const backdrop = $('#confirmModal');
    if (!backdrop || backdrop.hidden) return;
    backdrop.classList.remove('is-open');
    backdrop.hidden = true;
    document.body.style.overflow = '';
    appState.modalConfirmCallback = null;
    if (appState.lastFocusedElement && typeof appState.lastFocusedElement.focus === 'function') {
      appState.lastFocusedElement.focus();
    }
  }

  // ---------- Mobile Menu ----------
  function closeMobileMenu() {
    const drawer = $('#mobileNav');
    const toggle = $('#mobileMenuBtn');
    if (!drawer || !toggle) return;
    drawer.classList.remove('is-open');
    drawer.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  }

  function toggleMobileMenu() {
    const drawer = $('#mobileNav');
    const toggle = $('#mobileMenuBtn');
    if (!drawer || !toggle) return;
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    if (isOpen) {
      closeMobileMenu();
    } else {
      drawer.hidden = false;
      drawer.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
    }
  }

  // ---------- Navigation & Header Sync ----------
  function updateHeader() {
    const student = global.QuizStorage.getStudent();
    const profileBtn = $('#headerProfileBtn');
    const mobileProfileBtn = $('#mobileProfileBtn');
    if (profileBtn) {
      profileBtn.textContent = student ? student.name : 'Register';
      profileBtn.title = student ? 'Registered as ' + student.name + ' (click to edit)' : 'Register your student profile';
    }
    if (mobileProfileBtn) {
      mobileProfileBtn.textContent = student ? 'Profile: ' + student.name : 'Register Student';
    }

    $$('[data-nav-link]').forEach(function (link) {
      const target = link.getAttribute('data-nav-link');
      const isCurrent =
        target === appState.currentView ||
        (target === 'categories' && appState.currentView === 'quiz') ||
        (target === 'dashboard' && (appState.currentView === 'results' || appState.currentView === 'review'));
      link.classList.toggle('is-active', isCurrent);
      if (isCurrent) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function navigateTo(viewName, options) {
    const target = VIEWS.indexOf(viewName) !== -1 ? viewName : 'home';

    // Warn before leaving an active unsubmitted quiz
    if (
      appState.currentView === 'quiz' &&
      target !== 'quiz' &&
      target !== 'results' &&
      global.QuizEngine.getState().active &&
      !(options && options.force)
    ) {
      openModal({
        title: 'Leave active quiz?',
        message: 'Your current answers and timer progress will be lost if you exit before submitting.',
        confirmLabel: 'Leave Quiz',
        cancelLabel: 'Continue Quiz',
        danger: true,
        onConfirm: function () {
          global.QuizEngine.abandonQuiz();
          navigateTo(target, { force: true });
        }
      });
      return;
    }

    // Prevent entering empty quiz/results/review views directly
    if (target === 'quiz' && !global.QuizEngine.getState().active) {
      navigateTo('categories', { force: true });
      return;
    }
    if ((target === 'results' || target === 'review') && !appState.activeAttempt) {
      const history = global.QuizStorage.getHistory();
      if (history.length > 0) {
        appState.activeAttempt = history[0];
      } else {
        navigateTo('dashboard', { force: true });
        return;
      }
    }

    appState.currentView = target;
    closeMobileMenu();

    $$('.view-section').forEach(function (sec) {
      const isMatch = sec.id === 'view-' + target;
      sec.hidden = !isMatch;
      sec.classList.toggle('is-active', isMatch);
    });

    renderCurrentView();
    updateHeader();

    if (!(options && options.skipHash) && global.location.hash !== '#' + target) {
      global.history.replaceState(null, '', '#' + target);
    }

    global.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderCurrentView() {
    switch (appState.currentView) {
      case 'home':
        renderHome();
        break;
      case 'register':
        renderRegistration();
        break;
      case 'categories':
        renderCategories($('#categoriesGrid'));
        break;
      case 'quiz':
        renderQuizInterface();
        break;
      case 'results':
        renderResults();
        break;
      case 'review':
        renderReview();
        break;
      case 'dashboard':
        global.QuizDashboard.renderDashboard($('#dashboardContent'));
        break;
      case 'leaderboard':
        global.QuizDashboard.renderLeaderboard($('#leaderboardContent'), appState.leaderboardFilter);
        break;
      case 'history':
        global.QuizDashboard.renderHistory($('#historyContent'), appState.historyFilter, appState.historySearch);
        bindHistoryToolbar();
        break;
      default:
        break;
    }
  }

  // ---------- Home View ----------
  function renderHome() {
    const totalQuestions = global.QuizData.getTotalQuestionsCount();
    const totalCategories = global.QuizData.categories.length;
    const completed = global.QuizStorage.getCompletedCount();
    const student = global.QuizStorage.getStudent();

    const qStat = $('#homeStatQuestions');
    const cStat = $('#homeStatCategories');
    const dStat = $('#homeStatCompleted');
    if (qStat) qStat.textContent = String(totalQuestions);
    if (cStat) cStat.textContent = String(totalCategories);
    if (dStat) dStat.textContent = String(completed);

    const greeting = $('#homeStudentNote');
    if (greeting) {
      greeting.textContent = student
        ? 'Welcome back, ' + student.name + '. Select a category below to begin your next timed session.'
        : 'Register your name once to track quiz history, analytics, and top scores in this browser.';
    }

    renderCategories($('#homeCategoriesGrid'));
  }

  // ---------- Category Cards ----------
  function renderCategories(container) {
    if (!container) return;
    const history = global.QuizStorage.getHistory();

    const html = global.QuizData.categories
      .map(function (cat) {
        const count = global.QuizData.getQuestionsByCategory(cat.id).length;
        const attempts = history.filter(function (a) { return a.categoryId === cat.id; });
        const best = attempts.reduce(function (max, a) { return Math.max(max, a.percentage); }, 0);
        const metaExtra = attempts.length > 0 ? ' · Best ' + best + '%' : '';

        return (
          '<article class="category-card card">' +
            '<div class="category-top">' +
              '<div class="category-icon" style="color:' + esc(cat.accent) + '; background-color:' + esc(cat.accent) + '14;" aria-hidden="true">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
                  cat.iconPath +
                '</svg>' +
              '</div>' +
              '<span class="meta-text">' + esc(cat.difficulty) + ' · ' + cat.timeLimitMinutes + ' min</span>' +
            '</div>' +
            '<h3 class="category-title">' + esc(cat.name) + '</h3>' +
            '<p class="category-desc">' + esc(cat.description) + '</p>' +
            '<div class="category-footer">' +
              '<span class="meta-text tabular">' + count + ' questions' + esc(metaExtra) + '</span>' +
              '<button type="button" class="btn btn-primary btn-sm" data-start-category="' + esc(cat.id) + '">Start Quiz</button>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');

    container.innerHTML = html;
  }

  // ---------- Registration View ----------
  function renderRegistration() {
    const student = global.QuizStorage.getStudent();
    const nameInput = $('#studentNameInput');
    const emailInput = $('#studentEmailInput');
    const pendingNote = $('#registrationPendingNote');
    const clearBtn = $('#clearProfileBtn');

    if (nameInput && !nameInput.value && student) {
      nameInput.value = student.name;
    }
    if (emailInput && !emailInput.value && student) {
      emailInput.value = student.email;
    }
    if (student && nameInput && emailInput) {
      nameInput.value = student.name;
      emailInput.value = student.email;
    }

    if (pendingNote) {
      if (appState.pendingCategoryId) {
        const cat = global.QuizData.getCategoryById(appState.pendingCategoryId);
        pendingNote.textContent = cat
          ? 'Complete registration to start the ' + cat.name + ' quiz.'
          : '';
        pendingNote.hidden = !cat;
      } else {
        pendingNote.hidden = true;
      }
    }

    if (clearBtn) {
      clearBtn.hidden = !student;
    }

    clearFormError('studentNameInput', 'nameError');
    clearFormError('studentEmailInput', 'emailError');
  }

  function setFormError(inputId, errorId, message) {
    const input = $('#' + inputId);
    const err = $('#' + errorId);
    if (input) {
      input.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
    }
    if (err) {
      err.textContent = message;
      err.hidden = false;
    }
  }

  function clearFormError(inputId, errorId) {
    const input = $('#' + inputId);
    const err = $('#' + errorId);
    if (input) {
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
    }
    if (err) {
      err.textContent = '';
      err.hidden = true;
    }
  }

  function handleRegistrationSubmit(event) {
    event.preventDefault();
    const nameInput = $('#studentNameInput');
    const emailInput = $('#studentEmailInput');
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();

    let valid = true;
    clearFormError('studentNameInput', 'nameError');
    clearFormError('studentEmailInput', 'emailError');

    if (name.length < 2) {
      setFormError('studentNameInput', 'nameError', 'Please enter your full name (at least 2 characters).');
      valid = false;
    } else if (!/^[a-zA-ZÀ-ÿ\s'.-]+$/.test(name)) {
      setFormError('studentNameInput', 'nameError', 'Name may only contain letters, spaces, hyphens, or apostrophes.');
      valid = false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!email) {
      setFormError('studentEmailInput', 'emailError', 'Please enter your email address.');
      valid = false;
    } else if (!emailPattern.test(email)) {
      setFormError('studentEmailInput', 'emailError', 'Please enter a valid email address (for example, alex@example.com).');
      valid = false;
    }

    if (!valid) {
      const firstInvalid = $('.form-input.is-invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    global.QuizStorage.saveStudent(name, email);
    updateHeader();
    showToast('Student profile saved for ' + name + '.', 'success');

    if (appState.pendingCategoryId) {
      const catId = appState.pendingCategoryId;
      appState.pendingCategoryId = null;
      beginQuizSession(catId);
    } else {
      navigateTo('categories');
    }
  }

  // ---------- Quiz Flow ----------
  function requestStartCategory(categoryId) {
    const category = global.QuizData.getCategoryById(categoryId);
    if (!category) return;

    const student = global.QuizStorage.getStudent();
    if (!student) {
      appState.pendingCategoryId = categoryId;
      navigateTo('register');
      showToast('Please enter your name and email before starting the quiz.');
      return;
    }

    beginQuizSession(categoryId);
  }

  function beginQuizSession(categoryId) {
    const started = global.QuizEngine.startQuiz(categoryId, {
      onTick: function (remaining, justEnteredWarning) {
        updateTimerUI(remaining);
        if (justEnteredWarning) {
          showToast('Less than 1 minute remaining.', 'warning');
          const sr = $('#quizLiveRegion');
          if (sr) sr.textContent = 'Warning: less than one minute remaining.';
        }
      },
      onAutoSubmit: function (attempt) {
        appState.activeAttempt = attempt;
        showToast('Time is up. Your quiz was submitted automatically.', 'warning');
        navigateTo('results', { force: true });
      }
    });

    if (!started) {
      showToast('Unable to load quiz questions for this category.', 'error');
      return;
    }

    navigateTo('quiz', { force: true });
  }

  function updateTimerUI(remainingSeconds) {
    const timerBox = $('#quizTimerBox');
    const timerText = $('#quizTimerText');
    const timerStatus = $('#quizTimerStatus');
    if (!timerText || !timerBox) return;

    timerText.textContent = global.QuizEngine.formatTime(remainingSeconds);
    const isLow = remainingSeconds <= 60;
    const isCritical = remainingSeconds <= 15;
    timerBox.classList.toggle('is-warning', isLow && !isCritical);
    timerBox.classList.toggle('is-critical', isCritical);
    if (timerStatus) {
      if (isCritical) {
        timerStatus.textContent = 'Final seconds';
      } else if (isLow) {
        timerStatus.textContent = 'Low time';
      } else {
        timerStatus.textContent = 'Remaining';
      }
    }
  }

  function renderQuizInterface() {
    const quizState = global.QuizEngine.getState();
    const container = $('#quizContent');
    if (!container || !quizState.active || !quizState.category) return;

    const currentQ = quizState.questions[quizState.currentIndex];
    const total = quizState.totalQuestions;
    const qNumber = quizState.currentIndex + 1;
    const selected = Object.prototype.hasOwnProperty.call(quizState.selectedAnswers, quizState.currentIndex)
      ? quizState.selectedAnswers[quizState.currentIndex]
      : null;
    const progressPct = Math.round((qNumber / total) * 100);
    const isLast = quizState.currentIndex === total - 1;
    const answeredCount = quizState.answeredCount;

    const optionsHtml = currentQ.options
      .map(function (optionText, idx) {
        const isSelected = selected === idx;
        const letter = global.QuizEngine.OPTION_LETTERS[idx];
        return (
          '<button type="button" class="option-card' + (isSelected ? ' is-selected' : '') + '"' +
            ' data-option-index="' + idx + '"' +
            ' role="radio" aria-checked="' + (isSelected ? 'true' : 'false') + '">' +
            '<span class="option-letter" aria-hidden="true">' + letter + '</span>' +
            '<span class="option-label">' + esc(optionText) + '</span>' +
            '<span class="option-check" aria-hidden="true">' +
              (isSelected
                ? '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 10.5l3.5 3.5 7.5-7.5"/></svg>'
                : '') +
            '</span>' +
          '</button>'
        );
      })
      .join('');

    const navigatorHtml = quizState.questions
      .map(function (_, idx) {
        const isAnswered = Object.prototype.hasOwnProperty.call(quizState.selectedAnswers, idx);
        const isCurrent = idx === quizState.currentIndex;
        const classes =
          'q-nav-btn tabular' +
          (isAnswered ? ' is-answered' : '') +
          (isCurrent ? ' is-current' : '');
        const label =
          'Question ' + (idx + 1) + (isAnswered ? ' (answered)' : ' (unanswered)') + (isCurrent ? ', current' : '');
        return (
          '<button type="button" class="' + classes + '" data-jump-question="' + idx + '" aria-label="' + label + '">' +
            (idx + 1) +
          '</button>'
        );
      })
      .join('');

    container.innerHTML =
      '<div class="quiz-topbar card">' +
        '<div class="quiz-meta-left">' +
          '<div class="quiz-cat-name">' + esc(quizState.category.name) + '</div>' +
          '<div class="meta-text tabular">Question ' + qNumber + ' of ' + total + ' · ' + answeredCount + ' answered</div>' +
        '</div>' +
        '<div id="quizTimerBox" class="quiz-timer" aria-live="off">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' +
          '</svg>' +
          '<span id="quizTimerText" class="tabular">' + global.QuizEngine.formatTime(quizState.remainingSeconds) + '</span>' +
          '<span id="quizTimerStatus" class="timer-label">Remaining</span>' +
        '</div>' +
      '</div>' +

      '<div class="quiz-progress-wrap">' +
        '<div class="progress-track" role="progressbar" aria-label="Quiz progress" aria-valuenow="' + progressPct + '" aria-valuemin="0" aria-valuemax="100">' +
          '<div class="progress-fill" style="width:' + progressPct + '%;"></div>' +
        '</div>' +
      '</div>' +

      '<div class="quiz-layout">' +
        '<section class="card question-card" aria-labelledby="activeQuestionHeading">' +
          '<div class="question-meta">' +
            '<span class="meta-text">Question ' + qNumber + ' · ' + esc(currentQ.difficulty) + '</span>' +
            (selected !== null
              ? '<button type="button" class="link-btn" id="clearAnswerBtn">Clear selection</button>'
              : '<span class="meta-text">Select one answer</span>') +
          '</div>' +
          '<h2 id="activeQuestionHeading" class="question-text">' + esc(currentQ.question) + '</h2>' +
          '<div class="options-group" role="radiogroup" aria-label="Answer choices">' + optionsHtml + '</div>' +
          '<div class="quiz-nav-actions">' +
            '<button type="button" class="btn btn-secondary" id="prevQuestionBtn"' + (quizState.currentIndex === 0 ? ' disabled' : '') + '>Previous</button>' +
            '<div class="quiz-nav-right">' +
              (isLast
                ? '<button type="button" class="btn btn-primary" id="submitQuizBtn">Review & Submit</button>'
                : '<button type="button" class="btn btn-primary" id="nextQuestionBtn">Next Question</button>') +
            '</div>' +
          '</div>' +
          '<p class="keyboard-hint meta-text">Keyboard shortcuts: press 1–4 or A–D to choose, and Left/Right arrow keys to move between questions.</p>' +
        '</section>' +

        '<aside class="card quiz-sidebar" aria-label="Question navigator and pre-submission summary">' +
          '<div class="sidebar-header">' +
            '<h3>Question Navigator</h3>' +
            '<span class="meta-text tabular">' + answeredCount + '/' + total + ' answered</span>' +
          '</div>' +
          '<div class="q-nav-grid">' + navigatorHtml + '</div>' +
          '<div class="q-legend">' +
            '<span class="legend-item"><span class="legend-swatch swatch-current" aria-hidden="true"></span>Current</span>' +
            '<span class="legend-item"><span class="legend-swatch swatch-answered" aria-hidden="true"></span>Answered</span>' +
            '<span class="legend-item"><span class="legend-swatch swatch-empty" aria-hidden="true"></span>Unanswered</span>' +
          '</div>' +
          '<button type="button" class="btn btn-secondary btn-block" id="sidebarSubmitBtn">Submit Quiz</button>' +
          '<button type="button" class="btn btn-ghost btn-block" id="exitQuizBtn">Exit Quiz</button>' +
        '</aside>' +
      '</div>' +
      '<div id="quizLiveRegion" class="sr-only" aria-live="polite"></div>';

    updateTimerUI(quizState.remainingSeconds);
  }

  function promptSubmitQuiz() {
    const state = global.QuizEngine.getState();
    if (!state.active || state.submitted) return;
    const unanswered = state.totalQuestions - state.answeredCount;
    const summary =
      unanswered === 0
        ? 'You have answered all ' + state.totalQuestions + ' questions. Submit your quiz to calculate your final score?'
        : 'You have answered ' + state.answeredCount + ' of ' + state.totalQuestions + ' questions (' + unanswered + ' unanswered). Unanswered questions receive zero points. Submit now?';

    openModal({
      title: 'Submit quiz?',
      message: summary,
      confirmLabel: 'Submit Quiz',
      cancelLabel: 'Review Answers',
      danger: false,
      onConfirm: function () {
        const result = global.QuizEngine.submitQuiz(false);
        appState.activeAttempt = result;
        navigateTo('results', { force: true });
      }
    });
  }

  // ---------- Results View ----------
  function renderResults() {
    const attempt = appState.activeAttempt;
    const container = $('#resultsContent');
    if (!container || !attempt) return;

    const perf = global.QuizEngine.getPerformanceMessage(attempt.percentage);
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference - (attempt.percentage / 100) * circumference;
    const ringColor = attempt.passed ? '#5B3DF5' : '#DC2626';
    const statusClass = attempt.passed ? 'status-pass' : 'status-fail';
    const statusIcon = attempt.passed
      ? '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-7.5"/></svg>'
      : '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8"/></svg>';

    container.innerHTML =
      '<div class="card results-hero">' +
        '<div class="results-ring-wrap">' +
          '<svg class="score-ring" viewBox="0 0 140 140" role="img" aria-label="Score percentage: ' + attempt.percentage + ' percent">' +
            '<circle class="ring-bg" cx="70" cy="70" r="' + radius + '" />' +
            '<circle class="ring-fg" cx="70" cy="70" r="' + radius + '" stroke="' + ringColor + '" stroke-dasharray="' + circumference.toFixed(2) + '" stroke-dashoffset="' + dashOffset.toFixed(2) + '" />' +
          '</svg>' +
          '<div class="ring-center">' +
            '<span class="ring-pct tabular">' + attempt.percentage + '%</span>' +
            '<span class="ring-sub">Score</span>' +
          '</div>' +
        '</div>' +
        '<div class="results-summary-copy">' +
          '<div class="results-status-line">' +
            '<span class="status-text ' + statusClass + '">' + statusIcon + (attempt.passed ? 'Passed' : 'Failed') + '</span>' +
            '<span class="meta-text">' + esc(attempt.categoryName) + (attempt.autoSubmitted ? ' · Auto-submitted when timer ended' : '') + '</span>' +
          '</div>' +
          '<h2 class="results-heading">' + esc(perf.heading) + '</h2>' +
          '<p class="results-lead">' + esc(perf.detail) + '</p>' +
          '<p class="meta-text">Candidate: <strong>' + esc(attempt.studentName) + '</strong> · Completed ' + esc(global.QuizDashboard.formatDateTime(attempt.completedAt)) + '</p>' +
          '<div class="results-actions">' +
            '<button type="button" class="btn btn-primary" data-navigate="review">Review Answers</button>' +
            '<button type="button" class="btn btn-secondary" data-start-category="' + esc(attempt.categoryId) + '">Try Again</button>' +
            '<button type="button" class="btn btn-ghost" data-navigate="dashboard">Back to Dashboard</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="kpi-grid results-stats">' +
        '<div class="kpi-card card">' +
          '<span class="kpi-label">Total Score</span>' +
          '<strong class="kpi-value tabular">' + attempt.score + ' / ' + attempt.totalQuestions + '</strong>' +
          '<span class="meta-text">1 point per correct answer</span>' +
        '</div>' +
        '<div class="kpi-card card">' +
          '<span class="kpi-label">Correct Answers</span>' +
          '<strong class="kpi-value tabular text-success">' + attempt.correctCount + '</strong>' +
          '<span class="meta-text">Answered accurately</span>' +
        '</div>' +
        '<div class="kpi-card card">' +
          '<span class="kpi-label">Incorrect & Unanswered</span>' +
          '<strong class="kpi-value tabular">' + attempt.incorrectCount + ' / ' + attempt.unansweredCount + '</strong>' +
          '<span class="meta-text">Incorrect · Skipped</span>' +
        '</div>' +
        '<div class="kpi-card card">' +
          '<span class="kpi-label">Time Taken</span>' +
          '<strong class="kpi-value tabular">' + esc(global.QuizEngine.formatTime(attempt.timeTakenSeconds)) + '</strong>' +
          '<span class="meta-text">Of ' + esc(global.QuizEngine.formatTime(attempt.durationSeconds)) + ' allowed</span>' +
        '</div>' +
      '</div>';
  }

  // ---------- Answer Review View ----------
  function renderReview() {
    const attempt = appState.activeAttempt;
    const container = $('#reviewContent');
    if (!container || !attempt) return;

    const filter = appState.reviewFilter;
    const answers = attempt.answers || [];
    const filtered = answers
      .map(function (item, idx) {
        return { item: item, originalIndex: idx };
      })
      .filter(function (entry) {
        if (filter === 'correct') return entry.item.isCorrect;
        if (filter === 'incorrect') return entry.item.selectedIndex !== null && !entry.item.isCorrect;
        if (filter === 'unanswered') return entry.item.selectedIndex === null;
        return true;
      });

    const filterTabs = [
      { id: 'all', label: 'All (' + answers.length + ')' },
      { id: 'correct', label: 'Correct (' + attempt.correctCount + ')' },
      { id: 'incorrect', label: 'Incorrect (' + attempt.incorrectCount + ')' },
      { id: 'unanswered', label: 'Unanswered (' + attempt.unansweredCount + ')' }
    ]
      .map(function (tab) {
        return (
          '<button type="button" class="filter-tab' + (filter === tab.id ? ' is-active' : '') + '" data-review-filter="' + tab.id + '">' +
            tab.label +
          '</button>'
        );
      })
      .join('');

    let cardsHtml = '';
    if (filtered.length === 0) {
      cardsHtml =
        '<div class="card empty-state">' +
          '<h4>No questions in this filter</h4>' +
          '<p>Switch back to All to inspect every question and explanation from this attempt.</p>' +
        '</div>';
    } else {
      cardsHtml = filtered
        .map(function (entry) {
          const item = entry.item;
          const isUnanswered = item.selectedIndex === null;
          let statusLabel = 'Incorrect';
          let statusClass = 'status-fail';
          let statusIcon = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8"/></svg>';

          if (item.isCorrect) {
            statusLabel = 'Correct';
            statusClass = 'status-pass';
            statusIcon = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-7.5"/></svg>';
          } else if (isUnanswered) {
            statusLabel = 'Unanswered';
            statusClass = 'status-neutral';
            statusIcon = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10h10"/></svg>';
          }

          const optionsHtml = item.options
            .map(function (optText, optIdx) {
              const isCorrectOpt = optIdx === item.correctIndex;
              const isUserOpt = optIdx === item.selectedIndex;
              let cls = 'review-option';
              let note = '';
              if (isCorrectOpt) {
                cls += ' is-correct';
                note = 'Correct answer';
              } else if (isUserOpt && !isCorrectOpt) {
                cls += ' is-wrong';
                note = 'Your answer';
              }
              return (
                '<div class="' + cls + '">' +
                  '<span class="option-letter" aria-hidden="true">' + global.QuizEngine.OPTION_LETTERS[optIdx] + '</span>' +
                  '<span class="option-label">' + esc(optText) + '</span>' +
                  (note ? '<span class="review-opt-note">' + note + (isCorrectOpt && isUserOpt ? ' (Your choice)' : '') + '</span>' : '') +
                '</div>'
              );
            })
            .join('');

          return (
            '<article class="card review-card">' +
              '<div class="review-card-head">' +
                '<span class="meta-text tabular">Question ' + (entry.originalIndex + 1) + ' · ' + esc(item.difficulty) + '</span>' +
                '<span class="status-text ' + statusClass + '">' + statusIcon + statusLabel + '</span>' +
              '</div>' +
              '<h3 class="review-question">' + esc(item.question) + '</h3>' +
              '<div class="review-options">' + optionsHtml + '</div>' +
              '<div class="explanation-box">' +
                '<strong>Explanation:</strong> ' + esc(item.explanation) +
              '</div>' +
            '</article>'
          );
        })
        .join('');
    }

    container.innerHTML =
      '<div class="review-header-bar card">' +
        '<div>' +
          '<h3>' + esc(attempt.categoryName) + ' — ' + esc(attempt.studentName) + '</h3>' +
          '<p class="meta-text tabular">' +
            attempt.correctCount + ' / ' + attempt.totalQuestions + ' (' + attempt.percentage + '%) · ' +
            esc(global.QuizDashboard.formatDateTime(attempt.completedAt)) +
          '</p>' +
        '</div>' +
        '<div class="results-actions">' +
          '<button type="button" class="btn btn-secondary btn-sm" data-navigate="results">Results Summary</button>' +
          '<button type="button" class="btn btn-primary btn-sm" data-start-category="' + esc(attempt.categoryId) + '">Try Again</button>' +
        '</div>' +
      '</div>' +
      '<div class="filter-bar" role="tablist" aria-label="Filter answer review">' + filterTabs + '</div>' +
      '<div class="review-list">' + cardsHtml + '</div>';
  }

  function bindHistoryToolbar() {
    const searchInput = $('#historySearchInput');
    const selectEl = $('#historyCategoryFilter');
    const clearBtn = $('#clearHistoryBtn');
    const resetBtn = $('#resetHistoryFilterBtn');

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        const cursorPos = searchInput.selectionStart;
        appState.historySearch = searchInput.value;
        global.QuizDashboard.renderHistory($('#historyContent'), appState.historyFilter, appState.historySearch);
        bindHistoryToolbar();
        const nextInput = $('#historySearchInput');
        if (nextInput) {
          nextInput.focus();
          try {
            nextInput.setSelectionRange(cursorPos, cursorPos);
          } catch (err) {
            // Ignore selection errors on some browsers
          }
        }
      });
    }

    if (selectEl) {
      selectEl.addEventListener('change', function () {
        appState.historyFilter = selectEl.value;
        global.QuizDashboard.renderHistory($('#historyContent'), appState.historyFilter, appState.historySearch);
        bindHistoryToolbar();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        appState.historyFilter = 'all';
        appState.historySearch = '';
        global.QuizDashboard.renderHistory($('#historyContent'), 'all', '');
        bindHistoryToolbar();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        openModal({
          title: 'Clear quiz history?',
          message: 'This will permanently delete all saved quiz attempts and leaderboard rankings stored in this browser. Your student profile will remain saved.',
          confirmLabel: 'Clear History',
          cancelLabel: 'Keep History',
          danger: true,
          onConfirm: function () {
            global.QuizStorage.clearHistory();
            appState.activeAttempt = null;
            global.QuizDashboard.renderHistory($('#historyContent'), 'all', '');
            bindHistoryToolbar();
            renderHome();
            showToast('Quiz history and local leaderboard cleared.', 'success');
          }
        });
      });
    }
  }

  // ---------- Global Delegated Event Listeners ----------
  function setupEventListeners() {
    document.addEventListener('click', function (event) {
      const target = event.target.closest('button, a');
      if (!target) return;

      // Navigation triggers
      const navTarget = target.getAttribute('data-navigate');
      if (navTarget) {
        event.preventDefault();
        if (navTarget === 'register') {
          appState.pendingCategoryId = null;
        }
        navigateTo(navTarget);
        return;
      }

      // Start quiz category
      const startCat = target.getAttribute('data-start-category');
      if (startCat) {
        event.preventDefault();
        requestStartCategory(startCat);
        return;
      }

      // Review saved attempt
      const reviewId = target.getAttribute('data-review-attempt');
      if (reviewId) {
        const attempt = global.QuizStorage.getAttemptById(reviewId);
        if (attempt) {
          appState.activeAttempt = attempt;
          appState.reviewFilter = 'all';
          navigateTo('review');
        }
        return;
      }

      // Quiz option select
      const optIdxAttr = target.getAttribute('data-option-index');
      if (optIdxAttr !== null) {
        const optIdx = Number(optIdxAttr);
        if (global.QuizEngine.selectAnswer(optIdx)) {
          renderQuizInterface();
        }
        return;
      }

      // Quiz navigator jump
      const jumpAttr = target.getAttribute('data-jump-question');
      if (jumpAttr !== null) {
        if (global.QuizEngine.goToQuestion(Number(jumpAttr))) {
          renderQuizInterface();
        }
        return;
      }

      // Leaderboard filter tab
      const lbFilter = target.getAttribute('data-lb-filter');
      if (lbFilter) {
        appState.leaderboardFilter = lbFilter;
        global.QuizDashboard.renderLeaderboard($('#leaderboardContent'), lbFilter);
        return;
      }

      // Review filter tab
      const revFilter = target.getAttribute('data-review-filter');
      if (revFilter) {
        appState.reviewFilter = revFilter;
        renderReview();
        return;
      }

      // Specific button IDs inside dynamic quiz view
      if (target.id === 'clearAnswerBtn') {
        if (global.QuizEngine.clearCurrentAnswer()) {
          renderQuizInterface();
        }
      } else if (target.id === 'prevQuestionBtn') {
        if (global.QuizEngine.prevQuestion()) {
          renderQuizInterface();
        }
      } else if (target.id === 'nextQuestionBtn') {
        if (global.QuizEngine.nextQuestion()) {
          renderQuizInterface();
        }
      } else if (target.id === 'submitQuizBtn' || target.id === 'sidebarSubmitBtn') {
        promptSubmitQuiz();
      } else if (target.id === 'exitQuizBtn') {
        navigateTo('categories');
      }
    });

    // Registration form
    const regForm = $('#registrationForm');
    if (regForm) {
      regForm.addEventListener('submit', handleRegistrationSubmit);
    }

    const nameInput = $('#studentNameInput');
    if (nameInput) {
      nameInput.addEventListener('input', function () {
        clearFormError('studentNameInput', 'nameError');
      });
    }

    const emailInput = $('#studentEmailInput');
    if (emailInput) {
      emailInput.addEventListener('input', function () {
        clearFormError('studentEmailInput', 'emailError');
      });
    }

    const clearProfileBtn = $('#clearProfileBtn');
    if (clearProfileBtn) {
      clearProfileBtn.addEventListener('click', function () {
        openModal({
          title: 'Remove saved profile?',
          message: 'Your saved name and email will be removed from this browser. Past quiz history remains intact unless you clear it separately.',
          confirmLabel: 'Remove Profile',
          cancelLabel: 'Cancel',
          danger: true,
          onConfirm: function () {
            global.QuizStorage.clearStudent();
            if (nameInput) nameInput.value = '';
            if (emailInput) emailInput.value = '';
            clearProfileBtn.hidden = true;
            updateHeader();
            showToast('Saved student profile removed.');
          }
        });
      });
    }

    // Mobile nav toggle
    const mobileMenuBtn = $('#mobileMenuBtn');
    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    }

    // Confirmation modal buttons
    const modalCancel = $('#modalCancelBtn');
    const modalConfirm = $('#modalConfirmBtn');
    const modalBackdrop = $('#confirmModal');
    if (modalCancel) modalCancel.addEventListener('click', closeModal);
    if (modalConfirm) {
      modalConfirm.addEventListener('click', function () {
        const cb = appState.modalConfirmCallback;
        closeModal();
        if (cb) cb();
      });
    }
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', function (event) {
        if (event.target === modalBackdrop) {
          closeModal();
        }
      });
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', function (event) {
      const modalOpen = modalBackdrop && !modalBackdrop.hidden;
      if (event.key === 'Escape') {
        if (modalOpen) {
          closeModal();
          return;
        }
        closeMobileMenu();
        return;
      }

      if (modalOpen || appState.currentView !== 'quiz') return;
      const tag = event.target && event.target.tagName ? event.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
      const lower = event.key.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(keyMap, lower)) {
        if (global.QuizEngine.selectAnswer(keyMap[lower])) {
          renderQuizInterface();
        }
      } else if (event.key === 'ArrowRight') {
        if (global.QuizEngine.nextQuestion()) {
          renderQuizInterface();
        }
      } else if (event.key === 'ArrowLeft') {
        if (global.QuizEngine.prevQuestion()) {
          renderQuizInterface();
        }
      }
    });

    // Browser hash navigation
    global.addEventListener('hashchange', function () {
      const hashView = global.location.hash.replace('#', '');
      if (hashView && VIEWS.indexOf(hashView) !== -1 && hashView !== appState.currentView) {
        navigateTo(hashView, { skipHash: true });
      }
    });
  }

  function init() {
    const yearEl = $('#footerYear');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    setupEventListeners();

    if (!global.QuizStorage.isStorageAvailable()) {
      showToast('Browser LocalStorage is restricted; progress will persist for this session only.', 'warning');
    }

    const initialHash = global.location.hash.replace('#', '');
    const startView = VIEWS.indexOf(initialHash) !== -1 && initialHash !== 'quiz' ? initialHash : 'home';
    navigateTo(startView, { force: true, skipHash: !initialHash });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.QuizApp = {
    navigateTo: navigateTo,
    showToast: showToast
  };
})(window);
