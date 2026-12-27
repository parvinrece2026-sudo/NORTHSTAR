
(() => {
  const canvas = document.getElementById("northstarCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  const W = canvas.width = 900;
  const H = canvas.height = 520;

  const keys = {};
  let running = false;
  let paused = false;
  let finished = false;
  let score = 0;
  let gifts = [];
  let particles = [];

  const player = {
    x: 80,
    y: 390,
    w: 34,
    h: 48,
    vx: 0,
    vy: 0,
    speed: 4,
    jump: -12,
    grounded: false
  };

  const platforms = [
    { x: 0, y: 465, w: 900, h: 55 },
    { x: 170, y: 370, w: 145, h: 18 },
    { x: 390, y: 310, w: 150, h: 18 },
    { x: 630, y: 370, w: 150, h: 18 }
  ];

  function resetGifts() {
    gifts = [
      { x: 220, y: 330, found: false },
      { x: 440, y: 270, found: false },
      { x: 680, y: 330, found: false },
      { x: 340, y: 420, found: false },
      { x: 820, y: 420, found: false }
    ];
  }

  function start() {
    player.x = 80;
    player.y = 390;
    player.vx = 0;
    player.vy = 0;
    score = 0;
    finished = false;
    paused = false;
    running = true;
    resetGifts();
    updateStatus("Collect all 5 presents!");
    requestAnimationFrame(loop);
  }

  function updateStatus(message) {
    const el = document.getElementById("northstarStatus");
    if (el) el.textContent = message;
  }

  function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#142d50");
    sky.addColorStop(1, "#79a8c9");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Moon
    ctx.fillStyle = "#fff4c2";
    ctx.beginPath();
    ctx.arc(750, 90, 34, 0, Math.PI * 2);
    ctx.fill();

    // Stars
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 55; i++) {
      const x = (i * 137) % W;
      const y = (i * 71) % 250;
      ctx.globalAlpha = 0.35 + (i % 5) * 0.12;
      ctx.fillRect(x, y, 3, 3);
    }
    ctx.globalAlpha = 1;

    // Snowy mountains
    ctx.fillStyle = "#dceaf2";
    ctx.beginPath();
    ctx.moveTo(0, 390);
    ctx.lineTo(150, 170);
    ctx.lineTo(300, 390);
    ctx.lineTo(470, 190);
    ctx.lineTo(680, 390);
    ctx.lineTo(810, 210);
    ctx.lineTo(900, 370);
    ctx.lineTo(900, H);
    ctx.lineTo(0, H);
    ctx.fill();

    // Christmas trees
    for (let i = 0; i < 7; i++) {
      const x = 40 + i * 135;
      ctx.fillStyle = "#174c45";
      ctx.beginPath();
      ctx.moveTo(x, 330);
      ctx.lineTo(x - 35, 420);
      ctx.lineTo(x + 35, 420);
      ctx.fill();
      ctx.fillStyle = "#7b4a2a";
      ctx.fillRect(x - 5, 418, 10, 28);
      ctx.fillStyle = "#ffd56a";
      ctx.fillRect(x - 3, 365, 6, 6);
    }
  }

  function drawPlatforms() {
    platforms.forEach(p => {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = "#a9d7e9";
      ctx.fillRect(p.x, p.y + 12, p.w, 6);
    });
  }

  function drawPlayer() {
    // Shadow
    ctx.fillStyle = "rgba(0,0,0,.18)";
    ctx.beginPath();
    ctx.ellipse(player.x + 17, player.y + 49, 19, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = "#16866a";
    ctx.fillRect(player.x + 5, player.y + 20, 25, 27);

    // Face
    ctx.fillStyle = "#ffd4ad";
    ctx.beginPath();
    ctx.arc(player.x + 17, player.y + 15, 13, 0, Math.PI * 2);
    ctx.fill();

    // Hat
    ctx.fillStyle = "#d94343";
    ctx.beginPath();
    ctx.moveTo(player.x + 3, player.y + 9);
    ctx.lineTo(player.x + 17, player.y - 12);
    ctx.lineTo(player.x + 31, player.y + 9);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(player.x + 3, player.y + 7, 28, 5);

    // Eyes
    ctx.fillStyle = "#243047";
    ctx.fillRect(player.x + 11, player.y + 14, 3, 3);
    ctx.fillRect(player.x + 21, player.y + 14, 3, 3);

    // Belt
    ctx.fillStyle = "#f6c65b";
    ctx.fillRect(player.x + 5, player.y + 34, 25, 4);
  }

  function drawGifts() {
    gifts.forEach(g => {
      if (g.found) return;

      ctx.fillStyle = "#d94343";
      ctx.fillRect(g.x, g.y, 25, 23);
      ctx.fillStyle = "#ffd56a";
      ctx.fillRect(g.x + 10, g.y, 5, 23);
      ctx.fillRect(g.x, g.y + 9, 25, 5);

      ctx.font = "16px serif";
      ctx.fillText("ðŸŽ€", g.x + 2, g.y - 3);
    });
  }

  function drawHUD() {
    ctx.fillStyle = "rgba(9, 26, 49, .8)";
    ctx.fillRect(18, 18, 250, 54);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(`ðŸŽ Presents: ${score} / 5`, 32, 53);
  }

  function collide(a, b) {
    return a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y;
  }

  function update() {
    if (!running || paused || finished) return;

    player.vx = 0;
    if (keys.ArrowLeft || keys.a) player.vx = -player.speed;
    if (keys.ArrowRight || keys.d) player.vx = player.speed;

    if ((keys.ArrowUp || keys[" "] || keys.w) && player.grounded) {
      player.vy = player.jump;
      if (window.northstarAudio) window.northstarAudio.effect("jump");
      player.grounded = false;
    }

    player.x += player.vx;
    player.x = Math.max(0, Math.min(W - player.w, player.x));

    player.vy += 0.55;
    player.y += player.vy;
    player.grounded = false;

    platforms.forEach(p => {
      if (
        player.x + player.w > p.x &&
        player.x < p.x + p.w &&
        player.y + player.h > p.y &&
        player.y + player.h < p.y + p.h + 15 &&
        player.vy >= 0
      ) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.grounded = true;
      }
    });

    gifts.forEach(g => {
      if (!g.found && collide(player, {
        x: g.x, y: g.y, w: 25, h: 25
      })) {
        g.found = true;
        if (window.northstarAudio) window.northstarAudio.effect("gift");
        score++;
        updateStatus(`Wonderful! ${score} of 5 presents recovered.`);
      }
    });

    if (score === 5) {
      finished = true;
      if (window.northstarAudio) window.northstarAudio.effect("complete");
      updateStatus("ðŸŽ‰ Snowfall Village mission completed!");
      if (typeof window.northstarMissionComplete === "function") {
        window.northstarMissionComplete(1, 5, 500);
      }
    }

    if (player.y > H) {
      player.x = 80;
      player.y = 390;
      player.vy = 0;
    }
  }

  function draw() {
    drawBackground();
    drawPlatforms();
    drawGifts();
    drawPlayer();
    drawHUD();

    if (paused || finished) {
      ctx.fillStyle = "rgba(8, 20, 40, .75)";
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 32px sans-serif";
      ctx.fillText(
        finished ? "VILLAGE RESCUED!" : "PAUSED",
        W / 2, H / 2
      );
      ctx.textAlign = "left";
    }
  }

  function loop() {
    if (!running) return;
    update();
    draw();
    requestAnimationFrame(loop);
  }

  window.addEventListener("keydown", e => {
    keys[e.key] = true;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
      e.preventDefault();
    }
  });

  window.addEventListener("keyup", e => {
    keys[e.key] = false;
  });

  window.northstarStartGame = start;
  window.northstarPauseGame = () => {
    paused = !paused;
    updateStatus(paused ? "Game paused." : "Keep collecting presents!");
  };

  resetGifts();
})();


