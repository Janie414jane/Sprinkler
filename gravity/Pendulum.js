class Pendulum {
    constructor(index, count) {
        this.index = index;
        this.count = count;
        this.mass = 0.8 + (index % 5) * 0.1;
        this.theta = 0.34 * sin(index * 0.23) + 0.11 * sin(index * 0.43);
        this.omega = 0;
        this.alpha = 0;
        this.memory = 0;
        this.layout();
        this.previous = this.bob();
    }

    layout() {
        const usable = max(65, min(height * 0.3, height * 0.57 - (height > 480 ? 105 : 45)));
        // 진자의 길이가 조금씩 달라져 파동이 서서히 어긋납니다.
        this.length = usable * (0.7 + 0.28 * (0.5 + 0.5 * sin(this.index * 0.29)));
        this.anchor = createVector((this.index + 0.5) * width / this.count, height * 0.43);
    }

    bob() {
        return createVector(
            this.anchor.x + this.length * sin(this.theta),
            this.anchor.y + this.length * cos(this.theta)
        );
    }

    update(gravity, damping, neighborAngles, neighborMemory, pointer) {
        this.previous = this.bob();

        // 접선은 반지름에 직각입니다. 외력의 접선 성분만 각가속도에 반영합니다.
        const tangent = createVector(cos(this.theta), -sin(this.theta));
        const bob = this.previous;
        let intervention = 0;
        let torque = 0;
        if (pointer.mode !== 0) {
            const direction = p5.Vector.sub(pointer.position, bob);
            const distance = max(18, direction.mag()); // 근거리 힘의 발산 방지
            direction.div(distance);
            const range = 1 / (1 + (distance / 105) ** 2);
            const strength = pointer.mode > 0 ? pointer.attraction : pointer.repulsion;
            const force = direction.mult(pointer.mode * strength * 1.5 * range);
            torque = force.dot(tangent) / (this.mass * this.length);
            intervention = abs(torque);
        }

        // 기억은 직접 받은 힘에서 생기고 이웃으로 전파되며 천천히 사라집니다.
        this.memory = constrain(this.memory * 0.993 + intervention * 2.2
            + (neighborMemory - this.memory) * 0.018, 0, 1);
        const coupling = (0.00003 + this.memory * 0.0011) *
            (sin(neighborAngles.left - this.theta) + sin(neighborAngles.right - this.theta));

        // g=0이어도 각속도를 보존합니다. 감쇠만이 움직임을 천천히 줄입니다.
        this.alpha = -gravity * 0.42 / this.length * sin(this.theta) + torque + coupling;
        this.omega = (this.omega + this.alpha) * (1 - 0.0005 - damping * 0.012);
        this.omega = constrain(this.omega, -0.17, 0.17);
        this.theta += this.omega;
    }

    show(trails) {
        const bob = this.bob();
        const radius = width < 600 ? 2 : 3;

        trails.stroke(225, 225, 224, 26 + this.memory * 85);
        trails.strokeWeight(1);
        trails.line(this.previous.x, this.previous.y, bob.x, bob.y);

        stroke(171, 171, 171, 74);
        strokeWeight(0.7);
        line(this.anchor.x, this.anchor.y, bob.x, bob.y);
        noStroke();
        fill(205, 205, 203, 80);
        circle(this.anchor.x, this.anchor.y, 2);
        fill(237, 237, 235, 210);
        circle(bob.x, bob.y, radius * 2);
    }
}
