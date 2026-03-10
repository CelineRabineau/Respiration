//Marche sur p5.js

let t = 0;
let growthInterval = 100;
let maxLeaves = 6;
let leaves = [];
let stemProgress = 0;
let stemMaxHeight = 200;
let lifeStage = "growing";
let lifeTimer = 0;
let fade = 255;
let particles = [];

function setup() {
  createCanvas(windowWidth, windowHeight);
  angleMode(DEGREES);
  noFill();

  for (let i = 0; i < 40; i++) {
    particles.push(new FloatingParticle());
  }
}

function draw() {
  drawStaticBackground();
  drawMountains();
  drawHills();
  drawAmbientParticles(t);

  translate(width / 2, height);

  // Breathing
  let breath = map(sin(t), -1, 1, 0.8, 1.2);

  // Plant lifecycle
  if (lifeStage === "growing") {
    if (frameCount % growthInterval === 0) {
      if (stemProgress < stemMaxHeight) {
        stemProgress += 40;
      } else if (leaves.length < maxLeaves) {
        leaves.push(leaves.length);
      }
    }
    if (leaves.length === maxLeaves && stemProgress >= stemMaxHeight) {
      lifeStage = "full";
      lifeTimer = 0;
    }
  } else if (lifeStage === "full") {
    lifeTimer++;
    if (lifeTimer > 300) {
      lifeStage = "dying";
      lifeTimer = 0;
    }
  } else if (lifeStage === "dying") {
    fade -= 2;
    if (fade <= 0) {
      resetPlant();
    }
  }

  let alphaMultiplier = lifeStage === "dying" ? fade / 255 : 1;

  drawStem(breath, alphaMultiplier);

  if (stemProgress >= stemMaxHeight) {
    push();
    translate(0, -stemMaxHeight * breath);
    for (let i = 0; i < leaves.length; i++) {
      let angle = map(i, 0, maxLeaves - 1, -60, 60);
      push();
      rotate(angle);
      drawBreathingLeaf(i, breath, alphaMultiplier);
      pop();
    }
    pop();
  }

  t += 0.01;
}

// --- Plant Drawing ---

function drawStem(breath, alphaMultiplier) {
  stroke(90, 130, 90, 100 * alphaMultiplier);
  strokeWeight(2);
  beginShape();
  for (let y = 0; y <= stemProgress; y += 10) {
    let sway = sin(t * 0.5 + y * 0.05) * 5 * (1 - y / stemMaxHeight);
    curveVertex(sway * breath * 0.3, -y * breath);
  }
  endShape();
}

function drawBreathingLeaf(index, breath, alphaMultiplier) {
  let baseSize = 40 + index * 3;
  let waveOffset = index * 10;

  let alpha = map(sin(t * 2 + index), -1, 1, 20, 60) * alphaMultiplier;
  stroke(120, 180, 160, alpha + 60);
  fill(120, 180, 160, alpha);

  beginShape();
  for (let a = 0; a <= 180; a += 5) {
    let r = baseSize + sin(a * 3 + t * 100 + waveOffset) * 6;
    let x = cos(a) * r * breath;
    let y = sin(a) * r * 0.5 * breath;
    curveVertex(x, y);
  }
  endShape(CLOSE);
}

// --- Static Background ---

function drawStaticBackground() {
  background(239, 249, 241); // soft stable greenish-white
}

function drawMountains() {
  noStroke();
  fill(190, 215, 195);
  beginShape();
  vertex(0, height - 220);
  vertex(100, height - 290);
  vertex(150, height - 260);
  vertex(200, height - 220);
  vertex(250, height - 260);
  vertex(300, height - 300);
  vertex(460, height - 210);
  vertex(600, height - 250);
  vertex(700, height - 310);
  vertex(850, height - 260);
  vertex(900, height - 300);
  vertex(1060, height - 210);
  vertex(1200, height - 250);
  vertex(1300, height - 310);
  vertex(width, height - 220);
  vertex(width, height);
  vertex(0, height);
  endShape(CLOSE);
}

function drawHills() {
  noStroke();
  fill(213, 242, 218);
  beginShape();
  vertex(0, height - 120);
  bezierVertex(150, height - 100, 600, height - 100, width, height - 130);
  vertex(width, height);
  vertex(0, height);
  endShape(CLOSE);
}

// --- Floating Pollen Particles ---

class FloatingParticle {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = random(width);
    this.y = random(height, height + 100);
    this.r = random(3, 6);
    this.speed = random(0.2, 0.4);
    this.offset = random(1000);
    this.wiggle = random(0.3, 1.5);
  }

  update(time) {
    this.x += sin(time * this.speed + this.offset) * this.wiggle;
    this.y -= this.speed;

    if (this.y < -10 || this.x < -10 || this.x > width + 10) {
      this.reset();
      this.y = height + random(20, 60);
    }
  }

  display() {
    fill(252, 244, 189); // light yellow
    noStroke();
    ellipse(this.x, this.y, this.r);
  }
}

function drawAmbientParticles(time) {
  for (let p of particles) {
    p.update(time);
    p.display();
  }
}

// --- Reset Plant ---

function resetPlant() {
  leaves = [];
  fade = 255;
  stemProgress = 0;
  lifeStage = "growing";
  lifeTimer = 0;
}
