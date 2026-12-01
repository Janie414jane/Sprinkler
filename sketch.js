let system;
let flowers = [];

function setup() {
    createCanvas(600, 600);
    textAlign(CENTER, CENTER);
    system = new ParticleSystem(width / 2, height / 2);

    // 잔디 위에 꽃 파티클을 흩뿌립니다.
    for (let i = 0; i < 60; i++) {
        const x = random(15, width - 15);
        const y = random(15, height - 15);
        if (dist(x, y, width / 2, height / 2) < 50) continue;
        flowers.push(new Flower(x, y));
    }
}

function draw() {
    background(22, 64, 42);

    // 잔디 결
    noFill();
    stroke(255, 255, 255, 10);
    circle(width / 2, height / 2, 500);
    circle(width / 2, height / 2, 320);

    updateFlowers();

    for (const flower of flowers) flower.show();

    system.update();
    system.show();
    drawSprinkler();
}

function updateFlowers() {
    // 꽃끼리 색 규칙에 따라 당기고 밀기
    for (let i = 0; i < flowers.length; i++) {
        for (let j = i + 1; j < flowers.length; j++) {
            flowers[i].interact(flowers[j]);
        }
    }

    // 물 파티클을 따라 움직이기
    for (const flower of flowers) {
        flower.follow(system.particles);
        flower.update();
    }
}

function drawSprinkler() {
    const x = system.origin.x;
    const y = system.origin.y;

    // 360도로 도는 노즐 팔
    stroke(190);
    strokeWeight(5);
    line(x, y, x + cos(system.angle) * 38, y + sin(system.angle) * 38);

    // 몸체
    noStroke();
    fill(210);
    circle(x, y, 26);
    fill(90);
    circle(x, y, 12);
}
