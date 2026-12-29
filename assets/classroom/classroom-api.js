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
    let response;
    try {
      response = await fetch(`${root}/functions/v1/${functionName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': anonKey,
        'Authorization': `Bearer ${anonKey}`,
        ...(token ? { 'X-Classroom-Token': token } : {})
      },
      body: JSON.stringify({ action, ...payload })
      });
    } catch (error) {
      throw new Error('Could not reach the classroom service. Check the Edge Function deployment, browser console, and CORS settings. Original error: ' + error.message);
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Classroom request failed (${response.status}).`);
    return data;
  }

  window.CSClassroom = Object.freeze({
    configured,
    createSession: async (payload) => {
      const data = await request('create_session', payload);
      const sessionId = data.sessionId || data.id;
      const sessionCode = data.sessionCode || data.session_code;
      const instructorToken = data.instructorToken || data.instructor_token;
      if (!sessionId || !sessionCode || !instructorToken) {
        throw new Error('Session created but the response is missing required session details.');
      }
      return {
        ...data,
        sessionId,
        sessionCode,
        instructorToken,
        resourceUrl: data.resourceUrl || data.resource_url,
        resourceTitle: data.resourceTitle || data.resource_title,
        expiresAt: data.expiresAt || data.expires_at
      };
    },
    joinSession: (payload) => request('join_session', payload),
    updateResource: (payload, token) => request('update_resource', payload, token),
    participantResource: (payload, token) => request('participant_resource', payload, token),
    updateSlide: (payload, token) => request('update_slide', payload, token),
    submitAnswer: (payload, token) => request('submit_answer', payload, token),
    heartbeat: (payload, token) => request('heartbeat', payload, token),
    submitQuestion: (payload, token) => request('submit_question', payload, token),
    instructorSnapshot: (payload, token) => request('instructor_snapshot', payload, token),
    removeParticipant: (payload, token) => request('remove_participant', payload, token),
    endSession: (payload, token) => request('end_session', payload, token),
    leaveSession: (payload, token) => request('leave_session', payload, token)
  });
})();
