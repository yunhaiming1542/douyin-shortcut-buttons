(function () {
  'use strict';

  const HOST_ID = 'dy-shortcut-buttons-host';

  if (document.getElementById(HOST_ID)) {
    return;
  }

  const { dispatchShortcut } = globalThis.DouyinShortcutCore;
  const { createCountdown } = globalThis.DouyinCountdownCore;
  const host = document.createElement('div');
  host.id = HOST_ID;
  host.setAttribute('aria-label', '抖音快捷按钮');
  document.documentElement.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = `
    <style>
      :host {
        all: initial;
        position: fixed;
        left: 24px;
        top: 56%;
        width: 124px;
        z-index: 2147483000;
        pointer-events: none;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }

      .panel {
        display: flex;
        flex-direction: column;
        align-items: stretch;
        gap: 10px;
      }

      button {
        box-sizing: border-box;
        width: 124px;
        min-height: 42px;
        padding: 8px 10px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 10px;
        background: rgba(34, 34, 38, 0.92);
        color: #f4f4f5;
        cursor: pointer;
        pointer-events: auto;
        font: 600 14px/1.25 inherit;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.25);
      }

      button:hover {
        background: rgba(54, 54, 60, 0.96);
        border-color: rgba(255, 255, 255, 0.28);
      }

      button:active,
      button[data-flash="true"] {
        transform: translateY(1px);
        background: #4a4a52;
      }

      button[data-action="dislike"] {
        margin-bottom: 28px;
        border-color: rgba(255, 176, 32, 0.52);
      }

      button[data-pending="true"] {
        background: #6a3e08;
        border-color: #ffb020;
        color: #fff6df;
      }

      small {
        margin-left: 5px;
        color: rgba(255, 255, 255, 0.62);
        font-size: 11px;
      }

      @media (max-width: 899px) {
        :host {
          display: none;
        }
      }

      @media (prefers-reduced-motion: no-preference) {
        button {
          transition: background 0.15s ease, border-color 0.15s ease,
            transform 0.15s ease;
        }
      }
    </style>
    <div class="panel" role="group" aria-label="视频快捷操作">
      <button type="button" data-action="dislike" title="3 秒后发送 R">
        不感兴趣 <small>R</small>
      </button>
      <button type="button" data-action="like" title="发送 Z">
        点赞 <small>Z</small>
      </button>
      <button type="button" data-action="previous" title="发送方向上键">
        向上 <small>↑</small>
      </button>
      <button type="button" data-action="next" title="发送方向下键">
        向下 <small>↓</small>
      </button>
    </div>`;

  const dislikeButton = shadow.querySelector('[data-action="dislike"]');
  const idleDislikeLabel = '不感兴趣 <small>R</small>';

  function restoreDislike() {
    dislikeButton.dataset.pending = 'false';
    dislikeButton.innerHTML = idleDislikeLabel;
    dislikeButton.setAttribute('aria-label', '不感兴趣，3 秒后执行');
  }

  const countdown = createCountdown({
    seconds: 3,
    onTick(remaining) {
      dislikeButton.dataset.pending = 'true';
      dislikeButton.textContent = `${remaining} 秒后执行 · 点击取消`;
      dislikeButton.setAttribute(
        'aria-label',
        `${remaining} 秒后执行不感兴趣，点击取消`
      );
    },
    onFire() {
      restoreDislike();
      dispatchShortcut(document, 'dislike', KeyboardEvent);
    }
  });

  shadow.querySelectorAll('button').forEach(function (button) {
    button.addEventListener('click', function (event) {
      event.stopPropagation();
      button.blur();

      const action = button.dataset.action;

      if (action === 'dislike') {
        if (countdown.isPending()) {
          countdown.cancel();
          restoreDislike();
        } else {
          countdown.start();
        }
        return;
      }

      dispatchShortcut(document, action, KeyboardEvent);
      button.dataset.flash = 'true';
      setTimeout(() => {
        button.dataset.flash = 'false';
      }, 180);
    });
  });

  restoreDislike();
  window.addEventListener('pagehide', () => countdown.cancel(), { once: true });
})();
