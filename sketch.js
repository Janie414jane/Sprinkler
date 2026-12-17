let sea;
let spaceHeld = false;

const GRAVITY_BUTTON = { x: 692, y: 18, w: 180, h: 58 };

function setup() {
    createCanvas(900, 600);
    pixelDensity(1);
    textFont('sans-serif');
    sea = new Sea();
}

function draw() {
    sea.update();
    sea.show();
    drawCaptions();
}

function drawCaptions() {
    noStroke();
    textAlign(LEFT, TOP);
    fill(230, 240, 239, 185);
    textSize(13);
    text('사라진 자리의 무게', 28, 26);

    fill(199, 219, 223, 115);
    textSize(11);
    text(sea.gravityDown ? '수면과 해저가 서로를 붙들고 있다.' : '물이 흩어지고, 대기와 지반도 바깥으로 이탈한다.', 28, 50);

    const b = GRAVITY_BUTTON;
    fill(5, 18, 29, 190);
    stroke(sea.gravityDown ? 215 : 135, sea.gravityDown ? 150 : 215, sea.gravityDown ? 170 : 235, 130);
    strokeWeight(1);
    rect(b.x, b.y, b.w, b.h, 8);
    noStroke();
    textAlign(CENTER, CENTER);
    fill(235, 241, 240, 230);
    textSize(13);
    text('중력 방향  ' + (sea.gravityDown ? '↓' : '↑'), b.x + b.w / 2, b.y + 21);
    fill(198, 219, 225, 125);
    textSize(10);
    text('SPACE / 클릭해서 뒤집기', b.x + b.w / 2, b.y + 43);

    textAlign(RIGHT, TOP);
    fill(198, 219, 225, 160);
    textSize(10);
    text('SPACE : 중력 방향 전환  ·  R : 처음부터', width - 27, height - 27);
}

function mousePressed() {
    const b = GRAVITY_BUTTON;
    if (mouseX >= b.x && mouseX <= b.x + b.w &&
        mouseY >= b.y && mouseY <= b.y + b.h) {
        sea.toggleGravity();
        return false;
    }
}

function keyPressed() {
    if (key === ' ' && !spaceHeld) {
        spaceHeld = true;
        sea.toggleGravity();
        return false;
    }
    if (key === 'r' || key === 'R') sea = new Sea();
}

function keyReleased() {
    if (key === ' ') {
        spaceHeld = false;
        return false;
    }
}
