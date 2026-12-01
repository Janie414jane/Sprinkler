// 잔디 위의 꽃 파티클.
// 색에 따라 물 파티클 쪽으로 다가가거나 멀어지고, 다른 꽃과도 힘을 주고받습니다.
const FLOWER_COLORS = {
    red: [255, 90, 110],
    yellow: [255, 220, 120],
    purple: [200, 145, 255],
    white: [250, 250, 240]
};

// 양수 = 당김, 음수 = 밀어냄
const FLOWER_RULES = {
    'red-yellow': 1,
    'purple-yellow': -1
};

const WATER_RULES = {
    white: 1,
    yellow: 0.5,
    purple: -1,
    red: -0.5
};

class Flower {
    constructor(x, y) {
        this.home = createVector(x, y);
        this.position = this.home.copy();
        this.velocity = createVector();
        this.size = random(2.5, 5);
        this.phase = random(TWO_PI);
        this.colorName = random(['red', 'yellow', 'purple', 'white']);
        this.color = FLOWER_COLORS[this.colorName];
    }

    interact(other) {
        const key = [this.colorName, other.colorName].sort().join('-');
        const sign = FLOWER_RULES[key];
        if (!sign) return;

        const dx = other.position.x - this.position.x;
        const dy = other.position.y - this.position.y;
        const distance = max(sqrt(dx * dx + dy * dy), 15);
        const force = sign * 400 / (distance * distance);

        this.velocity.x += (dx / distance) * force;
        this.velocity.y += (dy / distance) * force;
        other.velocity.x -= (dx / distance) * force;
        other.velocity.y -= (dy / distance) * force;
    }

    follow(particles) {
        // 가장 가까운 물 파티클을 찾아 색 규칙대로 다가가거나 멀어집니다.
        let nearest = null;
        let closest = 120 * 120;

        for (const particle of particles) {
            const dx = particle.x - this.position.x;
            const dy = particle.y - this.position.y;
            const distance2 = dx * dx + dy * dy;
            if (distance2 < closest) {
                closest = distance2;
                nearest = { dx, dy };
            }
        }
        if (!nearest) return;

        const distance = max(sqrt(closest), 10);
        const force = WATER_RULES[this.colorName] * 0.5;

        this.velocity.x += (nearest.dx / distance) * force;
        this.velocity.y += (nearest.dy / distance) * force;
    }

    update() {
        // 자유롭게 배회하는 힘
        this.velocity.x += random(-0.05, 0.05);
        this.velocity.y += random(-0.05, 0.05);

        // 아주 약하게 제자리로 돌아오려는 힘
        this.velocity.x += (this.home.x - this.position.x) * 0.001;
        this.velocity.y += (this.home.y - this.position.y) * 0.001;

        this.velocity.mult(0.98);
        this.velocity.limit(2.5);
        this.position.add(this.velocity);

        // 벽에 부딪히면 튕겨 나갑니다.
        if (this.position.x < 10 || this.position.x > width - 10) {
            this.position.x = constrain(this.position.x, 10, width - 10);
            this.velocity.x *= -1;
        }
        if (this.position.y < 10 || this.position.y > height - 10) {
            this.position.y = constrain(this.position.y, 10, height - 10);
            this.velocity.y *= -1;
        }
    }

    show() {
        const s = this.size;
        const x = this.position.x;
        const y = this.position.y + sin(frameCount * 0.04 + this.phase) * 1.5;

        noStroke();
        fill(...this.color);
        circle(x, y - s, s * 2);
        circle(x + s, y, s * 2);
        circle(x, y + s, s * 2);
        circle(x - s, y, s * 2);

        fill(255, 225, 110);
        circle(x, y, s * 1.6);
    }
}
