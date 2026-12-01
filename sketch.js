let system;

function setup() {
    createCanvas(600, 400);
    textAlign(CENTER, CENTER);
    system = new ParticleSystem(width / 2, height - 110);
}

function draw() {
    background(10, 20, 35);

    // 잔디
    noStroke();
    fill(35, 90, 55);
    rect(0, height - 40, width, 40);

    system.update();
    system.show();
    drawSprinkler();
}

function drawSprinkler() {
    // 물이 나오는 노즐
    stroke(190);
    strokeWeight(5);
    line(
        system.origin.x,
        system.origin.y,
        system.origin.x + cos(system.angle) * 28,
        system.origin.y + sin(system.angle) * 28
    );

    // 받침대
    stroke(120);
    strokeWeight(8);
    line(system.origin.x, system.origin.y, system.origin.x, height - 40);

    noStroke();
    fill(210);
    circle(system.origin.x, system.origin.y, 12);
}
