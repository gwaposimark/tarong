import { useEffect, useRef, useState } from "react";
import { GameEngine } from "./GameEngine";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<GameEngine | null>(null);

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [showLogin, setShowLogin] = useState(false);
  const [showCheats, setShowCheats] = useState(false);
  const [cheats, setCheats] = useState({ oneHit: false, unlimitedMoney: false, godMode: false });

  const [hud, setHud] = useState({
    score: 0, gold: 0, hp: 100, maxHp: 100, baseHp: 200, maxBaseHp: 200,
    weapon: "STANDARD CANNON", bombs: 2, level: 1, progressPct: 0,
    waveEnemiesKilled: 0, waveEnemiesTotal: 12,
    isAutoFire: false, isDefendMode: false,
    bossInfo: { name: "", hp: 0, maxHp: 0, show: false },
    upgrades: {
      squad: { level: 0, cost: 150, max: 5 }, titanic: { level: 0, cost: 450, max: 1 },
      monster: { level: 0, cost: 500, max: 5 }, bigLaser: { level: 0, cost: 600, max: 1 },
      corn: { level: 0, cost: 300, max: 4 }, pepper: { level: 0, cost: 400, max: 3 },
      mushroom: { level: 0, cost: 350, max: 4 }, onion: { level: 0, cost: 280, max: 5 },
      garlic: { level: 0, cost: 700, max: 10 },
      avocado: { level: 0, cost: 800, max: 10 }, pumpkin: { level: 0, cost: 550, max: 10 },
      bulletSpread: { level: 1, cost: 200, max: 10 }, speed: { level: 1, cost: 100, max: 5 },
      hp: { level: 1, cost: 120, max: 5 }, fireRate: { level: 1, cost: 150, max: 5 },
      bulletDamage: { level: 1, cost: 250, max: 5 }, baseArmor: { level: 1, cost: 180, max: 5 },
      bombs: { level: 1, cost: 80, max: 5 },
    },
  });

  const [modals, setModals] = useState({ story: true, shop: false, howToPlay: false, gameOver: false, victory: false });
  const [levelUpShow, setLevelUpShow] = useState(false);

  useEffect(() => {
    if (!canvasRef.current || !isLoggedIn) return;
    const game = new GameEngine(
      canvasRef.current,
      {
        onHUDUpdate: (data: any) => setHud(data),
        onLevelUp: () => { setLevelUpShow(true); setTimeout(() => setLevelUpShow(false), 2500); },
        onGameOver: () => setModals((p) => ({ ...p, gameOver: true })),
        onVictory: () => setModals((p) => ({ ...p, victory: true })),
      },
      cheats
    );
    gameRef.current = game;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "KeyA") game.toggleAutoFire();
      if (e.code === "KeyH") {
        setModals((p) => { const s = !p.story; game.isStoryOpen = s; return { ...p, story: s, shop: false, howToPlay: false }; });
        game.isShopOpen = false;
      }
      if (e.code === "KeyB") {
        setModals((p) => { const s = !p.shop; game.isShopOpen = s; return { ...p, shop: s, story: false, howToPlay: false }; });
        game.isStoryOpen = false;
      }
      if (e.code === "KeyD") game.setDefendMode(true);
      if (e.code === "KeyF") game.setDefendMode(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => { window.removeEventListener("keydown", handleKeyDown); game.cleanup(); };
  }, [isLoggedIn]);

  const closeStory = () => { if (gameRef.current) gameRef.current.isStoryOpen = false; setModals((p) => ({ ...p, story: false })); };
  const toggleShop = () => {
    setModals((p) => { const s = !p.shop; if (gameRef.current) gameRef.current.isShopOpen = s; return { ...p, shop: s, story: false, howToPlay: false }; });
    if (gameRef.current && gameRef.current.isStoryOpen) gameRef.current.isStoryOpen = false;
  };
  const closeHowToPlay = () => { if (gameRef.current) gameRef.current.isStoryOpen = false; setModals((p) => ({ ...p, howToPlay: false })); };
  const buyUpgrade = (k: string) => { if (gameRef.current) gameRef.current.buyUpgrade(k); };
  const restartGame = () => window.location.reload();

  const handleLogin = (e: React.FormEvent) => { e.preventDefault(); if (username.trim()) { setIsLoggedIn(true); setShowLogin(false); setShowCheats(false); } };
  const handleLogout = () => { setIsLoggedIn(false); setUsername(""); if (gameRef.current) { gameRef.current.cleanup(); gameRef.current = null; } };

  /* ─── HOME SCREEN ─── */
  if (!isLoggedIn) {
    return (
      <div className="bg-[#0d1117] text-white font-sans min-h-screen flex flex-col items-center justify-center overflow-hidden">
        <div className="text-center">
          <div className="text-6xl mb-4">🥦🥕🍅</div>
          <h1 className="text-5xl font-black text-[#4caf50] mb-2 drop-shadow-[0_0_20px_rgba(76,175,80,0.5)]">ELESTERIO GAMES VS UNHEALTHY FOODS</h1>
          <p className="text-sm text-[#888] mb-1">by Elesterio</p>
          <p className="text-xl text-[#aaa] mb-8">Defend the Health Clinic from the Sugar Syndicate!</p>

          {!showLogin && !showCheats && (
            <div className="space-y-3">
              <button className="px-8 py-4 bg-[#4caf50] text-white border-none rounded-lg cursor-pointer font-bold text-lg hover:bg-[#388e3c] shadow-[0_0_20px_rgba(76,175,80,0.4)]" onClick={() => setShowLogin(true)}>🎮 LOGIN TO PLAY</button>
              <button className="block mx-auto px-6 py-3 bg-[#9333ea] text-white border-none rounded-lg cursor-pointer font-bold text-base hover:bg-[#7c22bd] shadow-[0_0_20px_rgba(147,51,234,0.4)]" onClick={() => setShowCheats(true)}>🔓 CHEATS & MODS</button>
              <div className="text-sm text-[#888] mt-4">
                <p>🎯 Survive 10 waves of junk food attacks</p>
                <p>💰 Upgrade your veggie army</p>
                <p>🛡️ Defend your base clinic</p>
              </div>
            </div>
          )}

          {showLogin && (
            <form onSubmit={handleLogin} className="bg-[#161b22] border-2 border-[#4caf50] rounded-2xl p-6 shadow-[0_0_30px_rgba(76,175,80,0.3)] max-w-md">
              <h2 className="text-2xl font-bold text-[#4caf50] mb-4">🔐 LOGIN</h2>
              <div className="mb-4">
                <label className="block text-sm text-[#aaa] mb-2 text-left">Enter Your Commander Name:</label>
                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g., VeggieWarrior" className="w-full px-4 py-3 bg-[#0d1117] border-2 border-[#4caf50] rounded-lg text-white focus:outline-none focus:border-[#81c784]" autoFocus required />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 px-6 py-3 bg-[#4caf50] text-white border-none rounded-lg cursor-pointer font-bold hover:bg-[#388e3c]">LOGIN 🚀</button>
                <button type="button" className="px-6 py-3 bg-[#da3633] text-white border-none rounded-lg cursor-pointer font-bold hover:bg-[#b52a28]" onClick={() => setShowLogin(false)}>CANCEL</button>
              </div>
            </form>
          )}

          {showCheats && (
            <div className="bg-[#161b22] border-2 border-[#9333ea] rounded-2xl p-6 shadow-[0_0_30px_rgba(147,51,234,0.3)] max-w-md">
              <h2 className="text-2xl font-bold text-[#9333ea] mb-4">🔓 CHEAT MENU</h2>
              <p className="text-sm text-[#aaa] mb-4">Enable cheats for easier gameplay!</p>
              <div className="space-y-3 mb-6">
                <label className="flex items-center gap-3 bg-[#21262d] p-3 rounded-lg cursor-pointer hover:bg-[#30363d]">
                  <input type="checkbox" checked={cheats.oneHit} onChange={(e) => setCheats({ ...cheats, oneHit: e.target.checked })} className="w-5 h-5 cursor-pointer" />
                  <div className="text-left"><div className="font-bold text-white">⚡ ONE HIT KILL</div><div className="text-xs text-[#888]">All enemies die in one shot</div></div>
                </label>
                <label className="flex items-center gap-3 bg-[#21262d] p-3 rounded-lg cursor-pointer hover:bg-[#30363d]">
                  <input type="checkbox" checked={cheats.unlimitedMoney} onChange={(e) => setCheats({ ...cheats, unlimitedMoney: e.target.checked })} className="w-5 h-5 cursor-pointer" />
                  <div className="text-left"><div className="font-bold text-[#ffd700]">💰 UNLIMITED GOLD</div><div className="text-xs text-[#888]">Infinite money for upgrades</div></div>
                </label>
                <label className="flex items-center gap-3 bg-[#21262d] p-3 rounded-lg cursor-pointer hover:bg-[#30363d]">
                  <input type="checkbox" checked={cheats.godMode} onChange={(e) => setCheats({ ...cheats, godMode: e.target.checked })} className="w-5 h-5 cursor-pointer" />
                  <div className="text-left"><div className="font-bold text-[#00e5ff]">🛡️ GOD MODE</div><div className="text-xs text-[#888]">Invincible - no damage taken</div></div>
                </label>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 px-6 py-3 bg-[#4caf50] text-white border-none rounded-lg cursor-pointer font-bold hover:bg-[#388e3c]" onClick={() => setShowLogin(true)}>LOGIN & PLAY 🚀</button>
                <button className="px-6 py-3 bg-[#da3633] text-white border-none rounded-lg cursor-pointer font-bold hover:bg-[#b52a28]" onClick={() => setShowCheats(false)}>BACK</button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ─── GAME SCREEN ─── */
  return (
    <div className="bg-[#0d1117] text-white font-sans min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* HUD BAR */}
      <div className="flex gap-2 text-sm mb-2 bg-white/5 py-2 px-3 rounded-xl border border-white/15 shadow-[0_0_20px_rgba(76,175,80,0.25)] items-center flex-wrap justify-center max-w-5xl">
        <div className="text-[#4caf50] font-black text-xs tracking-wider border-r border-white/20 pr-2">🎮 ELESTERIO GAMES</div>
        <div>Score: <span className="text-[#00e5ff] font-bold">{hud.score}</span></div>
        <div>Gold: <span className="text-[#ffd700] font-bold">🪙 {hud.gold}</span></div>
        <div>Veggie HP: <span className="text-[#4caf50] font-bold">{hud.hp} / {hud.maxHp}</span></div>
        <div>Base HP: <span className="text-[#00e5ff] font-bold">{hud.baseHp} / {hud.maxBaseHp}</span></div>
        <div>Weapon: <span className="text-[#d500f9] font-bold">{hud.weapon}</span></div>
        <div>Squad Mode: <span className={hud.isDefendMode ? "text-[#00e5ff] font-bold" : "text-[#ffea00] font-bold"}>{hud.isDefendMode ? "DEFENDING BASE 🛡️" : "FREE PATROL ⚔️"}</span></div>
        <div>
          <button className={`${hud.isAutoFire ? "bg-[#4caf50]" : "bg-[#ff9100]"} text-black border-none px-2 py-1 font-bold text-xs rounded-md cursor-pointer shadow-[0_0_10px_rgba(255,145,0,0.4)] hover:bg-white`} onClick={() => gameRef.current?.toggleAutoFire()}>
            ⚡ AUTO FIRE: <span className={hud.isAutoFire ? "text-black" : "text-[#ff1744]"}>{hud.isAutoFire ? "ON [A]" : "OFF [A]"}</span>
          </button>
        </div>
        <div>
          <button className="bg-[#ffd700] text-black border-none px-2 py-1 font-bold text-xs rounded-md cursor-pointer shadow-[0_0_10px_rgba(255,215,0,0.4)] hover:bg-white" onClick={() => { setModals((p) => ({ ...p, story: true, shop: false, howToPlay: false })); if (gameRef.current) { gameRef.current.isStoryOpen = true; gameRef.current.isShopOpen = false; } }}>📖 STORY [H]</button>
        </div>
        <div>
          <button className="bg-[#4caf50] text-white border-none px-2 py-1 font-bold text-xs rounded-md cursor-pointer shadow-[0_0_10px_rgba(76,175,80,0.4)] hover:bg-white hover:text-black" onClick={() => { setModals((p) => ({ ...p, howToPlay: true, story: false, shop: false })); if (gameRef.current) { gameRef.current.isStoryOpen = true; gameRef.current.isShopOpen = false; } }}>❓ HOW TO PLAY</button>
        </div>
        <div><button className="bg-[#ffd700] text-black border-none px-2 py-1 font-bold text-xs rounded-md cursor-pointer shadow-[0_0_10px_rgba(255,215,0,0.4)] hover:bg-white" onClick={toggleShop}>🛒 SHOP [B]</button></div>
        <div><button className="bg-[#00e5ff] text-black border-none px-2 py-1 font-bold text-xs rounded-md cursor-pointer shadow-[0_0_10px_rgba(0,229,255,0.4)] hover:bg-white" onClick={() => gameRef.current?.toggleDefendMode()}>🛡️ DEFEND BASE [D/F]</button></div>
        <div>Wave: <span className="text-[#ffea00] font-bold">{hud.level} / 10</span></div>
        <div>Enemies: <span className="text-[#ff1744] font-bold">{hud.waveEnemiesKilled || 0} / {hud.waveEnemiesTotal || 0}</span></div>
        <div>Difficulty: <span className={`font-bold ${hud.level <= 3 ? "text-[#4caf50]" : hud.level <= 6 ? "text-[#ffea00]" : hud.level <= 8 ? "text-[#ff9100]" : "text-[#ff1744]"}`}>
          {hud.level <= 3 ? "⭐ EASY" : hud.level <= 6 ? "⭐⭐ MEDIUM" : hud.level <= 8 ? "⭐⭐⭐ HARD" : "💀 EXTREME"}
        </span></div>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-[#4caf50] font-bold text-xs">👤 {username}</span>
          {(cheats.oneHit || cheats.unlimitedMoney || cheats.godMode) && <span className="text-[#9333ea] font-bold text-xs bg-[#9333ea]/20 px-2 py-0.5 rounded">🔓 CHEATS ON</span>}
          <button className="bg-[#da3633] text-white border-none px-2 py-1 font-bold text-xs rounded-md cursor-pointer shadow-[0_0_10px_rgba(218,54,51,0.4)] hover:bg-[#b52a28]" onClick={handleLogout}>🚪 LOGOUT</button>
        </div>
      </div>

      {/* GAME CANVAS + OVERLAYS */}
      <div className="relative">
        {/* Level Up Banner */}
        {levelUpShow && (
          <div className="absolute top-[35%] left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0f172a]/95 border-4 border-[#ffd700] rounded-2xl p-6 shadow-[0_0_40px_rgba(255,215,0,0.8)] text-center z-50 animate-bounce">
            <div className="text-3xl font-black text-[#ffd700] drop-shadow-[0_0_10px_rgba(255,215,0,0.8)] tracking-widest">⚡ WAVE COMPLETED! ⚡</div>
            <div className="text-base text-[#00e5ff] mt-2 font-bold">Level Up Bonus: +300 Gold | Base & Veggie Repaired!</div>
          </div>
        )}

        {/* Boss HP Bar */}
        {hud.bossInfo.show && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-[450px] bg-[#0f172a]/85 border-2 border-[#ff1744] rounded-xl p-3 shadow-[0_0_20px_rgba(255,23,68,0.6)] text-center z-40">
            <div className="font-bold text-sm text-[#ff1744] mb-1 uppercase tracking-wider">{hud.bossInfo.name}</div>
            <div className="w-full h-5 bg-[#222] rounded-md overflow-hidden border border-[#ff1744] relative">
              <div className="h-full bg-gradient-to-r from-[#ff1744] to-[#ff9100] transition-all duration-100 ease-linear" style={{ width: `${Math.max(0, (hud.bossInfo.hp / hud.bossInfo.maxHp) * 100)}%` }}></div>
              <div className="absolute inset-0 flex items-center justify-center text-white font-bold text-xs drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                {Math.ceil(hud.bossInfo.hp)} / {hud.bossInfo.maxHp} HP
              </div>
            </div>
          </div>
        )}

        {/* Objective */}
        <div className="absolute top-4 left-4 bg-[#0f172a]/90 border-l-4 border-[#00e5ff] p-3 rounded-r-lg shadow-[0_0_15px_rgba(0,229,255,0.2)] z-40 pointer-events-none text-left">
          <div className="text-[#00e5ff] text-xs font-black tracking-widest mb-1">🎯 OBJECTIVE</div>
          <div className="text-white text-sm font-bold">Defend the Clinic: Wave {hud.level} / 10</div>
        </div>

        {/* CANVAS */}
        <canvas ref={canvasRef} width="1200" height="700" className="bg-[#1a1e24] border-[3px] border-[#4caf50] rounded-xl shadow-[0_0_30px_rgba(76,175,80,0.3)] cursor-crosshair w-full max-w-[1200px]" />

        {/* STORY MODAL */}
        {modals.story && (
          <div className="absolute top-0 left-0 w-full h-full bg-black/90 flex flex-col items-center justify-center z-50">
            <div className="bg-[#161b22] border-2 border-[#ffd700] rounded-2xl p-6 w-[580px] max-h-[90vh] overflow-y-auto shadow-[0_0_35px_rgba(255,215,0,0.35)] text-center">
              <h2 className="text-[#ffea00] text-xl font-bold mb-3">📜 MISSION BRIEFING: MONSTER SQUAD CHARGE</h2>
              <p className="text-[#c9d1d9] text-sm leading-relaxed mb-3 text-left">The evil <strong className="text-white">Sugar Syndicate</strong> is attacking in full force! Unlock the <strong className="text-[#ff0055]">Big Laser Cannon</strong>, build up a squad of up to <strong className="text-white">5 Heavy Monster Veggies</strong>, <strong className="text-white">5 AI Squad Veggies</strong>, and the <strong className="text-[#e040fb]">Titanic Veggie</strong> to decimate the enemy army and survive all 10 waves!</p>
              <div className="bg-[#21262d] border-l-4 border-[#00e5ff] p-3 my-3 rounded-sm text-left text-sm">
                <strong className="text-[#00e5ff]">🛡️ PERMANENT FIRE LASER POWER:</strong><br />
                <span className="text-[#c9d1d9]">• <strong className="text-white">Dual Weapon Mastery:</strong> Buying the Laser keeps your bullets firing permanently alongside the giant laser beam!<br />• <strong className="text-white">Free Gold & Repairs:</strong> Earn bonus Gold and HP repairs on every level up!<br />• <strong className="text-white">Boss Battles:</strong> Fight tough boss enemies every wave!</span>
              </div>
              <button className="mt-3 px-6 py-2.5 bg-[#238636] text-white border-none rounded-lg cursor-pointer font-bold text-base hover:bg-[#2ea043]" onClick={closeStory}>START DEFENDING BASE 🚀</button>
            </div>
          </div>
        )}

        {/* HOW TO PLAY MODAL */}
        {modals.howToPlay && (
          <div className="absolute top-0 left-0 w-full h-full bg-black/90 flex flex-col items-center justify-center z-50">
            <div className="bg-[#161b22] border-2 border-[#4caf50] rounded-2xl p-6 w-[580px] max-h-[90vh] overflow-y-auto shadow-[0_0_35px_rgba(76,175,80,0.35)] text-center">
              <h2 className="text-[#4caf50] text-2xl font-bold mb-4">❓ HOW TO PLAY</h2>
              <div className="text-left space-y-4 text-sm text-[#c9d1d9]">
                <div className="bg-[#21262d] p-3 rounded-lg border-l-4 border-[#ffea00]">
                  <strong className="text-[#ffea00] text-base">🎯 Objective</strong>
                  <p className="mt-1">Survive 10 waves of attacking junk food to defend your Base Clinic. Kill all enemies in each wave to advance. Don't let your Veggie HP or Base HP reach 0!</p>
                </div>
                <div className="bg-[#21262d] p-3 rounded-lg border-l-4 border-[#00e5ff]">
                  <strong className="text-[#00e5ff] text-base">🎮 Controls</strong>
                  <ul className="mt-1 list-disc pl-5 space-y-1">
                    <li><strong className="text-white">Mouse:</strong> Move your veggie and aim.</li>
                    <li><strong className="text-white">Left-Click / 'A':</strong> Shoot carrots / Toggle Auto-Fire.</li>
                    <li><strong className="text-white">'D' / 'F':</strong> Toggle AI Squad Defend Base (D) or Free Patrol (F).</li>
                    <li><strong className="text-white">'B':</strong> Open the Upgrade Shop.</li>
                  </ul>
                </div>
                <div className="bg-[#21262d] p-3 rounded-lg border-l-4 border-[#ff1744]">
                  <strong className="text-[#ff1744] text-base">💰 Economy & Upgrades</strong>
                  <p className="mt-1">Defeat enemies to earn <strong className="text-[#ffd700]">Gold 🪙</strong>. Open the shop <strong className="text-white">[B]</strong> to recruit allies, upgrade your spread, and unlock the Big Laser!</p>
                </div>
              </div>
              <button className="mt-5 px-6 py-2.5 bg-[#4caf50] text-white border-none rounded-lg cursor-pointer font-bold text-base hover:bg-[#388e3c]" onClick={closeHowToPlay}>GOT IT 👍</button>
            </div>
          </div>
        )}

        {/* SHOP MODAL */}
        {modals.shop && (
          <div className="absolute top-0 left-0 w-full h-full bg-black/90 flex flex-col items-center justify-center z-50">
            <div className="bg-[#161b22] border-2 border-[#ffd700] rounded-2xl p-6 w-[580px] max-h-[90vh] overflow-y-auto shadow-[0_0_35px_rgba(255,215,0,0.35)] text-center">
              <h2 className="text-[#ffd700] text-xl font-bold mb-2">🛠️ VEGGIE UPGRADE SHOP</h2>
              <p className="mb-4 text-[#aaa] text-sm">Spend Gold (🪙) earned from destroying junk foods!</p>

              {/* Monster */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg border-2 border-[#ff1744]">
                <div className="text-left"><strong className="text-[#ff1744]">👹 Recruit Monster Veggie (Up to {hud.upgrades.monster.max})</strong><div className="text-xs text-[#8b949e]">Deployed: {hud.upgrades.monster.level} / {hud.upgrades.monster.max} | High-damage explosive monster veggies!</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("monster")} disabled={hud.gold < hud.upgrades.monster.cost || hud.upgrades.monster.level >= hud.upgrades.monster.max}>{hud.upgrades.monster.level >= hud.upgrades.monster.max ? "MAX" : `Recruit (🪙 ${hud.upgrades.monster.cost})`}</button>
              </div>
              {/* Big Laser */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg border-2 border-[#ff0055]">
                <div className="text-left"><strong className="text-[#ff0055]">🔴 Big Laser + Permanent Fire Bullets</strong><div className="text-xs text-[#8b949e]">{hud.upgrades.bigLaser.level > 0 ? "UNLOCKED (PERMANENT DUAL LASER)" : "Fires giant beam AND permanent fiery plasma bullets!"}</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("bigLaser")} disabled={hud.gold < hud.upgrades.bigLaser.cost || hud.upgrades.bigLaser.level > 0}>{hud.upgrades.bigLaser.level > 0 ? "UNLOCKED" : `Unlock (🪙 ${hud.upgrades.bigLaser.cost})`}</button>
              </div>
              {/* Bullet Spread */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg border border-[#ffea00]">
                <div className="text-left"><strong className="text-[#ffea00]">💥 Bullet Spread (1 to {hud.upgrades.bulletSpread.max} Bullets)</strong><div className="text-xs text-[#8b949e]">Spread: {hud.upgrades.bulletSpread.level} / {hud.upgrades.bulletSpread.max} Bullets</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("bulletSpread")} disabled={hud.gold < hud.upgrades.bulletSpread.cost || hud.upgrades.bulletSpread.level >= hud.upgrades.bulletSpread.max}>{hud.upgrades.bulletSpread.level >= hud.upgrades.bulletSpread.max ? "MAX" : `Upgrade (🪙 ${hud.upgrades.bulletSpread.cost})`}</button>
              </div>
              {/* Titanic */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg border border-[#e040fb]">
                <div className="text-left"><strong className="text-[#e040fb]">⚓ Recruit Titanic Veggie (Up to {hud.upgrades.titanic.max})</strong><div className="text-xs text-[#8b949e]">Deployed: {hud.upgrades.titanic.level} / {hud.upgrades.titanic.max} | Twin-cannon heavy defender!</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("titanic")} disabled={hud.gold < hud.upgrades.titanic.cost || hud.upgrades.titanic.level >= hud.upgrades.titanic.max}>{hud.upgrades.titanic.level >= hud.upgrades.titanic.max ? "MAX" : `Recruit (🪙 ${hud.upgrades.titanic.cost})`}</button>
              </div>
              {/* Squad */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg border border-[#00e5ff]">
                <div className="text-left"><strong className="text-[#00e5ff]">🛡️ Recruit AI Squad Veggie (Up to {hud.upgrades.squad.max})</strong><div className="text-xs text-[#8b949e]">Recruiting: {hud.upgrades.squad.level} / {hud.upgrades.squad.max} | Defends base!</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("squad")} disabled={hud.gold < hud.upgrades.squad.cost || hud.upgrades.squad.level >= hud.upgrades.squad.max}>{hud.upgrades.squad.level >= hud.upgrades.squad.max ? "MAX" : `Recruit (🪙 ${hud.upgrades.squad.cost})`}</button>
              </div>
              {/* Speed */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg">
                <div className="text-left"><strong className="text-white">🏎️ Veggie Speed</strong><div className="text-xs text-[#8b949e]">Lvl: {hud.upgrades.speed.level} / {hud.upgrades.speed.max}</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("speed")} disabled={hud.gold < hud.upgrades.speed.cost || hud.upgrades.speed.level >= hud.upgrades.speed.max}>{hud.upgrades.speed.level >= hud.upgrades.speed.max ? "MAX" : `Upgrade (🪙 ${hud.upgrades.speed.cost})`}</button>
              </div>
              {/* HP */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg">
                <div className="text-left"><strong className="text-white">🛡️ Heavy Armor Plates (+Max HP)</strong><div className="text-xs text-[#8b949e]">Lvl: {hud.upgrades.hp.level} / {hud.upgrades.hp.max}</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("hp")} disabled={hud.gold < hud.upgrades.hp.cost || hud.upgrades.hp.level >= hud.upgrades.hp.max}>{hud.upgrades.hp.level >= hud.upgrades.hp.max ? "MAX" : `Upgrade (🪙 ${hud.upgrades.hp.cost})`}</button>
              </div>
              {/* Fire Rate */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg">
                <div className="text-left"><strong className="text-white">⚡ Fire Rate Loader</strong><div className="text-xs text-[#8b949e]">Lvl: {hud.upgrades.fireRate.level} / {hud.upgrades.fireRate.max}</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("fireRate")} disabled={hud.gold < hud.upgrades.fireRate.cost || hud.upgrades.fireRate.level >= hud.upgrades.fireRate.max}>{hud.upgrades.fireRate.level >= hud.upgrades.fireRate.max ? "MAX" : `Upgrade (🪙 ${hud.upgrades.fireRate.cost})`}</button>
              </div>
              {/* Bullet Damage */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg border border-[#ff6d00]">
                <div className="text-left"><strong className="text-[#ff6d00]">💪 Bullet Damage Power</strong><div className="text-xs text-[#8b949e]">Lvl: {hud.upgrades.bulletDamage.level} / {hud.upgrades.bulletDamage.max} | +2 damage per level</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("bulletDamage")} disabled={hud.gold < hud.upgrades.bulletDamage.cost || hud.upgrades.bulletDamage.level >= hud.upgrades.bulletDamage.max}>{hud.upgrades.bulletDamage.level >= hud.upgrades.bulletDamage.max ? "MAX" : `Upgrade (🪙 ${hud.upgrades.bulletDamage.cost})`}</button>
              </div>
              {/* Corn */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg border border-[#ffd700]">
                <div className="text-left"><strong className="text-[#ffd700]">🌽 Recruit Corn Shooter (Up to {hud.upgrades.corn.max})</strong><div className="text-xs text-[#8b949e]">Deployed: {hud.upgrades.corn.level} / {hud.upgrades.corn.max} | Rapid-fire corn cannons!</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("corn")} disabled={hud.gold < hud.upgrades.corn.cost || hud.upgrades.corn.level >= hud.upgrades.corn.max}>{hud.upgrades.corn.level >= hud.upgrades.corn.max ? "MAX" : `Recruit (🪙 ${hud.upgrades.corn.cost})`}</button>
              </div>
              {/* Pepper */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg border border-[#ff6d00]">
                <div className="text-left"><strong className="text-[#ff6d00]">🌶️ Recruit Pepper Blaster (Up to {hud.upgrades.pepper.max})</strong><div className="text-xs text-[#8b949e]">Deployed: {hud.upgrades.pepper.level} / {hud.upgrades.pepper.max} | 3-spread fire shots!</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("pepper")} disabled={hud.gold < hud.upgrades.pepper.cost || hud.upgrades.pepper.level >= hud.upgrades.pepper.max}>{hud.upgrades.pepper.level >= hud.upgrades.pepper.max ? "MAX" : `Recruit (🪙 ${hud.upgrades.pepper.cost})`}</button>
              </div>
              {/* Garlic */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg border-2 border-[#c8e6c9]">
                <div className="text-left"><strong className="text-[#c8e6c9]">🧄 Recruit Garlic Guardian (Up to {hud.upgrades.garlic.max})</strong><div className="text-xs text-[#8b949e]">Deployed: {hud.upgrades.garlic.level} / {hud.upgrades.garlic.max} | Slows enemies + piercing shots!</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("garlic")} disabled={hud.gold < hud.upgrades.garlic.cost || hud.upgrades.garlic.level >= hud.upgrades.garlic.max}>{hud.upgrades.garlic.level >= hud.upgrades.garlic.max ? "MAX" : `Recruit (🪙 ${hud.upgrades.garlic.cost})`}</button>
              </div>
              {/* Mushroom */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg border border-[#9c27b0]">
                <div className="text-left"><strong className="text-[#9c27b0]">🍄 Recruit Mushroom Sniper (Up to {hud.upgrades.mushroom.max})</strong><div className="text-xs text-[#8b949e]">Deployed: {hud.upgrades.mushroom.level} / {hud.upgrades.mushroom.max} | Piercing poison shots!</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("mushroom")} disabled={hud.gold < hud.upgrades.mushroom.cost || hud.upgrades.mushroom.level >= hud.upgrades.mushroom.max}>{hud.upgrades.mushroom.level >= hud.upgrades.mushroom.max ? "MAX" : `Recruit (🪙 ${hud.upgrades.mushroom.cost})`}</button>
              </div>
              {/* Onion */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg border border-[#f9a825]">
                <div className="text-left"><strong className="text-[#f9a825]">🧅 Recruit Onion Gunner (Up to {hud.upgrades.onion.max})</strong><div className="text-xs text-[#8b949e]">Deployed: {hud.upgrades.onion.level} / {hud.upgrades.onion.max} | Fast dual-shot fire!</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("onion")} disabled={hud.gold < hud.upgrades.onion.cost || hud.upgrades.onion.level >= hud.upgrades.onion.max}>{hud.upgrades.onion.level >= hud.upgrades.onion.max ? "MAX" : `Recruit (🪙 ${hud.upgrades.onion.cost})`}</button>
              </div>
              {/* Avocado */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg border-2 border-[#66bb6a]">
                <div className="text-left"><strong className="text-[#66bb6a]">🥑 Recruit Avocado Healer (Up to {hud.upgrades.avocado.max})</strong><div className="text-xs text-[#8b949e]">Deployed: {hud.upgrades.avocado.level} / {hud.upgrades.avocado.max} | Heals you every 3 sec + shoots!</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("avocado")} disabled={hud.gold < hud.upgrades.avocado.cost || hud.upgrades.avocado.level >= hud.upgrades.avocado.max}>{hud.upgrades.avocado.level >= hud.upgrades.avocado.max ? "MAX" : `Recruit (🪙 ${hud.upgrades.avocado.cost})`}</button>
              </div>
              {/* Pumpkin */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg border-2 border-[#ff6f00]">
                <div className="text-left"><strong className="text-[#ff6f00]">🎃 Recruit Pumpkin Cannon (Up to {hud.upgrades.pumpkin.max})</strong><div className="text-xs text-[#8b949e]">Deployed: {hud.upgrades.pumpkin.level} / {hud.upgrades.pumpkin.max} | Massive explosive piercing shots!</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("pumpkin")} disabled={hud.gold < hud.upgrades.pumpkin.cost || hud.upgrades.pumpkin.level >= hud.upgrades.pumpkin.max}>{hud.upgrades.pumpkin.level >= hud.upgrades.pumpkin.max ? "MAX" : `Recruit (🪙 ${hud.upgrades.pumpkin.cost})`}</button>
              </div>
              {/* Base Armor */}
              <div className="flex justify-between items-center bg-[#21262d] p-3 my-2 rounded-lg">
                <div className="text-left"><strong className="text-white">🏥 Base Armor (+Max Base HP)</strong><div className="text-xs text-[#8b949e]">Lvl: {hud.upgrades.baseArmor.level} / {hud.upgrades.baseArmor.max} | +40 Base HP & reduces damage</div></div>
                <button className="bg-[#238636] text-white border-none px-3 py-1.5 rounded-md cursor-pointer font-bold disabled:bg-[#444] disabled:cursor-not-allowed" onClick={() => buyUpgrade("baseArmor")} disabled={hud.gold < hud.upgrades.baseArmor.cost || hud.upgrades.baseArmor.level >= hud.upgrades.baseArmor.max}>{hud.upgrades.baseArmor.level >= hud.upgrades.baseArmor.max ? "MAX" : `Upgrade (🪙 ${hud.upgrades.baseArmor.cost})`}</button>
              </div>

              <button className="mt-3 px-5 py-2 bg-[#da3633] text-white border-none rounded-lg cursor-pointer font-bold hover:bg-[#b52a28]" onClick={toggleShop}>Close Shop & Resume [B]</button>
            </div>
          </div>
        )}

        {/* GAME OVER */}
        {modals.gameOver && (
          <div className="absolute top-0 left-0 w-full h-full bg-black/90 flex flex-col items-center justify-center z-50">
            <div className="bg-[#161b22] border-2 border-[#ff1744] rounded-2xl p-8 shadow-[0_0_40px_rgba(255,23,68,0.5)] text-center">
              <h2 className="text-[#ff1744] text-4xl font-black mb-4">GAME OVER</h2>
              <div className="text-2xl text-white mb-2">Final Score: <span className="text-[#00e5ff] font-bold">{hud.score}</span></div>
              <div className="text-xl text-[#aaa] mb-6">Wave Reached: <span className="text-[#ffea00] font-bold">{hud.level}</span></div>
              <button className="px-6 py-3 bg-[#4caf50] text-white border-none rounded-lg cursor-pointer font-bold text-lg hover:bg-[#388e3c]" onClick={restartGame}>PLAY AGAIN</button>
            </div>
          </div>
        )}

        {/* VICTORY */}
        {modals.victory && (
          <div className="absolute top-0 left-0 w-full h-full bg-black/90 flex flex-col items-center justify-center z-50">
            <div className="bg-[#161b22] border-2 border-[#4caf50] rounded-2xl p-8 shadow-[0_0_40px_rgba(76,175,80,0.5)] text-center">
              <h2 className="text-[#4caf50] text-4xl font-black mb-4">🎉 MISSION ACCOMPLISHED! 🎉</h2>
              <div className="text-xl text-white mb-2">You successfully defended the Health Clinic!</div>
              <div className="text-lg text-[#aaa] mb-6">Junk Food Threat Eliminated.</div>
              <div className="text-2xl text-white mb-6">Final Score: <span className="text-[#00e5ff] font-bold">{hud.score}</span></div>
              <button className="px-6 py-3 bg-[#4caf50] text-white border-none rounded-lg cursor-pointer font-bold text-lg hover:bg-[#388e3c]" onClick={restartGame}>PLAY AGAIN</button>
            </div>
          </div>
        )}
      </div>

      {/* CONTROLS */}
      <div className="mt-2 text-xs text-[#aaa]">
        <strong className="text-white">Controls:</strong> Mouse Move & Aim | <strong className="text-white">Left-Click / A</strong> Toggle Auto-Fire | <strong className="text-white">D</strong> Defend Base 🛡️ | <strong className="text-white">F</strong> Free Roam ⚔️ | <strong className="text-white">B</strong> Shop 🛒
      </div>
    </div>
  );
}
