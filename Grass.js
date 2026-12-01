// 점묘화 스타일의 잔디 배경.
// 물 파티클이 지나가면 흐름 방향으로 살짝 밀렸다가 제자리로 돌아옵니다.
const GRASS_COLORS = [
    [26, 70, 45],
    [32, 84, 52],
    [38, 96, 60],
    [45, 110, 67],
    [30, 78, 50],
    [52, 118, 72],
    [40, 90, 58]
];

class Grass {
    constructor() {
        this.cellSize = 24;
        this.touchRadius = 18;
        this.dots = [];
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
                color: random(GRASS_COLORS)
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

    update(particles) {
        // 물방울 주변의 잔디 점만 찾아 흐름 방향으로 밀어냅니다.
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
                        const dx = dot.x - particle.x;
                        const dy = dot.y - particle.y;
                        const distance2 = dx * dx + dy * dy;
                        if (distance2 > this.touchRadius * this.touchRadius) continue;

                        const influence = 1 - sqrt(distance2) / this.touchRadius;
                        const push = influence * (0.02 + speed * 0.015);

                        dot.vx += (particle.vx / speed) * push;
                        dot.vy += (particle.vy / speed) * push;
                    }
                }
            }
        }

        // 제자리로 돌아오는 스프링 + 감쇠
        for (const dot of this.dots) {
            dot.vx += (dot.homeX - dot.x) * 0.08;
            dot.vy += (dot.homeY - dot.y) * 0.08;
            dot.vx *= 0.88;
            dot.vy *= 0.88;
            dot.x += dot.vx;
            dot.y += dot.vy;
        }
    }

    show() {
        noStroke();
        for (const dot of this.dots) {
            fill(...dot.color);
            circle(dot.x, dot.y, dot.size);
        }
    }
}
