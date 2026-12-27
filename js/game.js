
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
  // Deep winter night sky
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, "#071329");
  gradient.addColorStop(0.55, "#163d62");
  gradient.addColorStop(1, "#91c5df");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  
  // Smooth, glowing Northern Lights
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.lineCap = "round";

  const auroraColors = [
    "rgba(40,255,170,0.24)",
    "rgba(50,220,255,0.20)",
    "rgba(160,100,255,0.18)"
  ];

  auroraColors.forEach((color, i) => {
    const phase = frame * 0.018 + i * 2;
    const gradient = ctx.createLinearGradient(0, 20, 0, 290);

    gradient.addColorStop(0, "rgba(20,255,180,0)");
    gradient.addColorStop(0.5, color);
    gradient.addColorStop(1, "rgba(50,180,255,0)");

    ctx.strokeStyle = gradient;
    ctx.lineWidth = 42;
    ctx.shadowColor = color;
    ctx.shadowBlur = 28;

    ctx.beginPath();
    ctx.moveTo(-50, 125 + Math.sin(phase) * 25);
    ctx.bezierCurveTo(
      220, 15 + Math.sin(phase + 1) * 45,
      530, 235 + Math.cos(phase) * 40,
      950, 65 + Math.sin(phase + 2) * 35
    );
    ctx.stroke();
  });

  ctx.shadowBlur = 0;
  ctx.restore();


  // Glowing moon
  const moonGlow = ctx.createRadialGradient(
    740, 90, 8, 740, 90, 100
  );
  moonGlow.addColorStop(0, "rgba(255,240,189,.35)");
  moonGlow.addColorStop(1, "rgba(255,240,189,0)");

  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(740, 90, 100, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fff0bd";
  ctx.beginPath();
  ctx.arc(740, 90, 35, 0, Math.PI * 2);
  ctx.fill();

  // Twinkling stars
  for (let i = 0; i < 85; i++) {
    const x = ((i * 137 - world * 0.12) % W + W) % W;
    const y = (i * 71) % 260;
    const twinkle = 0.35 + (Math.sin(frame * 0.07 + i) + 1) * 0.3;

    ctx.globalAlpha = twinkle;
    ctx.fillStyle = i % 8 === 0 ? "#ffe9a6" : "#ffffff";

    ctx.beginPath();
    ctx.arc(x, y, i % 8 === 0 ? 2.5 : 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;

  // Distant snowy mountains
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

    // Snow on tree
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 4, 380, 8, 5);

    // Tree trunk
    ctx.fillStyle = "#9b623b";
    ctx.fillRect(x - 5, 440, 10, 18);

    // Colorful Christmas lights
    const lightColors = ["#ffdf70", "#ff6b82", "#79f5d0"];
    lightColors.forEach((color, j) => {
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.6 + Math.sin(frame * 0.1 + i + j) * 0.4;
      ctx.beginPath();
      ctx.arc(x - 12 + j * 12, 405 + j * 8, 3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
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

  if (screenX < -120 || screenX > W + 120) return;

  const glow = 0.65 + Math.sin(frame * 0.08) * 0.2;

  // Warm light around the house
  const light = ctx.createRadialGradient(
    screenX, 405, 5, screenX, 405, 100
  );
  light.addColorStop(0, "rgba(255,205,100,.24)");
  light.addColorStop(1, "rgba(255,205,100,0)");

  ctx.fillStyle = light;
  ctx.fillRect(screenX - 100, 300, 200, 180);

  // House walls
  ctx.fillStyle = "#a94442";
  ctx.fillRect(screenX - 43, 370, 86, 78);

  // Snow-covered roof
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(screenX - 58, 375);
  ctx.lineTo(screenX, 320);
  ctx.lineTo(screenX + 58, 375);
  ctx.closePath();
  ctx.fill();

  // Roof decoration
  ctx.strokeStyle = "#d52f45";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(screenX - 42, 369);
  ctx.lineTo(screenX, 331);
  ctx.lineTo(screenX + 42, 369);
  ctx.stroke();

  // Glowing windows
  ctx.fillStyle = `rgba(255,210,100,${glow})`;
  ctx.fillRect(screenX - 32, 390, 18, 22);
  ctx.fillRect(screenX + 14, 390, 18, 22);

  // Window frames
  ctx.strokeStyle = "#fff0bd";
  ctx.lineWidth = 3;
  ctx.strokeRect(screenX - 32, 390, 18, 22);
  ctx.strokeRect(screenX + 14, 390, 18, 22);

  // Door
  ctx.fillStyle = "#713b35";
  ctx.fillRect(screenX - 10, 407, 22, 41);

  // Door handle
  ctx.fillStyle = "#ffd66d";
  ctx.beginPath();
  ctx.arc(screenX + 7, 430, 2, 0, Math.PI * 2);
  ctx.fill();

  // Christmas wreath
  ctx.strokeStyle = "#31834c";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(screenX, 384, 9, 0, Math.PI * 2);
  ctx.stroke();

  // Decorative lights
  ["#ff5252", "#ffe16b", "#68e5bc", "#9b8cff"].forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(screenX - 28 + i * 18, 355, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Chimney
  ctx.fillStyle = "#8b5142";
  ctx.fillRect(screenX + 24, 330, 13, 27);

  // Smoke
  ctx.fillStyle = "rgba(255,255,255,.35)";
  ctx.beginPath();
  ctx.arc(screenX + 32, 319 - Math.sin(frame * .05) * 5, 7, 0, Math.PI * 2);
  ctx.fill();

 // Christmas tree
ctx.fillStyle = "#176b48";
ctx.beginPath();
ctx.moveTo(screenX - 82, 355);
ctx.lineTo(screenX - 112, 425);
ctx.lineTo(screenX - 52, 425);
ctx.closePath();
ctx.fill();

ctx.fillStyle = "#ffd54f";
ctx.beginPath();
ctx.arc(screenX - 82, 350, 6, 0, Math.PI * 2);
ctx.fill();

ctx.fillStyle = "#d52e45";
ctx.fillRect(screenX - 85, 425, 6, 20);
}

  function drawGifts() {
    gifts.forEach(g => {
      if (g.found) return;
      const x = g.x - world;
      if (x < -40 || x > W + 40) return;

      const y = g.y + Math.sin(frame * 0.07 + g.x) * 7;

      ctx.save();

      ctx.fillStyle = "rgba(255,215,80,0.25)";
      ctx.beginPath();
      ctx.arc(x, y - 7, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#e53945";
      ctx.fillRect(x - 14, y - 17, 28, 25);

      ctx.fillStyle = "#ffd54f";
      ctx.fillRect(x - 18, y - 22, 36, 7);

      ctx.fillStyle = "#fff3c4";
      ctx.fillRect(x - 3, y - 17, 6, 25);

      ctx.strokeStyle = "#ffd54f";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x - 5, y - 25, 6, 4, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 5, y - 25, 6, 4, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    });
  }

function drawObstacles() {
    obstacles.forEach(o => {
      const x = o.x - world;
      if (x < -70 || x > W + 70) return;

      ctx.font = "48px serif";
      ctx.fillText(o.type === "cloud" ? "CLOUD" : "SNOW", x, o.y + 35);
    });
  }

  
function drawSanta() {
  const bob = Math.sin(frame * 0.09) * 5;
  const x = player.x;
  const y = player.y + bob;

  // Magical flight trail
  for (let i = 0; i < 9; i++) {
    const px = x - 15 - ((frame * 2 + i * 19) % 95);
    const py = y + 25 + Math.sin(frame * 0.08 + i) * 15;

    ctx.fillStyle = i % 2 ? "#ffe8a3" : "#9cecff";
    ctx.globalAlpha = 0.65 - i * 0.055;
    ctx.beginPath();
    ctx.arc(px, py, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Reindeer harness
  ctx.strokeStyle = "#d9a94e";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 75, y + 43);
  ctx.lineTo(x + 200, y + 37);
  ctx.stroke();

  // Animated reindeer
  for (let i = 0; i < 2; i++) {
    const rx = x + 125 + i * 48;
    const ry = y + 12 + Math.sin(frame * 0.1 + i) * 3;
    const leg = Math.sin(frame * 0.25 + i) * 7;

    // Legs
    ctx.strokeStyle = "#85502e";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";

    for (let j = 0; j < 2; j++) {
      ctx.beginPath();
      ctx.moveTo(rx + 12 + j * 12, ry + 35);
      ctx.lineTo(rx + 12 + j * 12 + leg, ry + 49);
      ctx.stroke();
    }

    // Body
    ctx.fillStyle = "#a96b3c";
    ctx.beginPath();
    ctx.ellipse(rx + 18, ry + 26, 24, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Neck and head
    ctx.beginPath();
    ctx.ellipse(rx + 37, ry + 13, 9, 19, -0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(rx + 43, ry + 2, 11, 0, Math.PI * 2);
    ctx.fill();

    // Nose and eye
    ctx.fillStyle = i === 0 ? "#ff5555" : "#f5d0a5";
    ctx.beginPath();
    ctx.arc(rx + 52, ry + 7, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#211b18";
    ctx.beginPath();
    ctx.arc(rx + 45, ry - 1, 2, 0, Math.PI * 2);
    ctx.fill();

    // Antlers
    ctx.strokeStyle = "#e5c18d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rx + 41, ry - 7);
    ctx.lineTo(rx + 35, ry - 21);
    ctx.lineTo(rx + 28, ry - 24);
    ctx.moveTo(rx + 35, ry - 18);
    ctx.lineTo(rx + 40, ry - 25);
    ctx.stroke();

    // Harness bell
    ctx.fillStyle = "#ffd45c";
    ctx.beginPath();
    ctx.arc(rx + 18, ry + 17, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sleigh runners
  ctx.strokeStyle = "#f2c45e";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 60);
  ctx.quadraticCurveTo(x + 30, y + 82, x + 115, y + 58);
  ctx.stroke();

  // Sleigh base
  ctx.fillStyle = "#a51f35";
  ctx.beginPath();
  ctx.moveTo(x - 3, y + 23);
  ctx.lineTo(x + 88, y + 23);
  ctx.lineTo(x + 108, y + 48);
  ctx.lineTo(x + 18, y + 48);
  ctx.closePath();
  ctx.fill();

  // Gold trim
  ctx.fillStyle = "#ffd66d";
  ctx.fillRect(x + 8, y + 43, 90, 5);

  // Sleigh backrest
  ctx.fillStyle = "#d52e45";
  ctx.fillRect(x + 2, y + 4, 12, 35);

  // Santa's body
  ctx.fillStyle = "#c9253e";
  ctx.beginPath();
  ctx.ellipse(x + 48, y + 25, 24, 21, 0, 0, Math.PI * 2);
  ctx.fill();

  // Santa's face
  ctx.fillStyle = "#ffd2ac";
  ctx.beginPath();
  ctx.arc(x + 48, y + 1, 18, 0, Math.PI * 2);
  ctx.fill();

  // Beard
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(x + 31, y + 5);
  ctx.quadraticCurveTo(x + 47, y + 43, x + 65, y + 5);
  ctx.quadraticCurveTo(x + 48, y + 20, x + 31, y + 5);
  ctx.fill();

  // Eyes
  ctx.fillStyle = "#252535";
  ctx.beginPath();
  ctx.arc(x + 42, y, 2, 0, Math.PI * 2);
  ctx.arc(x + 54, y, 2, 0, Math.PI * 2);
  ctx.fill();

  // Santa hat
  ctx.fillStyle = "#d92740";
  ctx.beginPath();
  ctx.moveTo(x + 29, y - 9);
  ctx.lineTo(x + 47, y - 34);
  ctx.lineTo(x + 65, y - 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + 28, y - 11, 39, 7);

  ctx.beginPath();
  ctx.arc(x + 48, y - 34, 6, 0, Math.PI * 2);
  ctx.fill();

  // Santa's gift sack
  ctx.fillStyle = "#397d4c";
  ctx.beginPath();
  ctx.ellipse(x + 76, y + 13, 13, 17, -0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffd66d";
  ctx.fillRect(x + 69, y - 5, 15, 4);

  ctx.lineCap = "butt";
}


  function drawHUD() {
    ctx.fillStyle = "rgba(5,18,40,.82)";
    ctx.fillRect(18, 18, 285, 105);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 19px sans-serif";
    ctx.fillText("PRESENTS: " + score + " / 5", 32, 49);
    ctx.fillText("DELIVERIES: " + deliveries + " / 3", 32, 77);
    ctx.fillText("LIVES: " + lives, 32, 105);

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
    const speed = boosting ? 2.5 : 1.5;

    if (boosting) {
      boost = Math.max(0, boost - 0.8);
    } else {
      boost = Math.min(100, boost + 0.18);
    }

    if (keys.arrowup || keys.w) player.y -= player.speed;
    if (keys.arrowdown || keys.s) player.y += player.speed;
    if (keys.arrowleft || keys.a) player.x -= player.speed;
if (keys.arrowright || keys.d) player.x += player.speed;

    player.y = Math.max(75, Math.min(385, player.y));
    player.x = Math.max(20, Math.min(W - 120, player.x));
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

if (typeof window.northstarGiftCollected === "function") {
  window.northstarGiftCollected();
}

sound("gift");
        status("Santa collected a present!");
      }
    });

    // Deliver gifts at village houses
    houses.forEach((house, index) => {
      if (
  world + player.x > house &&
  !deliveredHouses.includes(index) &&
  score > deliveries
) {
        deliveredHouses.push(index);
        deliveries++;

        sound("complete");
        status("GIFT DELIVERED! The village is glowing!");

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
    status("CHRISTMAS RESCUED! Santa delivered all the gifts!");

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
      drawOverlay("GAME PAUSED", "Press RESUME to continue your flight.");
    }

    if (finished) {
      drawOverlay(
        deliveries >= 3 ? "CHRISTMAS RESCUED!" : "FLIGHT OVER",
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
    <button data-key="ArrowUp">UP</button>
    <button data-key="ArrowLeft">LEFT</button>
    <button data-key="ArrowDown">DOWN</button>
    <button data-key="ArrowRight">RIGHT</button>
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







