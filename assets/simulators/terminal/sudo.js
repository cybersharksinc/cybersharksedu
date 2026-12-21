/* Shared simulated sudo authentication and least-privilege policy. */
(() => {
  'use strict';

  if (window.CS_SUDO) return;

  const SESSION_MS = 5 * 60 * 1000;
  const TRAINING_PASSWORD = 'cybersharks';

  function needsRoot(command) {
    const args = command.trim().split(/\s+/);
    const [name, action = '', target = ''] = args;
    if (['apt', 'apt-get', 'dnf', 'useradd', 'adduser', 'groupadd', 'addgroup', 'usermod', 'gpasswd', 'chown', 'chgrp', 'mount', 'umount'].includes(name)) return true;
    if (name === 'systemctl') return ['start', 'stop', 'restart', 'reload', 'enable', 'disable', 'set-default'].includes(action);
    if (name === 'firewall-cmd' || name === 'ufw') return !['status', '--state', '--list-all', '--list-services'].includes(action);
    if (name === 'ip') return ['addr', 'address', 'route', 'link'].includes(action) && ['add', 'del', 'delete', 'replace', 'set', 'flush'].some(word => args.includes(word));
    if (name === 'passwd') return Boolean(action && action !== 'intern' && action !== 'student');
    if (['nano', 'vi', 'vim', 'touch', 'rm', 'mv', 'cp', 'mkdir', 'chmod'].includes(name)) {
      return args.slice(1).some(arg => /^\/(etc|var|usr|opt|root)(\/|$)/.test(arg));
    }
    if (name === 'crontab' && args.includes('-u')) return true;
    return false;
  }

  function create({ print, execute, onPrompt, onAuthenticated }) {
    let expires = 0;
    let pending = null;
    let failures = 0;

    function reset() {
      expires = 0;
      pending = null;
      failures = 0;
      onPrompt(false);
    }

    function executeCommand(command, elevated) {
      if (!elevated && needsRoot(command)) {
        print(`${command.split(/\s+/)[0]}: permission denied (try sudo)`);
        return;
      }
      execute(command, { elevated });
    }

    function handle(line) {
      const trimmed = line.trim();
      if (!trimmed) return;
      if (!trimmed.startsWith('sudo ') && trimmed !== 'sudo') {
        executeCommand(trimmed, false);
        return;
      }
      const command = trimmed.replace(/^sudo\s*/, '');
      if (!command || command === '-h' || command === '--help') {
        print('Usage: sudo COMMAND | sudo -v | sudo -k');
        return;
      }
      if (command === '-k') {
        expires = 0;
        print('sudo: authentication timestamp cleared');
        return;
      }
      if (command === '-v' && Date.now() < expires) {
        expires = Date.now() + SESSION_MS;
        return;
      }
      if (Date.now() < expires) {
        if (command !== '-v') executeCommand(command, true);
        return;
      }
      pending = command;
      failures = 0;
      print('[sudo] password for student:');
      print('Training password: cybersharks (typing will not appear)');
      onPrompt(true);
    }

    function password(value) {
      if (pending === null) return false;
      if (value === TRAINING_PASSWORD) {
        const command = pending;
        pending = null;
        failures = 0;
        expires = Date.now() + SESSION_MS;
        onPrompt(false);
        onAuthenticated?.();
        if (command !== '-v') executeCommand(command, true);
      } else {
        failures++;
        if (failures >= 3) {
          print('sudo: 3 incorrect password attempts');
          reset();
        } else {
          print('Sorry, try again.');
          print('[sudo] password for student:');
        }
      }
      return true;
    }

    function cancel() {
      if (pending !== null) {
        print('^C');
        pending = null;
        onPrompt(false);
      }
    }

    return { handle, password, reset, cancel, isPasswordPending: () => pending !== null };
  }

  window.CS_SUDO = { create, needsRoot, trainingPassword: TRAINING_PASSWORD };
})();
