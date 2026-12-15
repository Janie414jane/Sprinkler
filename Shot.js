// 스페이스 바나 클릭으로 발사되는 불꽃 탄환.
// 유니콘에 맞으면 그 자리에서 터지고, 빗나가면 땅에 그을음을 남깁니다.
class Shot {
    constructor(x, y, angle, speed) {
        this.x = x;
        this.y = y;
        this.vx = cos(angle) * speed;
        this.vy = sin(angle) * speed;
        this.life = 55;
        this.size = random(2.5, 3.5);
        this.trail = [];
        this.done = false;
    }

    update() {
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > 8) this.trail.shift();

        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.995;
        this.vy *= 0.995;
        this.life--;
    }

    offscreen() {
        return this.x < -14 || this.x > width + 14 || this.y < -14 || this.y > height + 14;
    }

    // 빠른 탄환도 놓치지 않도록 이동 경로와 유니콘 사이의 거리로 판정합니다.
    hitsTarget(unicorn) {
        const x1 = this.x - this.vx;
        const y1 = this.y - this.vy;
        const dx = this.vx;
        const dy = this.vy;
        const length2 = dx * dx + dy * dy;

        let t = 0;
        if (length2 > 0) {
            t = constrain(((unicorn.x - x1) * dx + (unicorn.y - y1) * dy) / length2, 0, 1);
        }

        const cx = x1 + dx * t;
        const cy = y1 + dy * t;
        const r = unicorn.radius * 1.05;

        return (unicorn.x - cx) ** 2 + (unicorn.y - cy) ** 2 < r * r;
    }

    show() {
        push();

        for (let i = 1; i < this.trail.length; i++) {
            const t = i / this.trail.length;
            stroke(255, 185 + 55 * t, 90, 130 * t);
            strokeWeight(this.size * t);
            line(
                this.trail[i - 1].x,
                this.trail[i - 1].y,
                this.trail[i].x,
                this.trail[i].y
            );
        }

        const last = this.trail[this.trail.length - 1];
        if (last) {
            stroke(255, 230, 160, 180);
            strokeWeight(this.size);
            line(last.x, last.y, this.x, this.y);
        }

        noStroke();
        fill(255, 150, 60, 60);
        circle(this.x, this.y, this.size * 5);
        fill(255, 250, 220);
        circle(this.x, this.y, this.size);

        pop();
    }
}
