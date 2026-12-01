// 잔디 위의 단순한 꽃 파티클.
// 작은 원 네 개를 꽃잎처럼 배치합니다.
class Flower {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = random(2.5, 5);
        this.color = random([
            [255, 140, 180],
            [255, 220, 120],
            [220, 170, 255],
            [255, 255, 245]
        ]);
    }

    show() {
        const s = this.size;

        noStroke();
        fill(...this.color);
        circle(this.x, this.y - s, s * 2);
        circle(this.x + s, this.y, s * 2);
        circle(this.x, this.y + s, s * 2);
        circle(this.x - s, this.y, s * 2);

        fill(255, 225, 110);
        circle(this.x, this.y, s * 1.6);
    }
}
