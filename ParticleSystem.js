// 가운데에서 마우스를 겨냥하는 불꽃 발사대.
// 스페이스 바나 클릭으로 노즐에서 불꽃 탄환을 쏩니다.
class ParticleSystem {
    constructor(x, y) {
        this.origin = createVector(x, y);
        this.shots = [];
        this.angle = -HALF_PI;
        this.armLength = 38;
        this.cooldown = 0;
        this.flash = 0;
        this.kick = 0;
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

    fire() {
        if (this.cooldown > 0) return false;

        this.cooldown = 9;
        this.flash = 1;
        this.kick = 1;

        this.shots.push(new Shot(
            this.nozzleX(),
            this.nozzleY(),
            this.angle + random(-0.02, 0.02),
            11
        ));

        return true;
    }

    update() {
        if (this.cooldown > 0) this.cooldown--;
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
