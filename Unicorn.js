// 잔디밭 굴에서 올라오는 유니콘.
// 불꽃을 맞으면 몸이 알록달록 물들며 사라지고, 잠시 뒤 같은 굴에서 다시 올라옵니다.
const UNICORN_COAT_COLORS = [
    [250, 247, 255],
    [236, 230, 255],
    [255, 243, 251],
    [230, 242, 255]
];

const UNICORN_MANE_COLORS = [
    [255, 172, 208],
    [192, 170, 255],
    [150, 222, 255],
    [255, 224, 150],
    [172, 245, 212]
];

const BURROW_COLORS = [
    [112, 92, 68],
    [86, 70, 52],
    [142, 118, 88],
    [64, 52, 40]
];

class Unicorn {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = random(15, 19);
        this.pop = 0;
        this.state = 'hidden';
        this.timer = random(20, 120);
        this.deadTimer = 0;
        this.dots = this.makeDots();
        this.mane = this.makeMane();
        this.dirt = this.makeDirt();
    }

    makeDots() {
        const dots = [];

        // 몸통 점묘
        for (let i = 0; i < 34; i++) {
            const a = random(TWO_PI);
            const r = sqrt(random()) * this.radius;
            dots.push({
                x: cos(a) * r,
                y: sin(a) * r * 0.9,
                size: random(1.2, 2.6),
                color: random(UNICORN_COAT_COLORS)
            });
        }

        // 눈
        dots.push({
            x: -this.radius * 0.34,
            y: -this.radius * 0.16,
            size: 3,
            color: [58, 52, 82]
        });
        dots.push({
            x: this.radius * 0.34,
            y: -this.radius * 0.16,
            size: 3,
            color: [58, 52, 82]
        });

        return dots;
    }

    // 갈기: 머리 위쪽을 감싸는 알록달록한 점
    makeMane() {
        const mane = [];

        for (let i = 0; i < 20; i++) {
            const a = -2.7 + random(2.3);
            const r = this.radius * random(0.95, 1.28);
            mane.push({
                x: cos(a) * r,
                y: sin(a) * r * 0.9,
                size: random(2, 3.6),
                color: random(UNICORN_MANE_COLORS)
            });
        }

        return mane;
    }

    makeDirt() {
        const dirt = [];

        for (let i = 0; i < 30; i++) {
            const a = random(TWO_PI);
            const r = this.radius * random(1.0, 1.55);
            dirt.push({
                x: cos(a) * r,
                y: sin(a) * r * 0.9,
                size: random(1.5, 3.8),
                color: random(BURROW_COLORS)
            });
        }

        return dirt;
    }

    update(canRise) {
        if (this.state === 'hidden') {
            this.timer--;
            if (this.timer <= 0 && canRise) {
                this.state = 'rising';
            }
            return;
        }

        if (this.state === 'rising') {
            this.pop = min(1, this.pop + 0.1);
            if (this.pop >= 1) {
                this.state = 'up';
                this.timer = random(45, 80);
            }
            return;
        }

        if (this.state === 'up') {
            this.timer--;
            if (this.timer <= 0) this.state = 'sinking';
            return;
        }

        if (this.state === 'sinking') {
            this.pop -= 0.1;
            if (this.pop <= 0) {
                this.pop = 0;
                this.state = 'hidden';
                this.timer = random(60, 140);
            }
            return;
        }

        if (this.state === 'dead') {
            this.pop = max(0, this.pop - 0.08);
            this.deadTimer--;

            if (this.deadTimer <= 0) {
                this.pop = 0;
                this.state = 'hidden';
                this.timer = random(90, 170);
            }
        }
    }

    // 맞힐 수 있는 상태인지
    isTarget() {
        return this.pop > 0.35 && (this.state === 'rising' || this.state === 'up');
    }

    hit() {
        if (this.state === 'dead') return;

        this.state = 'dead';
        this.deadTimer = 55;
    }

    show() {
        // 굴
        noStroke();
        fill(74, 59, 44, 240);
        circle(this.x, this.y, this.radius * 3.2);
        fill(98, 79, 58, 150);
        circle(this.x, this.y, this.radius * 2.7);

        fill(3, 3, 3);
        circle(this.x, this.y, this.radius * 2.1);
        noFill();
        stroke(46, 36, 27, 220);
        strokeWeight(2);
        circle(this.x, this.y, this.radius * 2.1);
        noStroke();

        for (const d of this.dirt) {
            fill(...d.color);
            circle(this.x + d.x, this.y + d.y, d.size);
        }

        if (this.pop <= 0.01) return;

        const s = this.pop;
        const dead = this.state === 'dead';

        // 몸 실루엣
        stroke(198, 188, 228);
        strokeWeight(1.5);
        fill(dead ? 210 : 250, dead ? 220 : 248, 255);
        ellipse(this.x, this.y, this.radius * 2.05 * s, this.radius * 1.75 * s);
        noStroke();

        // 몸통 점묘
        for (let i = 0; i < this.dots.length; i++) {
            const d = this.dots[i];
            const color = dead ? UNICORN_MANE_COLORS[i % UNICORN_MANE_COLORS.length] : d.color;
            fill(...color);
            circle(this.x + d.x * s, this.y + d.y * s, d.size * s);
        }

        // 갈기
        for (let i = 0; i < this.mane.length; i++) {
            const d = this.mane[i];
            const color = dead ? UNICORN_MANE_COLORS[i % UNICORN_MANE_COLORS.length] : d.color;
            fill(...color, dead ? 220 : 245);
            circle(this.x + d.x * s, this.y + d.y * s, d.size * s);
        }

        // 뿔
        fill(255, 214, 120);
        triangle(
            this.x - this.radius * 0.16 * s, this.y - this.radius * 0.72 * s,
            this.x + this.radius * 0.16 * s, this.y - this.radius * 0.72 * s,
            this.x, this.y - this.radius * 1.55 * s
        );

        // 코
        fill(255, 182, 204);
        circle(this.x, this.y + this.radius * 0.42 * s, 2.8 * s);
    }
}
