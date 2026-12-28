/* Shared Cybersharks Classroom API client. No student accounts or permanent profiles. */
(() => {
  'use strict';

  const config = window.CS_CLASSROOM_CONFIG || {};
  const root = String(config.supabaseUrl || '').replace(/\/$/, '');
  const anonKey = config.supabaseAnonKey || '';
  const functionName = config.functionName || 'classroom-api';

  function configured() {
    return Boolean(root && anonKey);
  }

  async function request(action, payload = {}, token = '') {
    if (!configured()) throw new Error('Classroom service is not configured yet. Add the Supabase URL and anon key to assets/classroom/config.js.');
    const response = await fetch(`${root}/functions/v1/${functionName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': anonKey,
        'Authorization': `Bearer ${anonKey}`,
        ...(token ? { 'X-Classroom-Token': token } : {})
      },
      body: JSON.stringify({ action, ...payload })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Classroom request failed (${response.status}).`);
    return data;
  }

  window.CSClassroom = Object.freeze({
    configured,
    createSession: (payload) => request('create_session', payload),
    joinSession: (payload) => request('join_session', payload),
    heartbeat: (payload, token) => request('heartbeat', payload, token),
    submitQuestion: (payload, token) => request('submit_question', payload, token),
    instructorSnapshot: (payload, token) => request('instructor_snapshot', payload, token),
    removeParticipant: (payload, token) => request('remove_participant', payload, token),
    endSession: (payload, token) => request('end_session', payload, token),
    leaveSession: (payload, token) => request('leave_session', payload, token)
  });
})();
