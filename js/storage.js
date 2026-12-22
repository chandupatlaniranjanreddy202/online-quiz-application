/**
 * QuizMaster LocalStorage Manager
 * Handles student profile, quiz history, and leaderboard persistence
 * with graceful fallback if storage is unavailable or corrupted.
 */

(function (global) {
  'use strict';

  const KEYS = {
    STUDENT: 'quizmaster_student_v1',
    HISTORY: 'quizmaster_history_v1',
    LEADERBOARD: 'quizmaster_leaderboard_v1'
  };

  const MAX_LEADERBOARD_ENTRIES = 10;

  let memoryFallback = {};

  function isStorageAvailable() {
    try {
      const testKey = '__quizmaster_test__';
      global.localStorage.setItem(testKey, '1');
      global.localStorage.removeItem(testKey);
      return true;
    } catch (err) {
      return false;
    }
  }

  function readJSON(key, defaultValue) {
    try {
      if (isStorageAvailable()) {
        const raw = global.localStorage.getItem(key);
        if (!raw) {
          return defaultValue;
        }
        const parsed = JSON.parse(raw);
        return parsed !== null && parsed !== undefined ? parsed : defaultValue;
      }
      return key in memoryFallback ? memoryFallback[key] : defaultValue;
    } catch (err) {
      return defaultValue;
    }
  }

  function writeJSON(key, value) {
    try {
      if (isStorageAvailable()) {
        global.localStorage.setItem(key, JSON.stringify(value));
      } else {
        memoryFallback[key] = value;
      }
      return true;
    } catch (err) {
      return false;
    }
  }

  function removeKey(key) {
    try {
      if (isStorageAvailable()) {
        global.localStorage.removeItem(key);
      } else {
        delete memoryFallback[key];
      }
      return true;
    } catch (err) {
      return false;
    }
  }

  function getStudent() {
    const student = readJSON(KEYS.STUDENT, null);
    if (!student || typeof student.name !== 'string' || !student.name.trim()) {
      return null;
    }
    return {
      name: student.name.trim(),
      email: typeof student.email === 'string' ? student.email.trim() : '',
      registeredAt: student.registeredAt || new Date().toISOString()
    };
  }

  function saveStudent(name, email) {
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const existing = getStudent();
    const record = {
      name: cleanName,
      email: cleanEmail,
      registeredAt: existing && existing.registeredAt ? existing.registeredAt : new Date().toISOString()
    };
    writeJSON(KEYS.STUDENT, record);
    return record;
  }

  function clearStudent() {
    return removeKey(KEYS.STUDENT);
  }

  function getHistory() {
    const list = readJSON(KEYS.HISTORY, []);
    return Array.isArray(list) ? list : [];
  }

  function getLeaderboard() {
    const list = readJSON(KEYS.LEADERBOARD, []);
    return Array.isArray(list) ? list : [];
  }

  function sortLeaderboard(entries) {
    return entries.slice().sort(function (a, b) {
      if (b.percentage !== a.percentage) {
        return b.percentage - a.percentage;
      }
      if (b.correctCount !== a.correctCount) {
        return b.correctCount - a.correctCount;
      }
      if (a.timeTakenSeconds !== b.timeTakenSeconds) {
        return a.timeTakenSeconds - b.timeTakenSeconds;
      }
      return new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime();
    });
  }

  function saveAttempt(attempt) {
    const history = getHistory();
    history.unshift(attempt);
    writeJSON(KEYS.HISTORY, history);

    const leaderboard = getLeaderboard();
    leaderboard.push({
      id: attempt.id,
      studentName: attempt.studentName,
      categoryId: attempt.categoryId,
      categoryName: attempt.categoryName,
      correctCount: attempt.correctCount,
      totalQuestions: attempt.totalQuestions,
      percentage: attempt.percentage,
      timeTakenSeconds: attempt.timeTakenSeconds,
      completedAt: attempt.completedAt
    });

    const topTen = sortLeaderboard(leaderboard).slice(0, MAX_LEADERBOARD_ENTRIES);
    writeJSON(KEYS.LEADERBOARD, topTen);
    return attempt;
  }

  function getAttemptById(attemptId) {
    const history = getHistory();
    return history.find(function (item) {
      return item.id === attemptId;
    }) || null;
  }

  function clearHistory() {
    writeJSON(KEYS.HISTORY, []);
    writeJSON(KEYS.LEADERBOARD, []);
    return true;
  }

  function clearLeaderboard() {
    return writeJSON(KEYS.LEADERBOARD, []);
  }

  function clearAllData() {
    removeKey(KEYS.STUDENT);
    removeKey(KEYS.HISTORY);
    removeKey(KEYS.LEADERBOARD);
    return true;
  }

  function getCompletedCount() {
    return getHistory().length;
  }

  global.QuizStorage = {
    isStorageAvailable: isStorageAvailable,
    getStudent: getStudent,
    saveStudent: saveStudent,
    clearStudent: clearStudent,
    getHistory: getHistory,
    saveAttempt: saveAttempt,
    getAttemptById: getAttemptById,
    clearHistory: clearHistory,
    getLeaderboard: getLeaderboard,
    clearLeaderboard: clearLeaderboard,
    clearAllData: clearAllData,
    getCompletedCount: getCompletedCount
  };
})(window);
