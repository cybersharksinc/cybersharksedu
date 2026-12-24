(() => {
  'use strict';

  if (window.CS_RECOVERY_BOOT) return;

  const menuDefinitions = {
    bootMenu: {
      title: 'UEFI One-Time Boot Menu',
      subtitle: 'Select a boot device',
      options: [
        { label: 'ubuntu (Internal SSD)', id: 'internal' },
        { label: 'UEFI: SanDisk Ultra (Ventoy USB)', id: 'usb' },
        { label: 'UEFI: Network IPv4', id: 'network' },
        { label: 'UEFI: Network IPv6', id: 'network' }
      ]
    },
    ventoy: {
      title: 'Ventoy',
      subtitle: 'Select an ISO image',
      options: [
        { label: 'debian-12-live-amd64.iso', id: 'otherIso' },
        { label: 'ubuntu-24.04-desktop-amd64.iso', id: 'ubuntuIso' },
        { label: 'rescuezilla-2.5.iso', id: 'otherIso' },
        { label: 'memtest86-plus.iso', id: 'otherIso' }
      ]
    },
    ventoyMode: {
      title: 'Ventoy: Boot Option',
      subtitle: 'ubuntu-24.04-desktop-amd64.iso',
      options: [
        { label: 'Boot in normal mode', id: 'normal' },
        { label: 'Boot in grub2 mode', id: 'grub2' },
        { label: 'File checksum', id: 'checksum' },
        { label: 'Return to file list', id: 'backIso' }
      ]
    },
    ubuntuMenu: {
      title: 'Ubuntu Startup',
      subtitle: 'Choose how to start Ubuntu',
      options: [
        { label: 'Try Ubuntu', id: 'try' },
        { label: 'Install Ubuntu', id: 'install' },
        { label: 'Ubuntu (safe graphics)', id: 'safeGraphics' },
        { label: 'Test memory', id: 'memory' }
      ]
    }
  };

  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));

  window.CS_RECOVERY_BOOT = {
    create(onChange) {
      let stage = 'off';
      let ventoy = false;
      let drive = false;
      let selection = 0;
      let message = 'Machine is powered off.';
      let steps = [];

      const announce = text => {
        message = text;
        steps.push(text);
        onChange?.();
      };
      const transition = (next, text) => {
        stage = next;
        selection = 0;
        announce(text);
      };
      const menu = () => menuDefinitions[stage];
      const reset = () => {
        stage = 'off';
        ventoy = false;
        drive = false;
        selection = 0;
        message = 'Machine is powered off.';
        steps = [];
        onChange?.();
      };
      const choose = id => {
        if (stage === 'bootMenu') {
          if (id === 'usb' && ventoy) transition('ventoy', 'Ventoy loaded from USB.');
          else if (id === 'internal') transition('firmware', 'Internal operating system failed to boot. Restart or press F12 to try USB.');
          else announce('Network boot is unavailable. Choose the Ventoy USB.');
        } else if (stage === 'ventoy') {
          if (id === 'ubuntuIso') transition('ventoyMode', 'Ubuntu ISO selected. Choose a Ventoy boot mode.');
          else announce('This is not the requested Ubuntu image. Select ubuntu-24.04-desktop-amd64.iso.');
        } else if (stage === 'ventoyMode') {
          if (id === 'normal') transition('ubuntuMenu', 'Ubuntu booted in normal mode.');
          else if (id === 'backIso') transition('ventoy', 'Returned to the Ventoy ISO list.');
          else announce(id === 'checksum' ? 'Checksum tool viewed. Return and select normal mode.' : 'GRUB2 mode is not required for this recovery. Choose normal mode.');
        } else if (stage === 'ubuntuMenu') {
          if (id === 'try') transition('desktop', 'Ubuntu live session ready. The internal disk is not mounted.');
          else announce(id === 'install' ? 'Installing could alter the source disk. Select Try Ubuntu for recovery.' : 'This option is not required. Choose Try Ubuntu.');
        }
      };

      return {
        get stage() { return stage; },
        get ventoy() { return ventoy; },
        get drive() { return drive; },
        get steps() { return [...steps]; },
        get selection() { return selection; },
        get isMenu() { return Boolean(menu()); },
        insertVentoy() {
          if (stage === 'off' && !ventoy) {
            ventoy = true;
            announce('Ventoy USB inserted. Power on the workstation.');
          }
        },
        power() {
          if (stage === 'off') transition('firmware', 'Power on: press F12 to open the one-time boot menu.');
        },
        keyF12() {
          if (stage === 'firmware') transition('bootMenu', 'One-time boot menu opened. Use arrow keys and Enter.');
        },
        move(direction) {
          const current = menu();
          if (!current) return;
          selection = (selection + direction + current.options.length) % current.options.length;
          onChange?.();
        },
        activate() {
          const current = menu();
          if (current) choose(current.options[selection].id);
        },
        chooseIndex(index) {
          const current = menu();
          if (!current || !Number.isInteger(index) || index < 0 || index >= current.options.length) return;
          selection = index;
          onChange?.();
        },
        back() {
          if (stage === 'ventoyMode') transition('ventoy', 'Returned to the ISO list.');
          else if (stage === 'ubuntuMenu') transition('ventoyMode', 'Returned to Ventoy boot options.');
          else if (stage === 'ventoy') transition('bootMenu', 'Returned to UEFI boot menu.');
        },
        insertDrive() {
          if (stage === 'desktop' && !drive) {
            drive = true;
            announce('External USB recovery hard drive inserted.');
          }
        },
        restart() {
          if (stage !== 'off') transition('firmware', 'Workstation restarted. Press F12 for the boot menu.');
        },
        renderScreen() {
          const current = menu();
          if (current) {
            const options = current.options.map((option, index) => `
              <button type="button" class="rec-boot-option ${index === selection ? 'is-active' : ''}"
                data-boot-index="${index}" aria-selected="${index === selection}">
                <span class="rec-boot-caret">${index === selection ? '&#9656;' : '&nbsp;'}</span>
                ${escapeHtml(option.label)}
              </button>
            `).join('');
            return `<div class="rec-boot-ui" role="group" aria-label="${escapeHtml(current.title)}">
              <div class="rec-boot-heading">${escapeHtml(current.title)}</div>
              <div class="rec-boot-subtitle">${escapeHtml(current.subtitle)}</div>
              <div class="rec-boot-options">${options}</div>
              <div class="rec-boot-footer">&#8593; / &#8595; Select &nbsp; Enter Confirm &nbsp; Esc Back</div>
              <div class="rec-boot-feedback" role="status">${escapeHtml(message)}</div>
            </div>`;
          }
          if (stage === 'desktop') {
            return `<div class="rec-boot-desktop"><strong>Ubuntu Live Desktop</strong><p>Try Ubuntu session started. Recovery tools are available below.</p></div>`;
          }
          return `<div class="rec-boot-firmware"><strong>${stage === 'off' ? 'System powered off' : 'Workstation firmware'}</strong><p>${escapeHtml(message)}</p></div>`;
        },
        reset
      };
    }
  };
})();
