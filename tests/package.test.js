const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');

function pngSize(file) {
  const data = fs.readFileSync(file);
  assert.equal(data.toString('ascii', 1, 4), 'PNG');
  return [data.readUInt32BE(16), data.readUInt32BE(20)];
}

test('manifest only injects on Douyin and requests no privileged permissions', () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(root, 'manifest.json'), 'utf8')
  );

  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.permissions || [], []);
  assert.deepEqual(
    manifest.content_scripts[0].matches,
    ['https://*.douyin.com/*']
  );
  assert.deepEqual(manifest.content_scripts[0].js, [
    'src/shortcut-core.js',
    'src/countdown-core.js',
    'src/content.js'
  ]);
});

test('content script does not listen for or suppress keyboard events', () => {
  const source = fs.readFileSync(path.join(root, 'src/content.js'), 'utf8');

  assert.doesNotMatch(
    source,
    /addEventListener\s*\(\s*['"]key(?:down|up|press)/
  );
  assert.doesNotMatch(source, /preventDefault|stopImmediatePropagation/);
});

test('manifest declares complete store icon set at exact sizes', () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(root, 'manifest.json'), 'utf8')
  );

  assert.deepEqual(manifest.icons, {
    16: 'icons/icon-16.png',
    32: 'icons/icon-32.png',
    48: 'icons/icon-48.png',
    128: 'icons/icon-128.png'
  });

  for (const size of [16, 32, 48, 128]) {
    assert.deepEqual(
      pngSize(path.join(root, `icons/icon-${size}.png`)),
      [size, size]
    );
  }

  assert.deepEqual(
    pngSize(path.join(root, 'store-assets/icon-master-1024.png')),
    [1024, 1024]
  );
});
