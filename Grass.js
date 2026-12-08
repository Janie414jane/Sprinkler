// 점묘화 스타일의 잔디 배경.
// 불꽃 파티클과 만나면 팡 터지며 불타 사라집니다.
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

class Grass {
    constructor() {
        this.cellSize = 24;
        this.touchRadius = 24;
        this.hitRadius = 6;
        this.dots = [];
        this.embers = [];
        this.grid = new Map();

        for (let i = 0; i < 4500; i++) {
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

        for (let i = 0; i < 5; i++) {
            const angle = random(TWO_PI);
            const speed = random(1, 4);
            const life = random(18, 32);

            this.embers.push({
                x: dot.x,
                y: dot.y,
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

        // 불꽃 주변의 잔디 점을 찾아 밀어내고, 닿으면 불을 붙입니다.
        for (const particle of particles) {
            const speed = sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
            if (speed < 0.2) continue;

            const gx = floor(particle.x / this.cellSize);
            const gy = floor(particle.y / this.cellSize);

            for (let ox = -1; ox <= 1; ox++) {
                for (let oy = -1; oy <= 1; oy++) {
                    const dots = this.grid.get((gx + ox) + ',' + (gy + oy));
                    if (!dots) continue;

                    for (const dot of dots) {
                        if (dot.burn > 0) continue;

                        const dx = dot.x - particle.x;
                        const dy = dot.y - particle.y;
                        const distance2 = dx * dx + dy * dy;

                        if (distance2 > this.touchRadius * this.touchRadius) continue;

                        const influence = 1 - sqrt(distance2) / this.touchRadius;
                        const push = influence * (0.03 + speed * 0.012);

                        dot.vx += (particle.vx / speed) * push;
                        dot.vy += (particle.vy / speed) * push;

                        if (this.hits(dot, particle)) this.ignite(dot);
                    }
                }
            }
        }

        // 타는 잔디는 멈추고, 나머지는 물 흐름을 따라 퍼져 나갑니다.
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
    }

    show() {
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
    }
}
