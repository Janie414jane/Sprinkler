// 진자에서 태어난 입자는 자유롭게 움직이되, 같은 커서 힘과 중력을 받습니다.
class ForceParticle {
    constructor(pendulum, mode) {
        const bob = pendulum.bob();
        const tangent = createVector(cos(pendulum.theta), -sin(pendulum.theta));
        this.position = bob.copy().add(p5.Vector.mult(tangent, random(-2, 2)));
        this.previous = this.position.copy();
        this.beforePrevious = this.position.copy();
        // 태어날 때의 진자 속도와 힘의 성격이 이후 궤적의 출발점을 결정합니다.
        this.velocity = tangent.mult(pendulum.omega * pendulum.length * 0.5)
            .add(createVector(random(-0.25, 0.25), random(-0.25, 0.25)));
        this.mass = random(0.75, 1.25);
        this.life = mode === 0 ? random(65, 110) : random(90, 170);
        this.maxLife = this.life;
        this.blue = mode > 0 ? 0.8 : pendulum.blue * 0.5;
        this.red = mode < 0 ? 0.8 : pendulum.red * 0.5;
        this.energy = pendulum.directForce;
    }

    update(gravity, damping, pointer) {
        this.beforePrevious = this.previous;
        this.previous = this.position.copy();
        const acceleration = createVector(0, gravity * 0.045);

        if (pointer.mode !== 0) {
            const direction = p5.Vector.sub(pointer.position, this.position);
            const distance = max(22, direction.mag()); // 커서와 겹쳐도 힘이 발산하지 않습니다.
            direction.div(distance);
            const range = 1 / (1 + (distance / 110) ** 2);
            const strength = pointer.mode > 0 ? pointer.attraction : pointer.repulsion;
            acceleration.add(direction.mult(pointer.mode * strength * 0.17 * range / this.mass));
            const colorAmount = strength * range * 0.045;
            if (pointer.mode > 0) this.blue = min(1, this.blue + colorAmount);
            else this.red = min(1, this.red + colorAmount);
        }

        this.velocity.add(acceleration).mult(1 - 0.007 - damping * 0.012).limit(4.2);
        this.position.add(this.velocity);
        this.life--;
    }

    paint(ctx) {
        if (this.life <= 0) return;
        const opacity = min(1, this.life / 24, (this.maxLife - this.life + 1) / 10);
        const blue = min(1, this.blue);
        const red = min(1 - blue, this.red);
        const neutral = 1 - blue - red;
        const r = round(221 * neutral + 110 * blue + 193 * red);
        const g = round(225 * neutral + 168 * blue + 116 * red);
        const b = round(225 * neutral + 199 * blue + 115 * red);
        const speed = min(1, this.velocity.mag() / 3);
        ctx.strokeStyle = `rgba(${r},${g},${b},${opacity * (0.09 + speed * 0.13 + this.energy * 0.09)})`;
        ctx.lineWidth = 0.35 + speed * 0.45 + this.energy * 0.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(
            (this.beforePrevious.x + this.previous.x) * 0.5,
            (this.beforePrevious.y + this.previous.y) * 0.5
        );
        ctx.quadraticCurveTo(
            this.previous.x, this.previous.y,
            (this.previous.x + this.position.x) * 0.5,
            (this.previous.y + this.position.y) * 0.5
        );
        ctx.stroke();
    }

    show() {
        noStroke();
        fill(
            220 - this.blue * 100,
            225 - this.red * 80,
            223 - this.red * 85,
            min(110, this.life * 3)
        );
        circle(this.position.x, this.position.y, 1.5);
    }

    resize(scaleX, scaleY) {
        for (const point of [this.position, this.previous, this.beforePrevious]) {
            point.x *= scaleX;
            point.y *= scaleY;
        }
        this.velocity.x *= scaleX;
        this.velocity.y *= scaleY;
    }
}

class ForceParticleSystem {
    constructor() {
        this.particles = [];
        this.time = 0;
        this.limit = 420;
    }

    update(pendula, gravity, damping, pointer, ctx) {
        this.time++;

        // 적은 수의 은색 입자가 평상시 진자의 리듬을 따라 생성됩니다.
        if (this.time % 9 === 0) {
            const index = (floor(this.time / 9) * 7) % pendula.length;
            if (abs(pendula[index].omega) > 0.003) {
                this.emit(pendula[index], 0);
            }
        }

        // 개입 중에는 직접 힘을 크게 받은 진자에서만 최대 세 개씩 태어납니다.
        if (pointer.mode !== 0 && this.time % 3 === 0) {
            const affected = [...pendula].sort((a, b) => b.directForce - a.directForce);
            for (const pendulum of affected.slice(0, 3)) {
                if (pendulum.directForce > 0.08) this.emit(pendulum, pointer.mode);
            }
        }

        for (const particle of this.particles) {
            particle.update(gravity, damping, pointer);
            particle.paint(ctx);
        }
        this.particles = this.particles.filter(particle =>
            particle.life > 0 &&
            particle.position.x > -30 && particle.position.x < width + 30 &&
            particle.position.y > -30 && particle.position.y < height + 30
        );
    }

    emit(pendulum, mode) {
        if (this.particles.length < this.limit) {
            this.particles.push(new ForceParticle(pendulum, mode));
        }
    }

    show() {
        for (const particle of this.particles) particle.show();
    }

    resize(scaleX, scaleY) {
        for (const particle of this.particles) particle.resize(scaleX, scaleY);
    }
}
