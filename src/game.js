export const STORAGE_KEY = 'clmt-starfall-courier-v1';

export const MISSIONS = [
  { id: 'lumen', title: 'Lumen Run', sector: 'SECTOR 01 · SAFE PASSAGE', distance: '2 jumps', reward: 120, danger: 1, cargo: 'Med kits', color: 'mint', description: 'A quiet lane with a few drifting rocks. Good for a first delivery.' },
  { id: 'redline', title: 'The Redline', sector: 'SECTOR 04 · PIRATE WATCH', distance: '3 jumps', reward: 210, danger: 2, cargo: 'Power cells', color: 'coral', description: 'Pirate scouts patrol the old relay. Keep your shields charged.' },
  { id: 'nightglass', title: 'Nightglass', sector: 'SECTOR 09 · DEEP SPACE', distance: '4 jumps', reward: 340, danger: 3, cargo: 'Star charts', color: 'violet', description: 'A long dark crossing. Valuable cargo, scarce fuel, no rescue beacon.' }
];

export function createGame() {
  return {
    screen: 'home', pilot: 'Rookie', credits: 240, hull: 100, maxHull: 100,
    fuel: 8, maxFuel: 8, shield: 3, maxShield: 3, weapon: 1, scan: 1,
    completed: [], deliveries: 0, streak: 0, missionId: null, turn: 1,
    cargoFound: 0, enemyHp: 0, lastOutcome: null, paused: false, sound: false, reducedMotion: false
  };
}

export function loadGame(storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage?.getItem(STORAGE_KEY) || 'null');
    if (!saved || saved.version !== 1 || !saved.game) return null;
    return { ...createGame(), ...saved.game };
  } catch {
    return null;
  }
}

export function saveGame(game, storage = globalThis.localStorage) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify({ version: 1, savedAt: Date.now(), game }));
    return true;
  } catch {
    return false;
  }
}

export function beginMission(game, missionId) {
  if (!MISSIONS.some((mission) => mission.id === missionId)) throw new Error('Unknown route');
  const mission = MISSIONS.find((item) => item.id === missionId);
  return { ...game, screen: 'flight', missionId, turn: 1, cargoFound: 0, enemyHp: mission.danger, lastOutcome: null, paused: false };
}

export function takeTurn(game, action) {
  if (game.screen !== 'flight' || game.paused) return { game, event: 'ignored' };
  const mission = MISSIONS.find((item) => item.id === game.missionId);
  if (!mission) return { game, event: 'missing-mission' };
  if (action === 'scan') return { game: { ...game, turn: game.turn + 1, cargoFound: game.cargoFound + 1 }, event: 'scan' };
  if (!['move', 'fire', 'shield'].includes(action)) return { game, event: 'invalid-action' };
  if (action === 'move' && game.fuel <= 0) return { game, event: 'no-fuel' };
  const fuel = action === 'move' ? game.fuel - 1 : game.fuel;
  const shield = action === 'shield' ? Math.min(game.maxShield, game.shield + 1) : game.shield;
  const enemyHp = action === 'fire' ? Math.max(0, game.enemyHp - game.weapon) : game.enemyHp;
  const hit = enemyHp === 0 ? 0 : mission.danger * (game.turn % 3 === 0 ? 11 : 6);
  const absorbed = Math.min(shield, Math.ceil(hit / 15));
  const hull = Math.max(0, game.hull - Math.max(0, hit - absorbed * 15));
  const next = { ...game, fuel, shield: shield - absorbed, hull, enemyHp, turn: game.turn + 1 };
  if (hull <= 0 || (fuel <= 0 && action === 'move')) return { game: { ...next, screen: 'result', streak: 0, lastOutcome: 'failed' }, event: 'failed' };
  if (action === 'move' && next.turn > (mission.danger + 2) * 2 + 1) return { game: { ...next, screen: 'result', streak: 0, lastOutcome: 'failed' }, event: 'failed' };
  if (action === 'move' && next.turn >= mission.danger + 2) return { game: { ...next, screen: 'result', credits: next.credits + mission.reward + next.cargoFound * 25, deliveries: next.deliveries + 1, completed: [...new Set([...next.completed, mission.id])], streak: next.streak + 1, hull: Math.min(next.maxHull, hull + 12), fuel: Math.min(next.maxFuel, fuel + 2), lastOutcome: 'delivered', screen: 'result' }, event: 'delivered' };
  return { game: next, event: action === 'fire' ? (enemyHp === 0 ? 'cleared' : 'fired') : action };
}

export function buyUpgrade(game, item) {
  const costs = { hull: 100, engine: 120, shield: 90, weapon: 150 };
  const cost = costs[item];
  if (!cost) return { game, event: 'unknown-upgrade' };
  if (game.credits < cost) return { game, event: 'not-enough-credits' };
  if (item === 'hull') return { game: { ...game, credits: game.credits - cost, maxHull: game.maxHull + 20, hull: game.hull + 20 }, event: 'upgraded' };
  if (item === 'engine') return { game: { ...game, credits: game.credits - cost, maxFuel: game.maxFuel + 2, fuel: game.fuel + 2 }, event: 'upgraded' };
  if (item === 'shield') return { game: { ...game, credits: game.credits - cost, maxShield: game.maxShield + 1, shield: game.shield + 1 }, event: 'upgraded' };
  return { game: { ...game, credits: game.credits - cost, weapon: game.weapon + 1 }, event: 'upgraded' };
}
