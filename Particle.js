// 불꽃놀이의 불꽃 입자 하나.
const FIREWORK_COLORS = [
    [255, 200, 70],
    [255, 70, 140],
    [70, 200, 255],
    [150, 255, 90],
    [190, 130, 255],
    [255, 130, 50]
];

class Particle {
    constructor(x, y, vx, vy) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.maxLife = random(70, 130);
        this.life = this.maxLife;
        this.size = random(1.5, 3.5);
        this.color = random(FIREWORK_COLORS);
    }

    update() {
        this.vx *= 0.975;
        this.vy *= 0.975;
        this.vy += 0.02; // 살짝 떨어지는 불꽃
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
    }

    show() {
        const fade = this.life / this.maxLife;

        // 짧은 잔상
        stroke(...this.color, 240 * fade);
        strokeWeight(this.size);
        line(
            this.x - this.vx * 2,
            this.y - this.vy * 2,
            this.x,
            this.y
        );

        // 불꽃 중심
        noStroke();
        fill(...this.color, 55 * fade);
        circle(this.x, this.y, this.size * 4);
        fill(255, 250, 230, 255 * fade);
        circle(this.x, this.y, this.size);
    }

    dead() {
        return this.life <= 0;
    }
}
