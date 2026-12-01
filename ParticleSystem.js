// 물방울 여러 개를 만들고 관리하는 시스템
class ParticleSystem {
    constructor(x, y) {
        this.origin = createVector(x, y);
        this.groundY = height - 40;
        this.particles = [];
        this.angle = -PI / 2;
        this.direction = 1;
    }

    emit() {
        const angle = this.angle + random(-0.12, 0.12);
        const speed = random(5, 8);
        this.particles.push(new Particle(
            this.origin.x,
            this.origin.y,
            cos(angle) * speed,
            sin(angle) * speed
        ));
    }

    update() {
        // 노즐을 좌우로 흔들어 물을 뿌립니다.
        this.angle += 0.02 * this.direction;
        if (this.angle > -PI * 0.15) this.direction = -1;
        if (this.angle < -PI * 0.85) this.direction = 1;

        for (let i = 0; i < 3; i++) this.emit();

        for (const particle of this.particles) particle.update();
        this.particles = this.particles.filter(particle => !particle.dead(this.groundY));
    }

    show() {
        for (const particle of this.particles) particle.show();
    }
}
