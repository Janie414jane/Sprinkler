class ArchivePendulum {
    constructor(index, count) {
        this.index = index;
        this.count = count;
        this.mass = 0.8 + index % 5 * 0.1;
        this.theta = 0.34 * sin(index * 0.23) + 0.11 * sin(index * 0.43);
        this.omega = 0;
        this.alpha = 0;
        this.memory = 0;
        this.blue = 0;
        this.red = 0;
        this.directForce = 0;
        this.layout();
        this.previous = this.bob();
        this.beforePrevious = this.previous.copy();
    }

    layout() {
        const usable = max(65, min(height * 0.3, height * 0.57 - (height > 480 ? 105 : 45)));
        this.length = usable * (0.7 + 0.28 * (0.5 + 0.5 * sin(this.index * 0.29)));
        this.anchor = createVector((this.index + 0.5) * width / this.count, height * 0.43);
    }

    bob() {
        return createVector(
            this.anchor.x + this.length * sin(this.theta),
            this.anchor.y + this.length * cos(this.theta)
        );
    }

    update(gravity, damping, neighbors, pointer) {
        this.beforePrevious = this.previous;
        this.previous = this.bob();

        // 커서의 힘을 진자의 원형 궤도에 접하는 성분으로만 변환합니다.
        const tangent = createVector(cos(this.theta), -sin(this.theta));
        let torque = 0;
        if (pointer.mode !== 0) {
            const direction = p5.Vector.sub(pointer.position, this.previous);
            const distance = max(18, direction.mag());
            direction.div(distance);
            const range = 1 / (1 + (distance / 105) ** 2);
            const strength = pointer.mode > 0 ? pointer.attraction : pointer.repulsion;
            const force = direction.mult(pointer.mode * strength * 1.5 * range);
            torque = force.dot(tangent) / (this.mass * this.length);
        }
        this.directForce = min(1, abs(torque) * 170);

        // 관객의 개입은 각속도와 이웃 결합력, 다음 궤적의 색에 남습니다.
        this.memory = constrain(this.memory * 0.993 + abs(torque) * 2.2
            + (neighbors.memory - this.memory) * 0.018, 0, 1);
        const blueInput = pointer.mode > 0 ? this.directForce * 0.11 : 0;
        const redInput = pointer.mode < 0 ? this.directForce * 0.11 : 0;
        this.blue = constrain(this.blue * 0.991 + blueInput
            + (neighbors.blue - this.blue) * 0.012, 0, 1);
        this.red = constrain(this.red * 0.991 + redInput
            + (neighbors.red - this.red) * 0.012, 0, 1);

        const coupling = (0.00003 + this.memory * 0.0011) *
            (sin(neighbors.left - this.theta) + sin(neighbors.right - this.theta));
        // 중력을 없애거나 반전해도 현재 각도와 각속도는 초기화하지 않습니다.
        this.alpha = -gravity * 0.42 / this.length * sin(this.theta) + torque + coupling;
        this.omega = constrain(
            (this.omega + this.alpha) * (1 - 0.0005 - damping * 0.012), -0.17, 0.17
        );
        this.theta += this.omega;
    }

    paint(ctx) {
        const bob = this.bob();
        // 인접 프레임의 중점을 잇는 이차 베지어: 프레임 경계에서도 접선이 이어집니다.
        const startX = (this.beforePrevious.x + this.previous.x) * 0.5;
        const startY = (this.beforePrevious.y + this.previous.y) * 0.5;
        const endX = (this.previous.x + bob.x) * 0.5;
        const endY = (this.previous.y + bob.y) * 0.5;
        const blue = min(1, this.blue);
        const red = min(1 - blue, this.red);
        const neutral = 1 - blue - red;
        const r = round(222 * neutral + 109 * blue + 195 * red);
        const g = round(226 * neutral + 165 * blue + 112 * red);
        const b = round(225 * neutral + 192 * blue + 107 * red);
        const energy = min(1, abs(this.omega) * 9 + abs(this.alpha) * 55);
        const density = max(this.directForce, blue * 0.45, red * 0.45);
        const alpha = 0.11 + energy * 0.12 + density * 0.24;

        ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.lineWidth = 0.45 + energy * 0.38 + density * 1.25;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(this.previous.x, this.previous.y, endX, endY);
        ctx.stroke();

        // 힘이 집중된 구간에만 아주 얇은 동행 필라멘트를 더합니다.
        if (density > 0.3) {
            const offset = 1.4 * density;
            ctx.strokeStyle = `rgba(${r},${g},${b},${alpha * 0.38})`;
            ctx.lineWidth = 0.4;
            ctx.beginPath();
            ctx.moveTo(startX + offset, startY);
            ctx.quadraticCurveTo(this.previous.x + offset, this.previous.y, endX + offset, endY);
            ctx.stroke();
        }
    }

    show() {
        const bob = this.bob();
        stroke(177, 177, 176, 72);
        strokeWeight(0.7);
        line(this.anchor.x, this.anchor.y, bob.x, bob.y);
        noStroke();
        fill(200, 200, 198, 75);
        circle(this.anchor.x, this.anchor.y, 2);
        fill(236, 236, 234, 205);
        circle(bob.x, bob.y, width < 600 ? 4 : 6);
    }
}
