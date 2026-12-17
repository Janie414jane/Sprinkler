const ARCHIVE_COUNT = 42;
const ARCHIVE_BG = [10, 10, 11];
let pendula = [];
let particles;
let traceBuffer;
let traceScale = 2;
let pointer;
let controls = {};
let paused = false;
let traceOnly = false;
let uiHidden = false;

function setup() {
    const canvas = createCanvas(windowWidth, windowHeight);
    pixelDensity(1);
    frameRate(60);
    makeTraceBuffer();
    pointer = { mode: 0, position: createVector(0, 0), attraction: 0, repulsion: 0 };

    canvas.elt.addEventListener('contextmenu', event => event.preventDefault());
    canvas.elt.addEventListener('pointerdown', event => {
        pointer.mode = event.button === 2 ? -1 : event.button === 0 ? 1 : 0;
        canvas.elt.setPointerCapture(event.pointerId);
        movePointer(event);
        updatePhase();
    });
    canvas.elt.addEventListener('pointermove', movePointer);
    canvas.elt.addEventListener('pointerup', stopPointer);
    canvas.elt.addEventListener('pointercancel', stopPointer);
    window.addEventListener('blur', stopPointer);

    for (const name of ['gravity', 'attraction', 'repulsion', 'damping', 'persistence']) {
        controls[name] = document.getElementById(name);
        controls[name].addEventListener('input', updateLabels);
    }
    controls.mode = document.getElementById('record-mode');
    document.getElementById('pause').addEventListener('click', togglePause);
    document.getElementById('trace-only').addEventListener('click', toggleTraceOnly);
    document.getElementById('clear').addEventListener('click', clearTrace);
    document.getElementById('reset').addEventListener('click', resetOrder);
    document.getElementById('save').addEventListener('click', saveArtwork);
    document.getElementById('fullscreen').addEventListener('click', async () => {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
    });
    resetOrder();
}

function makeTraceBuffer(oldBuffer) {
    // 평소 화면보다 2배 해상도에서 직접 그려 PNG에도 실제 선 디테일을 남깁니다.
    traceScale = min(2, 4096 / width, 4096 / height);
    traceBuffer = createGraphics(ceil(width * traceScale), ceil(height * traceScale));
    traceBuffer.pixelDensity(1);
    traceBuffer.background(...ARCHIVE_BG);
    if (oldBuffer) {
        traceBuffer.drawingContext.drawImage(
            oldBuffer.canvas, 0, 0, traceBuffer.width, traceBuffer.height
        );
        oldBuffer.remove();
    }
}

function movePointer(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    pointer.position.set(
        (event.clientX - rect.left) * width / rect.width,
        (event.clientY - rect.top) * height / rect.height
    );
}

function stopPointer() {
    pointer.mode = 0;
    updatePhase();
}

function updateLabels() {
    for (const name of ['gravity', 'attraction', 'repulsion', 'damping', 'persistence']) {
        document.getElementById(`${name}-value`).textContent = Number(controls[name].value).toFixed(2);
    }
    updatePhase();
}

function updatePhase() {
    const label = document.getElementById('phase');
    if (paused) { label.textContent = 'PAUSED — 시간이 멈춘 자리'; return; }
    if (pointer.mode) { label.textContent = '04 / INTERVENTION — 밀고 당기는 힘'; return; }
    const gravity = Number(controls.gravity.value);
    label.textContent = gravity > 0.05 ? '01 / ORDER — 질서'
        : gravity < -0.05 ? '03 / REVERSE GRAVITY — 반전'
        : '02 / ZERO GRAVITY — 부재';
}

function clearTrace() {
    traceBuffer.background(...ARCHIVE_BG);
}

function resetOrder() {
    for (const [name, value] of Object.entries({
        gravity: 1, attraction: 0.65, repulsion: 0.65, damping: 0.28, persistence: 0.65
    })) controls[name].value = value;
    controls.mode.value = 'permanent';
    pointer.mode = 0;
    paused = false;
    traceOnly = false;
    uiHidden = false;
    document.getElementById('pause').textContent = 'Pause';
    document.getElementById('pause').setAttribute('aria-pressed', 'false');
    document.getElementById('trace-only').setAttribute('aria-pressed', 'false');
    syncVisibility();
    updateLabels();
    pendula = Array.from({ length: ARCHIVE_COUNT }, (_, i) => new ArchivePendulum(i, ARCHIVE_COUNT));
    particles = new ForceParticleSystem();
    clearTrace();
}

function togglePause() {
    paused = !paused;
    document.getElementById('pause').textContent = paused ? 'Resume' : 'Pause';
    document.getElementById('pause').setAttribute('aria-pressed', String(paused));
    updatePhase();
}

function toggleTraceOnly() {
    traceOnly = !traceOnly;
    document.getElementById('trace-only').setAttribute('aria-pressed', String(traceOnly));
    syncVisibility();
}

function syncVisibility() {
    document.getElementById('controls').hidden = traceOnly || uiHidden;
    document.getElementById('heading').hidden = traceOnly || uiHidden;
}

function saveArtwork() {
    // UI와 진자 본체가 아닌 축적된 회화 레이어만 고해상도 PNG로 저장합니다.
    saveCanvas(traceBuffer.canvas, `Gravity-Archive-${Date.now()}`, 'png');
}

function draw() {
    pointer.attraction = Number(controls.attraction.value);
    pointer.repulsion = Number(controls.repulsion.value);

    if (!paused) {
        const ctx = traceBuffer.drawingContext;
        if (controls.mode.value === 'fade') {
            const persistence = Number(controls.persistence.value);
            const fade = 0.0009 + pow(1 - persistence, 3) * 0.18;
            ctx.fillStyle = `rgba(${ARCHIVE_BG.join(',')},${fade})`;
            ctx.fillRect(0, 0, traceBuffer.width, traceBuffer.height);
        }

        // 이웃의 이전 상태를 함께 읽어 순서에 관계없이 힘이 전달되도록 합니다.
        const snapshots = pendula.map(p => ({
            theta: p.theta, memory: p.memory, blue: p.blue, red: p.red
        }));
        const gravity = Number(controls.gravity.value);
        const damping = Number(controls.damping.value);
        ctx.save();
        ctx.scale(traceScale, traceScale);
        for (let i = 0; i < pendula.length; i++) {
            const left = snapshots[max(0, i - 1)];
            const right = snapshots[min(ARCHIVE_COUNT - 1, i + 1)];
            pendula[i].update(gravity, damping, {
                left: left.theta, right: right.theta,
                memory: (left.memory + right.memory) * 0.5,
                blue: (left.blue + right.blue) * 0.5,
                red: (left.red + right.red) * 0.5
            }, pointer);
            pendula[i].paint(ctx);
        }
        particles.update(pendula, gravity, damping, pointer, ctx);
        ctx.restore();
    }

    background(...ARCHIVE_BG);
    image(traceBuffer, 0, 0, width, height);
    if (!traceOnly) {
        for (const pendulum of pendula) pendulum.show();
        particles.show();
    }
}

function keyPressed() {
    const states = { '1': 1, '2': 0, '3': -1 };
    if (key in states) {
        controls.gravity.value = String(states[key]);
        updateLabels();
        return false;
    }
    if (key === ' ') { togglePause(); return false; }
    if (key === 't' || key === 'T' || keyCode === ESCAPE && traceOnly) {
        toggleTraceOnly(); return false;
    }
    if (key === 'c' || key === 'C') { clearTrace(); return false; }
    if (key === 'r' || key === 'R') { resetOrder(); return false; }
    if (key === 'h' || key === 'H') {
        uiHidden = !uiHidden;
        syncVisibility();
        return false;
    }
}

function windowResized() {
    const oldWidth = width;
    const oldHeight = height;
    resizeCanvas(windowWidth, windowHeight);
    makeTraceBuffer(traceBuffer);
    // 지나간 궤적은 보존하고, 새 화면 비율에 맞춰 물리 좌표만 재배치합니다.
    for (const pendulum of pendula) {
        pendulum.layout();
        pendulum.previous = pendulum.bob();
        pendulum.beforePrevious = pendulum.previous.copy();
    }
    particles.resize(width / oldWidth, height / oldHeight);
    pointer.position.x *= width / oldWidth;
    pointer.position.y *= height / oldHeight;
}
