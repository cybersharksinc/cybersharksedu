/* Cybersharks temporary classroom sessions: join, attendance, questions, and export. */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const status = $('classroom-status');
  const storage = {
    instructor: 'cs.classroom.instructor',
    participant: 'cs.classroom.participant'
  };
  let pollTimer = null;
  let heartbeatTimer = null;
  let currentInstructor = null;
  function clearLocalSession() {
    sessionStorage.removeItem(storage.instructor);
    sessionStorage.removeItem(storage.participant);
    stopPolling();
    currentInstructor = null;
    currentParticipant = null;
    broadcastHostStatus();
  }

  function sessionExpired(record) {
    const expiry = Date.parse(record?.expiresAt || record?.expires_at || '');
    return Number.isFinite(expiry) && expiry <= Date.now();
  }

  function sessionInvalid(error) {
    return /ended|expired|authorization failed|session not found|participant authorization failed/i.test(String(error?.message || ''));
  }

  let currentParticipant = null;
  let latestSnapshot = null;
  let participantPollTimer = null;
  let frameNavigationTimer = null;
  let lastSharedResource = '';
  let lastSlide = -1;
  let attachedDocument = null;
  let applyingRemoteSlide = false;
  let pendingSlide = null;
  const frame = $('classroom-resource-frame');
  // Cross-tab coordination. Session credentials stay in this Classroom tab.
  const hostChannel = 'BroadcastChannel' in window
    ? new BroadcastChannel('cs.classroom.host.v1') : null;
  const studentChannel = 'BroadcastChannel' in window
    ? new BroadcastChannel('cs.classroom.participant.v1') : null;
  let activeHostTab = '';

  function broadcastHostStatus() {
    hostChannel?.postMessage({
      type: 'host-status',
      active: Boolean(currentInstructor),
      code: currentInstructor?.sessionCode || ''
    });
  }

  if (studentChannel) {
    studentChannel.onmessage = async ({ data }) => {
      if (!currentParticipant || data?.type !== 'participant-answer') return;
      const detail = data.detail || {};
      if (!detail.lessonId || !detail.questionId) return;
      try {
        await CSClassroom.submitAnswer({
          participantId: currentParticipant.participantId,
          lessonId: String(detail.lessonId),
          questionId: String(detail.questionId),
          phase: String(detail.phase || 'main'),
          responseType: String(detail.responseType || 'choice'),
          answer: detail.answer
        }, currentParticipant.participantToken);
      } catch (error) {
        message('Answer from separate tab not shared: ' + error.message, true);
      }
    };
  }

  if (hostChannel) {
    hostChannel.onmessage = async ({ data }) => {
      if (!data) return;
      if (data.type === 'host-status-request') {
        broadcastHostStatus();
        return;
      }
      if (!currentInstructor) return;
      if (data.type === 'host-navigate') {
        try {
          const url = safeResourceUrl(data.url);
          activeHostTab = data.tabId;
          if (url === lastSharedResource) return;
          await CSClassroom.updateResource({
            sessionId: currentInstructor.sessionId,
            resourceUrl: url,
            resourceTitle: String(data.title || 'Cybersharks').slice(0, 180)
          }, currentInstructor.instructorToken);
          setSharedResource(url, data.title);
        } catch (error) {
          message('Could not share host tab: ' + error.message, true);
        }
      }
      if (data.type === 'host-slide' && data.tabId === activeHostTab && Number.isInteger(data.index)) {
        try {
          await CSClassroom.updateSlide({
            sessionId: currentInstructor.sessionId,
            slideIndex: data.index
          }, currentInstructor.instructorToken);
        } catch (error) {
          message('Could not share slide: ' + error.message, true);
        }
      }
    };
  }

  function setSharedResource(url, title, host = false) {
    if (!url || url === lastSharedResource) return;
    lastSharedResource = url;
    $('follow-panel').hidden = false;
    $('follow-caption').textContent = title || 'Cybersharks';
    $('open-resource').href = url;
    if (!host || frame.contentWindow?.location.pathname !== new URL(url, location.origin).pathname) {
      frame.src = url;
    }
  }

  function beginHostNavigation() {
    frame.addEventListener('load', () => {
      attachLessonBridge();
      if (pendingSlide !== null) applySlide(pendingSlide);
      if (!currentInstructor) return;
      try {
        const url = frame.contentWindow.location.pathname + frame.contentWindow.location.search + frame.contentWindow.location.hash;
        if (url === lastSharedResource) return;
        const title = frame.contentDocument.title || 'Cybersharks';
        lastSharedResource = url;
        $('follow-caption').textContent = title;
        $('open-resource').href = url;
        CSClassroom.updateResource({ sessionId: currentInstructor.sessionId, resourceUrl: url, resourceTitle: title }, currentInstructor.instructorToken)
          .catch((error) => message('Could not share navigation: ' + error.message, true));
      } catch (_) { message('Only pages on this website can be followed automatically.', true); }
    });
  }

  async function followHost() {
    if (!currentParticipant) return;
    try {
      const data = await CSClassroom.participantResource({ participantId: currentParticipant.participantId }, currentParticipant.participantToken);
      setSharedResource(data.resourceUrl, data.resourceTitle);
      $('live-resource-title').textContent = data.resourceTitle;
      applySlide(data.slideIndex);
    } catch (error) {
      if (sessionInvalid(error)) { clearLocalSession(); location.reload(); return; }
      message(error.message, true);
    }
  }
  beginHostNavigation();

  function message(text, error = false) {
    status.textContent = text;
    status.classList.toggle('error', error);
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function parseCsv(text) {
    const rows = [];
    let row = [];
    let cell = '';
    let quoted = false;
    for (let i = 0; i < text.length; i += 1) {
      const char = text[i];
      if (quoted) {
        if (char === '"' && text[i + 1] === '"') { cell += '"'; i += 1; }
        else if (char === '"') quoted = false;
        else cell += char;
      } else if (char === '"') quoted = true;
      else if (char === ',') { row.push(cell); cell = ''; }
      else if (char === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
      else cell += char;
    }
    if (cell.length || row.length) { row.push(cell.replace(/\r$/, '')); rows.push(row); }
    if (!rows.length) throw new Error('The roster CSV is empty.');
    const headers = rows.shift().map((v) => v.trim().toLowerCase());
    const codeIndex = headers.indexOf('passcode');
    const nameIndex = headers.indexOf('student_name');
    if (codeIndex < 0 || nameIndex < 0) throw new Error('CSV must contain passcode and student_name columns.');
    const roster = rows.filter((r) => r.some((v) => String(v || '').trim())).map((r) => ({
      passcode: String(r[codeIndex] || '').trim(),
      studentName: String(r[nameIndex] || '').trim()
    }));
    if (!roster.length || roster.some((r) => !r.passcode || !r.studentName)) throw new Error('Every roster row needs a passcode and student name.');
    if (roster.some((r) => r.passcode.length < 10)) throw new Error('Passcodes must contain at least 10 characters. Use randomly generated passcodes.');
    if (roster.length > 500) throw new Error('A session roster may contain at most 500 passcodes.');
    const normalized = roster.map((r) => r.passcode.toLowerCase());
    if (new Set(normalized).size !== normalized.length) throw new Error('The CSV contains duplicate passcodes.');
    return roster;
  }

  function siteRootUrl() {
    return new URL('../', location.href);
  }

  function safeResourceUrl(value) {
    const url = new URL(value, siteRootUrl());
    const root = siteRootUrl();
    if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) throw new Error('The session resource must be a page inside this Cybersharks website. Use a site-relative path such as lessons/course/unit/index.html.');
    return url.pathname + url.search + url.hash;
  }

  function stopPolling() {
    if (pollTimer) clearInterval(pollTimer);
    if (heartbeatTimer) clearInterval(heartbeatTimer);
    if (participantPollTimer) clearInterval(participantPollTimer);
    pollTimer = null;
    heartbeatTimer = null;
    participantPollTimer = null;
  }

  function showParticipant(participant) {
    currentParticipant = participant;
    $('participant-session').hidden = false;
    $('live-resource-title').textContent = participant.resourceTitle;
    $('live-session-meta').textContent = `Session ${participant.sessionCode} · Joined as ${participant.displayName}`;
    setSharedResource(participant.resourceUrl, participant.resourceTitle);
    $('join-card').hidden = true;
    $('instructor-card').hidden = true;
    message('You are connected to the classroom session.');
    followHost();
    participantPollTimer = setInterval(followHost, 3000);
    heartbeatTimer = setInterval(async () => {
      try {
        await CSClassroom.heartbeat({ participantId: participant.participantId }, participant.participantToken);
      } catch (error) {
        message(error.message, true);
      }
    }, 20000);
  }

  function showInstructor(instructor) {
    currentInstructor = instructor;
    broadcastHostStatus();
    if (!instructor.sessionId || !instructor.sessionCode || !instructor.instructorToken) {
      sessionStorage.removeItem(storage.instructor);
      throw new Error('Invalid saved host session. Refresh and create a new session.');
    }
    $('instructor-dashboard').hidden = false;
    $('join-card').hidden = true;
    $('instructor-card').hidden = true;
    $('dashboard-title').textContent = 'Active classroom';
    setSharedResource(instructor.resourceUrl, instructor.resourceTitle, false);
    $('dashboard-code').innerHTML = `Join code: <span class="classroom-code">${escapeHtml(instructor.sessionCode)}</span> · Share <span class="classroom-session-link">${escapeHtml(new URL(`?join=${encodeURIComponent(instructor.sessionCode)}`, new URL('./', location.href)).href)}</span>`;
    message('Your session is active. Keep this tab open to manage attendance.');
    refreshDashboard();
    pollTimer = setInterval(refreshDashboard, Number(CS_CLASSROOM_CONFIG.pollIntervalMs) || 3000);
  }

  async function refreshDashboard() {
    if (!currentInstructor) return;
    try {
      latestSnapshot = await CSClassroom.instructorSnapshot({ sessionId: currentInstructor.sessionId }, currentInstructor.instructorToken);
      renderDashboard(latestSnapshot);
      if (latestSnapshot.resourceUrl && latestSnapshot.resourceUrl !== lastSharedResource) setSharedResource(latestSnapshot.resourceUrl, latestSnapshot.resourceTitle);
    } catch (error) {
      if (sessionInvalid(error)) { clearLocalSession(); message('The previous session is no longer active. You can create or join another session.'); $('instructor-dashboard').hidden = true; $('join-card').hidden = false; $('instructor-card').hidden = false; return; }
      message(error.message, true);
    }
  }

  function renderDashboard(data) {
    const participants = data.participants || [];
    const questions = data.questions || [];
    $('connected-count').textContent = participants.filter((p) => p.status === 'connected').length;
    $('participant-count').textContent = participants.length;
    $('question-count').textContent = questions.length;
    $('attendance-list').innerHTML = participants.length ? participants.map((p) => `
      <div class="classroom-row">
        <div><strong>${escapeHtml(p.displayName)}</strong><small>${escapeHtml(p.status)} · Joined ${escapeHtml(new Date(p.joinedAt).toLocaleTimeString())}</small></div>
        <button class="classroom-button danger" data-remove="${escapeHtml(p.id)}" type="button">Remove</button>
      </div>`).join('') : '<div class="classroom-empty">No participants have joined yet.</div>';
    renderAnswers(data.answers || []);
    $('questions-list').innerHTML = questions.length ? questions.map((q) => `
      <article class="classroom-question"><small>${escapeHtml(q.displayName)} · ${escapeHtml(new Date(q.createdAt).toLocaleTimeString())}</small><p>${escapeHtml(q.body)}</p></article>`).join('') : '<div class="classroom-empty">No questions submitted yet.</div>';
  }

  function applySlide(index) {
    if (currentInstructor || !Number.isInteger(index) || index === lastSlide) return;
    const target = frame.contentWindow?.CybersharksLesson;
    if (!target || typeof target.isReady !== 'function' || !target.isReady()) {
      pendingSlide = index;
      return;
    }
    applyingRemoteSlide = true;
    try {
      if (target.goToSlide(index) === false) {
        pendingSlide = index;
        return;
      }
      pendingSlide = null;
      lastSlide = index;
    } finally {
      applyingRemoteSlide = false;
    }
  }

  function attachLessonBridge() {
    try {
      const child = frame.contentWindow;
      const document = frame.contentDocument;
      // The iframe WindowProxy can be reused across document navigations.
      // Track the actual document to reattach listeners for every lesson.
      if (!child || !document || document === attachedDocument) return;
      attachedDocument = document;
      lastSlide = -1;
      child.addEventListener('cs:lesson:ready', () => {
        if (pendingSlide !== null) applySlide(pendingSlide);
      });
      child.addEventListener('cs:lesson:answerSubmitted', async (event) => {
        if (!currentParticipant) return;
        const d = event.detail || {};
        try {
          await CSClassroom.submitAnswer({
            participantId: currentParticipant.participantId,
            lessonId: String(d.lessonId || ''),
            questionId: String(d.questionId || ''),
            phase: String(d.phase || 'main'),
            responseType: String(d.responseType || 'choice'),
            answer: d.value !== undefined ? d.value : d.answer
          }, currentParticipant.participantToken);
        } catch (error) { message('Answer not shared: ' + error.message, true); }
      });
      child.addEventListener('cs:lesson:slideChanged', async (event) => {
        if (!currentInstructor || applyingRemoteSlide) return;
        const index = Number(event.detail?.index);
        if (!Number.isInteger(index)) return;
        lastSlide = index;
        try { await CSClassroom.updateSlide({ sessionId: currentInstructor.sessionId, slideIndex: index }, currentInstructor.instructorToken); }
        catch (error) { message('Slide not shared: ' + error.message, true); }
      });
    } catch (_) { /* Only same-origin site resources are supported. */ }
  }

  function renderAnswers(answers) {
    const host = $('lesson-responses');
    if (!host) return;
    const groups = new Map();
    for (const a of answers) {
      const key = [a.lessonId, a.questionId, a.phase].join(' / ');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(a);
    }
    host.replaceChildren();
    if (!groups.size) { host.textContent = 'No lesson answers submitted yet.'; return; }
    for (const [key, items] of groups) {
      const section = document.createElement('section');
      section.className = 'classroom-question';
      const heading = document.createElement('h4');
      heading.textContent = `${key} (${items.length} respondents)`;
      section.append(heading);
      const tally = new Map();
      for (const item of items) {
        const label = typeof item.answer === 'string' ? item.answer : JSON.stringify(item.answer);
        tally.set(label, (tally.get(label) || 0) + 1);
      }
      const summary = document.createElement('p');
      summary.textContent = [...tally].map(([label, count]) => `${label}: ${count}`).join(' · ');
      section.append(summary);
      const details = document.createElement('details');
      const toggle = document.createElement('summary');
      toggle.textContent = 'Individual responses (host only)';
      details.append(toggle);
      for (const item of items) {
        const p = document.createElement('p');
        p.textContent = `${item.displayName}: ${typeof item.answer === 'string' ? item.answer : JSON.stringify(item.answer)}`;
        details.append(p);
      }
      section.append(details);
      host.append(section);
    }
  }

  $('show-create').addEventListener('click', () => {
    $('create-form').hidden = false;
    $('show-create').hidden = true;
  });
  $('restricted-mode').addEventListener('change', () => { $('roster-fields').hidden = !$('restricted-mode').checked; });

  $('create-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const resourceUrl = siteRootUrl().pathname;
      const payload = {
        resourceUrl,
        resourceTitle: 'Cybersharks Home',
        restricted: $('restricted-mode').checked,
        durationMinutes: Number($('session-minutes').value),
        roster: []
      };

      if ($('restricted-mode').checked) {
        const file = $('roster-file').files[0];
        if (!file) throw new Error('Choose a roster CSV for passcode-protected joining.');
        payload.roster = parseCsv(await file.text());
      }
      const result = await CSClassroom.createSession(payload);
      if (!result.sessionId || !result.sessionCode || !result.instructorToken) {
        throw new Error('Session response is missing an ID, join code, or host token. Check that the classroom files deployed together.');
      }
      const instructor = { ...result, resourceTitle: payload.resourceTitle, resourceUrl };
      sessionStorage.setItem(storage.instructor, JSON.stringify(instructor));
      $('instructor-session').hidden = false;
      showInstructor(instructor);
    } catch (error) { message(error.message, true); }
  });

  $('join-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const result = await CSClassroom.joinSession({
        sessionCode: $('join-code').value.trim(),
        displayName: $('join-name').value.trim(),
        passcode: $('join-passcode').value.trim()
      });
      sessionStorage.setItem(storage.participant, JSON.stringify(result));
      showParticipant(result);
    } catch (error) {
      message(error.message, true);
    }
  });

  $('send-question').addEventListener('click', async () => {
    if (!currentParticipant) return;
    const body = $('question-text').value.trim();
    if (!body) return message('Enter a question first.', true);
    try {
      await CSClassroom.submitQuestion({ participantId: currentParticipant.participantId, body }, currentParticipant.participantToken);
      $('question-text').value = '';
      message('Your question was submitted to the instructor.');
    } catch (error) { message(error.message, true); }
  });

  $('leave-session').addEventListener('click', async () => {
    if (currentParticipant) {
      try { await CSClassroom.leaveSession({ participantId: currentParticipant.participantId }, currentParticipant.participantToken); } catch (_) { /* Session may already have expired. */ }
    }
    sessionStorage.removeItem(storage.participant);
    currentParticipant = null;
    stopPolling();
    location.reload();
  });

  $('attendance-list').addEventListener('click', async (event) => {
    const button = event.target.closest('[data-remove]');
    if (!button || !currentInstructor) return;
    if (!confirm('Remove this participant from the session?')) return;
    try {
      await CSClassroom.removeParticipant({ sessionId: currentInstructor.sessionId, participantId: button.dataset.remove }, currentInstructor.instructorToken);
      await refreshDashboard();
    } catch (error) { message(error.message, true); }
  });

  function csvCell(value) {
    // Prevent spreadsheet applications from interpreting user text as formulas.
    let text = String(value ?? '');
    if (/^[\s]*[=+@-]/.test(text)) text = "'" + text;
    return `"${text.replace(/"/g, '""')}"`;
  }

  function downloadCsv(rows, filename) {
    const csv = '\uFEFF' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  $('export-attendance').addEventListener('click', async () => {
    if (!currentInstructor) return;
    const button = $('export-attendance');
    button.disabled = true;
    try {
      // Request a fresh host-authorized snapshot so recent answers and questions
      // are not omitted merely because the dashboard has not polled yet.
      const snapshot = await CSClassroom.instructorSnapshot(
        { sessionId: currentInstructor.sessionId },
        currentInstructor.instructorToken
      );
      latestSnapshot = snapshot;
      renderDashboard(snapshot);

      // One CSV, with a record_type column to keep attendance, submitted
      // questions, and check-on-learning responses together.
      const rows = [[
        'record_type', 'student_name', 'participant_id', 'join_time',
        'last_seen', 'leave_time', 'status', 'join_method',
        'questions_submitted', 'lesson_id', 'question_id', 'phase',
        'response_type', 'answer', 'question_text', 'submitted_at'
      ]];
      const names = new Map((snapshot.participants || []).map((p) => [p.id, p.displayName]));
      for (const p of snapshot.participants || []) {
        rows.push([
          'attendance', p.displayName, p.id, p.joinedAt,
          p.lastSeenAt || '', p.leftAt || '', p.status, p.joinMethod,
          p.questionCount || 0, '', '', '', '', '', '', ''
        ]);
      }
      for (const q of snapshot.questions || []) {
        rows.push([
          'student_question', q.displayName || names.get(q.participantId) || '',
          q.participantId || '', '', '', '', '', '', '',
          '', '', '', 'open', q.body || '', '', q.createdAt || ''
        ]);
      }
      for (const a of snapshot.answers || []) {
        rows.push([
          'lesson_answer', a.displayName || names.get(a.participantId) || '',
          a.participantId || '', '', '', '', '', '', '',
          a.lessonId || '', a.questionId || '', a.phase || 'main',
          a.responseType || '',
          typeof a.answer === 'string' ? a.answer : JSON.stringify(a.answer ?? ''),
          a.questionText || '', a.updatedAt || a.createdAt || ''
        ]);
      }
      downloadCsv(rows, `cybersharks-session-${currentInstructor.sessionCode}.csv`);
      message('Session CSV exported with attendance, student questions, and lesson responses.');
    } catch (error) {
      message('Could not export session: ' + error.message, true);
    } finally {
      button.disabled = false;
    }
  });

  $('end-session').addEventListener('click', async () => {
    if (!currentInstructor || !confirm('End this classroom session? Participants will be disconnected and temporary session data will be deleted. Export attendance first if you need a copy.')) return;
    try {
      await CSClassroom.endSession({ sessionId: currentInstructor.sessionId }, currentInstructor.instructorToken);
      clearLocalSession();
      message('Session ended. Temporary classroom data has been scheduled for deletion.');
      $('instructor-dashboard').hidden = true;
      $('join-card').hidden = false;
      $('instructor-card').hidden = false;
      currentInstructor = null;
    } catch (error) {
      message('Could not end session on the server: ' + error.message + '. Use Leave/Reset This Browser to exit locally.', true);
    }
  });

  $('reset-classroom').addEventListener('click', () => {
    if (!confirm('Leave this classroom in this browser? This does not end the session for other participants or delete server data.')) return;
    clearLocalSession();
    location.reload();
  });

  async function init() {
    if (!CSClassroom.configured()) {
      message('Classroom interface is installed, but the hosted session service has not been configured. See classroom/README.md.', true);
    }
    const params = new URLSearchParams(location.search);
    if (params.has('join')) $('join-code').value = params.get('join');
    try {
      const participant = JSON.parse(sessionStorage.getItem(storage.participant) || 'null');
      if (participant && participant.participantToken && !sessionExpired(participant)) { showParticipant(participant); return; }
      if (participant) sessionStorage.removeItem(storage.participant);
      const instructor = JSON.parse(sessionStorage.getItem(storage.instructor) || 'null');
      if (instructor && instructor.instructorToken && instructor.sessionId && instructor.sessionCode && !sessionExpired(instructor)) { showInstructor(instructor); return; }
      if (instructor) sessionStorage.removeItem(storage.instructor);
    } catch (_) {
      sessionStorage.removeItem(storage.participant);
      sessionStorage.removeItem(storage.instructor);
    }
  }

  init();
})();
