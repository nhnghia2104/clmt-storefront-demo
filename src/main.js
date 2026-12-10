import { buyUpgrade, beginMission, createGame, loadGame, MISSIONS, saveGame, takeTurn } from './game.js';

const root = document.querySelector('#app');
const toast = document.querySelector('#toast');
const pauseDialog = document.querySelector('#pause-dialog');
let game = loadGame() || createGame();
let toastTimer;
const icon = (name, size = 20) => {
  const paths = {
    star: '<path d="m12 3 2.6 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.3 2.8 1-6.1-4.4-4.3 6.1-.9L12 3Z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    fuel: '<path d="M12 3c2.4 3.4 4.5 5.5 4.5 9a4.5 4.5 0 1 1-9 0c0-3.5 2.1-5.6 4.5-9Z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    shield: '<path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z"/>',
    bolt: '<path d="m13 2-3 8h7L9 22l2-9H5l8-11Z"/>',
    crosshair: '<circle cx="12" cy="12" r="8"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
    box: '<path d="m4 7 8-4 8 4-8 4-8-4Zm0 0v10l8 4 8-4V7M12 11v10"/>',
    sound: '<path d="M11 5 6 9H3v6h3l5 4V5Zm4 4a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    wrench: '<path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4l-3 3-3-3 3-3Z"/>'
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.star}</svg>`;
};
const money = (amount) => `${amount.toLocaleString()} CR`;
const mission = () => MISSIONS.find((item) => item.id === game.missionId);
const setGame = (next, message) => { game = next; saveGame(game); render(); if (message) showToast(message); };
function showToast(message) {
  clearTimeout(toastTimer); toast.textContent = message; toast.classList.add('is-visible'); toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
  if (game.sound && globalThis.AudioContext) {
    const context = new AudioContext(); const oscillator = context.createOscillator(); const gain = context.createGain();
    oscillator.type = 'sine'; oscillator.frequency.value = 660; gain.gain.setValueAtTime(.035, context.currentTime); gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + .11);
    oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + .11); oscillator.onended = () => context.close();
  }
}
function shell(content, current = '') {
  return `<header class="topbar"><a class="brand" href="#home" data-action="home" aria-label="Starfall Courier home"><span class="brand-mark">${icon('star', 18)}</span><span>STARFALL <i>COURIER</i></span></a><div class="topbar-right"><span class="credit-pill">${icon('star', 15)} ${money(game.credits)}</span><button class="icon-button" data-action="settings" aria-label="Open settings" title="Settings">${icon('sound')}</button>${current === 'flight' ? `<button class="icon-button" data-action="pause" aria-label="Pause mission" title="Pause">${icon('pause')}</button>` : ''}</div></header><section class="page-content">${content}</section><footer class="footerline"><span>DEEP SPACE DELIVERY SERVICE</span><span>BUILD 01.04 · LOCAL FLIGHT RECORDER</span></footer>`;
}
function renderHome() {
  const continued = loadGame();
  return shell(`<div class="hero-grid"><div class="hero-copy"><span class="eyebrow"><span class="pulse-dot"></span> INDEPENDENT COURIER NETWORK · EST. 2187</span><h1>Small ship.<br><em>Big sky.</em></h1><p class="hero-lede">The galaxy is a long way from home. Pick up a parcel, chart your own route, and make it back in one piece.</p><label class="pilot-label" for="pilot-name">PILOT CALLSIGN</label><div class="pilot-input-wrap"><span>${icon('star', 18)}</span><input id="pilot-name" maxlength="18" value="${escapeHtml(game.pilot)}" autocomplete="nickname" aria-label="Pilot callsign"><span class="input-hint">18 CHAR MAX</span></div><div class="hero-actions"><button class="button button-primary button-large" data-action="new-run">New flight ${icon('arrow')}</button>${continued && continued.screen !== 'home' ? `<button class="button button-quiet button-large" data-action="continue">Continue run</button>` : ''}</div><div class="hero-meta"><span>${icon('shield', 16)} TURN-BASED TACTICS</span><span>${icon('box', 16)} LOCAL SAVE</span><span>${icon('crosshair', 16)} NO RUSH</span></div></div><div class="hero-art" aria-label="Illustration of a courier ship above a planet"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="planet"><span></span></div><div class="moon"></div><div class="ship"><div class="ship-core"></div><div class="ship-wing"></div><div class="ship-flame"></div></div><div class="art-tag tag-top"><span class="tag-dot mint"></span> VESSEL 07 · MOTH</div><div class="art-tag tag-bottom">CURRENT POSITION <b>OUTER BELT / 04</b></div><div class="art-coordinate">04° 18' · 22° 09'</div></div></div><div class="home-bottom"><article class="feature-card"><span class="feature-index">01 / ROUTE</span>${icon('arrow', 22)}<h3>Choose your crossing</h3><p>Every contract has a different reward, distance, and risk.</p></article><article class="feature-card"><span class="feature-index">02 / FLIGHT</span>${icon('crosshair', 22)}<h3>Make each turn count</h3><p>Move, scan, shield, or fire. The next move belongs to you.</p></article><article class="feature-card"><span class="feature-index">03 / RETURN</span>${icon('wrench', 22)}<h3>Upgrade between runs</h3><p>Bring cargo home, earn credits, and improve your ship.</p></article></div>`, 'home');
}
function renderBoard() {
  const cards = MISSIONS.map((m, i) => `<article class="mission-card ${m.color} ${game.completed.includes(m.id) ? 'is-complete' : ''}"><div class="mission-card-top"><span class="mission-index">ROUTE 0${i + 1}</span><span class="danger-label">${'◆'.repeat(m.danger)}${'◇'.repeat(3 - m.danger)} <small>RISK</small></span></div><div class="route-art route-${m.color}"><div class="route-orbit"></div><div class="route-planet"></div><div class="route-pin">${icon('star', 15)}</div><span class="route-coords">${m.sector}</span></div><div class="mission-body"><span class="eyebrow">${m.sector}</span><h2>${m.title}</h2><p>${m.description}</p><div class="mission-details"><span>${icon('fuel', 16)} ${m.distance}</span><span>${icon('box', 16)} ${m.cargo}</span></div><div class="mission-footer"><span class="reward">+${money(m.reward)}</span><button class="button button-small ${game.completed.includes(m.id) ? 'button-secondary' : 'button-primary'}" data-action="deploy" data-mission="${m.id}">${game.completed.includes(m.id) ? 'Fly again' : 'Accept contract'} ${icon('arrow', 16)}</button></div></div></article>`).join('');
  return shell(`<div class="section-heading"><div><span class="eyebrow">PILOT ${escapeHtml(game.pilot)} · ${game.deliveries} DELIVER${game.deliveries === 1 ? 'Y' : 'IES'}</span><h1>Pick a <em>route.</em></h1><p>Three contracts are waiting at the dispatch terminal. Bigger rewards mean longer odds.</p></div><button class="button button-quiet" data-action="hangar">${icon('wrench', 18)} Ship hangar</button></div><div class="mission-grid">${cards}</div><div class="dispatch-note"><span class="pulse-dot"></span> ROUTE TELEMETRY ACTIVE <span>Contract rewards are paid on delivery.</span></div>`, 'board');
}
function renderFlight() {
  const m = mission();
  const hp = Math.max(0, Math.round(game.hull / game.maxHull * 100));
  return shell(`<div class="flight-top"><div><span class="eyebrow">${m.sector} · ${escapeHtml(game.pilot).toUpperCase()}</span><h1>${m.title}<span class="flight-turn">TURN ${String(game.turn).padStart(2, '0')}</span></h1></div><button class="icon-button" data-action="pause" aria-label="Pause mission">${icon('pause')}</button></div><div class="flight-layout"><section class="flight-board" aria-label="Mission map"><div class="map-grid"></div><div class="map-label map-a">ENTRY / GATE 07</div><div class="map-label map-b">DELIVERY ZONE</div><div class="map-route"></div><div class="map-star star-a">✦</div><div class="map-star star-b">·</div><div class="map-star star-c">✧</div><div class="debris debris-a"></div><div class="debris debris-b"></div><div class="debris debris-c"></div><div class="enemy-ship">◆</div><div class="player-ship">➤</div><div class="map-objective">${icon('box', 16)} ${m.cargo.toUpperCase()} · ${game.cargoFound} FOUND</div><div class="map-compass">N<br>↑</div></section><aside class="flight-sidebar"><div class="status-card"><div class="status-heading"><span>VESSEL STATUS</span><span class="status-live"><i></i> LIVE</span></div><div class="status-stat"><span>${icon('shield', 17)} HULL INTEGRITY</span><b>${hp}%</b></div><div class="meter"><i class="meter-hull" style="width:${hp}%"></i></div><div class="status-stat"><span>${icon('fuel', 17)} FUEL CELLS</span><b>${game.fuel} / ${game.maxFuel}</b></div><div class="meter"><i class="meter-fuel" style="width:${game.fuel / game.maxFuel * 100}%"></i></div><div class="status-stat"><span>${icon('shield', 17)} SHIELD CHARGE</span><b>${game.shield} / ${game.maxShield}</b></div><div class="meter"><i class="meter-shield" style="width:${game.shield / game.maxShield * 100}%"></i></div></div><div class="objective-card"><span class="eyebrow">PRIMARY OBJECTIVE</span><h3>Deliver the cargo</h3><p>Reach the glowing beacon before your hull runs out.</p><div class="objective-progress"><span>ROUTE PROGRESS</span><b>${Math.min(game.turn - 1, m.danger + 1)} / ${m.danger + 1}</b></div><div class="progress-track"><i style="width:${Math.min(100,(game.turn-1)/(m.danger+1)*100)}%"></i></div></div></aside></div><div class="action-deck"><div class="deck-label"><span class="eyebrow">YOUR MOVE</span><span>Choose one action · <kbd>WASD</kbd> to move</span></div><div class="action-buttons"><button class="action-button move-action" data-action="turn" data-turn="move"><span class="action-icon">${icon('arrow', 22)}</span><b>Move</b><small>Spend 1 fuel</small><kbd>W</kbd></button><button class="action-button" data-action="turn" data-turn="scan"><span class="action-icon">${icon('crosshair', 22)}</span><b>Scan</b><small>Search for cargo</small><kbd>E</kbd></button><button class="action-button" data-action="turn" data-turn="shield"><span class="action-icon">${icon('shield', 22)}</span><b>Recharge</b><small>Restore one shield</small><kbd>Q</kbd></button><button class="action-button fire-action" data-action="turn" data-turn="fire"><span class="action-icon">${icon('bolt', 22)}</span><b>Pulse fire</b><small>Clear the lane</small><kbd>SPACE</kbd></button></div></div>`, 'flight');
}
function renderHangar() {
  const upgrades = [
    ['hull','Reinforced hull','Raise max hull and patch the current ship.','+20 HULL',100,'shield'],
    ['engine','Ion drive','Add fuel capacity for longer crossings.','+2 FUEL',120,'fuel'],
    ['shield','Aegis cell','Increase shield capacity by one charge.','+1 SHIELD',90,'shield'],
    ['weapon','Pulse focus','Improve the ship’s pulse weapon.','+1 POWER',150,'bolt']
  ];
  return shell(`<div class="section-heading"><div><span class="eyebrow">MOTH · COURIER CLASS / MK. 01</span><h1>Welcome to the <em>hangar.</em></h1><p>Spend delivery credits on permanent upgrades. Choose a route whenever you’re ready.</p></div><button class="button button-quiet" data-action="board">Back to routes ${icon('arrow',16)}</button></div><div class="hangar-layout"><div class="ship-preview"><div class="ship-preview-glow"></div><div class="ship-preview-craft"><div class="ship-preview-core"></div><div class="ship-preview-wing"></div><div class="ship-preview-engine"></div></div><span class="preview-caption">VESSEL 07 · MOTH</span><div class="ship-specs"><span>CLASS <b>COURIER</b></span><span>DELIVERIES <b>${String(game.deliveries).padStart(2,'0')}</b></span><span>STREAK <b>${String(game.streak).padStart(2,'0')}</b></span></div></div><div class="upgrade-list">${upgrades.map(([id,title,desc,stat,cost,sym])=>`<article class="upgrade-card"><div class="upgrade-symbol">${icon(sym,24)}</div><div class="upgrade-copy"><span class="eyebrow">SHIP SYSTEM</span><h3>${title}</h3><p>${desc}</p></div><div class="upgrade-action"><span>${stat}</span><button class="button button-small ${game.credits < cost ? 'button-disabled' : 'button-secondary'}" data-action="upgrade" data-upgrade="${id}" ${game.credits < cost ? 'disabled' : ''}>${money(cost)}</button></div></article>`).join('')}</div></div><div class="hangar-footer"><span>${icon('star',17)} ${money(game.credits)} AVAILABLE</span><button class="button button-primary" data-action="board">Choose next contract ${icon('arrow',17)}</button></div>`, 'hangar');
}
function renderResult() {
  const m = mission();
  const delivered = game.lastOutcome === 'delivered';
  return shell(`<div class="result-wrap"><div class="result-art ${delivered ? 'success' : 'failure'}"><div class="result-ring ring-one"></div><div class="result-ring ring-two"></div><div class="result-icon">${delivered ? icon('box',38) : icon('shield',38)}</div><span>${delivered ? 'PARCEL RECEIVED' : 'SIGNAL LOST'}</span></div><div class="result-copy"><span class="eyebrow">FLIGHT RECORDER · ${m.sector}</span><h1>${delivered ? 'A delivery <em>made.</em>' : 'The stars can <em>wait.</em>'}</h1><p>${delivered ? `You brought ${m.cargo.toLowerCase()} home to the relay. Someone’s day just got a little easier.` : 'The hull gave out before the beacon. Your ship was recovered, but the contract remains open.'}</p><div class="result-stats"><div><span>CONTRACT</span><b>${m.title}</b></div><div><span>REWARD</span><b class="${delivered ? 'mint-text' : ''}">${delivered ? `+${money(m.reward + game.cargoFound * 25)}` : '0 CR'}</b></div><div><span>TURNS</span><b>${String(game.turn - 1).padStart(2,'0')}</b></div><div><span>CARGO SCANNED</span><b>${game.cargoFound}</b></div></div><div class="result-actions"><button class="button button-primary button-large" data-action="hangar">Visit ship hangar ${icon('arrow')}</button><button class="button button-quiet button-large" data-action="board">Choose another route</button></div></div></div>`, 'result');
}
function renderSettings() {
  return shell(`<div class="section-heading"><div><span class="eyebrow">FLIGHT RECORDER · PREFERENCES</span><h1>Flight <em>settings.</em></h1><p>Your campaign is stored on this device only.</p></div><button class="button button-quiet" data-action="back">Back ${icon('arrow',16)}</button></div><div class="settings-card"><div class="setting-row"><div><b>Sound effects</b><p>Play small signals when you take an action.</p></div><button class="toggle ${game.sound ? 'on' : ''}" role="switch" aria-checked="${game.sound}" aria-label="Toggle sound" data-action="toggle" data-setting="sound"><i></i></button></div><div class="setting-row"><div><b>Reduced motion</b><p>Turn off decorative movement in space.</p></div><button class="toggle ${game.reducedMotion ? 'on' : ''}" role="switch" aria-checked="${game.reducedMotion}" aria-label="Toggle reduced motion" data-action="toggle" data-setting="reducedMotion"><i></i></button></div><div class="setting-row"><div><b>Clear local flight data</b><p>Reset credits, ship upgrades, and delivery history.</p></div><button class="button button-danger button-small" data-action="reset">Reset campaign</button></div></div>`, 'settings');
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function render() {
  document.body.classList.toggle('reduce-motion', game.reducedMotion);
  const views = { home: renderHome, board: renderBoard, flight: renderFlight, hangar: renderHangar, result: renderResult, settings: renderSettings };
  root.innerHTML = (views[game.screen] || renderHome)();
  if (game.screen === 'flight') root.querySelector('[data-action="pause"]')?.focus({ preventScroll: true });
}
function startNew() {
  const pilot = root.querySelector('#pilot-name')?.value.trim().slice(0,18) || 'Rookie';
  setGame({ ...createGame(), pilot, screen: 'board' }, `Welcome aboard, ${pilot}. Pick a route.`);
}
function handleAction(target) {
  const button = target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'new-run') return startNew();
  if (action === 'continue') { const saved = loadGame(); if (saved) setGame(saved); return; }
  if (action === 'home') return setGame({ ...game, screen: 'home' });
  if (action === 'board') return setGame({ ...game, screen: 'board' });
  if (action === 'hangar') return setGame({ ...game, screen: 'hangar' });
  if (action === 'settings') { game.returnScreen = game.screen; return setGame({ ...game, screen: 'settings' }); }
  if (action === 'back') return setGame({ ...game, screen: game.returnScreen || 'home' });
  if (action === 'deploy') return setGame(beginMission(game, button.dataset.mission), 'Contract accepted. Watch your hull.');
  if (action === 'pause') { pauseDialog.showModal(); return; }
  if (action === 'upgrade') { const result = buyUpgrade(game, button.dataset.upgrade); return setGame(result.game, result.event === 'upgraded' ? 'Ship system upgraded.' : 'Not enough credits for that upgrade.'); }
  if (action === 'toggle') return setGame({ ...game, [button.dataset.setting]: !game[button.dataset.setting] });
  if (action === 'reset') { if (confirm('Reset this campaign and clear its local save?')) { localStorage.removeItem('clmt-starfall-courier-v1'); game = createGame(); render(); showToast('Flight recorder cleared.'); } return; }
  if (action === 'turn') {
    const result = takeTurn(game, button.dataset.turn);
    const messages = { scan:'Cargo ping detected.', move:'Engines engaged. The delivery beacon is closer.', shield:'Shield systems recharged.', fire:'Pulse fired. The lane is clear.', delivered:'Cargo delivered. Credits added to your flight account.', failed:'Mission ended. Return to the hangar and try another route.', 'no-fuel':'No fuel left. Try a different action.' };
    return setGame(result.game, messages[result.event]);
  }
}
root.addEventListener('click', (event) => handleAction(event.target));
pauseDialog.addEventListener('close', () => {
  if (pauseDialog.returnValue === 'quit') setGame({ ...game, screen: 'result', hull: Math.max(1, game.hull - 1), streak: 0, lastOutcome: 'abandoned' }, 'Mission abandoned. The flight recorder kept your progress.');
  else root.querySelector('[data-action="pause"]')?.focus();
});
document.addEventListener('keydown', (event) => {
  if (event.target.matches('input, textarea, select') || game.screen !== 'flight' || pauseDialog.open) return;
  const key = event.key.toLowerCase();
  const action = ({w:'move',arrowup:'move',a:'move',arrowleft:'move',s:'move',arrowdown:'move',d:'move',arrowright:'move',e:'scan',q:'shield',' ':'fire'}[key]);
  if (action) { event.preventDefault(); const button = root.querySelector(`[data-turn="${action}"]`); if (button) handleAction(button); }
});
render();
