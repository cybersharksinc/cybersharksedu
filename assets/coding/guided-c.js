/* Guided C runtime for the six introductory Code Lab exercises.
 * This is a deliberately limited teaching evaluator, NOT a C compiler.
 * It accepts a defined subset of C and reports unsupported constructs.
 * Never label its results as compiled C or as a substitute for CS50 check50.
 */
(() => {
  'use strict';

  function removeComments(source) {
    return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  }

  function requireHeader(source, header) {
    const pattern = new RegExp('^\\s*#\\s*include\\s*<'+header.replace('.', '\\.')+'>', 'm');
    if (!pattern.test(source)) {
      throw new Error('Missing required header: #include <' + header + '>');
    }
  }

  function requireMain(source) {
    if (!/\bint\s+main\s*\(\s*(?:void)?\s*\)\s*\{/.test(source)) {
      throw new Error('Define int main(void) before running this exercise.');
    }
  }

  function parseString(source, name) {
    const match = source.match(new RegExp('\\b'+name+'\\s*\\[\\s*\\]\\s*=\\s*"([^"\\n]*)"'));
    if (!match) throw new Error('Expected a string array named ' + name + '.');
    return match[1];
  }

  function parsePrintf(source) {
    if (!/\bprintf\s*\(/.test(source)) {
      throw new Error('Use printf to display the result.');
    }
  }

  function evaluate(source, scenarioId) {
    source = removeComments(source);
    requireMain(source);
    if (/\bprintf\s*\(/.test(source)) requireHeader(source, 'stdio.h');
    if (/\bstrcmp\s*\(/.test(source)) requireHeader(source, 'string.h');
    const id = String(scenarioId);

    if (id === '01-variables-input') {
      parsePrintf(source);
      const name = parseString(source, 'name');
      if (!/printf\s*\(\s*"Hello, %s\\n"\s*,\s*name\s*\)/.test(source)) {
        throw new Error('Use printf("Hello, %s\\n", name) to print the variable.');
      }
      return 'Hello, ' + name;
    }
    if (id === '02-conditionals') {
      const role = parseString(source, 'role');
      if (!/\bstrcmp\s*\(\s*role\s*,\s*"admin"\s*\)\s*==\s*0/.test(source)) {
        throw new Error('Use strcmp(role, "admin") == 0 in the condition.');
      }
      if (!/\bif\s*\(/.test(source) || !/printf\s*\(\s*"ACCESS GRANTED\\n"\s*\)/.test(source)) {
        throw new Error('Print ACCESS GRANTED inside the if statement.');
      }
      return role === 'admin' ? 'ACCESS GRANTED' : '';
    }
    if (id === '03-loops') {
      const loop = source.match(/for\s*\(\s*int\s+(\w+)\s*=\s*(-?\d+)\s*;\s*\1\s*(<=|<)\s*(-?\d+)\s*;\s*\1\+\+\s*\)/);
      if (!loop) throw new Error('Use a for loop with an integer counter and increment.');
      const [, variable, start, operator, limit] = loop;
      if (!new RegExp('printf\\s*\\(\\s*"%d\\\\n"\\s*,\\s*'+variable+'\\s*\\)').test(source)) {
        throw new Error('Print the loop counter with printf("%d\\n", counter).');
      }
      const result = [];
      for (let number = Number(start); operator === '<=' ? number <= Number(limit) : number < Number(limit); number++) {
        result.push(String(number));
        if (result.length > 100) throw new Error('Loop limit exceeded in guided C runtime.');
      }
      return result.join('\n');
    }
    if (id === '04-collections') {
      const array = source.match(/\bdevices\s*\[\s*\]\s*=\s*\{([^}]+)\}/);
      if (!array) throw new Error('Define the devices array.');
      const values = [...array[1].matchAll(/"([^"\n]*)"/g)].map(match => match[1]);
      const index = source.match(/printf\s*\(\s*"%s\\n"\s*,\s*devices\s*\[\s*(\d+)\s*\]\s*\)/);
      if (!index) throw new Error('Print an element of devices with printf("%s\\n", devices[index]).');
      return values[Number(index[1])] ?? '(out of bounds)';
    }
    if (id === '05-functions') {
      if (!/void\s+status\s*\(\s*void\s*\)\s*\{\s*printf\s*\(\s*"STATUS OK\\n"\s*\)\s*;\s*\}/.test(source)) {
        throw new Error('Define status(void) and print STATUS OK inside it.');
      }
      const mainBody = source.slice(source.indexOf('int main'));
      if (!/\bstatus\s*\(\s*\)\s*;/.test(mainBody)) {
        throw new Error('Call status() from main.');
      }
      return 'STATUS OK';
    }
    if (id === '06-debugging') {
      const message = parseString(source, 'message');
      if (/\bmesage\b/.test(source)) throw new Error("Undeclared identifier 'mesage'. Did you mean 'message'?");
      if (!/printf\s*\(\s*"%s\\n"\s*,\s*message\s*\)/.test(source)) {
        throw new Error('Use printf with the declared message variable.');
      }
      return message;
    }
    throw new Error('This exercise is not supported by the guided C runtime.');
  }

  window.CybersharksGuidedC = Object.freeze({ evaluate });
})();
