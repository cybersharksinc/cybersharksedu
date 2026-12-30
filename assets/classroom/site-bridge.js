/* Site-wide Classroom host bridge: no permanent student records. */
(() => {
  'use strict';
  if (window.top !== window || window.__csClassroomBridge) return;
  window.__csClassroomBridge = true;
  if (!('BroadcastChannel' in window)) return;
  const channel = new BroadcastChannel('cs.classroom.host.v1');
  const studentChannel = new BroadcastChannel('cs.classroom.participant.v1');
  const siteRoot = new URL('../../', document.currentScript.src);
  const relative = location.pathname.startsWith(siteRoot.pathname);
  if (!relative) return;
  const page = location.pathname.slice(siteRoot.pathname.length);
  if (!page || page.startsWith('classroom/')) return;
  const path = location.pathname + location.search + location.hash;
  const tabId = crypto.randomUUID();
  let announced = false;
  let hostCode = '';
  const announce = () => {
    if (announced) return;
    announced = true;
    channel.postMessage({ type: 'host-navigate', tabId, url: path, title: document.title });
  };
  const indicator = document.createElement('a');
  indicator.href = new URL('classroom/', siteRoot).href;
  indicator.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483640;background:#070a0e;color:#b8ff36;border:1px solid #00c2a8;border-radius:9px;padding:9px 13px;font:700 13px system-ui;text-decoration:none';
  indicator.hidden = true;
  document.body.append(indicator);
  channel.onmessage = ({ data }) => {
    if (!data || data.type !== 'host-status') return;
    if (!data.active) { indicator.hidden = true; hostCode = ''; return; }
    if (data.code !== hostCode) { hostCode = data.code; announced = false; }
    indicator.textContent = 'JOIN: ' + hostCode;
    indicator.hidden = false;
    announce();
  };
  channel.postMessage({ type: 'host-status-request' });
  // Relay answers only. The Classroom tab retains the participant token and
  // performs the authorized submission; this tab never receives credentials.
  window.addEventListener('cs:lesson:answerSubmitted', (event) => {
    const detail = event.detail || {};
    if (!detail.questionId || !detail.lessonId) return;
    studentChannel.postMessage({
      type: 'participant-answer',
      tabId,
      page,
      detail: {
        lessonId: detail.lessonId,
        questionId: detail.questionId,
        phase: detail.phase || 'main',
        responseType: detail.responseType || 'choice',
        answer: detail.value !== undefined ? detail.value : detail.answer
      }
    });
  });
  window.addEventListener('cs:lesson:slideChanged', (event) => {
    channel.postMessage({ type: 'host-slide', tabId, index: event.detail?.index });
  });
})();
