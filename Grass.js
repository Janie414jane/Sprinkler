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
        this.touchRadius = 24;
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
        // 잔디 점이 움직인 위치 기준으로 그리드를 다시 만듭니다.
        this.grid.clear();
        for (const dot of this.dots) {
            const key = this.cellKey(dot.x, dot.y);
            if (!this.grid.has(key)) this.grid.set(key, []);
            this.grid.get(key).push(dot);
        }

        // 물방울 주변의 잔디 점을 찾아 흐름 방향으로 밀어냅니다.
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
                        const push = influence * (0.03 + speed * 0.012);

                        dot.vx += (particle.vx / speed) * push;
                        dot.vy += (particle.vy / speed) * push;
                    }
                }
            }
        }

        // 스프링 없이 물 흐름을 따라 바깥으로 계속 퍼져 나갑니다.
        for (const dot of this.dots) {
            dot.vx *= 0.985;
            dot.vy *= 0.985;
            dot.x += dot.vx;
            dot.y += dot.vy;

            // 화면 밖으로 나간 점은 원래 자리에서 다시 시작합니다.
            if (dot.x < -10 || dot.x > width + 10 || dot.y < -10 || dot.y > height + 10) {
                dot.x = dot.homeX;
                dot.y = dot.homeY;
                dot.vx = 0;
                dot.vy = 0;
            }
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
