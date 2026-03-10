(function () {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const scoreValue = document.getElementById("scoreValue");
  const bestValue = document.getElementById("bestValue");
  const difficultyValue = document.getElementById("difficultyValue");
  const startOverlay = document.getElementById("startOverlay");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const startButton = document.getElementById("startButton");
  const restartButton = document.getElementById("restartButton");
  const gameOverTitle = document.getElementById("gameOverTitle");
  const gameOverText = document.getElementById("gameOverText");

  const MOODS = ["Calm", "Breezy", "Busy", "Swift", "Wild", "Tempest"];
  const OBSTACLE_TYPES = [
    {
      name: "lotus patch",
      width: 76,
      height: 48,
      hitScale: 0.74,
      draw(ctx, obstacle, time) {
        const bob = Math.sin(time * 3 + obstacle.seed) * 2;
        ctx.save();
        ctx.translate(obstacle.x, obstacle.y + bob);
        for (let i = 0; i < 5; i += 1) {
          const angle = obstacle.seed + i * 1.2;
          const dx = Math.cos(angle) * 16;
          const dy = Math.sin(angle) * 10;
          ctx.fillStyle = i % 2 === 0 ? "#3a845c" : "#2e6f4d";
          drawLeaf(ctx, dx, dy, 17, 10, angle * 0.4);
        }
        ctx.fillStyle = "#f7c6d3";
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
    },
    {
      name: "floating crate",
      width: 62,
      height: 56,
      hitScale: 0.82,
      draw(ctx, obstacle, time) {
        const bob = Math.sin(time * 2.6 + obstacle.seed) * 3;
        ctx.save();
        ctx.translate(obstacle.x, obstacle.y + bob);
        ctx.fillStyle = "#8b5a3c";
        roundRect(ctx, -24, -18, 48, 36, 8);
        ctx.fill();
        ctx.strokeStyle = "rgba(40, 18, 8, 0.35)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-12, -18);
        ctx.lineTo(-12, 18);
        ctx.moveTo(12, -18);
        ctx.lineTo(12, 18);
        ctx.moveTo(-24, 0);
        ctx.lineTo(24, 0);
        ctx.stroke();
        ctx.restore();
      },
    },
    {
      name: "reed cluster",
      width: 64,
      height: 74,
      hitScale: 0.7,
      draw(ctx, obstacle, time) {
        ctx.save();
        ctx.translate(obstacle.x, obstacle.y);
        for (let i = -3; i <= 3; i += 1) {
          const sway = Math.sin(time * 3.2 + obstacle.seed + i) * 5;
          ctx.strokeStyle = i % 2 === 0 ? "#638b43" : "#7aa353";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(i * 7, 28);
          ctx.quadraticCurveTo(i * 6 + sway, -10, i * 8 + sway, -34);
          ctx.stroke();
        }
        ctx.restore();
      },
    },
    {
      name: "market buoy",
      width: 50,
      height: 70,
      hitScale: 0.75,
      draw(ctx, obstacle, time) {
        const bob = Math.sin(time * 2.3 + obstacle.seed) * 4;
        ctx.save();
        ctx.translate(obstacle.x, obstacle.y + bob);
        ctx.fillStyle = "#f4a261";
        ctx.beginPath();
        ctx.arc(0, 8, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f8e16c";
        ctx.fillRect(-6, -26, 12, 24);
        ctx.beginPath();
        ctx.moveTo(0, -42);
        ctx.lineTo(-14, -18);
        ctx.lineTo(14, -18);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      },
    },
  ];

  class Shikara {
    constructor(game) {
      this.game = game;
      this.reset();
    }

    reset() {
      this.x = this.game.width * 0.22;
      this.y = this.game.height * 0.66;
      this.vx = 0;
      this.vy = 0;
      this.width = 112;
      this.height = 54;
      this.hitRadius = 24;
      this.dragTarget = null;
    }

    update(dt, controls) {
      const bounds = this.game.getWaterBounds();
      const accel = 1020;
      const damping = 0.9;
      const inputX = Number(controls.right) - Number(controls.left);
      const inputY = Number(controls.down) - Number(controls.up);

      if (controls.pointerActive && controls.pointer) {
        const dx = controls.pointer.x - this.x;
        const dy = controls.pointer.y - this.y;
        this.vx += dx * dt * 7.5;
        this.vy += dy * dt * 7.5;
      } else {
        this.vx += inputX * accel * dt;
        this.vy += inputY * accel * dt;
      }

      this.vx *= damping;
      this.vy *= damping;

      const maxSpeed = 440;
      this.vx = clamp(this.vx, -maxSpeed, maxSpeed);
      this.vy = clamp(this.vy, -maxSpeed, maxSpeed);

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      this.x = clamp(this.x, bounds.left, bounds.right);
      this.y = clamp(this.y, bounds.top, bounds.bottom);
    }

    draw(ctx, time) {
      const tilt = clamp(this.vy * 0.0009, -0.18, 0.18);
      const rock = Math.sin(time * 4) * 0.03;
      const angle = tilt + rock;

      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(angle);

      ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
      ctx.beginPath();
      ctx.ellipse(-12, 24, 46, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#6a3f2b";
      ctx.beginPath();
      ctx.moveTo(-56, 8);
      ctx.quadraticCurveTo(-6, 32, 56, 8);
      ctx.quadraticCurveTo(0, -16, -56, 8);
      ctx.fill();

      ctx.fillStyle = "#8a563d";
      ctx.fillRect(-40, -20, 80, 10);

      ctx.fillStyle = "#c17c54";
      ctx.fillRect(-35, -20, 6, 28);
      ctx.fillRect(29, -20, 6, 28);

      ctx.fillStyle = "#e9dec6";
      roundRect(ctx, -33, -20, 66, 30, 6);
      ctx.fill();

      ctx.fillStyle = "#f3ede3";
      roundRect(ctx, -27, -16, 54, 18, 5);
      ctx.fill();

      ctx.strokeStyle = "#4d2e20";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(40, 0);
      ctx.lineTo(66, 26);
      ctx.stroke();

      ctx.restore();
    }
  }

  class Obstacle {
    constructor(game, type, x, y, speed) {
      this.game = game;
      this.type = type;
      this.x = x;
      this.y = y;
      this.speed = speed;
      this.width = type.width;
      this.height = type.height;
      this.hitRadius = Math.min(this.width, this.height) * 0.5 * type.hitScale;
      this.scored = false;
      this.seed = Math.random() * Math.PI * 2;
    }

    update(dt) {
      this.x -= this.speed * dt;
    }

    draw(ctx, time) {
      this.type.draw(ctx, this, time);
      drawWaterShadow(ctx, this.x, this.y + this.height * 0.3, this.width * 0.55);
    }

    isOffscreen() {
      return this.x + this.width < -120;
    }
  }

  class Game {
    constructor() {
      this.width = canvas.clientWidth || 1200;
      this.height = canvas.clientHeight || 720;
      this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      this.controls = {
        up: false,
        down: false,
        left: false,
        right: false,
        pointerActive: false,
        pointer: null,
      };
      this.player = new Shikara(this);
      this.obstacles = [];
      this.ripples = [];
      this.sparkles = [];
      this.state = "idle";
      this.score = 0;
      this.best = Number(window.localStorage.getItem("dal-lake-drift-best") || 0);
      this.time = 0;
      this.spawnTimer = 0;
      this.difficulty = 1;
      this.speed = 250;
      this.lastObstacleName = "an obstacle";
      this.lastTimestamp = 0;

      this.resize();
      this.seedWater();
      this.updateHud();
      this.bindEvents();
      requestAnimationFrame((timestamp) => this.frame(timestamp));
    }

    bindEvents() {
      window.addEventListener("resize", () => this.resize());
      window.addEventListener("keydown", (event) => this.onKey(event, true));
      window.addEventListener("keyup", (event) => this.onKey(event, false));

      const updatePointer = (event) => {
        const rect = canvas.getBoundingClientRect();
        this.controls.pointer = {
          x: ((event.clientX - rect.left) / rect.width) * this.width,
          y: ((event.clientY - rect.top) / rect.height) * this.height,
        };
      };

      canvas.addEventListener("pointerdown", (event) => {
        updatePointer(event);
        this.controls.pointerActive = true;
        if (this.state !== "running") {
          this.start();
        }
      });

      canvas.addEventListener("pointermove", (event) => {
        if (this.controls.pointerActive) {
          updatePointer(event);
        }
      });

      window.addEventListener("pointerup", () => {
        this.controls.pointerActive = false;
      });

      startButton.addEventListener("click", () => this.start());
      restartButton.addEventListener("click", () => this.start());
    }

    onKey(event, isDown) {
      const key = event.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "w", "a", "s", "d"].includes(key)) {
        event.preventDefault();
      }

      if (key === "arrowup" || key === "w") {
        this.controls.up = isDown;
      }
      if (key === "arrowdown" || key === "s") {
        this.controls.down = isDown;
      }
      if (key === "arrowleft" || key === "a") {
        this.controls.left = isDown;
      }
      if (key === "arrowright" || key === "d") {
        this.controls.right = isDown;
      }

      if (key === " " && isDown && this.state !== "running") {
        this.start();
      }
    }

    resize() {
      const rect = canvas.getBoundingClientRect();
      this.width = rect.width || 1200;
      this.height = rect.height || 720;
      this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(this.width * this.pixelRatio);
      canvas.height = Math.round(this.height * this.pixelRatio);
      ctx.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
      this.player.reset();
      this.seedWater();
    }

    seedWater() {
      this.sparkles = Array.from({ length: 28 }, () => ({
        x: Math.random() * this.width,
        y: this.height * 0.42 + Math.random() * this.height * 0.48,
        alpha: 0.18 + Math.random() * 0.35,
        size: 1 + Math.random() * 3,
        phase: Math.random() * Math.PI * 2,
      }));
      this.ripples = Array.from({ length: 11 }, () => ({
        x: Math.random() * this.width,
        y: this.height * (0.52 + Math.random() * 0.36),
        radius: 14 + Math.random() * 42,
        speed: 8 + Math.random() * 14,
      }));
    }

    getWaterBounds() {
      return {
        left: this.width * 0.15,
        right: this.width * 0.43,
        top: this.height * 0.44,
        bottom: this.height * 0.85,
      };
    }

    start() {
      this.state = "running";
      this.score = 0;
      this.time = 0;
      this.spawnTimer = 1.1;
      this.difficulty = 1;
      this.speed = 250;
      this.obstacles = [];
      this.controls.pointerActive = false;
      this.lastObstacleName = "an obstacle";
      this.player.reset();
      startOverlay.classList.add("hidden");
      gameOverOverlay.classList.add("hidden");
      this.updateHud();
    }

    endGame() {
      this.state = "gameover";
      this.best = Math.max(this.best, this.score);
      window.localStorage.setItem("dal-lake-drift-best", String(this.best));
      gameOverTitle.textContent = `${capitalize(this.lastObstacleName)} struck your shikara.`;
      gameOverText.textContent = `You dodged ${this.score} obstacle${this.score === 1 ? "" : "s"}.`;
      gameOverOverlay.classList.remove("hidden");
      this.updateHud();
    }

    spawnObstacleSet() {
      const laneTop = this.height * 0.46;
      const laneBottom = this.height * 0.84;
      const baseSpeed = this.speed + 18 + Math.random() * 54;
      const xStart = this.width + 90;
      const safeGap = clamp(160 - this.difficulty * 8, 102, 170);
      const patternRoll = Math.random();

      if (this.difficulty > 2.2 && patternRoll > 0.62) {
        const firstY = randomRange(laneTop + 40, laneBottom - 40);
        let secondY = randomRange(laneTop + 40, laneBottom - 40);
        if (Math.abs(secondY - firstY) < safeGap) {
          secondY = clamp(firstY + safeGap * (Math.random() > 0.5 ? 1 : -1), laneTop + 40, laneBottom - 40);
        }
        this.obstacles.push(this.makeObstacle(xStart, firstY, baseSpeed));
        this.obstacles.push(this.makeObstacle(xStart + randomRange(120, 185), secondY, baseSpeed + randomRange(0, 28)));
      } else if (this.difficulty > 4.2 && patternRoll < 0.2) {
        const centerY = randomRange(laneTop + 70, laneBottom - 70);
        this.obstacles.push(this.makeObstacle(xStart, centerY - 90, baseSpeed));
        this.obstacles.push(this.makeObstacle(xStart + 110, centerY + 10, baseSpeed + 12));
        this.obstacles.push(this.makeObstacle(xStart + 220, centerY + 100, baseSpeed + 18));
      } else {
        this.obstacles.push(
          this.makeObstacle(xStart, randomRange(laneTop + 42, laneBottom - 42), baseSpeed),
        );
      }
    }

    makeObstacle(x, y, speed) {
      const type = OBSTACLE_TYPES[Math.floor(Math.random() * OBSTACLE_TYPES.length)];
      return new Obstacle(this, type, x, y, speed);
    }

    update(dt) {
      this.time += dt;
      advanceRipples(this.ripples, dt, this.width, this.height);

      if (this.state !== "running") {
        return;
      }

      this.difficulty = 1 + Math.min(5.3, this.time / 18 + this.score / 18);
      this.speed = 250 + this.difficulty * 28;
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnObstacleSet();
        this.spawnTimer = clamp(1.42 - this.difficulty * 0.12 + Math.random() * 0.28, 0.54, 1.45);
      }

      this.player.update(dt, this.controls);

      for (const obstacle of this.obstacles) {
        obstacle.update(dt);

        if (!obstacle.scored && obstacle.x + obstacle.width * 0.5 < this.player.x - this.player.width * 0.45) {
          obstacle.scored = true;
          this.score += 1;
          this.updateHud();
        }

        if (circlesCollide(this.player.x, this.player.y, this.player.hitRadius, obstacle.x, obstacle.y, obstacle.hitRadius)) {
          this.lastObstacleName = obstacle.type.name;
          this.endGame();
        }
      }

      this.obstacles = this.obstacles.filter((obstacle) => !obstacle.isOffscreen());
      this.updateHud();
    }

    updateHud() {
      scoreValue.textContent = String(this.score);
      bestValue.textContent = String(Math.max(this.best, this.score));
      difficultyValue.textContent = MOODS[Math.min(MOODS.length - 1, Math.floor(this.difficulty - 1))];
    }

    draw() {
      ctx.clearRect(0, 0, this.width, this.height);
      this.drawSky();
      this.drawMountains();
      this.drawHouseboats();
      this.drawWater();

      for (const obstacle of this.obstacles) {
        obstacle.draw(ctx, this.time);
      }

      this.drawPlayerWake();
      this.player.draw(ctx, this.time);
      this.drawForegroundLotus();
    }

    drawSky() {
      const sky = ctx.createLinearGradient(0, 0, 0, this.height * 0.52);
      sky.addColorStop(0, "#ffc87a");
      sky.addColorStop(0.55, "#f6a574");
      sky.addColorStop(1, "#d26d69");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, this.width, this.height);

      ctx.fillStyle = "rgba(255, 239, 184, 0.8)";
      ctx.beginPath();
      ctx.arc(this.width * 0.72, this.height * 0.18, this.height * 0.08, 0, Math.PI * 2);
      ctx.fill();

      drawCloud(ctx, this.width * 0.2, this.height * 0.16, 0.9);
      drawCloud(ctx, this.width * 0.5, this.height * 0.1, 0.65);
      drawCloud(ctx, this.width * 0.82, this.height * 0.26, 0.72);
    }

    drawMountains() {
      const horizon = this.height * 0.42;
      ctx.fillStyle = "#29495b";
      ctx.beginPath();
      ctx.moveTo(0, horizon);
      ctx.lineTo(this.width * 0.12, this.height * 0.21);
      ctx.lineTo(this.width * 0.22, horizon);
      ctx.lineTo(this.width * 0.35, this.height * 0.15);
      ctx.lineTo(this.width * 0.48, horizon);
      ctx.lineTo(this.width * 0.66, this.height * 0.18);
      ctx.lineTo(this.width * 0.79, horizon);
      ctx.lineTo(this.width * 0.9, this.height * 0.24);
      ctx.lineTo(this.width, horizon);
      ctx.lineTo(this.width, this.height);
      ctx.lineTo(0, this.height);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(245, 248, 255, 0.85)";
      drawSnowCap(
        ctx,
        this.width * 0.12,
        this.height * 0.21,
        this.width * 0.033,
        this.height * 0.055,
      );
      drawSnowCap(
        ctx,
        this.width * 0.35,
        this.height * 0.15,
        this.width * 0.043,
        this.height * 0.07,
      );
      drawSnowCap(
        ctx,
        this.width * 0.66,
        this.height * 0.18,
        this.width * 0.047,
        this.height * 0.065,
      );
    }

    drawHouseboats() {
      const baseY = this.height * 0.43;
      const boats = [
        { x: this.width * 0.58, scale: 0.9, hue: "#72503d" },
        { x: this.width * 0.73, scale: 1.05, hue: "#855d42" },
        { x: this.width * 0.87, scale: 0.78, hue: "#664633" },
      ];

      for (const boat of boats) {
        drawHouseboat(ctx, boat.x, baseY, boat.scale, boat.hue);
      }
    }

    drawWater() {
      const waterTop = this.height * 0.39;
      const water = ctx.createLinearGradient(0, waterTop, 0, this.height);
      water.addColorStop(0, "#2b7085");
      water.addColorStop(0.55, "#1a5870");
      water.addColorStop(1, "#11394f");
      ctx.fillStyle = water;
      ctx.fillRect(0, waterTop, this.width, this.height - waterTop);

      ctx.fillStyle = "rgba(255, 221, 159, 0.15)";
      ctx.fillRect(0, waterTop, this.width, 10);

      for (const ripple of this.ripples) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(ripple.x, ripple.y, ripple.radius, ripple.radius * 0.25, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (const sparkle of this.sparkles) {
        const flicker = 0.4 + Math.sin(this.time * 2 + sparkle.phase) * 0.3;
        ctx.fillStyle = `rgba(255, 246, 214, ${sparkle.alpha * flicker})`;
        ctx.fillRect(sparkle.x, sparkle.y, sparkle.size * 2.2, sparkle.size);
      }
    }

    drawPlayerWake() {
      for (let i = 0; i < 3; i += 1) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.15 - i * 0.03})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(
          this.player.x - 40 - i * 14,
          this.player.y + 18 + i * 4,
          18 + i * 8,
          6 + i * 2,
          0,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
    }

    drawForegroundLotus() {
      const y = this.height * 0.89;
      drawLeaf(ctx, this.width * 0.1, y, 28, 16, 0.24);
      drawLeaf(ctx, this.width * 0.17, y + 14, 22, 14, -0.1);
      drawLeaf(ctx, this.width * 0.9, y - 10, 26, 15, -0.28);
      ctx.fillStyle = "#f5b7c7";
      ctx.beginPath();
      ctx.arc(this.width * 0.13, y - 4, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(this.width * 0.88, y - 16, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    frame(timestamp) {
      if (!this.lastTimestamp) {
        this.lastTimestamp = timestamp;
      }
      const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.033);
      this.lastTimestamp = timestamp;
      this.update(dt);
      this.draw();
      requestAnimationFrame((next) => this.frame(next));
    }
  }

  function advanceRipples(ripples, dt, width, height) {
    for (const ripple of ripples) {
      ripple.x -= ripple.speed * dt;
      if (ripple.x < -80) {
        ripple.x = width + Math.random() * 140;
        ripple.y = height * (0.5 + Math.random() * 0.35);
        ripple.radius = 16 + Math.random() * 44;
      }
    }
  }

  function drawHouseboat(ctx, x, y, scale, hullColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.fillRect(-58, 22, 116, 4);
    ctx.fillStyle = hullColor;
    roundRect(ctx, -58, -4, 116, 28, 10);
    ctx.fill();
    ctx.fillStyle = "#d9bf86";
    roundRect(ctx, -46, -34, 92, 34, 12);
    ctx.fill();
    ctx.fillStyle = "#fff1c8";
    for (let i = -1; i <= 1; i += 1) {
      roundRect(ctx, i * 23 - 10, -24, 20, 14, 4);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCloud(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "rgba(255, 244, 232, 0.52)";
    ctx.beginPath();
    ctx.arc(0, 0, 28, Math.PI, Math.PI * 2);
    ctx.arc(24, -10, 24, Math.PI, Math.PI * 2);
    ctx.arc(48, 0, 20, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSnowCap(ctx, peakX, peakY, halfWidth, height) {
    ctx.beginPath();
    ctx.moveTo(peakX - halfWidth, peakY + height);
    ctx.lineTo(peakX - halfWidth * 0.42, peakY + height * 0.28);
    ctx.lineTo(peakX, peakY);
    ctx.lineTo(peakX + halfWidth * 0.34, peakY + height * 0.34);
    ctx.lineTo(peakX + halfWidth, peakY + height);
    ctx.lineTo(peakX + halfWidth * 0.38, peakY + height * 0.82);
    ctx.lineTo(peakX + halfWidth * 0.14, peakY + height * 0.56);
    ctx.lineTo(peakX - halfWidth * 0.08, peakY + height * 0.92);
    ctx.lineTo(peakX - halfWidth * 0.32, peakY + height * 0.58);
    ctx.closePath();
    ctx.fill();
  }

  function drawWaterShadow(ctx, x, y, width) {
    ctx.fillStyle = "rgba(7, 20, 29, 0.18)";
    ctx.beginPath();
    ctx.ellipse(x, y, width, width * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawLeaf(ctx, x, y, width, height, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.beginPath();
    ctx.moveTo(-width, 0);
    ctx.quadraticCurveTo(0, -height, width, 0);
    ctx.quadraticCurveTo(0, height, -width, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
  }

  function circlesCollide(x1, y1, r1, x2, y2, r2) {
    const dx = x1 - x2;
    const dy = y1 - y2;
    return dx * dx + dy * dy < (r1 + r2) * (r1 + r2);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function randomRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function capitalize(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  new Game();
})();
