let system;
let flowers = [];
let grass;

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
    createFlowers();
}

function createFlowers() {
    // 잔디 위에 점묘화 꽃을 고정 배치합니다.
    for (let i = 0; i < 70; i++) {
        const x = random(20, width - 20);
        const y = random(20, height - 20);
        if (dist(x, y, width / 2, height / 2) < 50) continue;
        if (flowers.some(flower => dist(x, y, flower.x, flower.y) < 26)) continue;
        flowers.push(new Flower(x, y));
    }
}

function draw() {
    background(0);

    system.update();
    updateFlowers();
    grass.update(system.particles);
    grass.show();

    for (const flower of flowers) flower.show();

    system.show();
    drawSprinkler();
    drawResetUI();
}

function updateFlowers() {
    for (const particle of system.particles) {
        for (const flower of flowers) {
            if (flower.burn > 0 || flower.dead) continue;

            if (flower.hits(particle)) {
                flower.ignite();
                grass.blight(flower.x, flower.y, random(42, 54));
                particle.life = 0; // 꽃에 닿은 불꽃도 그 자리에서 터집니다.
                break;
            }
        }
    }

    for (const flower of flowers) flower.update();
    flowers = flowers.filter(flower => !flower.dead);
}

function drawSprinkler() {
    const x = system.origin.x;
    const y = system.origin.y;
    const tipX = system.nozzleX();
    const tipY = system.nozzleY();

    // 360도로 도는 불꽃 발사 막대
    stroke(255, 220, 140);
    strokeWeight(4);
    line(x, y, tipX, tipY);

    // 노즐 끝의 불빛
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

function drawResetUI() {
    // 우측 상단 리셋 버튼
    const bx = width - 88;
    const by = 16;
    const bw = 72;
    const bh = 30;

    noStroke();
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
    text('R 키 또는 우측 상단 RESET', width / 2, height - 14);
}

function mousePressed() {
    const bx = width - 88;
    const by = 16;

    if (mouseX > bx && mouseX < bx + 72 && mouseY > by && mouseY < by + 30) {
        resetScene();
    }
}

function keyPressed() {
    if (key === 'r' || key === 'R' || key === ' ') resetScene();
}
