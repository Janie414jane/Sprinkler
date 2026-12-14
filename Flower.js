// 잔디 위에 고정된 점묘화 스타일 꽃.
// 꽃잎을 여러 개의 작은 점으로 찍어 표현합니다.
const FLOWER_COLORS = {
    red: [255, 90, 110],
    yellow: [255, 220, 120],
    purple: [200, 145, 255],
    white: [250, 250, 240]
};

class Flower {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = random(7, 12);
        this.color = FLOWER_COLORS[random(['red', 'yellow', 'purple', 'white'])];
        this.dots = this.makeDots();
        this.burn = 0;
        this.maxBurn = 0;
        this.dead = false;
    }

    ignite() {
        this.burn = random(22, 36);
        this.maxBurn = this.burn;
    }

    hits(particle) {
        // 불꽃의 이동 경로와 꽃 중심 사이의 거리로 충돌을 판정합니다.
        const x1 = particle.x - particle.vx;
        const y1 = particle.y - particle.vy;
        const dx = particle.vx;
        const dy = particle.vy;
        const length2 = dx * dx + dy * dy;

        let t = 0;
        if (length2 > 0) {
            t = ((this.x - x1) * dx + (this.y - y1) * dy) / length2;
        }
        t = constrain(t, 0, 1);

        const cx = x1 + dx * t;
        const cy = y1 + dy * t;

        return (this.x - cx) ** 2 + (this.y - cy) ** 2 < 10 * 10;
    }

    update() {
        if (this.burn > 0) {
            this.burn--;
            if (this.burn <= 0) this.dead = true;
        }
    }

    makeDots() {
        const dots = [];
        const petalCount = 5;

        // 꽃잎마다 작은 점을 흩뿌립니다.
        for (let petal = 0; petal < petalCount; petal++) {
            const angle = petal / petalCount * TWO_PI;
            const centerX = cos(angle) * this.size * 0.7;
            const centerY = sin(angle) * this.size * 0.7;

            for (let i = 0; i < 9; i++) {
                const a = random(TWO_PI);
                const r = random(this.size * 0.55);
                const shade = random(0.8, 1.15);

                dots.push({
                    x: centerX + cos(a) * r,
                    y: centerY + sin(a) * r,
                    size: random(1, 2.2),
                    color: this.color.map(value => min(255, value * shade))
                });
            }
        }

        // 꽃 중심의 노란 점
        for (let i = 0; i < 8; i++) {
            const a = random(TWO_PI);
            const r = random(this.size * 0.35);

            dots.push({
                x: cos(a) * r,
                y: sin(a) * r,
                size: random(1, 2),
                color: [255, 225, 110]
            });
        }

        return dots;
    }

    show() {
        noStroke();

        if (this.burn > 0) {
            const t = this.burn / this.maxBurn;
            const scale = 0.4 + 0.6 * t;

            for (const dot of this.dots) {
                fill(255, 110 + 110 * t, 40, 255 * t);
                circle(
                    this.x + dot.x * scale,
                    this.y + dot.y * scale,
                    dot.size * scale
                );
            }
            return;
        }

        for (const dot of this.dots) {
            fill(...dot.color);
            circle(this.x + dot.x, this.y + dot.y, dot.size);
        }
    }
}
