/* Framework lifecycle: scenarios are immediately active. */
(() => {
  'use strict';

  if (window.CS_FRAMEWORK) return;
  const startedAt = new Date().toISOString();
  const attemptId = crypto.randomUUID();

  window.CS_FRAMEWORK = {
    startedAt,
    attemptId,
    active: true,
    version: '2.0.0'
  };
})();
