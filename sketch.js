let system;
let flowers = [];
let grass;
let unicorns = [];
let sparks = [];
let score = 0;
let activeUnicorns = 0;

function setup() {
    createCanvas(600, 600);
    textAlign(CENTER, CENTER);
    resetScene();
}

function resetScene() {
    if (grass && grass.soil) grass.soil.remove();

    system = new ParticleSystem(width / 2, height / 2);
    grass = new Grass();
    flowers = [];
    unicorns = [];
    sparks = [];
    score = 0;
    activeUnicorns = 0;

    createFlowers();
    createUnicorns();
}

function createFlowers() {
    for (let i = 0; i < 70; i++) {
        const x = random(20, width - 20);
        const y = random(20, height - 20);
        if (dist(x, y, width / 2, height / 2) < 50) continue;
        if (flowers.some(flower => dist(x, y, flower.x, flower.y) < 26)) continue;
        flowers.push(new Flower(x, y));
    }
}

// 유니콘이 드나들 굴을 미리 여러 개 파 둡니다.
function createUnicorns() {
    for (let i = 0; i < 11; i++) {
        for (let tries = 0; tries < 30; tries++) {
            const x = random(50, width - 50);
            const y = random(50, height - 50);

            if (dist(x, y, width / 2, height / 2) < 80) continue;
            if (unicorns.some(unicorn => dist(x, y, unicorn.x, unicorn.y) < 65)) continue;

            unicorns.push(new Unicorn(x, y));
            break;
        }
    }
}

function draw() {
    background(0);

    system.aimAt(mouseX, mouseY);
    system.update();

    updateUnicorns();
    updateShots();
    updateSparks();

    grass.update(system.shots);
    grass.show();

    for (const flower of flowers) flower.show();
    for (const unicorn of unicorns) unicorn.show();

    system.show();
    drawSprinkler();
    drawSparks();
    drawHUD();
}

function updateUnicorns() {
    activeUnicorns = unicorns.filter(
        unicorn => unicorn.state === 'rising' || unicorn.state === 'up'
    ).length;

    // 한 번에 최대 3마리까지만 올라옵니다.
    const canRise = activeUnicorns < 3;
    for (const unicorn of unicorns) unicorn.update(canRise);

    activeUnicorns = unicorns.filter(
        unicorn => unicorn.state === 'rising' || unicorn.state === 'up'
    ).length;
}

function updateShots() {
    for (const shot of system.shots) {
        shot.update();

        if (shot.offscreen() || shot.life <= 0) {
            landShot(shot);
            continue;
        }

        for (const unicorn of unicorns) {
            if (!unicorn.isTarget()) continue;

            if (shot.hitsTarget(unicorn)) {
                unicorn.hit();
                score++;
                grass.splash(shot.x, shot.y, random(30, 42));
                spawnSparks(shot.x, shot.y);
                shot.done = true;
                break;
            }
        }
    }

    system.shots = system.shots.filter(shot => !shot.done);
}

function landShot(shot) {
    // 빗나간 불꽃은 땅에 작은 그을음을 남깁니다.
    const x = constrain(shot.x, 6, width - 6);
    const y = constrain(shot.y, 6, height - 6);

    grass.scorch(x, y, random(13, 21));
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
    text('잡은 유니콘', 24, 22);
    fill(255, 190, 220, 230);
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
