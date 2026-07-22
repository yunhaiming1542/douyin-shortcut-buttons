const test = require('node:test');
const assert = require('node:assert/strict');
const { createCountdown } = require('../src/countdown-core.js');

function fakeClock() {
  let nextId = 1;
  const jobs = new Map();

  return {
    schedule(fn, ms) {
      const id = nextId++;
      jobs.set(id, { fn, ms });
      return id;
    },
    unschedule(id) {
      jobs.delete(id);
    },
    run(ms) {
      [...jobs]
        .filter(([, job]) => job.ms === ms)
        .forEach(([id, job]) => {
          jobs.delete(id);
          job.fn();
        });
    },
    size() {
      return jobs.size;
    }
  };
}

test('fires once after three seconds and reports remaining seconds', () => {
  const clock = fakeClock();
  const ticks = [];
  let fires = 0;
  const countdown = createCountdown({
    seconds: 3,
    schedule: clock.schedule,
    unschedule: clock.unschedule,
    onTick: value => ticks.push(value),
    onFire: () => fires++
  });

  assert.equal(countdown.start(), true);
  assert.equal(countdown.start(), false);
  assert.deepEqual(ticks, [3]);
  clock.run(1000);
  clock.run(2000);
  assert.deepEqual(ticks, [3, 2, 1]);
  assert.equal(fires, 0);
  clock.run(3000);
  assert.equal(fires, 1);
  assert.equal(countdown.isPending(), false);
});

test('cancels every scheduled job and never fires', () => {
  const clock = fakeClock();
  let fires = 0;
  const countdown = createCountdown({
    seconds: 3,
    schedule: clock.schedule,
    unschedule: clock.unschedule,
    onTick() {},
    onFire: () => fires++
  });

  countdown.start();
  assert.equal(countdown.cancel(), true);
  assert.equal(clock.size(), 0);
  clock.run(3000);
  assert.equal(fires, 0);
});
