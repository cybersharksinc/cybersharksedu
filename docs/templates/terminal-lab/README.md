# Terminal simulator: shared-engine reference

**Status: verified bootstrap, not a configurable terminal scenario template.**

The repository currently uses `data-cs-engine="terminal"`, `#terminal-survival-app`, and `assets/simulators/terminal/terminal-survival.js` for Terminal Survival Skills. That engine has its objectives, command interpreter, and hints **hard-coded in the shared JavaScript**. Copying this starter loads the **existing terminal lesson**, not a new one.

## To contribute a genuinely new terminal scenario

1. Read `simulators/computer-survival-skills/07-terminal-basics/index.html` and `assets/simulators/terminal/terminal-survival.js`.
2. Decide whether the existing command model can support the intended scenario. Do not silently modify its objectives, as this would affect every page using that engine.
3. For a new scenario, propose a **shared, data-driven terminal scenario interface** under `assets/simulators/terminal/` and document its schema. Avoid placing a separate engine in the simulator folder.
4. Ensure command effects are simulated; never execute arbitrary input as host shell commands.
5. Provide objectives, progressively useful hints, multiple valid commands where appropriate, and observable state-based completion.
6. Test command handling, reset, evidence export, and accessibility.

The `index.html` here is an accurate loading example for the existing terminal engine, not a fully independent lab. For boot-and-recovery terminal scenarios, consult `simulators/linux/boot-&-recovery/live-boot-terminal/`, which is a separate, specialized implementation.
