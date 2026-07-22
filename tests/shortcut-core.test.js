const test = require('node:test');
const assert = require('node:assert/strict');
const { ACTION_KEYS, dispatchShortcut } = require('../src/shortcut-core.js');

class FakeKeyboardEvent {
  constructor(type, init) {
    this.type = type;
    Object.assign(this, init);
  }
}

test('maps all four actions to Douyin shortcut keys', () => {
  assert.deepEqual(ACTION_KEYS, {
    dislike: { key: 'r', code: 'KeyR', keyCode: 82 },
    like: { key: 'z', code: 'KeyZ', keyCode: 90 },
    previous: { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 },
    next: { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 }
  });
});

test('dispatches exactly one keydown and one keyup to one target', () => {
  const events = [];
  const target = { dispatchEvent: event => events.push(event) };

  dispatchShortcut(target, 'like', FakeKeyboardEvent);

  assert.deepEqual(events.map(event => [event.type, event.key, event.code]), [
    ['keydown', 'z', 'KeyZ'],
    ['keyup', 'z', 'KeyZ']
  ]);
  assert.ok(events.every(event => event.bubbles && event.cancelable));
});

test('rejects unknown actions without dispatching', () => {
  const events = [];

  assert.throws(
    () => dispatchShortcut(
      { dispatchEvent: event => events.push(event) },
      'share',
      FakeKeyboardEvent
    ),
    /Unknown shortcut action/
  );
  assert.equal(events.length, 0);
});
