(function (root, factory) {
  const api = factory();

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.DouyinCountdownCore = api;
  }
})(globalThis, function () {
  function createCountdown(options) {
    const {
      seconds = 3,
      schedule = setTimeout,
      unschedule = clearTimeout,
      onTick = function () {},
      onFire
    } = options;
    let pending = false;
    let timerIds = [];

    function reset() {
      pending = false;
      timerIds = [];
    }

    function start() {
      if (pending) {
        return false;
      }

      pending = true;
      onTick(seconds);

      for (let elapsed = 1; elapsed <= seconds; elapsed += 1) {
        timerIds.push(schedule(function () {
          if (!pending) {
            return;
          }

          if (elapsed === seconds) {
            reset();
            onFire();
          } else {
            onTick(seconds - elapsed);
          }
        }, elapsed * 1000));
      }

      return true;
    }

    function cancel() {
      if (!pending) {
        return false;
      }

      timerIds.forEach(unschedule);
      reset();
      return true;
    }

    return {
      start,
      cancel,
      isPending: () => pending
    };
  }

  return { createCountdown };
});
