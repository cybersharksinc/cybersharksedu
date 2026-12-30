# Simulators: student and teacher guide

## For students

1. Open **Simulation Lab** and choose the assigned simulator.
2. Read the scenario and objectives. Work through the tasks; use progressive hints when needed.
3. Verify the simulator's required state or checklist, rather than merely clicking through steps.
4. Select **Export Evidence** from the shared simulator toolbar when finished.
5. Save the downloaded evidence file to your device, then submit it through the method your teacher specifies (for example, your school's existing learning platform).
6. Check that the exported file is present and contains your work before closing the browser.

Simulators are normally designed to finish in one session. Cloud progress saving is not required. The export is the student's local record of work.

## For teachers

- Test the simulator and its **Export Evidence** output before assigning it.
- Tell students the expected evidence filename/type and where to submit it.
- Review the actual evidence and scenario-specific completion criteria; do not assume that a green checklist alone proves mastery.
- Some simulators export different formats. Do not assume every simulator generates an identical report.
- Keep student evidence in your approved submission system, not in the public Cybersharks repository.

## For developers

The shared toolbar emits `cybersharks:export-evidence` on `document`. Handlers may prevent the default action and generate scenario-specific reports. Relevant files include `assets/simulators/toolbar/toolbar.js`, `assets/simulators/evidence/evidence.js`, and engine-specific scripts such as `assets/simulators/cyber/cyber.js` and `assets/simulators/coding/code-lab.js`. Validate exports in the browser after changes.
