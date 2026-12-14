// 점묘화 스타일의 잔디 배경.
// 불꽃 파티클과 만나면 검게 터지며 주변 잔디를 불모지로 만듭니다.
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

// 죽은 땅은 갈색이 아니라 까맣게 남습니다.
const SCAR_COLORS = [
    [6, 6, 7],
    [2, 2, 3],
    [16, 16, 18]
];

class Grass {
    constructor() {
        this.cellSize = 24;
        this.touchRadius = 24;
        this.hitRadius = 6;
        this.dots = [];
        this.embers = [];
        this.ash = [];
        this.blasts = [];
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

    ignite(dot) {
        dot.burn = random(18, 30);
        dot.maxBurn = dot.burn;
        this.spawnEmbers(dot.x, dot.y, 5);
    }

    // 불꽃과 잔디가 만나는 순간: 부정적인 폭발.
    // 주변 잔디를 한꺼번에 태우고, 땅에 지워지지 않는 자국을 남깁니다.
    blight(x, y, radius) {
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
        this.spawnBlast(x, y, radius);
        this.drawScar(x, y, radius);
    }

    spawnAsh(x, y, radius) {
        const count = floor(10 + radius * 0.35);

        for (let i = 0; i < count; i++) {
            const angle = random(TWO_PI);
            const speed = random(0.5, 2.5 + radius * 0.03);
            const life = random(28, 70);

            this.ash.push({
                x: x + random(-4, 4),
                y: y + random(-4, 4),
                vx: cos(angle) * speed,
                vy: sin(angle) * speed - random(0, 1.2),
                life,
                maxLife: life,
                size: random(1, 3.5),
                color: random(ASH_COLORS)
            });
        }

        if (this.ash.length > 900) {
            this.ash.splice(0, this.ash.length - 900);
        }
    }

    spawnBlast(x, y, radius) {
        this.blasts.push({
            x,
            y,
            maxRadius: radius * 1.45,
            life: 20,
            maxLife: 20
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

    hits(dot, particle) {
        // 빠르게 지나가는 불꽃도 놓치지 않도록 이동 경로와의 거리를 계산합니다.
        const x1 = particle.x - particle.vx;
        const y1 = particle.y - particle.vy;
        const dx = particle.vx;
        const dy = particle.vy;
        const length2 = dx * dx + dy * dy;

        let t = 0;
        if (length2 > 0) {
            t = ((dot.x - x1) * dx + (dot.y - y1) * dy) / length2;
        }
        t = constrain(t, 0, 1);

        const cx = x1 + dx * t;
        const cy = y1 + dy * t;

        return (dot.x - cx) ** 2 + (dot.y - cy) ** 2 < this.hitRadius ** 2;
    }

    update(particles) {
        // 잔디 점이 움직인 위치 기준으로 그리드를 다시 만듭니다.
        this.grid.clear();
        for (const dot of this.dots) {
            const key = this.cellKey(dot.x, dot.y);
            if (!this.grid.has(key)) this.grid.set(key, []);
            this.grid.get(key).push(dot);
        }

        // 불꽃이 잔디에 닿으면 그 자리에서 부정적으로 터집니다.
        for (const particle of particles) {
            const speed = sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
            if (speed < 0.2) continue;

            const gx = floor(particle.x / this.cellSize);
            const gy = floor(particle.y / this.cellSize);

            let blasted = false;

            for (let ox = -1; ox <= 1 && !blasted; ox++) {
                for (let oy = -1; oy <= 1 && !blasted; oy++) {
                    const dots = this.grid.get((gx + ox) + ',' + (gy + oy));
                    if (!dots) continue;

                    for (const dot of dots) {
                        if (dot.burn > 0) continue;
                        if (!this.hits(dot, particle)) continue;

                        this.blight(
                            particle.x,
                            particle.y,
                            random(24, 34) + min(16, speed * 1.5)
                        );
                        particle.life = 0; // 불꽃은 잔디에서 터져 사라집니다.
                        blasted = true;
                        break;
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
            stroke(185, 180, 168, 100 * t);
            strokeWeight(0.8 + 2 * t);
            circle(blast.x, blast.y, r * 2);

            if (t > 0.55) {
                noStroke();
                fill(16, 14, 12, 200 * (t - 0.55) / 0.45);
                circle(blast.x, blast.y, r * 1.35);
            }
        }
        noStroke();
    }
}
