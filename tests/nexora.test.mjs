import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ContentAddressableCache, OfflineSyncEngine, SandboxRuntime, recommendGames, createProject, services } from '../src/nexora-core.mjs';

const cache = new ContentAddressableCache();
const game = recommendGames({ offlineOnly: true })[0];
assert.equal(cache.missingAssets(game).length, game.assets.length);
cache.installGame(game);
assert.equal(cache.missingAssets(game).length, 0);
assert.ok(cache.storageUsed() > 0);

const sync = new OfflineSyncEngine();
assert.equal(sync.compare({ version: 8 }, { version: 10 }).status, 'conflict');
assert.equal(sync.merge({ version: 8, name: 'Local' }, { version: 10, name: 'Cloud' }).version, 11);

const runtime = new SandboxRuntime();
runtime.run('api.on("near", p => p.id + " opened")');
assert.equal(runtime.emit('near', { id: 'door' }), 'door opened');
assert.throws(() => runtime.run('const fs=require("fs")'), /Blocked unsafe/);

const project = createProject({ name: 'My Game', owner: 'ava' });
assert.equal(project.offlineEditable, true);
assert.ok(services.includes('game-servers'));

const html = await readFile('src/index.html', 'utf8');
const app = await readFile('src/app.js', 'utf8');
assert.match(html, /Loading the offline-first game platform/);
assert.match(html, /defer src="app\.js"/);
assert.match(app, /function renderHome/);
assert.match(app, /Nexora AI: zombie survival/);

console.log('Nexora core and preview tests passed');
