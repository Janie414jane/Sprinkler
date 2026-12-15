// 물속에서 뛰어오르는 돌고래.
// 불꽃을 맞으면 붉게 물들며 물로 떨어지고, 잠시 뒤 다시 뛰어오릅니다.
const DOLPHIN_COLORS = [
    [82, 116, 144],
    [104, 138, 164],
    [62, 92, 118],
    [150, 178, 196]
];

class Dolphin {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = random(18, 23);
        this.angle = random(TWO_PI);
        this.pop = 0;
        this.spin = 0;
        this.state = 'hidden';
        this.timer = random(20, 120);
        this.deadTimer = 0;
        this.rose = false;
        this.dove = false;
        this.dots = this.makeDots();
    }

    get length() {
        return this.radius * 2.8;
    }

    get width() {
        return this.radius * 1.5;
    }

    makeDots() {
        const dots = [];

        for (let i = 0; i < 30; i++) {
            const t = random(-0.42, 0.42);
            const across = random(-0.4, 0.4) * (1 - abs(t) * 1.1);
            dots.push({
                x: t * this.length,
                y: across * this.width,
                size: random(1.2, 2.4),
                color: [58 + random(40), 88 + random(40), 114 + random(40)]
            });
        }

        return dots;
    }

    update(canRise) {
        if (this.state === 'hidden') {
            this.timer--;
            if (this.timer <= 0 && canRise) {
                this.state = 'rising';
                this.rose = true;
                this.angle = random(TWO_PI);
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
            if (this.timer <= 0) {
                this.state = 'sinking';
                this.dove = true;
            }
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
            this.pop = max(0, this.pop - 0.07);
            this.spin += 0.16;
            this.deadTimer--;

            if (this.deadTimer <= 0) {
                this.pop = 0;
                this.spin = 0;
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
        if (this.pop <= 0.01) return;

        const s = this.pop;
        const dead = this.state === 'dead';
        const len = this.length;
        const wid = this.width;
        const lift = this.radius * 0.3 * s;

        // 물속에 비치는 그림자
        noStroke();
        fill(2, 8, 14, 70 * s);
        ellipse(this.x, this.y + lift, len * 1.05 * s, wid * 0.6 * s);

        push();
        translate(this.x, this.y - lift);
        rotate(this.angle + this.spin);
        scale(s);

        // 물 위의 동그란 파문
        noFill();
        stroke(160, 210, 232, 75 * (1 - s * 0.3));
        strokeWeight(1.3);
        ellipse(0, 0, len * 1.3, wid * 1.8);

        // 꼬리
        noStroke();
        fill(...(dead ? BLOOD_WAVE_COLORS[3] : DOLPHIN_COLORS[2]));
        triangle(
            -len * 0.5, 0,
            -len * 0.75, -wid * 0.42,
            -len * 0.72, wid * 0.42
        );

        // 가슴지느러미
        fill(...(dead ? BLOOD_WAVE_COLORS[2] : DOLPHIN_COLORS[2]));
        triangle(
            len * 0.08, -wid * 0.42,
            len * 0.2, -wid * 0.38,
            -len * 0.02, -wid * 0.72
        );
        triangle(
            len * 0.08, wid * 0.42,
            len * 0.2, wid * 0.38,
            -len * 0.02, wid * 0.72
        );

        // 몸통
        stroke(70, 96, 120);
        strokeWeight(1.4);
        fill(dead ? BLOOD_WAVE_COLORS[2] : DOLPHIN_COLORS[0]);
        ellipse(0, 0, len, wid);
        noStroke();

        // 등 쪽 하이라이트
        fill(dead ? 214 : 190, dead ? 90 : 214, dead ? 96 : 228, 150);
        ellipse(len * 0.02, -wid * 0.1, len * 0.7, wid * 0.3);

        // 등지느러미
        fill(dead ? BLOOD_WAVE_COLORS[3] : DOLPHIN_COLORS[2]);
        triangle(
            len * 0.02, -wid * 0.2,
            -len * 0.16, -wid * 0.26,
            -len * 0.06, -wid * 0.62
        );

        // 점묘 텍스처
        for (let i = 0; i < this.dots.length; i++) {
            const d = this.dots[i];
            fill(...(dead ? BLOOD_WAVE_COLORS[i % BLOOD_WAVE_COLORS.length] : d.color));
            circle(d.x, d.y, d.size);
        }

        // 부리
        fill(dead ? BLOOD_WAVE_COLORS[1] : [176, 202, 218]);
        ellipse(len * 0.47, 0, len * 0.24, wid * 0.32);
        stroke(60, 88, 112, 180);
        strokeWeight(0.9);
        line(len * 0.36, 0, len * 0.52, 0);
        noStroke();

        // 눈
        fill(24, 34, 46);
        circle(len * 0.27, -wid * 0.27, 3.2);
        circle(len * 0.27, wid * 0.27, 3.2);

        // 분기공
        fill(70, 100, 124);
        circle(len * 0.02, 0, 2.4);

        pop();
    }
}
