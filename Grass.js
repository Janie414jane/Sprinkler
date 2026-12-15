// 점묘화 스타일의 잔디 배경.
// 불꽃이 닿으면 검게 타들어 가고, 맞은 자리에는 알록달록한 빛의 물결이 퍼집니다.
const GRASS_COLORS = [
    [12, 32, 20],
    [15, 38, 24],
    [17, 44, 27],
    [21, 50, 31],
    [14, 36, 23],
    [24, 54, 33],
    [18, 41, 26]
];

const EMBER_COLORS = [
    [255, 220, 90],
    [255, 150, 50],
    [255, 80, 40]
];

// 불모지가 된 땅의 재 색
const ASH_COLORS = [
    [72, 72, 74],
    [46, 46, 48],
    [96, 96, 98],
    [28, 28, 30]
];

// 피 대신 퍼지는 알록달록한 빛
const SPECTRUM_COLORS = [
    [255, 110, 150],
    [255, 180, 95],
    [255, 238, 120],
    [150, 240, 155],
    [120, 212, 255],
    [165, 160, 255],
    [228, 140, 255]
];

// 죽은 땅은 갈색이 아니라 까맣게 남습니다.
const SCAR_COLORS = [
    [6, 6, 7],
    [2, 2, 3],
    [16, 16, 18]
];

function mixColor(a, b, t) {
    return [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t
    ];
}

class Grass {
    constructor() {
        this.cellSize = 24;
        this.touchRadius = 24;
        this.dots = [];
        this.embers = [];
        this.ash = [];
        this.blasts = [];
        this.ripples = [];
        this.grid = new Map();

        // 불모지 자국을 쌓아 두는 투명 레이어
        this.soil = createGraphics(width, height);
        this.soil.clear();

        for (let i = 0; i < 3500; i++) {
            const x = random(width);
            const y = random(height);
            const dot = {
                homeX: x,
                homeY: y,
                x,
                y,
                vx: 0,
                vy: 0,
                size: random(2, 5),
                color: random(GRASS_COLORS),
                burn: 0,
                maxBurn: 0,
                dead: false
            };

            this.dots.push(dot);

            const key = this.cellKey(x, y);
            if (!this.grid.has(key)) this.grid.set(key, []);
            this.grid.get(key).push(dot);
        }
    }

    cellKey(x, y) {
        return floor(x / this.cellSize) + ',' + floor(y / this.cellSize);
    }

    // 불꽃이 맞은 자리: 잔디를 태우고 알록달록한 빛의 물결을 퍼뜨립니다.
    splash(x, y, radius) {
        const gx = floor(x / this.cellSize);
        const gy = floor(y / this.cellSize);
        const cellR = ceil(radius / this.cellSize) + 1;

        // 불모지 가장자리에는 살아남는 잔디가 조금 남도록 안쪽만 태웁니다.
        const killRadius = radius * 0.75;

        for (let ox = -cellR; ox <= cellR; ox++) {
            for (let oy = -cellR; oy <= cellR; oy++) {
                const dots = this.grid.get((gx + ox) + ',' + (gy + oy));
                if (!dots) continue;

                for (const dot of dots) {
                    if (dot.burn > 0 || dot.dead) continue;

                    const d = dist(dot.x, dot.y, x, y);
                    if (d > killRadius) continue;

                    const closeness = 1 - d / killRadius;
                    dot.burn = random(10, 22) * (0.5 + closeness);
                    dot.maxBurn = dot.burn;

                    // 폭발 반동으로 잔디가 바깥으로 밀려납니다.
                    const push = (0.4 + closeness * 1.6) * random(0.6, 1.4);
                    const a = atan2(dot.y - y, dot.x - x) + random(-0.4, 0.4);
                    dot.vx += cos(a) * push;
                    dot.vy += sin(a) * push;
                }
            }
        }

        this.spawnAsh(x, y, radius);
        this.spawnEmbers(x, y, 6);
        this.spawnBlast(x, y, radius);
        this.drawScar(x, y, radius);
        this.addRipple(x, y, radius);
    }

    // 빗나간 불꽃이 땅에 남기는 작은 그을음 (물결은 없음)
    scorch(x, y, radius) {
        this.spawnAsh(x, y, radius * 0.6, false);
        this.spawnBlast(x, y, radius, false);
        this.drawScar(x, y, radius);
    }

    spawnAsh(x, y, radius, colorful = true) {
        const count = floor(10 + radius * 0.35);

        for (let i = 0; i < count; i++) {
            const angle = random(TWO_PI);
            const speed = random(0.5, 2.5 + radius * 0.03);
            const life = random(28, 70);
            const shining = colorful && random() < 0.6;

            this.ash.push({
                x: x + random(-4, 4),
                y: y + random(-4, 4),
                vx: cos(angle) * speed,
                vy: sin(angle) * speed - random(0, 1.2),
                life,
                maxLife: life,
                size: shining ? random(1.5, 4) : random(1, 3.5),
                color: random(shining ? SPECTRUM_COLORS : ASH_COLORS)
            });
        }

        if (this.ash.length > 900) {
            this.ash.splice(0, this.ash.length - 900);
        }
    }

    spawnBlast(x, y, radius, colorful = true) {
        this.blasts.push({
            x,
            y,
            maxRadius: radius * 1.45,
            life: 20,
            maxLife: 20,
            hue: colorful ? floor(random(SPECTRUM_COLORS.length)) : -1
        });
    }

    // 투명 레이어에 재 색 자국을 덧칠해 땅이 서서히 죽어 가게 합니다.
    drawScar(x, y, radius) {
        const g = this.soil;
        g.noStroke();

        const r = radius * 1.05;

        // 원 테두리가 딱 떨어지지 않도록 가장자리를 거칠게 흩뿌립니다.
        for (let i = 0; i < 24; i++) {
            const a = random(TWO_PI);
            const d = random(r * 0.5, r * 1.0);
            const s = random(r * 0.3, r * 0.65);
            g.fill(...random(SCAR_COLORS), random(40, 75));
            g.circle(x + cos(a) * d, y + sin(a) * d, s * 2);
        }

        // 중심부의 짙은 재
        g.fill(...SCAR_COLORS[0], 70);
        g.circle(x + random(-3, 3), y + random(-3, 3), r * 1.5);
        g.fill(...SCAR_COLORS[1], 80);
        g.circle(x + random(-3, 3), y + random(-3, 3), r * 1.1);

        // 거친 재 알갱이 (검은 땅 위에 희미하게 남는 재)
        for (let i = 0; i < 26; i++) {
            const a = random(TWO_PI);
            const rr = random(r * 0.95);
            const pale = random() < 0.35;
            g.fill(...(pale ? [104, 102, 98] : random(SCAR_COLORS)), random(30, 110));
            g.circle(x + cos(a) * rr, y + sin(a) * rr, random(1, 3.5));
        }
    }

    // 알록달록한 빛의 물결
    addRipple(x, y, radius) {
        const jitter = [];
        for (let i = 0; i < 18; i++) jitter.push(random(-1.6, 1.6));

        this.ripples.push({
            x,
            y,
            r: radius,
            age: 0,
            life: 90,
            offset: floor(random(SPECTRUM_COLORS.length)),
            jitter
        });

        if (this.ripples.length > 60) {
            this.bakeRipple(this.ripples.shift());
        }
    }

    updateRipples() {
        for (const ripple of this.ripples) ripple.age++;

        const finished = this.ripples.filter(ripple => ripple.age >= ripple.life);
        for (const ripple of finished) this.bakeRipple(ripple);
        this.ripples = this.ripples.filter(ripple => ripple.age < ripple.life);
    }

    // 물결이 잦아든 뒤엔 땅에 무지갯빛 자국으로 남깁니다.
    bakeRipple(ripple) {
        const g = this.soil;
        const hue = ripple.offset;

        g.noStroke();
        for (let i = 0; i < 10; i++) {
            const col = SPECTRUM_COLORS[(hue + i) % SPECTRUM_COLORS.length];
            g.fill(col[0], col[1], col[2], 12 - i * 0.6);
            g.circle(ripple.x, ripple.y, ripple.r * (2.3 - i * 0.14));
        }

        g.noFill();
        for (let i = 0; i < 2; i++) {
            const col = SPECTRUM_COLORS[(hue + 2 + i * 3) % SPECTRUM_COLORS.length];
            g.stroke(col[0], col[1], col[2], 36);
            g.strokeWeight(1.1);
            g.circle(ripple.x, ripple.y, ripple.r * (1.4 + i * 0.7));
        }
        g.noStroke();
    }

    drawRipples() {
        push();
        blendMode(ADD);

        for (const ripple of this.ripples) {
            const k = constrain(ripple.age / ripple.life, 0, 1);
            const fade = 1 - k;
            const base = ripple.r * (0.6 + 1.2 * k);

            // 물결 전체를 감싸는 부드러운 빛
            const glow = SPECTRUM_COLORS[(ripple.offset + 4) % SPECTRUM_COLORS.length];
            noStroke();
            fill(glow[0], glow[1], glow[2], 16 * fade);
            circle(ripple.x, ripple.y, base * 2.6);

            // 동심원 띠를 hue 순서로 쌓아 무지개 그라데이션을 만듭니다.
            const bands = 18;
            const shift = floor(ripple.age * 0.18);

            for (let i = 0; i < bands; i++) {
                const t = i / bands;
                const rr = base * (1 - t * 0.92) + ripple.jitter[i];
                const ca = SPECTRUM_COLORS[(ripple.offset + i + shift) % SPECTRUM_COLORS.length];
                const cb = SPECTRUM_COLORS[(ripple.offset + i + 2 + shift) % SPECTRUM_COLORS.length];
                const col = mixColor(ca, cb, t);

                noFill();
                stroke(col[0], col[1], col[2], 75 * fade);
                strokeWeight(base * 0.09 + 1.2);
                circle(ripple.x, ripple.y, rr * 2);
            }

            // 물결 한가운데의 빛
            const core = SPECTRUM_COLORS[(ripple.offset + shift + 3) % SPECTRUM_COLORS.length];
            noStroke();
            fill(core[0], core[1], core[2], 120 * fade);
            circle(ripple.x, ripple.y, base * 0.28);

            // 바깥으로 퍼지는 물결 테두리
            for (let b = 0; b < 3; b++) {
                const col = SPECTRUM_COLORS[(ripple.offset + b * 2) % SPECTRUM_COLORS.length];
                noFill();
                stroke(col[0], col[1], col[2], 135 * fade / (b + 1));
                strokeWeight(1.8);
                circle(ripple.x, ripple.y, (base + b * 8) * 2);
            }
        }

        pop();
    }

    spawnEmbers(x, y, count = 5) {
        for (let i = 0; i < count; i++) {
            const angle = random(TWO_PI);
            const speed = random(1, 4);
            const life = random(18, 32);

            this.embers.push({
                x,
                y,
                vx: cos(angle) * speed,
                vy: sin(angle) * speed,
                life,
                maxLife: life,
                size: random(1.5, 3),
                color: random(EMBER_COLORS)
            });
        }

        if (this.embers.length > 1200) {
            this.embers.splice(0, this.embers.length - 1200);
        }
    }

    update(shots) {
        // 잔디 점이 움직인 위치 기준으로 그리드를 다시 만듭니다.
        this.grid.clear();
        for (const dot of this.dots) {
            const key = this.cellKey(dot.x, dot.y);
            if (!this.grid.has(key)) this.grid.set(key, []);
            this.grid.get(key).push(dot);
        }

        // 지나가는 불꽃 탄환이 잔디를 밀어냅니다. (불은 붙지 않습니다)
        for (const shot of shots) {
            const speed = sqrt(shot.vx * shot.vx + shot.vy * shot.vy);
            if (speed < 0.2) continue;

            const gx = floor(shot.x / this.cellSize);
            const gy = floor(shot.y / this.cellSize);

            for (let ox = -1; ox <= 1; ox++) {
                for (let oy = -1; oy <= 1; oy++) {
                    const dots = this.grid.get((gx + ox) + ',' + (gy + oy));
                    if (!dots) continue;

                    for (const dot of dots) {
                        if (dot.burn > 0) continue;

                        const dx = dot.x - shot.x;
                        const dy = dot.y - shot.y;
                        const distance2 = dx * dx + dy * dy;

                        if (distance2 > this.touchRadius * this.touchRadius) continue;

                        const influence = 1 - sqrt(distance2) / this.touchRadius;
                        const push = influence * (0.03 + speed * 0.012);

                        dot.vx += (shot.vx / speed) * push;
                        dot.vy += (shot.vy / speed) * push;
                    }
                }
            }
        }

        // 타는 잔디는 멈추고, 나머지는 흐름을 따라 퍼져 나갑니다.
        for (const dot of this.dots) {
            if (dot.burn > 0) {
                dot.burn--;
                if (dot.burn <= 0) dot.dead = true;
                continue;
            }

            dot.vx *= 0.985;
            dot.vy *= 0.985;
            dot.x += dot.vx;
            dot.y += dot.vy;

            if (dot.x < -10 || dot.x > width + 10 || dot.y < -10 || dot.y > height + 10) {
                dot.x = dot.homeX;
                dot.y = dot.homeY;
                dot.vx = 0;
                dot.vy = 0;
            }
        }

        this.dots = this.dots.filter(dot => !dot.dead);

        // 불똥 업데이트
        for (const ember of this.embers) {
            ember.x += ember.vx;
            ember.y += ember.vy;
            ember.vx *= 0.96;
            ember.vy *= 0.96;
            ember.life--;
        }
        this.embers = this.embers.filter(ember => ember.life > 0);

        // 재 업데이트
        for (const grain of this.ash) {
            grain.x += grain.vx;
            grain.y += grain.vy;
            grain.vx *= 0.94;
            grain.vy = grain.vy * 0.94 + 0.04;
            grain.life--;
        }
        this.ash = this.ash.filter(grain => grain.life > 0);

        // 충격파 업데이트
        for (const blast of this.blasts) blast.life--;
        this.blasts = this.blasts.filter(blast => blast.life > 0);

        // 빛의 물결 업데이트
        this.updateRipples();
    }

    show() {
        // 죽은 땅 자국은 잔디 아래에 깔립니다.
        image(this.soil, 0, 0);

        noStroke();

        for (const dot of this.dots) {
            if (dot.burn > 0) {
                const t = dot.burn / dot.maxBurn;
                fill(255, 120 + 80 * t, 40, 220 * t);
                circle(dot.x, dot.y, dot.size * (0.5 + t));
            } else {
                fill(...dot.color);
                circle(dot.x, dot.y, dot.size);
            }
        }

        push();
        blendMode(ADD);
        for (const ember of this.embers) {
            const fade = ember.life / ember.maxLife;
            fill(...ember.color, 240 * fade);
            circle(ember.x, ember.y, ember.size * fade * 2);
        }
        pop();

        // 재와 충격파는 빛이 아니라 어둠으로 그립니다.
        for (const grain of this.ash) {
            const fade = grain.life / grain.maxLife;
            fill(...grain.color, 200 * fade);
            circle(grain.x, grain.y, grain.size * (0.4 + fade * 0.6));
        }

        for (const blast of this.blasts) {
            const t = blast.life / blast.maxLife;
            const grow = 1 - t;
            const r = blast.maxRadius * (0.25 + 0.75 * grow);

            noFill();
            if (blast.hue >= 0) {
                const col = SPECTRUM_COLORS[blast.hue];
                stroke(col[0], col[1], col[2], 90 * t);
            } else {
                stroke(176, 146, 136, 80 * t);
            }
            strokeWeight(0.8 + 2 * t);
            circle(blast.x, blast.y, r * 2);

            if (t > 0.55) {
                noStroke();
                fill(24, 7, 7, 180 * (t - 0.55) / 0.45);
                circle(blast.x, blast.y, r * 1.35);
            }
        }
        noStroke();

        this.drawRipples();
    }
}
