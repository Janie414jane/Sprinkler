// 물방울 여러 개를 만들고 관리하는 시스템
class ParticleSystem {
    constructor(x, y) {
        this.origin = createVector(x, y);
        this.particles = [];
        this.angle = 0;
    }

    emit() {
        // 노즐 끝에서 360도 방향으로 물을 뿌립니다.
        const angle = this.angle + random(-0.08, 0.08);
        const speed = random(4, 7);
        const startX = this.origin.x + cos(angle) * 38;
        const startY = this.origin.y + sin(angle) * 38;

        this.particles.push(new Particle(
            startX,
            startY,
            cos(angle) * speed,
            sin(angle) * speed
        ));
    }

    update() {
        this.angle += 0.05; // 빙글빙글 360도 회전

        for (let i = 0; i < 3; i++) this.emit();

        for (const particle of this.particles) particle.update();
        this.particles = this.particles.filter(particle => !particle.dead());
    }

    show() {
        for (const particle of this.particles) particle.show();
    }
}
