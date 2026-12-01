// 물방울 하나
class Particle {
    constructor(x, y, vx, vy) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.life = 200;
    }

    update() {
        this.vy += 0.18; // 중력
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
    }

    show() {
        noStroke();
        fill(120, 200, 255, this.life);
        circle(this.x, this.y, 4);
    }

    dead(groundY) {
        return this.life <= 0 || this.y > groundY;
    }
}
