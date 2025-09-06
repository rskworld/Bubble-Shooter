<!doctype html>
<!--
Bubble Shooter — HTML5/JS Game

For support, licensing, or custom development inquiries:
Email: help@rskworld.in • Phone/WhatsApp: +91 9330539277
Website: RSK World • Business Inquiries: help@rskworld.in

🤝 Contributing: Suggestions and improvements are welcome!
Technologies: JavaScript, HTML5, CSS3 • Category: Puzzle • Difficulty: Beginner
-->
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>Bubble Shooter</title>
    <meta name="description" content="Aim and shoot bubbles to match three or more of the same color.">
    <meta property="og:title" content="Bubble Shooter">
    <meta property="og:description" content="Aim and shoot bubbles to match three or more of the same color.">
    <meta property="og:type" content="website">
    <meta property="og:image" content="./bubble-shooter.png">
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='28' fill='%2356CCF2'/%3E%3Ccircle cx='32' cy='28' r='14' fill='%23ffffff' fill-opacity='0.45'/%3E%3C/svg%3E">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="assets/css/styles.css">
  </head>
  <body>
    <noscript>Your browser needs JavaScript enabled to play Bubble Shooter.</noscript>

    <header class="site-header">
      <div class="container">
        <h1 class="title">Bubble Shooter</h1>
        <p class="tagline">Aim and shoot bubbles. Match 3+ to clear the board!</p>
      </div>
    </header>

    <main class="container">
      <section class="hud" aria-label="Game HUD">
        <div class="hud__group">
          <span class="hud__label">Score</span>
          <span id="score" class="hud__value">0</span>
        </div>
        <div class="hud__group">
          <span class="hud__label">Best</span>
          <span id="highScore" class="hud__value">0</span>
        </div>
        <div class="hud__group">
          <span class="hud__label">Level</span>
          <span id="level" class="hud__value">1</span>
        </div>
        <div class="hud__group">
          <span class="hud__label">Shots</span>
          <span id="shotsLeft" class="hud__value">5</span>
        </div>
        <div class="hud__group hud__group--next">
          <span class="hud__label">Next/After</span>
          <span class="next__preview" aria-hidden="true">
            <span id="nextColor" class="next__bubble"></span>
            <span id="afterColor" class="next__bubble next__bubble--small"></span>
          </span>
        </div>
        <div class="hud__spacer"></div>
        <div class="hud__actions">
          <button id="btnRestart" class="btn" type="button" title="Restart (R)">Restart</button>
          <button id="btnPause" class="btn btn--toggle" type="button" title="Pause/Resume">Pause</button>
          <button id="btnGuide" class="btn btn--toggle" type="button" title="Toggle Aim Guide">Guide</button>
          <button id="btnSound" class="btn btn--toggle" type="button" title="Toggle Sound">Sound</button>
          <button id="btnSwap" class="btn" type="button" title="Swap with Next (S)">Swap</button>
        </div>
      </section>

      <section class="powerups" aria-label="Power-ups">
        <span class="powerups__title">Power-ups:</span>
        <button id="btnBomb" class="btn btn--power" type="button" title="Bomb clears nearby bubbles">
          Bomb <span id="bombCount" class="badge">2</span>
        </button>
        <button id="btnLine" class="btn btn--power" type="button" title="Line clears a full row">
          Line <span id="lineCount" class="badge">1</span>
        </button>
        <button id="btnRainbow" class="btn btn--power" type="button" title="Rainbow bubble matches best color">
          Rainbow <span id="rainbowCount" class="badge">1</span>
        </button>
        <button id="btnColor" class="btn btn--power" type="button" title="Clear all of loaded color">
          Color <span id="colorCount" class="badge">1</span>
        </button>
        <button id="btnFreeze" class="btn btn--power" type="button" title="Freeze row drop for 3 shots">
          Freeze <span id="freezeCount" class="badge">1</span>
        </button>
      </section>

      <section id="game-root" class="game-root" aria-label="Bubble Shooter Game">
        <canvas id="game-canvas" width="480" height="720" role="img" aria-label="Bubble Shooter board"></canvas>
        <div id="overlay" class="overlay" hidden>
          <div id="overlayMessage" class="overlay__message"></div>
          <button id="overlayAction" class="btn btn--primary" type="button">Play Again</button>
        </div>
      </section>

      <section class="howto" aria-label="How to Play">
        <h2>How to Play</h2>
        <ul>
          <li>Move your mouse or finger to aim.</li>
          <li>Click or tap to shoot the bubble.</li>
          <li>Match <strong>3 or more</strong> bubbles of the same color to pop them.</li>
          <li>Clear the board to level up. Every few shots, a new row appears.</li>
        </ul>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container">
        <p><strong>For support, licensing, or custom development inquiries:</strong><br>
        Email: <a href="mailto:help@rskworld.in">help@rskworld.in</a> • Phone/WhatsApp: <a href="tel:+919330539277">+91 9330539277</a></p>
        <p>Website: <a href="https://rskworld.in" target="_blank" rel="noopener">RSK World</a> • Business Inquiries: <a href="mailto:help@rskworld.in">help@rskworld.in</a></p>
        <p>🤝 Contributing: Suggestions and improvements are welcome!</p>
        <p>Technologies: JavaScript, HTML5, CSS3 • Category: Puzzle • Difficulty: Beginner</p>
      </div>
    </footer>

    <script src="assets/js/sfx.js"></script>
    <script src="assets/js/game.js"></script>
  </body>
  </html>


