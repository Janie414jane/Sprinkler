// 점묘화 스타일의 잔디 배경.
// 비슷한 계열의 여러 초록색 점을 흩뿌려 잔디 질감을 만듭니다.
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
        this.dots = [];

        for (let i = 0; i < 4500; i++) {
            this.dots.push({
                x: random(width),
                y: random(height),
                size: random(2, 5),
                color: random(GRASS_COLORS)
            });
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
