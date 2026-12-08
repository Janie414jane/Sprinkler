let system;
let flowers = [];
let grass;

function setup() {
    createCanvas(600, 600);
    textAlign(CENTER, CENTER);
    system = new ParticleSystem(width / 2, height / 2);
    grass = new Grass();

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
    background(14, 42, 28);

    system.update();
    grass.update(system.particles);
    grass.show();

    for (const flower of flowers) flower.show();

    system.show();
    drawSprinkler();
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
