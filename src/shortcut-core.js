(function (root, factory) {
  const api = factory();

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.DouyinShortcutCore = api;
  }
})(globalThis, function () {
  const ACTION_KEYS = Object.freeze({
    dislike: Object.freeze({ key: 'r', code: 'KeyR', keyCode: 82 }),
    like: Object.freeze({ key: 'z', code: 'KeyZ', keyCode: 90 }),
    previous: Object.freeze({ key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 }),
    next: Object.freeze({ key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 })
  });

  function dispatchShortcut(target, action, KeyboardEventCtor) {
    const shortcut = ACTION_KEYS[action];

    if (!shortcut) {
      throw new Error(`Unknown shortcut action: ${action}`);
    }

    const init = {
      key: shortcut.key,
      code: shortcut.code,
      keyCode: shortcut.keyCode,
      which: shortcut.keyCode,
      bubbles: true,
      cancelable: true,
      composed: true
    };

    target.dispatchEvent(new KeyboardEventCtor('keydown', init));
    target.dispatchEvent(new KeyboardEventCtor('keyup', init));
  }

  return { ACTION_KEYS, dispatchShortcut };
});
