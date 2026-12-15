let system;
let water;
let dolphins = [];
let sparks = [];
let score = 0;
let activeDolphins = 0;

function setup() {
    createCanvas(600, 600);
    textAlign(CENTER, CENTER);
    resetScene();
}

function resetScene() {
    system = new ParticleSystem(width / 2, height / 2);
    water = new Water();
    dolphins = [];
    sparks = [];
    score = 0;
    activeDolphins = 0;

    createDolphins();
}

// 돌고래가 뛰어오를 자리를 미리 정해 둡니다.
function createDolphins() {
    for (let i = 0; i < 10; i++) {
        for (let tries = 0; tries < 30; tries++) {
            const x = random(50, width - 50);
            const y = random(50, height - 50);

            if (dist(x, y, width / 2, height / 2) < 90) continue;
            if (dolphins.some(dolphin => dist(x, y, dolphin.x, dolphin.y) < 70)) continue;

            dolphins.push(new Dolphin(x, y));
            break;
        }
    }
}

function draw() {
    background(0);

    system.aimAt(mouseX, mouseY);
    system.update();

    updateDolphins();
    updateShots();
    updateSparks();

    water.update();
    water.show();

    for (const dolphin of dolphins) dolphin.show();

    system.show();
    drawSprinkler();
    drawSparks();
    drawHUD();
}

function updateDolphins() {
    activeDolphins = dolphins.filter(
        dolphin => dolphin.state === 'rising' || dolphin.state === 'up'
    ).length;

    // 한 번에 최대 3마리까지만 뛰어오릅니다.
    const canRise = activeDolphins < 3;

    for (const dolphin of dolphins) {
        dolphin.update(canRise);

        if (dolphin.rose) {
            water.splash(dolphin.x, dolphin.y, 24);
            dolphin.rose = false;
        }

        if (dolphin.dove) {
            water.splash(dolphin.x, dolphin.y, 18);
            dolphin.dove = false;
        }
    }

    activeDolphins = dolphins.filter(
        dolphin => dolphin.state === 'rising' || dolphin.state === 'up'
    ).length;
}

function updateShots() {
    for (const shot of system.shots) {
        shot.update();

        if (shot.offscreen() || shot.life <= 0) {
            landShot(shot);
            continue;
        }

        for (const dolphin of dolphins) {
            if (!dolphin.isTarget()) continue;

            if (shot.hitsTarget(dolphin)) {
                dolphin.hit();
                score++;
                water.hit(shot.x, shot.y, random(38, 50));
                spawnSparks(shot.x, shot.y);
                shot.done = true;
                break;
            }
        }
    }

    system.shots = system.shots.filter(shot => !shot.done);
}

function landShot(shot) {
    // 빗나간 불꽃은 수면에 작은 물보라만 남깁니다.
    const x = constrain(shot.x, 6, width - 6);
    const y = constrain(shot.y, 6, height - 6);

    water.splash(x, y, random(12, 18));
    shot.done = true;
}

function spawnSparks(x, y) {
    for (let i = 0; i < 16; i++) {
        const a = random(TWO_PI);
        const speed = random(1, 5);
        sparks.push(new Particle(x, y, cos(a) * speed, sin(a) * speed));
    }
}

function updateSparks() {
    for (const spark of sparks) spark.update();
    sparks = sparks.filter(spark => !spark.dead());
}

function drawSprinkler() {
    const x = system.origin.x;
    const y = system.origin.y;
    const arm = system.armLength - 6 * system.kick;
    const tipX = x + cos(system.angle) * arm;
    const tipY = y + sin(system.angle) * arm;

    // 마우스를 겨냥하는 불꽃 발사 막대
    stroke(255, 220, 140);
    strokeWeight(4);
    line(x, y, tipX, tipY);

    noStroke();
    fill(255, 230, 160, 45);
    circle(tipX, tipY, 26);
    fill(255, 245, 210);
    circle(tipX, tipY, 8);

    // 몸체
    fill(225, 230, 240);
    circle(x, y, 26);
    fill(70, 80, 95);
    circle(x, y, 12);
}

function drawSparks() {
    push();
    blendMode(ADD);
    for (const spark of sparks) spark.show();
    pop();
}

function drawHUD() {
    // 점수
    noStroke();
    fill(0, 0, 0, 150);
    rect(14, 14, 128, 54, 6);

    textAlign(LEFT, TOP);
    fill(235, 225, 210, 200);
    textSize(12);
    text('잡은 돌고래', 24, 22);
    fill(160, 220, 245, 230);
    textSize(18);
    text(score, 24, 38);

    textAlign(CENTER, CENTER);

    // 리셋 버튼
    const bx = width - 88;
    const by = 16;
    const bw = 72;
    const bh = 30;

    fill(20, 22, 26, 200);
    rect(bx, by, bw, bh, 6);
    stroke(150, 150, 145, 80);
    noFill();
    rect(bx, by, bw, bh, 6);

    noStroke();
    fill(235, 232, 220, 200);
    textSize(12);
    text('RESET', bx + bw / 2, by + bh / 2 + 1);

    // 하단 안내 문구
    fill(200, 196, 184, 70);
    textSize(10);
    text('SPACE / 클릭 : 불꽃 발사   ·   R : 리셋', width / 2, height - 14);
}

function fire() {
    system.fire();
}

function mousePressed() {
    const bx = width - 88;
    const by = 16;

    if (mouseX > bx && mouseX < bx + 72 && mouseY > by && mouseY < by + 30) {
        resetScene();
        return;
    }

    fire();
}

function keyPressed() {
    if (key === ' ') {
        fire();
        return false;
    }

    if (key === 'r' || key === 'R') resetScene();
}
