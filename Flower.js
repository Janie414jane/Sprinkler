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
        for (const dot of this.dots) {
            fill(...dot.color);
            circle(this.x + dot.x, this.y + dot.y, dot.size);
        }
    }
}
