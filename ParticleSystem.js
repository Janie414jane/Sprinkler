// 가운데에서 도는 불꽃 발사대.
// 노즐이 360도로 회전하면서 불꽃을 사방으로 뿌립니다.
class ParticleSystem {
    constructor(x, y) {
        this.origin = createVector(x, y);
        this.particles = [];
        this.angle = 0;
        this.burstTimer = 0;
        this.armLength = 38;
    }

    nozzleX() {
        return this.origin.x + cos(this.angle) * this.armLength;
    }

    nozzleY() {
        return this.origin.y + sin(this.angle) * this.armLength;
    }

    emit() {
        const angle = this.angle + random(-0.12, 0.12);
        const speed = random(3, 9);

        this.particles.push(new Particle(
            this.nozzleX(),
            this.nozzleY(),
            cos(angle) * speed,
            sin(angle) * speed
        ));
    }

    burst(count) {
        const x = this.nozzleX();
        const y = this.nozzleY();

        for (let i = 0; i < count; i++) {
            const angle = random(TWO_PI);
            const speed = random(1, 7);

            this.particles.push(new Particle(
                x,
                y,
                cos(angle) * speed,
                sin(angle) * speed
            ));
        }
    }

    update() {
        this.angle += 0.07; // 빙글빙글 360도 회전

        for (let i = 0; i < 2; i++) this.emit();

        // 가끔 노즐 끝에서 불꽃이 터집니다.
        this.burstTimer++;
        if (this.burstTimer > 90) {
            this.burst(24);
            this.burstTimer = 0;
        }

        for (const particle of this.particles) particle.update();
        this.particles = this.particles.filter(particle => !particle.dead());
    }

    show() {
        push();
        blendMode(ADD);
        for (const particle of this.particles) particle.show();
        pop();
    }
}
