let system;
let water;
let dolphins = [];
let sparks = [];
let activeDolphins = 0;

// 리셋해도 남는 이전의 흔적
let stains = [];

// 보이지 않는 중력: 죽음이 발생한 좌표는 몸이 사라진 뒤에도 남습니다.
let gravityWells = [];
let losses = 0;

function setup() {
    createCanvas(600, 600);
    textAlign(CENTER, CENTER);
    resetScene();
}

function resetScene() {
    system = new ParticleSystem(width / 2, height / 2);
    water = new Water(stains);
    dolphins = [];
    sparks = [];
    activeDolphins = 0;
    createDolphins();
}

// 새로 나타날 돌고래가 뛰어오를 자리를 정합니다.
function createDolphins() {
    for (let i = dolphins.length; i < 10; i++) {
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
        dolphin.feelAbsence(gravityWells, losses);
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

    // 잠긴 몸은 돌아오지 않습니다. 빈자리에는 다른 생명이 나타납니다.
    dolphins = dolphins.filter(dolphin => dolphin.state !== 'gone');
    createDolphins();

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
                hitDolphin(dolphin, shot.x, shot.y);
                shot.done = true;
                break;
            }
        }
    }

    system.shots = system.shots.filter(shot => !shot.done);
}

function landShot(shot) {
    shot.done = true;
    // 빗나간 불꽃은 수면에 작은 물보라만 남깁니다.
    const x = constrain(shot.x, 6, width - 6);
    const y = constrain(shot.y, 6, height - 6);

    water.splash(x, y, random(12, 18));
}

function hitDolphin(dolphin, x, y) {
    dolphin.hit();
    losses++;
    gravityWells.push({ x: dolphin.x, y: dolphin.y });
    // 오래된 상처도 남지만, 힘의 계산은 가까운 흔적들로만 제한합니다.
    if (gravityWells.length > 40) gravityWells.shift();
    water.hit(x, y, random(38, 50));
    spawnSparks(x, y);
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
    const arm = system.armLength - 6 * system.kick - 12 * system.pull;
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

    // 당김의 눈금: 오래 당길수록 붉어집니다.
    const c = system.charge;
    if (c > 0.01) {
        noFill();
        stroke(255, 210 - 90 * c, 150 - 110 * c, 90 + 120 * c);
        strokeWeight(2 + 2 * c);
        arc(x, y, 64, 64, -HALF_PI, -HALF_PI + TWO_PI * c);
    }
}

function drawSparks() {
    push();
    blendMode(ADD);
    for (const spark of sparks) spark.show();
    pop();
}

function drawHUD() {
    noStroke();

    // 사라진 생명은 판을 다시 시작해도 누적됩니다.
    fill(0, 0, 0, 150);
    rect(14, 14, 128, 54, 6);

    textAlign(LEFT, TOP);
    fill(235, 225, 210, 200);
    textSize(12);
    text('사라진 생명', 24, 22);
    fill(160, 220, 245, 230);
    textSize(18);
    text(losses, 24, 38);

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

    // 살아 있는 돌고래를 밀어 올리는 발사와 반대되는 선택
    const sx = width - 150;
    const sy = 54;
    const canSink = dolphins.some(dolphin => dolphin.state === 'dead');
    fill(20, 30, 40, canSink ? 220 : 110);
    rect(sx, sy, 134, 34, 6);
    stroke(130, 190, 220, canSink ? 130 : 40);
    noFill();
    rect(sx, sy, 134, 34, 6);
    noStroke();
    fill(195, 225, 235, canSink ? 240 : 90);
    textSize(12);
    text('가라앉히기  ↓', sx + 67, sy + 17);

    // 하단 안내 문구
    fill(200, 196, 184, 92);
    textSize(10);
    text('누르고 당김 · 놓아 발사   ·   S : 가라앉히기   ·   R : 리셋', width / 2, height - 14);
}

function sinkBodies() {
    for (const dolphin of dolphins) {
        if (!dolphin.submerge()) continue;
        water.sink(dolphin.x, dolphin.y);
    }
}

function pressCharge() {
    system.startCharge();
}

function releaseCharge() {
    system.release();
}

function mousePressed() {
    const bx = width - 88;
    const by = 16;

    if (mouseX > width - 150 && mouseX < width - 16 &&
        mouseY > 54 && mouseY < 88) {
        sinkBodies();
        return;
    }

    if (mouseX > bx && mouseX < bx + 72 && mouseY > by && mouseY < by + 30) {
        resetScene();
        return;
    }

    pressCharge();
}

function mouseReleased() {
    releaseCharge();
}

function keyPressed() {
    if (key === ' ') {
        pressCharge();
        return false;
    }

    if (key === 's' || key === 'S') sinkBodies();
    if (key === 'r' || key === 'R') resetScene();
}

function keyReleased() {
    if (key === ' ') {
        releaseCharge();
        return false;
    }
}
