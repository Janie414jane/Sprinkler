// 가운데에서 마우스를 겨냥하는 불꽃 발사대.
// 누르고 있으면 활시위처럼 당겨지고, 놓으면 그 힘으로 불꽃을 밀어냅니다.
const MAX_CHARGE = 72;

class ParticleSystem {
    constructor(x, y) {
        this.origin = createVector(x, y);
        this.shots = [];
        this.angle = -HALF_PI;
        this.armLength = 38;
        this.cooldown = 0;
        this.flash = 0;
        this.kick = 0;

        this.charging = false;
        this.chargeFrames = 0;
        this.charge = 0;
        this.pull = 0;
    }

    nozzleX() {
        return this.origin.x + cos(this.angle) * this.armLength;
    }

    nozzleY() {
        return this.origin.y + sin(this.angle) * this.armLength;
    }

    aimAt(x, y) {
        this.angle = atan2(y - this.origin.y, x - this.origin.x);
    }

    // 당기기 시작
    startCharge() {
        if (this.cooldown > 0 || this.charging) return false;

        this.charging = true;
        this.chargeFrames = 0;
        return true;
    }

    // 놓기: 당긴 힘으로 불꽃을 밀어냅니다.
    release() {
        if (!this.charging) return false;

        this.charging = false;

        const power = this.charge;
        const speed = 10 + 4 * power;

        this.cooldown = 6 + 16 * power;
        this.flash = 0.6 + 0.5 * power;
        this.kick = 0.6 + 0.8 * power;

        this.shots.push(new Shot(
            this.nozzleX(),
            this.nozzleY(),
            this.angle + random(-0.02, 0.02) * (1 - power * 0.6),
            speed
        ));

        this.chargeFrames = 0;
        this.charge = 0;

        return 'fire';
    }

    update() {
        if (this.charging) {
            this.chargeFrames++;
            this.charge = constrain(this.chargeFrames / MAX_CHARGE, 0, 1);
        } else {
            this.charge = 0;
        }

        // 그리기용으로 부드럽게 따라가는 당김 값
        this.pull += ((this.charging ? this.charge : 0) - this.pull) * 0.2;

        if (this.cooldown > 0) this.cooldown = max(0, this.cooldown - 1);
        this.flash *= 0.85;
        this.kick *= 0.85;
    }

    show() {
        push();
        blendMode(ADD);

        for (const shot of this.shots) shot.show();

        if (this.flash > 0.02) {
            noStroke();
            fill(255, 190, 90, 110 * this.flash);
            circle(this.nozzleX(), this.nozzleY(), 34 + 30 * this.flash);
            fill(255, 245, 210, 230 * this.flash);
            circle(this.nozzleX(), this.nozzleY(), 8 + 12 * this.flash);
        }

        pop();
    }
}
