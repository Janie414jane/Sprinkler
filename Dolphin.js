// 물속에서 뛰어오르는 돌고래.
// 불꽃을 맞으면 피로 물든 수면에 떠 있다가, 버튼을 누르면 아래로 잠깁니다.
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
        this.vx = 0;
        this.vy = 0;
        this.radius = random(18, 23);
        this.angle = random(TWO_PI);
        this.pop = 0;
        this.spin = 0;
        this.state = 'hidden';
        this.timer = random(20, 120);
        this.depth = 0;
        this.corpseTime = 0;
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

    // 죽은 자리의 보이지 않는 인력이 살아 있는 몸을 조금씩 끌어당깁니다.
    feelAbsence(wells, losses) {
        if (this.state === 'dead' || this.state === 'submerging' || this.state === 'gone') return;

        let ax = 0;
        let ay = 0;
        const strength = 0.22 * (1 + min(losses, 30) * 0.09);
        const reach = 220;

        for (const well of wells) {
            const dx = well.x - this.x;
            const dy = well.y - this.y;
            const d = sqrt(dx * dx + dy * dy);
            if (d < 5 || d > reach) continue;

            const pull = strength * pow(1 - d / reach, 2);
            ax += dx / d * pull;
            ay += dy / d * pull;
        }

        // 여럿이 같은 곳으로 몰려도 한 번에 빨려들지 않도록 속도를 제한합니다.
        const force = sqrt(ax * ax + ay * ay);
        const maxForce = 0.28 + min(losses, 30) * 0.015;
        if (force > maxForce) {
            ax *= maxForce / force;
            ay *= maxForce / force;
        }

        this.vx = (this.vx + ax) * 0.88;
        this.vy = (this.vy + ay) * 0.88;
        const speed = sqrt(this.vx * this.vx + this.vy * this.vy);
        const maxSpeed = 1.7 + min(losses, 30) * 0.04;
        if (speed > maxSpeed) {
            this.vx *= maxSpeed / speed;
            this.vy *= maxSpeed / speed;
        }

        this.x = constrain(this.x + this.vx, 30, width - 30);
        this.y = constrain(this.y + this.vy, 30, height - 30);
        if (this.x === 30 || this.x === width - 30) this.vx = 0;
        if (this.y === 30 || this.y === height - 30) this.vy = 0;

        if (speed > 0.12 && this.state !== 'hidden') {
            const desired = atan2(this.vy, this.vx);
            this.angle += atan2(sin(desired - this.angle), cos(desired - this.angle)) * 0.025;
        }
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
            // 죽음은 곧바로 사라지는 애니메이션이 아니라, 기다리는 상태입니다.
            this.corpseTime++;
            return;
        }

        if (this.state === 'submerging') {
            this.depth = min(1, this.depth + 0.012);
            this.corpseTime++;

            if (this.depth >= 1) {
                this.pop = 0;
                this.depth = 0;
                this.state = 'gone';
            }
        }
    }

    // 맞힐 수 있는 상태인지
    isTarget() {
        return this.pop > 0.35 && (this.state === 'rising' || this.state === 'up');
    }

    hit() {
        this.state = 'dead';
        this.depth = 0;
        this.corpseTime = 0;
    }

    submerge() {
        if (this.state !== 'dead') return false;
        this.state = 'submerging';
        return true;
    }

    show() {
        if (this.pop <= 0.01) return;

        const s = this.pop;
        const dead = this.state === 'dead' || this.state === 'submerging';
        const depth = this.depth;
        const sinking = this.state === 'submerging';
        const len = this.length;
        const wid = this.width;
        const lift = this.radius * 0.3 * s;
        const drift = dead ? sin(this.corpseTime * 0.065) * (1 - depth) * 1.6 : 0;

        // 물속에 비치는 그림자
        noStroke();
        fill(2, 8, 14, 70 * s * (1 - depth));
        ellipse(this.x, this.y + lift + drift, len * 1.05 * s, wid * 0.6 * s);

        push();
        // 화면의 아래쪽으로 움직이며 작아지고 어두워지는 것으로 깊이를 표현합니다.
        translate(this.x, this.y - lift + drift + depth * 82);
        rotate(this.angle + this.spin);
        scale(s * (1 - depth * 0.65));
        if (sinking) drawingContext.globalAlpha = 1 - depth * 0.9;

        // 물 위의 동그란 파문
        noFill();
        stroke(160, 210, 232, 75 * (1 - s * 0.3) * (1 - depth));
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

        // 깊어질수록 푸른 물이 몸을 덮어 붉은 실루엣을 삼킵니다.
        if (sinking) {
            noStroke();
            fill(4, 22, 40, 185 * depth);
            ellipse(0, 0, len * 1.16, wid * 1.2);
        }

        pop();
    }
}
