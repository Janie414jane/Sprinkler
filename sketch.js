let system;
let flowers = [];

function setup() {
    createCanvas(600, 600);
    textAlign(CENTER, CENTER);
    system = new ParticleSystem(width / 2, height / 2);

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
    background(22, 64, 42);

    // 잔디 결
    noFill();
    stroke(255, 255, 255, 10);
    circle(width / 2, height / 2, 500);
    circle(width / 2, height / 2, 320);

    for (const flower of flowers) flower.show();

    system.update();
    system.show();
    drawSprinkler();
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
