/*
Bubble Shooter — Core Game Logic (HTML5 Canvas)

For support, licensing, or custom development inquiries:
Email: help@rskworld.in • Phone/WhatsApp: +91 9330539277
Website: RSK World • Business Inquiries: help@rskworld.in

🤝 Contributing: Suggestions and improvements are welcome!
Technologies: JavaScript, HTML5, CSS3 • Category: Puzzle • Difficulty: Beginner
*/

"use strict";

(() => {
  // ---------- Configuration ----------
  const GAME_WIDTH = 480;
  const GAME_HEIGHT = 720;
  const BUBBLE_RADIUS = 16;
  const ROW_VERTICAL_SPACING = BUBBLE_RADIUS * Math.sqrt(3); // hex packing
  const MAX_COLUMNS = Math.floor(GAME_WIDTH / (2 * BUBBLE_RADIUS));
  const START_ROWS = 6;
  const SHOTS_PER_ROW_DROP = 5;
  const COLORS = [
    "#ff595e", // red
    "#4cc9f0", // cyan
    "#8ac926", // green
    "#f9c74f", // yellow
    "#b185db", // purple
    "#f28482", // coral
    "#43aa8b"  // teal
  ];

  // ---------- DOM ----------
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const highScoreEl = document.getElementById("highScore");
  const levelEl = document.getElementById("level");
  const shotsEl = document.getElementById("shotsLeft");
  const nextEl = document.getElementById("nextColor");
  const afterEl = document.getElementById("afterColor");
  const overlay = document.getElementById("overlay");
  const overlayMessage = document.getElementById("overlayMessage");
  const overlayAction = document.getElementById("overlayAction");
  const btnRestart = document.getElementById("btnRestart");
  const btnPause = document.getElementById("btnPause");
  const btnGuide = document.getElementById("btnGuide");
  const btnSound = document.getElementById("btnSound");
  const btnSwap = document.getElementById("btnSwap");
  const btnBomb = document.getElementById("btnBomb");
  const bombCountEl = document.getElementById("bombCount");
  const btnLine = document.getElementById("btnLine");
  const lineCountEl = document.getElementById("lineCount");
  const btnRainbow = document.getElementById("btnRainbow");
  const rainbowCountEl = document.getElementById("rainbowCount");
  const btnColor = document.getElementById("btnColor");
  const colorCountEl = document.getElementById("colorCount");
  const btnFreeze = document.getElementById("btnFreeze");
  const freezeCountEl = document.getElementById("freezeCount");
  const gameRoot = document.getElementById("game-root");

  // device pixel ratio scaling for crisp canvas
  function resizeCanvasToDisplaySize() {
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const rect = canvas.getBoundingClientRect();
    const width = Math.round(rect.width * dpr);
    const height = Math.round(rect.height * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // ---------- Utilities ----------
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const distanceSq = (x1, y1, x2, y2) => {
    const dx = x1 - x2;
    const dy = y1 - y2;
    return dx * dx + dy * dy;
  };
  const randOf = arr => arr[(Math.random() * arr.length) | 0];
  const randRange = (a, b) => a + Math.random() * (b - a);

  function gridCellToPixel(row, col) {
    const offsetX = (row % 2 === 1) ? BUBBLE_RADIUS : 0;
    const x = col * (2 * BUBBLE_RADIUS) + BUBBLE_RADIUS + offsetX;
    const y = row * ROW_VERTICAL_SPACING + BUBBLE_RADIUS;
    return { x, y };
  }

  function pixelToGridCell(x, y) {
    const row = Math.round((y - BUBBLE_RADIUS) / ROW_VERTICAL_SPACING);
    const offsetX = (row % 2 === 1) ? BUBBLE_RADIUS : 0;
    const col = Math.round((x - BUBBLE_RADIUS - offsetX) / (2 * BUBBLE_RADIUS));
    return { row, col };
  }

  function inBounds(row, col) {
    if (row < 0 || col < 0) return false;
    if (col >= MAX_COLUMNS) return false;
    // validate pixel within board
    const p = gridCellToPixel(row, col);
    return p.x >= BUBBLE_RADIUS && p.x <= (GAME_WIDTH - BUBBLE_RADIUS);
  }

  function neighbors(row, col) {
    const even = (row % 2 === 0);
    const deltas = even
      ? [ [0,-1],[0,1],[-1,-1],[-1,0],[1,-1],[1,0] ]
      : [ [0,-1],[0,1],[-1,0],[-1,1],[1,0],[1,1] ];
    const list = [];
    for (const [dr, dc] of deltas) {
      const r = row + dr; const c = col + dc;
      if (inBounds(r, c)) list.push([r, c]);
    }
    return list;
  }

  // ---------- Grid ----------
  class BubbleGrid {
    constructor() {
      this.rows = [];
      this.colorPool = new Set(COLORS);
    }

    reset(level = 1) {
      this.rows = [];
      const rowsToCreate = START_ROWS + (level - 1);
      for (let r = 0; r < rowsToCreate; r++) {
        this.addRowAtTop();
      }
      this.recomputeColorPool();
    }

    addRowAtTop() {
      const newRow = new Array(MAX_COLUMNS).fill(null);
      for (let c = 0; c < MAX_COLUMNS; c++) {
        const p = gridCellToPixel(0, c);
        if (p.x < BUBBLE_RADIUS || p.x > GAME_WIDTH - BUBBLE_RADIUS) continue;
        newRow[c] = { color: randOf(COLORS) };
      }
      this.rows.unshift(newRow);
    }

    getCell(row, col) {
      if (!inBounds(row, col)) return null;
      if (row < 0 || row >= this.rows.length) return null;
      return this.rows[row][col];
    }

    setCell(row, col, value) {
      while (row >= this.rows.length) {
        this.rows.push(new Array(MAX_COLUMNS).fill(null));
      }
      this.rows[row][col] = value;
      this.recomputeColorPool();
    }

    occupiedNeighborsCount(x, y) {
      let count = 0;
      for (let r = 0; r < this.rows.length; r++) {
        for (let c = 0; c < MAX_COLUMNS; c++) {
          const cell = this.rows[r][c];
          if (!cell) continue;
          const p = gridCellToPixel(r, c);
          if (distanceSq(x, y, p.x, p.y) <= (2 * BUBBLE_RADIUS - 0.5) ** 2) {
            count++;
          }
        }
      }
      return count;
    }

    findPlacementCell(x, y) {
      // snap to nearest empty neighbor around approximated cell
      const approx = pixelToGridCell(x, y);
      const candidates = [[approx.row, approx.col], ...neighbors(approx.row, approx.col)];
      let best = null;
      let bestDist = Infinity;
      for (const [r, c] of candidates) {
        if (!inBounds(r, c)) continue;
        const isEmpty = (this.getCell(r, c) == null);
        if (!isEmpty) continue;
        const p = gridCellToPixel(r, c);
        const d = distanceSq(x, y, p.x, p.y);
        if (d < bestDist) { bestDist = d; best = [r, c]; }
      }
      if (best) return best;
      // fallback: search local neighborhood radius 2
      for (let rr = approx.row - 2; rr <= approx.row + 2; rr++) {
        for (let cc = approx.col - 2; cc <= approx.col + 2; cc++) {
          if (!inBounds(rr, cc)) continue;
          if (this.getCell(rr, cc) != null) continue;
          const p = gridCellToPixel(rr, cc);
          const d = distanceSq(x, y, p.x, p.y);
          if (d < bestDist) { bestDist = d; best = [rr, cc]; }
        }
      }
      return best; // can be null if full; handled by caller
    }

    removeMatchesFrom(row, col) {
      const cell = this.getCell(row, col);
      if (!cell) return 0;
      const color = cell.color;
      const visited = new Set();
      const stack = [[row, col]];
      const cluster = [];
      const key = (r, c) => `${r}:${c}`;
      while (stack.length) {
        const [r, c] = stack.pop();
        const k = key(r, c);
        if (visited.has(k)) continue;
        visited.add(k);
        const sc = this.getCell(r, c);
        if (!sc || sc.color !== color) continue;
        cluster.push([r, c]);
        for (const n of neighbors(r, c)) stack.push(n);
      }
      if (cluster.length >= 3) {
        for (const [r, c] of cluster) this.setCell(r, c, null);
        return cluster.length;
      }
      return 0;
    }

    dropOrphans() {
      const reachable = new Set();
      const key = (r, c) => `${r}:${c}`;
      const stack = [];
      // start from top row bubbles
      if (this.rows.length > 0) {
        for (let c = 0; c < MAX_COLUMNS; c++) {
          if (this.getCell(0, c)) stack.push([0, c]);
        }
      }
      while (stack.length) {
        const [r, c] = stack.pop();
        const k = key(r, c);
        if (reachable.has(k)) continue;
        reachable.add(k);
        for (const [nr, nc] of neighbors(r, c)) {
          if (this.getCell(nr, nc)) stack.push([nr, nc]);
        }
      }
      let dropped = 0;
      for (let r = 0; r < this.rows.length; r++) {
        for (let c = 0; c < MAX_COLUMNS; c++) {
          if (!this.getCell(r, c)) continue;
          const k = key(r, c);
          if (!reachable.has(k)) {
            this.setCell(r, c, null);
            dropped++;
          }
        }
      }
      return dropped;
    }

    empty() {
      for (let r = 0; r < this.rows.length; r++) {
        for (let c = 0; c < MAX_COLUMNS; c++) {
          if (this.rows[r][c]) return false;
        }
      }
      return true;
    }

    recomputeColorPool() {
      const pool = new Set();
      for (let r = 0; r < this.rows.length; r++) {
        for (let c = 0; c < MAX_COLUMNS; c++) {
          const cell = this.rows[r][c];
          if (cell) pool.add(cell.color);
        }
      }
      this.colorPool = pool.size ? pool : new Set(COLORS);
    }

    randomExistingColor() {
      const arr = Array.from(this.colorPool);
      return arr[(Math.random() * arr.length) | 0];
    }

    highestY() {
      // return the maximum y of any bubble (for game over check)
      let maxY = 0;
      for (let r = 0; r < this.rows.length; r++) {
        for (let c = 0; c < MAX_COLUMNS; c++) {
          const cell = this.rows[r][c];
          if (!cell) continue;
          const p = gridCellToPixel(r, c);
          if (p.y > maxY) maxY = p.y;
        }
      }
      return maxY;
    }

    draw(ctx) {
      for (let r = 0; r < this.rows.length; r++) {
        for (let c = 0; c < MAX_COLUMNS; c++) {
          const cell = this.rows[r][c];
          if (!cell) continue;
          const p = gridCellToPixel(r, c);
          drawBubble(ctx, p.x, p.y, BUBBLE_RADIUS, cell.color);
        }
      }
    }
  }

  // ---------- Rendering ----------
  function clear() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  // Parallax layers
  const starsFar = Array.from({ length: 60 }, () => ({ x: Math.random() * GAME_WIDTH, y: Math.random() * GAME_HEIGHT, r: Math.random() * 1.6 + 0.2 }));
  const starsNear = Array.from({ length: 30 }, () => ({ x: Math.random() * GAME_WIDTH, y: Math.random() * GAME_HEIGHT, r: Math.random() * 2.2 + 0.4 }));
  let t = 0;
  function drawBackground() {
    const gWidth = canvas.width / (window.devicePixelRatio || 1);
    const gHeight = canvas.height / (window.devicePixelRatio || 1);
    const grad = ctx.createLinearGradient(0, 0, 0, gHeight);
    grad.addColorStop(0, "#0d1527");
    grad.addColorStop(1, "#090f20");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, gWidth, gHeight);

    // parallax stars
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = "#a3bffa";
    for (const s of starsFar) {
      const x = (s.x + t * 0.02) % GAME_WIDTH; const y = s.y;
      ctx.beginPath(); ctx.arc(x, y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = "#dbeafe";
    for (const s of starsNear) {
      const x = (s.x + t * 0.06) % GAME_WIDTH; const y = s.y;
      ctx.beginPath(); ctx.arc(x, y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawBubble(ctx, x, y, r, color) {
    ctx.save();
    // shadow
    ctx.beginPath();
    ctx.arc(x + 1, y + 2, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fill();

    // body
    const radial = ctx.createRadialGradient(x - r * 0.45, y - r * 0.55, r * 0.1, x, y, r);
    radial.addColorStop(0, "#ffffff");
    radial.addColorStop(0.01, "#ffffff");
    radial.addColorStop(0.02, color);
    radial.addColorStop(1, color);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = radial;
    ctx.fill();

    // gloss
    ctx.beginPath();
    ctx.arc(x - r * 0.4, y - r * 0.5, r * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fill();
    ctx.restore();
  }

  function drawShooter(x, y, angle) {
    const len = 36;
    const tipX = x + Math.cos(angle) * len;
    const tipY = y + Math.sin(angle) * len;
    ctx.save();
    ctx.strokeStyle = "#6ea8fe";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.restore();
  }

  function drawAimGuide(x, y, angle) {
    if (!game.showGuide) return;
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    const maxLen = 500;
    let px = x, py = y; let vx = Math.cos(angle), vy = Math.sin(angle);
    let remain = maxLen;
    while (remain > 0) {
      // compute intersection with left/right walls
      let tHit = Infinity;
      if (vx < 0) tHit = Math.min(tHit, (BUBBLE_RADIUS - px) / vx);
      if (vx > 0) tHit = Math.min(tHit, (GAME_WIDTH - BUBBLE_RADIUS - px) / vx);
      if (!isFinite(tHit) || tHit <= 0) break;
      const nx = px + vx * tHit; const ny = py + vy * tHit;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
      px = nx; py = ny; remain -= tHit;
      vx *= -1; // bounce on wall
    }
    ctx.restore();
  }

  // ---------- Game State ----------
  const game = {
    level: 1,
    score: 0,
    highScore: Number(localStorage.getItem("bubble_highscore") || 0),
    shotsUntilDrop: SHOTS_PER_ROW_DROP,
    grid: new BubbleGrid(),
    current: null, // moving bubble {x,y,vx,vy,color}
    nextColor: randOf(COLORS),
    afterColor: randOf(COLORS),
    aimingAngle: -Math.PI / 2,
    running: true,
    message: "",
    paused: false,
    showGuide: true,
    soundOn: true,
    powerups: { bomb: 2, line: 1, rainbow: 1, color: 1, freeze: 1 },
    freezeShots: 0,
    particles: []
  };

  function resetGame(level = 1) {
    game.level = level;
    game.score = 0;
    game.shotsUntilDrop = SHOTS_PER_ROW_DROP;
    game.grid.reset(level);
    game.current = null;
    game.nextColor = game.grid.randomExistingColor();
    game.afterColor = game.grid.randomExistingColor();
    game.aimingAngle = -Math.PI / 2;
    game.running = true;
    game.message = "";
    game.paused = false;
    game.powerups = { bomb: 2, line: 1, rainbow: 1, color: 1, freeze: 1 };
    game.freezeShots = 0;
    updateHud();
    hideOverlay();
  }

  function updateHud() {
    scoreEl.textContent = String(game.score);
    highScoreEl.textContent = String(game.highScore);
    levelEl.textContent = String(game.level);
    shotsEl.textContent = String(game.shotsUntilDrop);
    nextEl.style.background = game.nextColor;
    if (afterEl) afterEl.style.background = game.afterColor;
    bombCountEl.textContent = String(game.powerups.bomb);
    lineCountEl.textContent = String(game.powerups.line);
    if (rainbowCountEl) rainbowCountEl.textContent = String(game.powerups.rainbow);
    if (colorCountEl) colorCountEl.textContent = String(game.powerups.color);
    if (freezeCountEl) freezeCountEl.textContent = String(game.powerups.freeze);
    btnPause.setAttribute("aria-pressed", String(game.paused));
    btnGuide.setAttribute("aria-pressed", String(game.showGuide));
    btnSound.setAttribute("aria-pressed", String(game.soundOn));
  }

  function showOverlay(msg, actionText = "Play Again") {
    overlayMessage.textContent = msg;
    overlayAction.textContent = actionText;
    overlay.hidden = false;
  }
  function hideOverlay() { overlay.hidden = true; }

  function endGame(message, actionText) {
    game.running = false;
    game.message = message;
    if (game.score > game.highScore) {
      game.highScore = game.score;
      try { localStorage.setItem("bubble_highscore", String(game.highScore)); } catch (_) {}
    }
    showOverlay(`${message} Score: ${game.score}`, actionText);
    updateHud();
  }

  // ---------- Input ----------
  const input = {
    pointerX: GAME_WIDTH / 2,
    pointerY: GAME_HEIGHT - 64,
    isDown: false
  };

  function toCanvasSpace(e) {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (GAME_WIDTH / rect.width);
    const y = (e.clientY - rect.top) * (GAME_HEIGHT / rect.height);
    return { x, y };
  }

  function aimAt(x, y) {
    const originX = GAME_WIDTH / 2;
    const originY = GAME_HEIGHT - 40;
    let ang = Math.atan2(y - originY, x - originX);
    const min = Math.PI * 0.15; // ~27deg from vertical limits
    // Clamp to upward hemisphere: [-PI + min, -min]
    ang = clamp(ang, -Math.PI + min, -min);
    game.aimingAngle = ang;
  }

  function shoot() {
    if (!game.running) return;
    if (game.paused) return;
    if (game.current) return; // already moving
    const speed = 6.2;
    const originX = GAME_WIDTH / 2;
    const originY = GAME_HEIGHT - 40;
    const angle = game.aimingAngle;
    game.current = {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: game.nextColor
    };
    // advance queue
    game.nextColor = game.afterColor;
    game.afterColor = game.grid.randomExistingColor();
    updateHud();
    if (window.SFX && game.soundOn) { SFX.resume(); SFX.bounce(); }
  }

  canvas.addEventListener("pointermove", (e) => {
    const { x, y } = toCanvasSpace(e);
    input.pointerX = x; input.pointerY = y;
    aimAt(x, y);
  });
  canvas.addEventListener("pointerdown", (e) => {
    input.isDown = true;
  });
  canvas.addEventListener("pointerup", (e) => {
    input.isDown = false; shoot();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === " " || e.key === "Enter") shoot();
    if (e.key === "r" || e.key === "R") resetGame(1);
    if (e.key === "s" || e.key === "S") swapBubble();
  });
  btnRestart.addEventListener("click", () => resetGame(1));
  btnPause.addEventListener("click", () => { game.paused = !game.paused; updateHud(); });
  btnGuide.addEventListener("click", () => { game.showGuide = !game.showGuide; updateHud(); });
  btnSound.addEventListener("click", () => { game.soundOn = !game.soundOn; updateHud(); });
  if (btnSwap) btnSwap.addEventListener("click", () => swapBubble());
  btnBomb.addEventListener("click", () => useBomb());
  btnLine.addEventListener("click", () => useLine());
  if (btnRainbow) btnRainbow.addEventListener("click", () => useRainbow());
  if (btnColor) btnColor.addEventListener("click", () => useColorClear());
  if (btnFreeze) btnFreeze.addEventListener("click", () => useFreeze());
  overlayAction.addEventListener("click", (e) => {
    e.preventDefault();
    if (window.SFX && game.soundOn) { try { SFX.resume(); } catch (_) {} }
    hideOverlay();
    if (game.message.includes("Level")) { resetGame(game.level + 1); }
    else { resetGame(1); }
  });

  // ---------- Update Loop ----------
  function update() {
    if (!game.running) return;
    if (game.paused) return;

    if (game.current) {
      const b = game.current;
      b.x += b.vx;
      b.y += b.vy;
      // wall bounces
      if (b.x <= BUBBLE_RADIUS) { b.x = BUBBLE_RADIUS; b.vx *= -1; if (window.SFX && game.soundOn) SFX.bounce(); }
      if (b.x >= GAME_WIDTH - BUBBLE_RADIUS) { b.x = GAME_WIDTH - BUBBLE_RADIUS; b.vx *= -1; if (window.SFX && game.soundOn) SFX.bounce(); }
      // hit the ceiling
      if (b.y <= BUBBLE_RADIUS) {
        placeMovingBubble(b);
      } else {
        // collide with grid bubbles
        let collided = false;
        for (let r = 0; r < game.grid.rows.length && !collided; r++) {
          for (let c = 0; c < MAX_COLUMNS && !collided; c++) {
            const cell = game.grid.getCell(r, c);
            if (!cell) continue;
            const p = gridCellToPixel(r, c);
            if (distanceSq(b.x, b.y, p.x, p.y) <= (2 * BUBBLE_RADIUS - 0.3) ** 2) {
              collided = true;
            }
          }
        }
        if (collided) placeMovingBubble(b);
      }
    }

    // game over if grid reaches bottom zone
    if (game.grid.highestY() >= GAME_HEIGHT - 2 * BUBBLE_RADIUS) {
      endGame("Game Over!", "Try Again");
      if (window.SFX && game.soundOn) SFX.over();
    }

    // update particles
    for (let i = game.particles.length - 1; i >= 0; i--) {
      const p = game.particles[i];
      p.vx *= 0.99; p.vy += 0.08; p.x += p.vx; p.y += p.vy; p.life -= 1;
      if (p.life <= 0) game.particles.splice(i, 1);
    }
  }

  function placeMovingBubble(b) {
    const spot = game.grid.findPlacementCell(b.x, b.y);
    game.current = null;
    if (!spot) {
      // no space: game over
      endGame("No space left!", "Try Again");
      if (window.SFX && game.soundOn) SFX.over();
      return;
    }
    const [row, col] = spot;
    game.grid.setCell(row, col, { color: b.color });

    // resolve matches
    let removed = game.grid.removeMatchesFrom(row, col);
    if (removed > 0) {
      game.score += removed * 10;
      const dropped = game.grid.dropOrphans();
      if (dropped > 0) game.score += dropped * 5;
      spawnPopEffects(row, col, removed);
      if (window.SFX && game.soundOn) SFX.pop();
    }

    // progress mechanic: every N shots, push a new row (respects Freeze)
    game.shotsUntilDrop -= 1;
    if (game.shotsUntilDrop <= 0) {
      if (game.freezeShots > 0) {
        game.freezeShots -= 1;
        game.shotsUntilDrop = SHOTS_PER_ROW_DROP;
      } else {
        game.grid.addRowAtTop();
        game.shotsUntilDrop = SHOTS_PER_ROW_DROP;
        if (window.SFX && game.soundOn) SFX.drop();
      }
    }

    // level clear
    if (game.grid.empty()) {
      endGame(`Level ${game.level} Clear!`, "Next Level");
      if (window.SFX && game.soundOn) SFX.level();
    }

    updateHud();
  }

  function spawnPopEffects(row, col, removed) {
    // floating score
    const p = gridCellToPixel(row, col);
    createFloatScore(`+${removed * 10}`, p.x, p.y);
    // particles
    for (let i = 0; i < 16; i++) {
      game.particles.push({
        x: p.x, y: p.y,
        vx: randRange(-2, 2), vy: randRange(-2, 1),
        color: randOf(COLORS),
        life: 30 + (Math.random() * 20 | 0)
      });
    }
  }

  function createFloatScore(text, x, y) {
    const el = document.createElement("div");
    el.className = "floatscore";
    el.textContent = text;
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width / GAME_WIDTH; const scaleY = rect.height / GAME_HEIGHT;
    el.style.left = `${(x * scaleX + rect.left) | 0}px`;
    el.style.top = `${(y * scaleY + rect.top) | 0}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }

  function useBomb() {
    if (game.powerups.bomb <= 0 || !game.running || game.paused) return;
    game.powerups.bomb--;
    const target = pixelToGridCell(GAME_WIDTH / 2, GAME_HEIGHT / 3);
    const [tr, tc] = [clamp(target.row, 0, game.grid.rows.length - 1), clamp(target.col, 0, MAX_COLUMNS - 1)];
    // remove center and neighbors
    const toClear = new Set([`${tr}:${tc}`]);
    for (const [nr, nc] of neighbors(tr, tc)) toClear.add(`${nr}:${nc}`);
    let removed = 0;
    for (const key of toClear) {
      const [r, c] = key.split(":").map(Number);
      if (game.grid.getCell(r, c)) { game.grid.setCell(r, c, null); removed++; }
    }
    if (removed > 0) {
      game.score += removed * 8;
      spawnPopEffects(tr, tc, removed);
      if (window.SFX && game.soundOn) SFX.pop();
    }
    updateHud();
  }

  function useLine() {
    if (game.powerups.line <= 0 || !game.running || game.paused) return;
    game.powerups.line--;
    // clear bottom-most non-empty row
    let rowToClear = -1;
    for (let r = game.grid.rows.length - 1; r >= 0; r--) {
      for (let c = 0; c < MAX_COLUMNS; c++) {
        if (game.grid.getCell(r, c)) { rowToClear = r; break; }
      }
      if (rowToClear !== -1) break;
    }
    if (rowToClear !== -1) {
      let removed = 0;
      for (let c = 0; c < MAX_COLUMNS; c++) {
        if (game.grid.getCell(rowToClear, c)) { game.grid.setCell(rowToClear, c, null); removed++; }
      }
      if (removed > 0) {
        game.score += removed * 6;
        const p = gridCellToPixel(rowToClear, Math.floor(MAX_COLUMNS / 2));
        createFloatScore(`Line ${removed}`, p.x, p.y);
        if (window.SFX && game.soundOn) SFX.pop();
      }
      updateHud();
    }
  }

  function swapBubble() {
    const tmp = game.nextColor;
    game.nextColor = game.afterColor;
    game.afterColor = tmp;
    updateHud();
  }

  function useRainbow() {
    if (game.powerups.rainbow <= 0 || !game.running || game.paused) return;
    game.powerups.rainbow--;
    // choose a color that exists on the grid (approximate best)
    game.nextColor = game.grid.randomExistingColor();
    updateHud();
  }

  function useColorClear() {
    if (game.powerups.color <= 0 || !game.running || game.paused) return;
    game.powerups.color--;
    const targetColor = game.nextColor;
    let removed = 0;
    for (let r = 0; r < game.grid.rows.length; r++) {
      for (let c = 0; c < MAX_COLUMNS; c++) {
        const cell = game.grid.getCell(r, c);
        if (cell && cell.color === targetColor) { game.grid.setCell(r, c, null); removed++; }
      }
    }
    if (removed > 0) {
      game.score += removed * 5;
      const mid = gridCellToPixel(0, Math.floor(MAX_COLUMNS/2));
      createFloatScore(`Clear ${removed}`, mid.x, mid.y + 40);
      if (window.SFX && game.soundOn) SFX.pop();
    }
    updateHud();
  }

  function useFreeze() {
    if (game.powerups.freeze <= 0 || !game.running || game.paused) return;
    game.powerups.freeze--;
    game.freezeShots = Math.max(game.freezeShots, 3);
    createFloatScore("Freeze", GAME_WIDTH/2, GAME_HEIGHT/3);
    updateHud();
  }

  // ---------- Render Loop ----------
  function render() {
    resizeCanvasToDisplaySize();
    clear();
    drawBackground();

    // draw board bounds
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, GAME_WIDTH - 2, GAME_HEIGHT - 2);
    ctx.restore();

    game.grid.draw(ctx);

    // current moving bubble
    if (game.current) {
      const b = game.current;
      drawBubble(ctx, b.x, b.y, BUBBLE_RADIUS, b.color);
    } else {
      // draw pre-shot bubble at the shooter
      drawBubble(ctx, GAME_WIDTH / 2, GAME_HEIGHT - 40, BUBBLE_RADIUS, game.nextColor);
    }

    // shooter
    drawShooter(GAME_WIDTH / 2, GAME_HEIGHT - 40, game.aimingAngle);
    drawAimGuide(GAME_WIDTH / 2, GAME_HEIGHT - 40, game.aimingAngle);

    // particles
    for (const p of game.particles) {
      ctx.save();
      ctx.globalAlpha = clamp(p.life / 50, 0, 1);
      drawBubble(ctx, p.x, p.y, 3 + (p.life % 3), p.color);
      ctx.restore();
    }
  }

  function loop() {
    t += 1;
    update();
    render();
    requestAnimationFrame(loop);
  }

  // ---------- Start ----------
  resetGame(1);
  loop();
})();


