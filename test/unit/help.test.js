'use strict';

// Keeps the answer of the message "help" (src/lib/help.ts) in step with the code it describes.
// Runs against the compiled build/: run "npm run build" first (CI builds before testing).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { COMMANDS, HELP } = require('../../build/lib/help');

// Windows checkouts have CRLF line endings
const mainSource = fs.readFileSync(path.join(__dirname, '../../src/main.ts'), 'utf8').replace(/\r\n/g, '\n');

/**
 * @param {string} startMarker text where the section starts
 * @param {string} endMarker text after the section
 * @returns {string} that part of main.ts
 */
function sectionOfMain(startMarker, endMarker) {
    const start = mainSource.indexOf(startMarker);
    const end = mainSource.indexOf(endMarker, start);
    assert.ok(start >= 0 && end > start, `section ${startMarker} not found in main.ts`);
    return mainSource.slice(start, end);
}

/** @returns {string[]} the commands of the switch in onMessage */
function commandsOfMain() {
    const body = sectionOfMain('private onMessage(', '\n    }\n');
    return [...body.matchAll(/case '([^']+)':/g)].map(m => m[1]);
}

/** @returns {string[]} every state id or id part that processCommand and its helpers compare against */
function writableNamesOfMain() {
    const body = sectionOfMain('private async processCommand(', 'private onMessage(');
    const names = [...body.matchAll(/=== '([^']+)'/g)].map(m => m[1]);
    return [...new Set(names)];
}

describe('help message', () => {
    it('lists exactly the commands onMessage answers', () => {
        const fromMain = commandsOfMain();
        assert.ok(fromMain.length > 0, 'no case found in onMessage');
        assert.deepEqual(COMMANDS.map(c => c.command).sort(), fromMain.sort());
    });

    it('names every command', () => {
        for (const { command } of COMMANDS) {
            assert.ok(HELP.includes(`- ${command} `), command);
        }
    });

    it('names every state the adapter acts on when written', () => {
        const names = writableNamesOfMain();
        assert.ok(names.length > 20, 'too few state names found in processCommand');
        for (const name of names) {
            assert.match(HELP, new RegExp(`\\b${name.replace(/\./g, '\\.')}\\b`), name);
        }
    });

    it('keeps the lines short', () => {
        for (const line of HELP.split('\n')) {
            assert.ok(line.length <= 120, line);
        }
    });
});
