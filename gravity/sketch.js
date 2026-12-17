const COUNT = 42;
const BG = [10, 10, 11];
let pendula = [];
let trails;
let pointer;
let controls = {};

function setup() {
    const canvas = createCanvas(windowWidth, windowHeight);
    pixelDensity(1);
    frameRate(60);
    trails = createGraphics(width, height);
    trails.pixelDensity(1);
    trails.background(...BG);

    pointer = { mode: 0, position: createVector(0, 0), attraction: 0, repulsion: 0 };
    canvas.elt.addEventListener('contextmenu', event => event.preventDefault());
    canvas.elt.addEventListener('pointerdown', event => {
        pointer.mode = event.button === 2 ? -1 : event.button === 0 ? 1 : 0;
        canvas.elt.setPointerCapture(event.pointerId);
        updatePointer(event);
        updatePhase();
    });
    canvas.elt.addEventListener('pointermove', updatePointer);
    canvas.elt.addEventListener('pointerup', stopPointer);
    canvas.elt.addEventListener('pointercancel', stopPointer);
    window.addEventListener('blur', stopPointer);

    for (const name of ['gravity', 'attraction', 'repulsion', 'damping', 'trail']) {
        controls[name] = document.getElementById(name);
        controls[name].addEventListener('input', updateLabels);
    }
    document.getElementById('reset').addEventListener('click', resetOrder);
    document.getElementById('fullscreen').addEventListener('click', async () => {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
    });
    updateLabels();
    resetOrder();
}

function updatePointer(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    pointer.position.set(
        (event.clientX - rect.left) * width / rect.width,
        (event.clientY - rect.top) * height / rect.height
    );
}

function updateLabels() {
    for (const name of Object.keys(controls)) {
        document.getElementById(`${name}-value`).textContent =
            Number(controls[name].value).toFixed(2);
    }
    updatePhase();
}

function updatePhase() {
    if (pointer.mode !== 0) {
        document.getElementById('phase').textContent = '04 / ATTRACTION & REPULSION — 개입';
        return;
    }
    const gravity = Number(controls.gravity.value);
    document.getElementById('phase').textContent =
        gravity > 0.05 ? '01 / ORDER — 질서' :
        gravity < -0.05 ? '03 / REVERSE GRAVITY — 반전' :
        '02 / ZERO GRAVITY — 부재';
}

function stopPointer() {
    pointer.mode = 0;
    updatePhase();
}

function resetOrder() {
    for (const [name, value] of Object.entries({
        gravity: 1, attraction: 0.65, repulsion: 0.65, damping: 0.28, trail: 0.65
    })) controls[name].value = value;
    pointer.mode = 0;
    updateLabels();
    pendula = Array.from({ length: COUNT }, (_, i) => new Pendulum(i, COUNT));
    trails.background(...BG);
}

function draw() {
    const gravity = Number(controls.gravity.value);
    const damping = Number(controls.damping.value);
    const trail = Number(controls.trail.value);
    pointer.attraction = Number(controls.attraction.value);
    pointer.repulsion = Number(controls.repulsion.value);

    // 캔버스와 잔상 레이어를 분리해 줄은 항상 또렷하고 궤적만 서서히 사라집니다.
    trails.noStroke();
    trails.fill(...BG, 4 + (1 - trail) * 56);
    trails.rect(0, 0, width, height);
    background(...BG);
    image(trails, 0, 0);

    // 이전 프레임을 스냅샷으로 사용해 업데이트 순서에 따른 편향을 피합니다.
    const angles = pendula.map(p => p.theta);
    const memories = pendula.map(p => p.memory);
    for (let i = 0; i < pendula.length; i++) {
        pendula[i].update(gravity, damping, {
            left: angles[max(0, i - 1)],
            right: angles[min(COUNT - 1, i + 1)]
        }, (memories[max(0, i - 1)] + memories[min(COUNT - 1, i + 1)]) * 0.5, pointer);
        pendula[i].show(trails);
    }
}

function keyPressed() {
    const states = { '1': 1, '2': 0, '3': -1 };
    if (key in states) {
        controls.gravity.value = String(states[key]);
        updateLabels();
        return false;
    }
    if (key === 'r' || key === 'R') { resetOrder(); return false; }
    if (key === 'h' || key === 'H') {
        const hidden = !document.getElementById('controls').hidden;
        document.getElementById('controls').hidden = hidden;
        document.getElementById('heading').hidden = hidden;
        return false;
    }
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    trails.resizeCanvas(width, height);
    trails.background(...BG);
    for (const pendulum of pendula) {
        pendulum.layout();
        pendulum.previous = pendulum.bob();
    }
}
