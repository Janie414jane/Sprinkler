// 물방울 하나
class Particle {
    constructor(x, y, vx, vy) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.life = 120;
    }

    update() {
        this.vx *= 0.97; // 마찰
        this.vy *= 0.97;
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
    }

    show() {
        noStroke();
        fill(120, 200, 255, this.life);
        circle(this.x, this.y, 4);
    }

    dead() {
        return this.life <= 0;
    }
}
