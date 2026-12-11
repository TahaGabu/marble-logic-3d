import './style.css';
import { crazySDK } from './sdk/crazygames';
import { soundEngine } from './audio/soundEngine';
import { GameEngine } from './game/GameEngine';
import { LEVELS } from './game/levels';
import { MARBLE_SKINS, ARENA_THEMES } from './game/cosmetics';
import { PlayerSaveData } from './game/types';

const SAVE_KEY = 'marble_logic_3d_save_v1';

const defaultSave = (): PlayerSaveData => ({
  unlockedLevel: 1,
  currentLevel: 1,
  coins: 50,
  streak: 0,
  ownedSkins: ['neon-cyan'],
  equippedSkin: 'neon-cyan',
  ownedThemes: ['sky-citadel'],
  equippedTheme: 'sky-citadel',
  lastLoginDate: ''
});

function loadSave(): PlayerSaveData {
  const raw = crazySDK.loadData(SAVE_KEY);
  if (!raw) return defaultSave();
  try {
    return { ...defaultSave(), ...JSON.parse(raw) };
  } catch {
    return defaultSave();
  }
}

function persistSave(data: PlayerSaveData): void {
  crazySDK.saveData(SAVE_KEY, JSON.stringify(data));
}

// DOM refs
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const loadingScreen = $('loading-screen');
const loaderFill = $('loader-fill');
const hud = $('hud');
const actionBar = $('action-bar');
const tutorialHand = $('tutorial-hand');
const toastEl = $('toast');

const hudLevel = $('hud-level');
const hudShots = $('hud-shots');
const hudStreak = $('hud-streak');
const hudCoins = $('hud-coins');
const levelTitle = $('level-title');

const modalComplete = $('modal-complete');
const completeStars = $('complete-stars');
const completeSubtitle = $('complete-subtitle');
const completeCoins = $('complete-coins');
const completeStreak = $('complete-streak');
const btnDoubleCoins = $<HTMLButtonElement>('btn-double-coins');
const btnNextLevel = $<HTMLButtonElement>('btn-next-level');

const modalFail = $('modal-fail');
const btnExtraShots = $<HTMLButtonElement>('btn-extra-shots');
const btnRetry = $<HTMLButtonElement>('btn-retry');

const modalShop = $('modal-shop');
const shopCoins = $('shop-coins');
const skinsGrid = $('skins-grid');
const themesGrid = $('themes-grid');

const modalLevels = $('modal-levels');
const levelsGrid = $('levels-grid');

const btnMute = $<HTMLButtonElement>('btn-mute');
const btnReset = $<HTMLButtonElement>('btn-reset');
const btnHint = $<HTMLButtonElement>('btn-hint');
const btnUndo = $<HTMLButtonElement>('btn-undo');
const btnSkip = $<HTMLButtonElement>('btn-skip');

let save: PlayerSaveData;
let engine: GameEngine;
let currentLevelIndex = 0;
let levelFailCount = 0;
let lastEarnedCoins = 0;
let doubledThisWin = false;
let toastTimer: number | undefined;

function showToast(msg: string): void {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.add('hidden'), 2600);
}

function refreshMuteIcon(): void {
  btnMute.textContent = soundEngine.isMuted() ? '🔇' : '🔊';
}

function updateHud(): void {
  const lvl = LEVELS[currentLevelIndex];
  hudLevel.textContent = String(lvl.id);
  levelTitle.textContent = lvl.name;
  hudCoins.textContent = String(save.coins);
  hudStreak.textContent = String(save.streak);
  shopCoins.textContent = String(save.coins);
}

function getEquippedSkin() {
  return MARBLE_SKINS.find(s => s.id === save.equippedSkin) ?? MARBLE_SKINS[0];
}

function getEquippedTheme() {
  return ARENA_THEMES.find(t => t.id === save.equippedTheme) ?? ARENA_THEMES[0];
}

function startLevel(index: number): void {
  currentLevelIndex = Math.max(0, Math.min(index, LEVELS.length - 1));
  save.currentLevel = LEVELS[currentLevelIndex].id;
  persistSave(save);

  modalComplete.classList.add('hidden');
  modalFail.classList.add('hidden');
  modalShop.classList.add('hidden');
  modalLevels.classList.add('hidden');

  if (levelFailCount >= 2) {
    btnSkip.classList.remove('hidden');
  } else {
    btnSkip.classList.add('hidden');
  }

  engine.setPaused(false);
  engine.loadLevel(LEVELS[currentLevelIndex]);
  updateHud();
  crazySDK.gameplayStart();

  if (currentLevelIndex === 0) {
    tutorialHand.classList.remove('hidden');
  } else {
    tutorialHand.classList.add('hidden');
  }
}

function renderShop(): void {
  shopCoins.textContent = String(save.coins);

  skinsGrid.innerHTML = '';
  MARBLE_SKINS.forEach(skin => {
    const owned = save.ownedSkins.includes(skin.id);
    const equipped = save.equippedSkin === skin.id;
    const card = document.createElement('div');
    card.className = `shop-item ${equipped ? 'equipped' : ''}`;
    card.innerHTML = `
      <div class="shop-swatch" style="background: ${skin.swatchCss}"></div>
      <div class="shop-item-name">${skin.name}</div>
      <div class="shop-item-price">${equipped ? 'EQUIPPED' : owned ? 'EQUIP' : `${skin.price} Coins`}</div>
    `;
    card.onclick = () => {
      if (owned) {
        save.equippedSkin = skin.id;
      } else if (save.coins >= skin.price) {
        save.coins -= skin.price;
        save.ownedSkins.push(skin.id);
        save.equippedSkin = skin.id;
        showToast(`Unlocked ${skin.name}!`);
      } else {
        showToast('Not enough coins yet!');
        return;
      }
      persistSave(save);
      engine.applyCosmetics(getEquippedSkin(), getEquippedTheme());
      updateHud();
      renderShop();
    };
    skinsGrid.appendChild(card);
  });

  themesGrid.innerHTML = '';
  ARENA_THEMES.forEach(theme => {
    const owned = save.ownedThemes.includes(theme.id);
    const equipped = save.equippedTheme === theme.id;
    const card = document.createElement('div');
    card.className = `shop-item ${equipped ? 'equipped' : ''}`;
    card.innerHTML = `
      <div class="shop-swatch" style="background: ${theme.swatchCss}"></div>
      <div class="shop-item-name">${theme.name}</div>
      <div class="shop-item-price">${equipped ? 'EQUIPPED' : owned ? 'EQUIP' : `${theme.price} Coins`}</div>
    `;
    card.onclick = () => {
      if (owned) {
        save.equippedTheme = theme.id;
      } else if (save.coins >= theme.price) {
        save.coins -= theme.price;
        save.ownedThemes.push(theme.id);
        save.equippedTheme = theme.id;
        showToast(`Unlocked ${theme.name}!`);
      } else {
        showToast('Not enough coins yet!');
        return;
      }
      persistSave(save);
      engine.applyCosmetics(getEquippedSkin(), getEquippedTheme());
      updateHud();
      renderShop();
    };
    themesGrid.appendChild(card);
  });
}

function renderLevels(): void {
  levelsGrid.innerHTML = '';
  LEVELS.forEach((lvl, idx) => {
    const unlocked = lvl.id <= save.unlockedLevel;
    const tile = document.createElement('div');
    tile.className = `level-tile ${unlocked ? '' : 'locked'} ${idx === currentLevelIndex ? 'current' : ''}`;
    tile.innerHTML = `${lvl.id}<small>${unlocked ? lvl.name.split(' ')[0] : '🔒'}</small>`;
    if (unlocked) {
      tile.onclick = () => {
        levelFailCount = 0;
        startLevel(idx);
      };
    }
    levelsGrid.appendChild(tile);
  });
}

function checkDailyLogin(): void {
  const today = new Date().toISOString().slice(0, 10);
  if (save.lastLoginDate !== today) {
    save.lastLoginDate = today;
    save.coins += 35;
    persistSave(save);
    showToast('🎁 Daily Login Bonus: +35 Coins!');
  }
}

async function bootstrap(): Promise<void> {
  loaderFill.style.width = '40%';
  await crazySDK.init(platformMuted => {
    soundEngine.setMute('platform', platformMuted);
    refreshMuteIcon();
  });
  crazySDK.loadingStart();
  loaderFill.style.width = '75%';

  save = loadSave();
  currentLevelIndex = Math.max(0, Math.min(save.currentLevel - 1, LEVELS.length - 1));

  const canvas = $<HTMLCanvasElement>('game-canvas');
  engine = new GameEngine(canvas, {
    onShotsChanged: shots => {
      hudShots.textContent = String(shots);
    },
    onFirstInteract: () => {
      tutorialHand.classList.add('hidden');
    },
    onLevelComplete: (shotsUsed, parShots) => {
      crazySDK.gameplayStop();
      // happytime is a rare celebration: only on every 5th level milestone
      if (LEVELS[currentLevelIndex].id % 5 === 0) crazySDK.happytime();
      levelFailCount = 0;
      doubledThisWin = false;
      btnDoubleCoins.disabled = false;
      btnDoubleCoins.classList.remove('hidden');

      save.streak += 1;
      const stars = shotsUsed <= parShots ? 3 : shotsUsed <= parShots + 1 ? 2 : 1;
      const baseCoins = 30 + stars * 15 + Math.min(save.streak * 5, 40);
      lastEarnedCoins = baseCoins;
      save.coins += baseCoins;

      if (currentLevelIndex + 2 > save.unlockedLevel) {
        save.unlockedLevel = Math.min(LEVELS.length, currentLevelIndex + 2);
      }
      persistSave(save);
      updateHud();

      completeStars.textContent = '⭐'.repeat(stars);
      completeSubtitle.textContent =
        stars === 3 ? 'Flawless physics mastery!' : stars === 2 ? 'Great bank shot!' : 'Level cleared!';
      completeCoins.textContent = String(baseCoins);
      completeStreak.textContent = `🔥 Win Streak ×${save.streak}`;
      modalComplete.classList.remove('hidden');
    },
    onOutOfShots: () => {
      crazySDK.gameplayStop();
      levelFailCount += 1;
      save.streak = 0;
      persistSave(save);
      updateHud();
      modalFail.classList.remove('hidden');
    }
  });

  engine.applyCosmetics(getEquippedSkin(), getEquippedTheme());

  // Wire UI Buttons
  btnMute.onclick = () => {
    soundEngine.toggleMute();
    refreshMuteIcon();
  };

  btnReset.onclick = () => startLevel(currentLevelIndex);

  $('btn-shop').onclick = () => {
    crazySDK.gameplayStop();
    engine.setPaused(true);
    renderShop();
    modalShop.classList.remove('hidden');
  };

  $('btn-close-shop').onclick = () => {
    modalShop.classList.add('hidden');
    engine.setPaused(false);
    crazySDK.gameplayStart();
  };

  $('btn-levels').onclick = () => {
    crazySDK.gameplayStop();
    engine.setPaused(true);
    renderLevels();
    modalLevels.classList.remove('hidden');
  };

  $('btn-close-levels').onclick = () => {
    modalLevels.classList.add('hidden');
    engine.setPaused(false);
    crazySDK.gameplayStart();
  };

  // Rewarded Ad: Hint
  btnHint.onclick = () => {
    crazySDK.requestRewardedAd({
      onMute: m => soundEngine.setMute('ad', m),
      onReward: () => {
        engine.showHint();
        showToast('💡 Optimal aim trajectory unlocked!');
      },
      onComplete: () => crazySDK.gameplayStart()
    });
  };

  // Rewarded Ad: Undo +2 Shots
  btnUndo.onclick = () => {
    crazySDK.requestRewardedAd({
      onMute: m => soundEngine.setMute('ad', m),
      onReward: () => {
        engine.undoWithExtraShots(2);
        showToast('↩ Rewound + 2 Extra Shots!');
      },
      onComplete: () => crazySDK.gameplayStart()
    });
  };

  // Rewarded Ad: Skip Difficult Level
  btnSkip.onclick = () => {
    crazySDK.requestRewardedAd({
      onMute: m => soundEngine.setMute('ad', m),
      onReward: () => {
        levelFailCount = 0;
        const nextIdx = (currentLevelIndex + 1) % LEVELS.length;
        save.unlockedLevel = Math.max(save.unlockedLevel, nextIdx + 1);
        persistSave(save);
        startLevel(nextIdx);
        showToast('⏭ Level skipped!');
      },
      onComplete: () => crazySDK.gameplayStart()
    });
  };

  // Rewarded Ad: 2x Coins on Level Complete
  btnDoubleCoins.onclick = () => {
    if (doubledThisWin) return;
    crazySDK.requestRewardedAd({
      onMute: m => soundEngine.setMute('ad', m),
      onReward: () => {
        doubledThisWin = true;
        save.coins += lastEarnedCoins;
        persistSave(save);
        updateHud();
        completeCoins.textContent = String(lastEarnedCoins * 2);
        btnDoubleCoins.classList.add('hidden');
        showToast(`🪙 Doubled to +${lastEarnedCoins * 2} Coins!`);
      }
    });
  };

  // Midgame Ad on Next Level Click
  btnNextLevel.onclick = () => {
    const nextIdx = (currentLevelIndex + 1) % LEVELS.length;
    crazySDK.requestMidgameAd({
      onMute: m => soundEngine.setMute('ad', m),
      onComplete: () => startLevel(nextIdx)
    });
  };

  // Fail Modal Actions
  btnExtraShots.onclick = () => {
    crazySDK.requestRewardedAd({
      onMute: m => soundEngine.setMute('ad', m),
      onReward: () => {
        modalFail.classList.add('hidden');
        engine.grantExtraShots(3);
        showToast('+3 Extra Shots granted!');
      },
      onComplete: () => crazySDK.gameplayStart()
    });
  };

  btnRetry.onclick = () => startLevel(currentLevelIndex);

  // Keyboard shortcuts (safe: R for reset, M for mute)
  window.addEventListener('keydown', e => {
    if (e.code === 'KeyR') startLevel(currentLevelIndex);
    if (e.code === 'KeyM') btnMute.click();
  });

  // Mute while the tab is hidden or the window loses focus (CrazyGames QA requirement).
  // Gameplay start/stop is intentionally NOT tied to focus: the platform handles that itself.
  document.addEventListener('visibilitychange', () => {
    soundEngine.setMute('focus', document.hidden);
  });
  window.addEventListener('blur', () => soundEngine.setMute('focus', true));
  window.addEventListener('focus', () => soundEngine.setMute('focus', document.hidden));

  // Finish loading -> Direct-to-Gameplay Entry!
  loaderFill.style.width = '100%';
  crazySDK.loadingStop();
  loadingScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  actionBar.classList.remove('hidden');

  checkDailyLogin();
  refreshMuteIcon();
  startLevel(currentLevelIndex);
}

bootstrap();
