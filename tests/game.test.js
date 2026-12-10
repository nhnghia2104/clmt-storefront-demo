import test from 'node:test';
import assert from 'node:assert/strict';
import { beginMission, buyUpgrade, createGame, loadGame, MISSIONS, saveGame, takeTurn } from '../src/game.js';

function memoryStorage() { const data = new Map(); return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: (key) => data.delete(key) }; }

test('mission list has three distinct contracts', () => {
  assert.equal(MISSIONS.length, 3);
  assert.equal(new Set(MISSIONS.map((mission) => mission.id)).size, 3);
});

test('campaign save round-trips and malformed saves are ignored', () => {
  const storage = memoryStorage();
  const game = { ...createGame(), pilot: 'Nova', credits: 525 };
  assert.equal(saveGame(game, storage), true);
  assert.deepEqual(loadGame(storage), game);
  storage.setItem('clmt-starfall-courier-v1', '{broken');
  assert.equal(loadGame(storage), null);
});

test('accepting an unknown route is rejected', () => {
  assert.throws(() => beginMission(createGame(), 'unknown'), /Unknown route/);
});

test('scanning finds a cargo unit and advances one turn', () => {
  const game = beginMission(createGame(), 'lumen');
  const result = takeTurn(game, 'scan');
  assert.equal(result.event, 'scan');
  assert.equal(result.game.cargoFound, 1);
  assert.equal(result.game.turn, 2);
});

test('pulse fire uses weapon level to clear hostile pressure', () => {
  const game = beginMission(createGame(), 'redline');
  const result = takeTurn(game, 'fire');
  assert.equal(result.event, 'fired');
  assert.equal(result.game.enemyHp, 1);
  const upgraded = beginMission({ ...createGame(), weapon: 2 }, 'redline');
  const cleared = takeTurn(upgraded, 'fire');
  assert.equal(cleared.event, 'cleared');
  assert.equal(cleared.game.enemyHp, 0);
});

test('move reaches a delivery and pays the contract reward', () => {
  const game = beginMission(createGame(), 'lumen');
  const first = takeTurn(game, 'move');
  const result = takeTurn(first.game, 'move');
  assert.equal(result.event, 'delivered');
  assert.equal(result.game.screen, 'result');
  assert.ok(result.game.credits > game.credits);
  assert.ok(result.game.completed.includes('lumen'));
});

test('upgrade subtracts credits and increases the selected ship stat', () => {
  const result = buyUpgrade(createGame(), 'engine');
  assert.equal(result.event, 'upgraded');
  assert.equal(result.game.maxFuel, 10);
  assert.equal(result.game.credits, 120);
});

test('upgrade cannot spend credits the pilot does not have', () => {
  const result = buyUpgrade({ ...createGame(), credits: 20 }, 'weapon');
  assert.equal(result.event, 'not-enough-credits');
  assert.equal(result.game.credits, 20);
});
