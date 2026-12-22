/**
 * QuizMaster Dashboard, Leaderboard & History Renderer
 * Pure DOM/HTML builders with HTML escaping and empty-state guidance.
 */

(function (global) {
  'use strict';

  function escapeHtml(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(isoString) {
    try {
      const date = new Date(isoString);
      if (Number.isNaN(date.getTime())) {
        return '—';
      }
      return date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (err) {
      return '—';
    }
  }

  function formatDateTime(isoString) {
    try {
      const date = new Date(isoString);
      if (Number.isNaN(date.getTime())) {
        return '—';
      }
      return date.toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (err) {
      return '—';
    }
  }

  function computeAnalytics(history) {
    const totalAttempts = history.length;
    if (totalAttempts === 0) {
      return {
        totalAttempts: 0,
        averagePercentage: 0,
        highestPercentage: 0,
        highestAttempt: null,
        passedCount: 0,
        categoryStats: global.QuizData.categories.map(function (cat) {
          return {
            category: cat,
            attempts: 0,
            average: 0,
            best: 0
          };
        })
      };
    }

    let percentageSum = 0;
    let passedCount = 0;
    let highestAttempt = history[0];

    const byCategory = {};
    global.QuizData.categories.forEach(function (cat) {
      byCategory[cat.id] = {
        category: cat,
        attempts: 0,
        sum: 0,
        best: 0
      };
    });

    history.forEach(function (attempt) {
      percentageSum += attempt.percentage;
      if (attempt.passed) {
        passedCount += 1;
      }
      if (attempt.percentage > highestAttempt.percentage) {
        highestAttempt = attempt;
      }
      const bucket = byCategory[attempt.categoryId];
      if (bucket) {
        bucket.attempts += 1;
        bucket.sum += attempt.percentage;
        if (attempt.percentage > bucket.best) {
          bucket.best = attempt.percentage;
        }
      }
    });

    const categoryStats = global.QuizData.categories.map(function (cat) {
      const bucket = byCategory[cat.id];
      return {
        category: cat,
        attempts: bucket.attempts,
        average: bucket.attempts > 0 ? Math.round(bucket.sum / bucket.attempts) : 0,
        best: bucket.best
      };
    });

    return {
      totalAttempts: totalAttempts,
      averagePercentage: Math.round(percentageSum / totalAttempts),
      highestPercentage: highestAttempt.percentage,
      highestAttempt: highestAttempt,
      passedCount: passedCount,
      categoryStats: categoryStats
    };
  }

  function getInitials(name) {
    if (!name) {
      return 'GS';
    }
    const parts = name.trim().split(/\s+/).slice(0, 2);
    return parts
      .map(function (p) {
        return p.charAt(0).toUpperCase();
      })
      .join('');
  }

  function renderDashboard(container) {
    if (!container) {
      return;
    }

    const student = global.QuizStorage.getStudent();
    const history = global.QuizStorage.getHistory();
    const stats = computeAnalytics(history);
    const recent = history.slice(0, 5);

    const profileName = student ? student.name : 'Guest Student';
    const profileEmail = student ? student.email : 'Not registered yet';
    const profileActionLabel = student ? 'Edit Profile' : 'Register Profile';

    const categoryRowsHtml = stats.categoryStats
      .map(function (row) {
        const hasData = row.attempts > 0;
        const barWidth = hasData ? row.average : 0;
        return (
          '<div class="perf-row">' +
            '<div class="perf-meta">' +
              '<div class="perf-title-line">' +
                '<span class="perf-name">' + escapeHtml(row.category.name) + '</span>' +
                '<span class="meta-text">' +
                  (hasData
                    ? row.attempts + (row.attempts === 1 ? ' attempt' : ' attempts') + ' · Best ' + row.best + '%'
                    : 'Not attempted yet') +
                '</span>' +
              '</div>' +
              '<div class="perf-actions">' +
                '<span class="perf-score tabular">' + (hasData ? row.average + '%' : '—') + '</span>' +
                '<button type="button" class="link-btn" data-start-category="' + escapeHtml(row.category.id) + '">' +
                  (hasData ? 'Retake' : 'Start') +
                '</button>' +
              '</div>' +
            '</div>' +
            '<div class="progress-track" role="progressbar" aria-label="' + escapeHtml(row.category.name) + ' average score" aria-valuenow="' + barWidth + '" aria-valuemin="0" aria-valuemax="100">' +
              '<div class="progress-fill" style="width:' + barWidth + '%; background-color:' + (hasData ? '#5B3DF5' : 'transparent') + ';"></div>' +
            '</div>' +
          '</div>'
        );
      })
      .join('');

    let recentHtml = '';
    if (recent.length === 0) {
      recentHtml =
        '<div class="empty-state">' +
          '<svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>' +
          '</svg>' +
          '<h4>No quiz attempts yet</h4>' +
          '<p>Complete your first timed assessment to populate your recent activity and category progress.</p>' +
          '<button type="button" class="btn btn-primary" data-navigate="categories">Browse Categories</button>' +
        '</div>';
    } else {
      const items = recent
        .map(function (attempt) {
          const statusClass = attempt.passed ? 'status-pass' : 'status-fail';
          const statusIcon = attempt.passed
            ? '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-7.5"/></svg>'
            : '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8"/></svg>';
          return (
            '<div class="attempt-row">' +
              '<div class="attempt-main">' +
                '<div class="attempt-title">' + escapeHtml(attempt.categoryName) + '</div>' +
                '<div class="meta-text">' +
                  escapeHtml(formatDateTime(attempt.completedAt)) + ' · ' +
                  attempt.correctCount + '/' + attempt.totalQuestions + ' correct · ' +
                  escapeHtml(global.QuizEngine.formatTime(attempt.timeTakenSeconds)) +
                '</div>' +
              '</div>' +
              '<div class="attempt-right">' +
                '<span class="status-text ' + statusClass + '">' + statusIcon + (attempt.passed ? 'Passed' : 'Failed') + '</span>' +
                '<span class="attempt-pct tabular">' + attempt.percentage + '%</span>' +
                '<button type="button" class="btn btn-ghost btn-sm" data-review-attempt="' + escapeHtml(attempt.id) + '">Review</button>' +
              '</div>' +
            '</div>'
          );
        })
        .join('');

      recentHtml =
        '<div class="attempt-list">' + items + '</div>' +
        '<div class="section-footer-link">' +
          '<button type="button" class="link-btn" data-navigate="history">View full quiz history →</button>' +
        '</div>';
    }

    container.innerHTML =
      '<div class="profile-banner card">' +
        '<div class="profile-identity">' +
          '<div class="avatar-circle" aria-hidden="true">' + escapeHtml(getInitials(profileName)) + '</div>' +
          '<div>' +
            '<h2 class="profile-name">' + escapeHtml(profileName) + '</h2>' +
            '<p class="meta-text">' + escapeHtml(profileEmail) +
              (student ? ' · Joined ' + escapeHtml(formatDate(student.registeredAt)) : ' · Register to save attempts under your name') +
            '</p>' +
          '</div>' +
        '</div>' +
        '<div class="profile-actions">' +
          '<button type="button" class="btn btn-secondary" data-navigate="register">' + profileActionLabel + '</button>' +
          '<button type="button" class="btn btn-primary" data-navigate="categories">Start New Quiz</button>' +
        '</div>' +
      '</div>' +

      '<div class="kpi-grid">' +
        '<div class="kpi-card card">' +
          '<span class="kpi-label">Quizzes Attempted</span>' +
          '<strong class="kpi-value tabular">' + stats.totalAttempts + '</strong>' +
          '<span class="meta-text">' + stats.passedCount + ' passed overall</span>' +
        '</div>' +
        '<div class="kpi-card card">' +
          '<span class="kpi-label">Average Score</span>' +
          '<strong class="kpi-value tabular">' + stats.averagePercentage + '%</strong>' +
          '<span class="meta-text">Across all completed quizzes</span>' +
        '</div>' +
        '<div class="kpi-card card">' +
          '<span class="kpi-label">Highest Score</span>' +
          '<strong class="kpi-value tabular">' + stats.highestPercentage + '%</strong>' +
          '<span class="meta-text">' + (stats.highestAttempt ? escapeHtml(stats.highestAttempt.categoryName) : 'No attempts recorded') + '</span>' +
        '</div>' +
        '<div class="kpi-card card">' +
          '<span class="kpi-label">Categories Explored</span>' +
          '<strong class="kpi-value tabular">' +
            stats.categoryStats.filter(function (c) { return c.attempts > 0; }).length + ' / ' + global.QuizData.categories.length +
          '</strong>' +
          '<span class="meta-text">' + global.QuizData.getTotalQuestionsCount() + ' total questions available</span>' +
        '</div>' +
      '</div>' +

      '<div class="dashboard-split">' +
        '<section class="card panel">' +
          '<div class="panel-header">' +
            '<h3>Category Performance</h3>' +
            '<span class="meta-text">Average accuracy per topic</span>' +
          '</div>' +
          '<div class="perf-list">' + categoryRowsHtml + '</div>' +
        '</section>' +
        '<section class="card panel">' +
          '<div class="panel-header">' +
            '<h3>Recent Attempts</h3>' +
            '<span class="meta-text">Latest ' + Math.min(5, history.length) + ' sessions</span>' +
          '</div>' +
          recentHtml +
        '</section>' +
      '</div>';
  }

  function renderLeaderboard(container, activeCategoryId) {
    if (!container) {
      return;
    }

    const filterId = activeCategoryId || 'all';
    const rawEntries = global.QuizStorage.getLeaderboard();
    const filtered =
      filterId === 'all'
        ? rawEntries
        : global.QuizStorage.getHistory()
            .filter(function (item) {
              return item.categoryId === filterId;
            })
            .sort(function (a, b) {
              if (b.percentage !== a.percentage) return b.percentage - a.percentage;
              if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
              return a.timeTakenSeconds - b.timeTakenSeconds;
            })
            .slice(0, 10);

    const tabsHtml =
      '<button type="button" class="filter-tab' + (filterId === 'all' ? ' is-active' : '') + '" data-lb-filter="all">All Categories</button>' +
      global.QuizData.categories
        .map(function (cat) {
          return (
            '<button type="button" class="filter-tab' + (filterId === cat.id ? ' is-active' : '') + '" data-lb-filter="' + escapeHtml(cat.id) + '">' +
              escapeHtml(cat.name) +
            '</button>'
          );
        })
        .join('');

    let bodyHtml = '';
    if (filtered.length === 0) {
      bodyHtml =
        '<div class="empty-state">' +
          '<svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>' +
            '<path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>' +
            '<path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>' +
            '<path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>' +
          '</svg>' +
          '<h4>No leaderboard rankings yet</h4>' +
          '<p>' +
            (filterId === 'all'
              ? 'Complete a quiz to claim the top spot on this browser\'s leaderboard.'
              : 'No completed attempts found for this category yet.') +
          '</p>' +
          '<button type="button" class="btn btn-primary" data-navigate="categories">Take a Quiz</button>' +
        '</div>';
    } else {
      const rows = filtered
        .map(function (entry, idx) {
          const rank = idx + 1;
          const rankLabel = rank <= 3 ? 'rank-top rank-' + rank : 'rank-normal';
          return (
            '<tr>' +
              '<td class="col-rank"><span class="rank-num tabular ' + rankLabel + '">' + rank + '</span></td>' +
              '<td class="col-student"><strong>' + escapeHtml(entry.studentName) + '</strong></td>' +
              '<td>' + escapeHtml(entry.categoryName) + '</td>' +
              '<td class="num-col tabular">' + entry.correctCount + ' / ' + entry.totalQuestions + '</td>' +
              '<td class="num-col tabular"><strong>' + entry.percentage + '%</strong></td>' +
              '<td class="num-col tabular">' + escapeHtml(global.QuizEngine.formatTime(entry.timeTakenSeconds)) + '</td>' +
              '<td class="col-date meta-text">' + escapeHtml(formatDate(entry.completedAt)) + '</td>' +
            '</tr>'
          );
        })
        .join('');

      bodyHtml =
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead>' +
              '<tr>' +
                '<th scope="col" class="col-rank">Rank</th>' +
                '<th scope="col">Student</th>' +
                '<th scope="col">Category</th>' +
                '<th scope="col" class="num-col">Score</th>' +
                '<th scope="col" class="num-col">Percentage</th>' +
                '<th scope="col" class="num-col">Time</th>' +
                '<th scope="col" class="col-date">Date</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>';
    }

    container.innerHTML =
      '<div class="info-note" role="note">' +
        '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<circle cx="10" cy="10" r="8"/><path d="M10 9v4"/><path d="M10 6.5h.01"/>' +
        '</svg>' +
        '<span>Leaderboard records are stored locally in this browser via LocalStorage. Scores remain saved after refreshing, and they are private to this device and browser profile.</span>' +
      '</div>' +
      '<div class="filter-bar" role="tablist" aria-label="Filter leaderboard by category">' + tabsHtml + '</div>' +
      '<div class="card panel table-panel">' + bodyHtml + '</div>';
  }

  function renderHistory(container, filterCategoryId, searchQuery) {
    if (!container) {
      return;
    }

    const filterId = filterCategoryId || 'all';
    const query = String(searchQuery || '').trim().toLowerCase();
    const allHistory = global.QuizStorage.getHistory();

    const filtered = allHistory.filter(function (attempt) {
      const matchesCat = filterId === 'all' || attempt.categoryId === filterId;
      const matchesQuery =
        !query ||
        attempt.categoryName.toLowerCase().includes(query) ||
        attempt.studentName.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });

    const optionsHtml =
      '<option value="all"' + (filterId === 'all' ? ' selected' : '') + '>All categories</option>' +
      global.QuizData.categories
        .map(function (cat) {
          return (
            '<option value="' + escapeHtml(cat.id) + '"' + (filterId === cat.id ? ' selected' : '') + '>' +
              escapeHtml(cat.name) +
            '</option>'
          );
        })
        .join('');

    let bodyHtml = '';
    if (allHistory.length === 0) {
      bodyHtml =
        '<div class="empty-state">' +
          '<svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' +
          '</svg>' +
          '<h4>No quiz history recorded</h4>' +
          '<p>Once you finish a quiz, your score breakdown, timestamp, and answer review will appear here automatically.</p>' +
          '<button type="button" class="btn btn-primary" data-navigate="categories">Start Your First Quiz</button>' +
        '</div>';
    } else if (filtered.length === 0) {
      bodyHtml =
        '<div class="empty-state">' +
          '<h4>No matching records</h4>' +
          '<p>Try clearing your search or selecting a different category filter.</p>' +
          '<button type="button" class="btn btn-secondary" id="resetHistoryFilterBtn">Reset Filters</button>' +
        '</div>';
    } else {
      const rows = filtered
        .map(function (attempt) {
          const statusClass = attempt.passed ? 'status-pass' : 'status-fail';
          const statusIcon = attempt.passed
            ? '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-7.5"/></svg>'
            : '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8"/></svg>';
          return (
            '<tr>' +
              '<td><strong>' + escapeHtml(attempt.categoryName) + '</strong><div class="meta-text">' + escapeHtml(attempt.studentName) + '</div></td>' +
              '<td class="meta-text">' + escapeHtml(formatDateTime(attempt.completedAt)) + (attempt.autoSubmitted ? ' · Auto-submitted' : '') + '</td>' +
              '<td class="num-col tabular">' + attempt.correctCount + ' / ' + attempt.totalQuestions + '</td>' +
              '<td class="num-col tabular"><strong>' + attempt.percentage + '%</strong></td>' +
              '<td><span class="status-text ' + statusClass + '">' + statusIcon + (attempt.passed ? 'Passed' : 'Failed') + '</span></td>' +
              '<td class="num-col tabular">' + escapeHtml(global.QuizEngine.formatTime(attempt.timeTakenSeconds)) + '</td>' +
              '<td class="actions-col">' +
                '<button type="button" class="btn btn-ghost btn-sm" data-review-attempt="' + escapeHtml(attempt.id) + '">Review</button>' +
                '<button type="button" class="link-btn" data-start-category="' + escapeHtml(attempt.categoryId) + '">Retake</button>' +
              '</td>' +
            '</tr>'
          );
        })
        .join('');

      bodyHtml =
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead>' +
              '<tr>' +
                '<th scope="col">Category & Student</th>' +
                '<th scope="col">Completed</th>' +
                '<th scope="col" class="num-col">Score</th>' +
                '<th scope="col" class="num-col">Percentage</th>' +
                '<th scope="col">Status</th>' +
                '<th scope="col" class="num-col">Duration</th>' +
                '<th scope="col" class="actions-col">Actions</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>';
    }

    container.innerHTML =
      '<div class="toolbar-row">' +
        '<div class="toolbar-filters">' +
          '<input type="search" id="historySearchInput" class="form-input toolbar-search" placeholder="Search by category or student..." value="' + escapeHtml(searchQuery || '') + '" aria-label="Search quiz history" />' +
          '<select id="historyCategoryFilter" class="form-select" aria-label="Filter history by category">' + optionsHtml + '</select>' +
        '</div>' +
        (allHistory.length > 0
          ? '<button type="button" class="btn btn-danger-outline" id="clearHistoryBtn">Clear History</button>'
          : '') +
      '</div>' +
      '<div class="card panel table-panel">' + bodyHtml + '</div>';
  }

  global.QuizDashboard = {
    escapeHtml: escapeHtml,
    formatDate: formatDate,
    formatDateTime: formatDateTime,
    computeAnalytics: computeAnalytics,
    renderDashboard: renderDashboard,
    renderLeaderboard: renderLeaderboard,
    renderHistory: renderHistory
  };
})(window);
