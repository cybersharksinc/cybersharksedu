/*
 * Cybersharks Shared Desktop Environment
 *
 * Provides reusable desktop window behavior for simulator environments.
 * Individual simulations remain responsible for application content and state.
 */
(() => {
  "use strict";

  function enhance(root = document) {
    const desktops = root.matches?.(".cs-desktop")
      ? [root]
      : [...root.querySelectorAll(".cs-desktop")];

    desktops.forEach(desktop => {
      if (desktop.dataset.desktopEnhanced === "true") {
        return;
      }

      desktop.dataset.desktopEnhanced = "true";
      let activeWindow = null;
      let dragState = null;

      function focusWindow(windowElement) {
        if (!windowElement) {
          return;
        }

        desktop.querySelectorAll(".cs-desktop-window").forEach(element => {
          element.classList.toggle("is-active", element === windowElement);
        });

        activeWindow = windowElement;
      }

      function toggleMaximize(windowElement) {
        const wasMaximized = windowElement.classList.toggle("is-maximized");
        const button = windowElement.querySelector("[data-window-maximize]");

        if (button) {
          button.setAttribute("aria-label", wasMaximized ? "Restore window" : "Maximize window");
          button.textContent = wasMaximized ? "❐" : "□";
        }

        focusWindow(windowElement);
      }

      desktop.addEventListener("pointerdown", event => {
        const windowElement = event.target.closest(".cs-desktop-window");

        if (windowElement) {
          focusWindow(windowElement);
        }

        const titlebar = event.target.closest("[data-window-drag]");
        if (!titlebar || event.target.closest("button")) {
          return;
        }

        const targetWindow = titlebar.closest(".cs-desktop-window");
        if (!targetWindow || targetWindow.classList.contains("is-maximized")) {
          return;
        }

        const rect = targetWindow.getBoundingClientRect();

        dragState = {
          windowElement: targetWindow,
          pointerId: event.pointerId,
          offsetX: event.clientX - rect.left,
          offsetY: event.clientY - rect.top
        };

        titlebar.setPointerCapture?.(event.pointerId);
        focusWindow(targetWindow);
      });

      desktop.addEventListener("pointermove", event => {
        if (!dragState || dragState.pointerId !== event.pointerId) {
          return;
        }

        const workspace = desktop.querySelector(".cs-desktop-workspace");
        const bounds = workspace.getBoundingClientRect();
        const windowElement = dragState.windowElement;

        const left = Math.max(
          0,
          Math.min(bounds.width - 160, event.clientX - bounds.left - dragState.offsetX)
        );
        const top = Math.max(
          0,
          Math.min(bounds.height - 55, event.clientY - bounds.top - dragState.offsetY)
        );

        windowElement.style.left = `${left}px`;
        windowElement.style.top = `${top}px`;
      });

      desktop.addEventListener("pointerup", event => {
        if (dragState && dragState.pointerId === event.pointerId) {
          dragState = null;
        }
      });

      desktop.addEventListener("click", event => {
        const windowElement = event.target.closest(".cs-desktop-window");

        if (event.target.closest("[data-window-maximize]") && windowElement) {
          toggleMaximize(windowElement);
          return;
        }

        if (event.target.closest("[data-window-minimize]") && windowElement) {
          windowElement.hidden = true;
          const taskbarButton = desktop.querySelector(
            `[data-window-restore="${windowElement.dataset.windowId}"]`
          );

          taskbarButton?.classList.remove("is-active");
          return;
        }

        if (event.target.closest("[data-window-close]") && windowElement) {
          windowElement.hidden = true;
          windowElement.dataset.closed = "true";
          return;
        }

        const restoreButton = event.target.closest("[data-window-restore]");
        if (restoreButton) {
          const id = restoreButton.dataset.windowRestore;
          const target = desktop.querySelector(
            `.cs-desktop-window[data-window-id="${CSS.escape(id)}"]`
          );

          if (target) {
            target.hidden = false;
            target.dataset.closed = "false";
            focusWindow(target);
            restoreButton.classList.add("is-active");
          }
        }

        const appButton = event.target.closest("[data-desktop-launch]");
        if (appButton) {
          const target = desktop.querySelector(
            `[data-desktop-app="${CSS.escape(appButton.dataset.desktopLaunch)}"]`
          );

          if (target) {
            target.hidden = false;
            target.dataset.closed = "false";
            focusWindow(target);
          }
        }
      });

      desktop.addEventListener("dblclick", event => {
        const titlebar = event.target.closest("[data-window-drag]");
        const windowElement = titlebar?.closest(".cs-desktop-window");

        if (windowElement && !event.target.closest("button")) {
          toggleMaximize(windowElement);
        }
      });

      const firstWindow = desktop.querySelector(".cs-desktop-window:not([hidden])");
      if (firstWindow) {
        focusWindow(firstWindow);
      }
    });

    return desktops.length;
  }

  window.CybersharksDesktop = window.CybersharksDesktop || {};
  window.CybersharksDesktop.enhance = enhance;
})();
