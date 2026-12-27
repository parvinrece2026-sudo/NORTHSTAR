
(() => {
  const canvas = document.getElementById("northstarCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const W = 900;
  const H = 520;

  canvas.width = W;
  canvas.height = H;

  const keys = {};
  let running = false;
  let paused = false;
  let finished = false;

  let world = 0;
  let score = 0;
  let deliveries = 0;
  let lives = 3;
  let boost = 100;
  let frame = 0;
  let lastTime = 0;

  const player = {
    x: 165,
    y: 230,
    w: 110,
    h: 65,
    speed: 4
  };

  const gifts = [
    { x: 450, y: 160, found: false },
    { x: 800, y: 300, found: false },
    { x: 1450, y: 190, found: false },
    { x: 1800, y: 340, found: false },
    { x: 2600, y: 160, found: false },
    { x: 3000, y: 290, found: false },
    { x: 3900, y: 210, found: false }
  ];

  const obstacles = [
    { x: 650, y: 130, type: "cloud" },
    { x: 1100, y: 330, type: "ice" },
    { x: 1550, y: 100, type: "cloud" },
    { x: 2050, y: 320, type: "ice" },
    { x: 2750, y: 110, type: "cloud" },
    { x: 3300, y: 320, type: "ice" },
    { x: 3750, y: 120, type: "cloud" }
  ];

  const houses = [1150, 2350, 3550];
  const deliveredHouses = [];

  const snow = Array.from({ length: 90 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    speed: 1 + Math.random() * 3,
    size: 1 + Math.random() * 3
  }));

  function sound(name) {
    if (window.northstarAudio) {
      window.northstarAudio.effect(name);
    }
  }

  function status(message) {
    const el = document.getElementById("northstarStatus");
    if (el) el.textContent = message;
  }

  function reset() {
    world = 0;
    score = 0;
    deliveries = 0;
    lives = 3;
    boost = 100;
    frame = 0;

    player.y = 230;

    gifts.forEach(g => g.found = false);
    deliveredHouses.length = 0;
  }

  function start() {
    reset();
    running = true;
    paused = false;
    finished = false;
    lastTime = 0;

    status("Santa is ready! Collect presents and deliver them!");

    requestAnimationFrame(loop);
  }

  function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, "#07152f");
    gradient.addColorStop(0.65, "#245078");
    gradient.addColorStop(1, "#a5d5e8");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    // Moon
    ctx.fillStyle = "#fff0bd";
    ctx.beginPath();
    ctx.arc(740, 90, 35, 0, Math.PI * 2);
    ctx.fill();

    // Stars
    for (let i = 0; i < 65; i++) {
      const x = (i * 137 - world * 0.12) % W;
      const y = (i * 71) % 250;

      ctx.fillStyle = "rgba(255,255,255,.8)";
      ctx.fillRect((x + W) % W, y, 3, 3);
    }

    // Distant mountains
    ctx.fillStyle = "#d9eaf4";
    ctx.beginPath();
    ctx.moveTo(0, 380);

    for (let x = 0; x <= W + 200; x += 180) {
      const peak = 220 + Math.sin((x + world * 0.15) * 0.01) * 90;
      ctx.lineTo(x, peak);
      ctx.lineTo(x + 90, 390);
    }

    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.fill();

    // Snowy ground
    ctx.fillStyle = "#edf8ff";
    ctx.fillRect(0, 445, W, 75);

    // Moving pine trees
    for (let i = 0; i < 13; i++) {
      const x = ((i * 110 - world * 0.55) % 1100 + 1100) % 1100;

      ctx.fillStyle = "#174d43";
      ctx.beginPath();
      ctx.moveTo(x, 360);
      ctx.lineTo(x - 34, 445);
      ctx.lineTo(x + 34, 445);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - 4, 380, 8, 5);

      ctx.fillStyle = "#9b623b";
      ctx.fillRect(x - 5, 440, 10, 18);
    }
  }

  function drawSnow() {
    ctx.fillStyle = "#ffffff";

    snow.forEach(s => {
      s.x -= s.speed;
      s.y += s.speed * 0.6;

      if (s.x < 0) s.x = W;
      if (s.y > H) s.y = 0;

      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.globalAlpha = 1;
  }

  function drawHouse(x) {
    const screenX = x - world;

    if (screenX < -100 || screenX > W + 100) return;

    ctx.fillStyle = "#a94d43";
    ctx.fillRect(screenX - 35, 370, 75, 70);

    ctx.fillStyle = "#f5f5ff";
    ctx.beginPath();
    ctx.moveTo(screenX - 48, 375);
    ctx.lineTo(screenX, 330);
    ctx.lineTo(screenX + 48, 375);
    ctx.fill();

    ctx.fillStyle = "#ffd66d";
    ctx.fillRect(screenX - 8, 395, 20, 30);

    ctx.fillStyle = "#ffffff";
    ctx.font = "25px serif";
    ctx.fillText("🎄", screenX - 12, 325);

    ctx.fillStyle = "#fff0b8";
    ctx.fillRect(screenX - 28, 385, 12, 15);
    ctx.fillRect(screenX + 23, 385, 12, 15);
  }

  function drawGifts() {
    gifts.forEach(g => {
      if (g.found) return;

      const x = g.x - world;
      if (x < -40 || x > W + 40) return;

      const bob = Math.sin(frame * 0.07 + g.x) * 7;

      ctx.font = "31px serif";
      ctx.fillText("🎁", x, g.y + bob);
      ctx.font = "15px serif";
      ctx.fillText("✨", x + 20, g.y - 15 + bob);
    });
  }

  function drawObstacles() {
    obstacles.forEach(o => {
      const x = o.x - world;
      if (x < -70 || x > W + 70) return;

      ctx.font = "48px serif";
      ctx.fillText(o.type === "cloud" ? "🌩️" : "🧊", x, o.y + 35);
    });
  }

  function drawSanta() {
    const bob = Math.sin(frame * 0.09) * 5;
    const x = player.x;
    const y = player.y + bob;

    // Sleigh runners
    ctx.strokeStyle = "#e9bd60";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 5, y + 52);
    ctx.quadraticCurveTo(x + 35, y + 75, x + 112, y + 52);
    ctx.stroke();

    // Sleigh body
    ctx.fillStyle = "#c9283e";
    ctx.beginPath();
    ctx.moveTo(x, y + 25);
    ctx.lineTo(x + 100, y + 25);
    ctx.lineTo(x + 115, y + 49);
    ctx.lineTo(x + 22, y + 49);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f2c35d";
    ctx.fillRect(x + 15, y + 43, 80, 5);

    // Santa
    ctx.fillStyle = "#ffd1aa";
    ctx.beginPath();
    ctx.arc(x + 47, y + 10, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#d42b3f";
    ctx.beginPath();
    ctx.moveTo(x + 29, y);
    ctx.lineTo(x + 45, y - 25);
    ctx.lineTo(x + 62, y);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + 28, y - 3, 37, 7);
    ctx.beginPath();
    ctx.arc(x + 45, y - 25, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x + 47, y + 19, 10, 0, Math.PI * 2);
    ctx.fill();

    // Reindeer
    ctx.font = "43px serif";
    ctx.fillText("🦌", x + 110, y + 25);
    ctx.fillText("🦌", x + 150, y + 25);

    // Magical harness
    ctx.strokeStyle = "#f8d56e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 105, y + 32);
    ctx.lineTo(x + 175, y + 32);
    ctx.stroke();

    // Boost trail
    if (keys[" "] && boost > 0) {
      ctx.fillStyle = "rgba(255,215,100,.8)";
      ctx.beginPath();
      ctx.moveTo(x - 5, y + 35);
      ctx.lineTo(x - 55, y + 20);
      ctx.lineTo(x - 55, y + 55);
      ctx.fill();
    }
  }

  function drawHUD() {
    ctx.fillStyle = "rgba(5,18,40,.82)";
    ctx.fillRect(18, 18, 285, 105);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 19px sans-serif";
    ctx.fillText("🎁 Presents: " + score + " / 5", 32, 49);
    ctx.fillText("🏠 Deliveries: " + deliveries + " / 3", 32, 77);
    ctx.fillText("❤️ Lives: " + lives, 32, 105);

    ctx.fillStyle = "#ffffff";
    ctx.font = "13px sans-serif";
    ctx.fillText("MAGIC BOOST", 700, 32);

    ctx.fillStyle = "#30445b";
    ctx.fillRect(700, 42, 165, 13);

    ctx.fillStyle = "#ffd66d";
    ctx.fillRect(700, 42, 165 * boost / 100, 13);
  }

  function overlap(a, b) {
    return a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y;
  }

  function update() {
    if (!running || paused || finished) return;

    frame++;

    const boosting = keys[" "] && boost > 0;
    const speed = boosting ? 6 : 3;

    if (boosting) {
      boost = Math.max(0, boost - 0.8);
    } else {
      boost = Math.min(100, boost + 0.18);
    }

    if (keys.ArrowUp || keys.w) player.y -= player.speed;
    if (keys.ArrowDown || keys.s) player.y += player.speed;
    if (keys.ArrowLeft || keys.a) player.y -= 1;
    if (keys.ArrowRight || keys.d) player.y += 1;

    player.y = Math.max(75, Math.min(385, player.y));

    world += speed;

    // Collect presents
    gifts.forEach(g => {
      if (g.found) return;

      const gx = g.x - world;

      if (overlap(
        { x: player.x + 20, y: player.y, w: 70, h: 60 },
        { x: gx, y: g.y - 25, w: 35, h: 40 }
      )) {
        g.found = true;
        score++;
        sound("gift");
        status("Wonderful! Santa collected a present. 🎁");
      }
    });

    // Deliver gifts at village houses
    houses.forEach((house, index) => {
      if (world + player.x > house && !deliveredHouses.includes(index)) {
        deliveredHouses.push(index);
        deliveries++;

        sound("complete");
        status("🎄 Gift delivered! The village is glowing!");

        if (deliveries === 3) {
          finish();
        }
      }
    });

    // Avoid obstacles
    obstacles.forEach(o => {
      const ox = o.x - world;

      if (
        !o.hit &&
        overlap(
          { x: player.x + 20, y: player.y + 8, w: 65, h: 48 },
          { x: ox, y: o.y, w: 48, h: 48 }
        )
      ) {
        o.hit = true;
        lives--;
        sound("jump");
        status("Snowstorm hit! Watch out, Santa!");

        if (lives <= 0) {
          gameOver();
        }
      }
    });

    if (world > 4200 && deliveries < 3) {
      status("Fly onward and reach the remaining village houses!");
    }
  }

  function finish() {
    if (finished) return;

    finished = true;
    sound("complete");
    status("🌟 Christmas rescued! Santa delivered all the gifts!");

    if (typeof window.northstarMissionComplete === "function") {
      window.northstarMissionComplete(1, 5, 500);
    }
  }

  function gameOver() {
    finished = true;
    status("Santa needs a rest! Press RESTART to try again.");
  }

  function drawOverlay(title, message) {
    ctx.fillStyle = "rgba(4,15,35,.78)";
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 37px sans-serif";
    ctx.fillText(title, W / 2, 225);

    ctx.font = "19px sans-serif";
    ctx.fillText(message, W / 2, 270);
    ctx.textAlign = "left";
  }

  function draw() {
    drawBackground();
    drawSnow();

    houses.forEach(drawHouse);
    drawGifts();
    drawObstacles();
    drawSanta();
    drawHUD();

    if (paused) {
      drawOverlay("⏸ GAME PAUSED", "Press RESUME to continue your flight.");
    }

    if (finished) {
      drawOverlay(
        deliveries >= 3 ? "🎄 CHRISTMAS RESCUED!" : "FLIGHT OVER",
        deliveries >= 3
          ? "Santa saved Christmas! Well done!"
          : "Press RESTART to fly again."
      );
    }
  }

  function loop(timestamp) {
    if (!running) return;

    if (!lastTime || timestamp - lastTime > 1000) {
      lastTime = timestamp;
    }

    update();
    draw();

    requestAnimationFrame(loop);
  }

  window.addEventListener("keydown", e => {
    const key = e.key === " " ? " " : e.key.toLowerCase();
    keys[key] = true;

    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
      e.preventDefault();
    }
  });

  window.addEventListener("keyup", e => {
    const key = e.key === " " ? " " : e.key.toLowerCase();
    keys[key] = false;
  });

  window.northstarStartGame = start;

  window.northstarPauseGame = () => {
    paused = !paused;
    status(paused ? "Flight paused." : "Keep flying, Santa!");
  };

  // Touch controls for mobile players
  const controls = document.createElement("div");
  controls.className = "sleigh-touch-controls";
  controls.innerHTML = `
    <button data-key="ArrowUp">▲</button>
    <button data-key="ArrowLeft">◀</button>
    <button data-key="ArrowDown">▼</button>
    <button data-key="ArrowRight">▶</button>
    <button data-key=" ">BOOST</button>
  `;

  canvas.parentElement.appendChild(controls);

  controls.querySelectorAll("button").forEach(button => {
    const key = button.dataset.key;

    button.addEventListener("pointerdown", e => {
      e.preventDefault();
      keys[key] = true;
    });

    ["pointerup", "pointerleave", "pointercancel"].forEach(event => {
      button.addEventListener(event, () => {
        keys[key] = false;
      });
    });
  });

  drawBackground();
  drawSanta();
  drawHUD();
})();
