import { describe, expect, test } from 'vitest';
import { getIndentEdit, getListEdit, getTaskToggleEdit } from './edits';

describe('findListEdit', () => {
    test.each([
        ['- one', '\n- '],
        ['* one', '\n* '],
        ['+ one', '\n+ '],
        ['1. one', '\n2. '],
        ['9) one', '\n10) '],
        ['- [ ] one', '\n- [ ] '],
        ['- [x] one', '\n- [ ] '],
        ['> one', '\n> '],
        ['  - nested', '\n  - '],
    ])('continues %j with %j', (line, text) => {
        expect(getListEdit(line, line.length)).toEqual({
            start: line.length,
            end: line.length,
            text,
        });
    });

    test('continues the item the caret is in', () => {
        expect(getListEdit('- one\n- two\nafter', 11)).toEqual({
            start: 11,
            end: 11,
            text: '\n- ',
        });
    });

    test('removes the marker of an empty item', () => {
        expect(getListEdit('- one\n- [ ] ', 12)).toEqual({
            start: 6,
            end: 12,
            text: '',
        });
    });

    test('finds nothing outside lists', () => {
        expect(getListEdit('plain text', 10)).toBeUndefined();
    });

    test('finds nothing without a space after the bullet', () => {
        expect(getListEdit('-one', 4)).toBeUndefined();
    });

    test('finds nothing with the caret inside the marker', () => {
        expect(getListEdit('- one', 1)).toBeUndefined();
    });
});

describe('getTaskToggleEdit', () => {
    test('ticks an unticked task', () => {
        expect(getTaskToggleEdit('- [ ] one', 0)).toEqual({
            start: 2,
            end: 6,
            text: '[x] ',
        });
    });

    test('unticks a ticked task (uppercase X)', () => {
        expect(getTaskToggleEdit('- [X] one', 0)).toEqual({
            start: 2,
            end: 6,
            text: '[ ] ',
        });
    });

    test('unticks a ticked task (lowercase x)', () => {
        expect(getTaskToggleEdit('- [x] one', 0)).toEqual({
            start: 2,
            end: 6,
            text: '[ ] ',
        });
    });

    test('toggles the task starting at the offset', () => {
        expect(getTaskToggleEdit('- [ ] one\n- [ ] two', 10)).toEqual({
            start: 12,
            end: 16,
            text: '[x] ',
        });
    });

    test('toggles a numbered task', () => {
        expect(getTaskToggleEdit('  1. [ ] one', 0)).toEqual({
            start: 5,
            end: 9,
            text: '[x] ',
        });
    });

    test('finds nothing in an item without a box', () => {
        expect(getTaskToggleEdit('- one', 0)).toBeUndefined();
    });

    test('leaves a box later in the item alone', () => {
        expect(getTaskToggleEdit('- see [ ] here', 0)).toBeUndefined();
    });
});

describe('getIndentEdit', () => {
    test('indents the line the caret is in', () => {
        expect(getIndentEdit('a\n- b\nc', 4, 4, false).edit).toEqual({
            start: 2,
            end: 5,
            text: '    - b',
        });
    });

    test('keeps the caret on the same character', () => {
        expect(getIndentEdit('a\n- b\nc', 4, 4, false).selection).toEqual({
            start: 8,
            end: 8,
        });
    });

    test('indents every line the selection touches', () => {
        expect(getIndentEdit('- a\n- b\n- c', 1, 5, false).edit.text).toBe(
            '    - a\n    - b',
        );
    });

    test('leaves alone the line a selection ends at the start of', () => {
        expect(getIndentEdit('- a\n- b', 0, 4, false).edit.text).toBe(
            '    - a',
        );
    });

    test('outdents by up to four spaces', () => {
        expect(getIndentEdit('      - a', 8, 8, true).edit.text).toBe('  - a');
    });

    test('outdents a tab', () => {
        expect(getIndentEdit('\t- a', 3, 3, true).edit.text).toBe('- a');
    });

    test('keeps the caret in the line when outdenting removes the spaces before it', () => {
        expect(getIndentEdit('a\n  b', 3, 3, true).selection).toEqual({
            start: 2,
            end: 2,
        });
    });
});
