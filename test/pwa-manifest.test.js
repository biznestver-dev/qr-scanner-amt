const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const projectRoot = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(projectRoot, 'manifest.webmanifest'), 'utf8'));

test('PWA manifest includes existing scalable app icons', () => {
    assert.deepEqual(
        manifest.icons.map(icon => icon.sizes).sort(),
        ['192x192', '512x512']
    );
    for (const icon of manifest.icons) {
        assert.equal(icon.type, 'image/svg+xml');
        assert.ok(fs.existsSync(path.join(projectRoot, icon.src.replace(/^\.\//, ''))), `${icon.src} must exist`);
    }
});
