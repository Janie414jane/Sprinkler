// 옆에서 바라본 바다. 중력이 반전되면 물과 지반이 함께 흩어집니다.
class Mote {
    constructor(sea) {
        this.x = random(24, width - 24);
        this.y = random(sea.surfaceAt(this.x) + 25, sea.waterBottomAt(this.x) - 20);
        this.vx = random(-0.2, 0.2);
        this.vy = random(-0.28, 0.12);
        this.size = random(1.2, 3.2);
        this.phase = random(TWO_PI);
        this.tint = random();
    }

    update(sea) {
        const ax = sin(sea.time * 0.014 + this.y * 0.023 + this.phase) * 0.006;
        const ay = sea.gravityDown ? 0.042 : -0.06;

        this.vx = (this.vx + ax) * 0.965;
        this.vy = (this.vy + ay) * 0.965;
        const speed = sqrt(this.vx * this.vx + this.vy * this.vy);
        if (speed > 2.8) {
            this.vx *= 2.8 / speed;
            this.vy *= 2.8 / speed;
        }

        this.x += this.vx;
        this.y += this.vy - sea.liftDelta;

        const top = sea.surfaceAt(this.x) + 8;
        const bottom = sea.waterBottomAt(this.x) - 6;
        if (this.y < top && sea.gravityDown) {
            this.y = top;
            this.vy = abs(this.vy) * 0.18;
        }
        if (this.y > bottom && sea.gravityDown) {
            this.y = bottom;
            this.vy = -abs(this.vy) * 0.35;
        }
        if (this.x < 12 || this.x > width - 12) {
            this.x = constrain(this.x, 12, width - 12);
            this.vx *= -0.35;
        }
    }

    show() {
        const falling = this.vy > 0.1;
        const alpha = falling ? 205 : 115 + this.tint * 85;

        stroke(falling ? 235 : 140, falling ? 160 : 218, falling ? 166 : 238, alpha * 0.5);
        strokeWeight(this.size * 0.65);
        line(this.x - this.vx * 6, this.y - this.vy * 6, this.x, this.y);
        noStroke();
        fill(falling ? 238 : 173, falling ? 186 : 225, falling ? 193 : 242, alpha);
        circle(this.x, this.y, this.size);
    }
}

class Sea {
    constructor() {
        this.time = 0;
        this.surfaceY = 166;
        this.gravityDown = true;
        this.lift = 0;
        this.liftDelta = 0;
        this.rupture = 0;
        this.escape = 0;
        this.shocks = [];
        this.bubbles = [];
        this.spray = [];
        this.rubble = [];
        this.air = [];
        this.dots = [];
        this.motes = [];

        for (let i = 0; i < 1600; i++) {
            const x = random(width);
            const y = random(this.surfaceY + 14, height - 18);
            this.dots.push({
                x, y,
                size: random(0.5, 2.2),
                phase: random(TWO_PI),
                light: random()
            });
        }
        for (let i = 0; i < 260; i++) this.motes.push(new Mote(this));
    }

    surfaceAt(x) {
        let y = this.surfaceY
            + sin(x * 0.016 + this.time * 0.036) * 9
            + sin(x * 0.042 - this.time * 0.022) * 4
            + sin(x * 0.075 + this.time * 0.045) * 1.8
            - this.lift;

        for (const shock of this.shocks) {
            const dx = abs(x - shock.x);
            const front = shock.age * 3.8;
            const envelope = exp(-pow((dx - front) / 42, 2));
            y += sin((dx - front) * 0.13) * shock.strength * envelope
                * (1 - shock.age / shock.life);
        }

        return y;
    }

    floorAt(x) {
        return height - 30 + sin(x * 0.012) * 9 + sin(x * 0.034) * 4;
    }

    waterBottomAt(x) {
        return this.floorAt(x) - this.lift
            + sin(x * 0.019 + this.time * 0.025) * this.lift * 0.035;
    }

    chunkBounds(i) {
        const step = width / 14;
        const gap = this.rupture * (7 + (i % 3) * 3 + this.escape * 14);
        return [i * step + gap, (i + 1) * step - gap];
    }

    chunkOffset(i) {
        return sin(i * 2.4) * this.rupture * 38;
    }

    toggleGravity() {
        this.gravityDown = !this.gravityDown;
        this.shocks.push({
            x: width / 2,
            age: 0,
            life: 72,
            strength: this.gravityDown ? 19 : -19
        });
    }

    update() {
        this.time++;
        const previousLift = this.lift;
        this.escape = constrain(this.escape + (this.gravityDown ? -0.012 : 0.003), 0, 1);
        this.lift += ((this.gravityDown ? 0 : 125 + this.escape * 150) - this.lift) * 0.038;
        this.liftDelta = this.lift - previousLift;
        this.rupture += ((this.gravityDown ? 0 : 1) - this.rupture) * 0.034;
        for (const mote of this.motes) mote.update(this);
        for (const shock of this.shocks) shock.age++;
        this.shocks = this.shocks.filter(shock => shock.age < shock.life);

        // 정상 상태에서만 기포가 생깁니다. 반전 후에는 대기도 이탈합니다.
        if (this.gravityDown && this.time % 22 === 0 && this.bubbles.length < 60) {
            const x = random(20, width - 20);
            this.bubbles.push({
                x,
                y: this.waterBottomAt(x) - 12,
                vy: random(-1.3, -0.7),
                size: random(1.5, 4),
                life: 400
            });
        }

        for (const bubble of this.bubbles) {
            bubble.y += bubble.vy - this.liftDelta;
            bubble.x += sin(this.time * 0.04 + bubble.y * 0.06) * 0.22;
            bubble.life--;
            if (bubble.y < this.surfaceAt(bubble.x)) bubble.life = 0;
        }
        this.bubbles = this.bubbles.filter(bubble => bubble.life > 0);

        if (!this.gravityDown) {
            for (let i = 0; i < 5; i++) {
                const x = random(width);
                this.spray.push({
                    x,
                    y: random(this.surfaceAt(x) + 10, this.waterBottomAt(x)),
                    vx: random(-1.7, 1.7),
                    vy: random(-3.3, -1.1),
                    life: random(60, 150),
                    size: random(1.4, 3.8)
                });
            }
            for (let i = 0; i < 3; i++) {
                const x = random(width);
                this.rubble.push({
                    x, y: this.floorAt(x) + random(-2, 8),
                    vx: random(-1.5, 1.5),
                    vy: random(-3.4, -1.1),
                    size: random(4, 15),
                    life: random(100, 250)
                });
            }
            if (this.time % 3 === 0) {
                this.air.push({
                    x: random(width),
                    y: random(15, this.surfaceY),
                    vy: random(-1.5, -0.35),
                    life: random(50, 125)
                });
            }
        }

        for (const drop of this.spray) {
            drop.x += drop.vx;
            drop.y += drop.vy;
            drop.vy += this.gravityDown ? 0.08 : -0.012;
            drop.life--;
        }
        this.spray = this.spray.filter(drop => drop.life > 0 && drop.y > -15 && drop.y < height);

        for (const piece of this.rubble) {
            piece.x += piece.vx;
            piece.y += piece.vy;
            piece.vy += this.gravityDown ? 0.09 : -0.018;
            piece.life--;
        }
        this.rubble = this.rubble.filter(piece => piece.life > 0 && piece.y > -20 && piece.y < height + 20);

        for (const wisp of this.air) {
            wisp.y += wisp.vy + (this.gravityDown ? 0.07 : -0.012);
            wisp.life--;
        }
        this.air = this.air.filter(wisp => wisp.life > 0 && wisp.y > -10);

        if (this.spray.length > 450) this.spray.splice(0, this.spray.length - 450);
        if (this.rubble.length > 260) this.rubble.splice(0, this.rubble.length - 260);
    }

    surfacePath(ctx) {
        ctx.beginPath();
        if (this.rupture < 0.015) {
            ctx.moveTo(0, this.surfaceAt(0));
            for (let x = 5; x <= width; x += 5) ctx.lineTo(x, this.surfaceAt(x));
            ctx.lineTo(width, this.waterBottomAt(width));
            for (let x = width - 5; x >= 0; x -= 5) ctx.lineTo(x, this.waterBottomAt(x));
            ctx.closePath();
            return;
        }

        // 끊어진 수면: 물기둥들이 서로 다른 속도로 이탈합니다.
        for (let i = 0; i < 14; i++) {
            const [x0, x1] = this.chunkBounds(i);
            const offset = this.chunkOffset(i);
            ctx.moveTo(x0, this.surfaceAt(x0) + offset);
            for (let x = x0 + 5; x < x1; x += 5) ctx.lineTo(x, this.surfaceAt(x) + offset);
            ctx.lineTo(x1, this.surfaceAt(x1) + offset);
            ctx.lineTo(x1, this.waterBottomAt(x1) + offset);
            for (let x = x1 - 5; x > x0; x -= 5) ctx.lineTo(x, this.waterBottomAt(x) + offset);
            ctx.lineTo(x0, this.waterBottomAt(x0) + offset);
            ctx.closePath();
        }
    }

    show() {
        const ctx = drawingContext;

        // 공기와 수면 사이의 명확한 경계가 있어야 수심이 읽힙니다.
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#020811');
        sky.addColorStop(0.24, '#122e40');
        sky.addColorStop(0.43, '#0a2332');
        sky.addColorStop(1, '#020b13');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);

        ctx.save();
        this.surfacePath(ctx);
        ctx.clip();
        ctx.globalAlpha = 1 - this.escape * 0.78;

        const water = ctx.createLinearGradient(
            0, this.surfaceY - this.lift - 20, 0, height - this.lift
        );
        water.addColorStop(0, '#276e85');
        water.addColorStop(0.15, '#174e67');
        water.addColorStop(0.44, '#0b3049');
        water.addColorStop(0.73, '#071b30');
        water.addColorStop(1, '#020b18');
        ctx.fillStyle = water;
        ctx.fillRect(0, 0, width, height);

        this.showLight();
        this.showDepth();
        this.showTexture();
        for (const mote of this.motes) mote.show();
        this.showBubbles();
        ctx.restore();

        this.showWaterBottom();
        this.showFloor();
        this.showSurface();
        this.showDebris();
    }

    showLight() {
        noStroke();
        for (let i = 0; i < 11; i++) {
            const x = 20 + i * 87 + sin(this.time * 0.012 + i) * 13;
            fill(150, 220, 235, 6 + 3 * sin(this.time * 0.02 + i));
            quad(x, this.surfaceY - this.lift - 10, x + 27, this.surfaceY - this.lift - 10,
                x + 130, height - this.lift, x + 42, height - this.lift);
        }
    }

    showDepth() {
        strokeWeight(1);
        for (const depth of [260, 365, 470]) {
            const y = depth - this.lift;
            stroke(158, 214, 223, 14);
            line(0, y, width, y);
            stroke(190, 226, 235, 44);
            line(20, y, 31, y);
        }
        noStroke();
        fill(190, 226, 235, 80);
        textAlign(LEFT, CENTER);
        textSize(10);
        text('얕은 물', 38, 258 - this.lift);
        text('중층', 38, 363 - this.lift);
        text('깊은 물', 38, 468 - this.lift);
    }

    showTexture() {
        noStroke();
        for (const dot of this.dots) {
            const depth = constrain((dot.y - this.surfaceY) / (height - this.surfaceY), 0, 1);
            const shimmer = sin(this.time * 0.018 + dot.phase) * 0.3 + 0.7;
            fill(116 + dot.light * 80, 181 + dot.light * 54, 205 + dot.light * 40,
                (25 + dot.light * 65) * (1 - depth * 0.68) * shimmer);
            circle(dot.x + sin(this.time * 0.01 + dot.phase) * 1.5, dot.y - this.lift, dot.size);
        }
    }

    showBubbles() {
        noFill();
        for (const bubble of this.bubbles) {
            stroke(185, 232, 241, min(130, bubble.life * 2));
            strokeWeight(1);
            circle(bubble.x, bubble.y, bubble.size);
        }
        noStroke();
    }

    showWaterBottom() {
        if (this.lift < 2) return;

        noFill();
        stroke(110, 174, 192, min(85, this.lift) * (1 - this.escape * 0.85));
        strokeWeight(1.5);
        if (this.rupture < 0.015) {
            beginShape();
            for (let x = 0; x <= width; x += 5) vertex(x, this.waterBottomAt(x));
            endShape();
        } else {
            for (let i = 0; i < 14; i++) {
                const [x0, x1] = this.chunkBounds(i);
                beginShape();
                vertex(x0, this.waterBottomAt(x0) + this.chunkOffset(i));
                for (let x = x0 + 5; x < x1; x += 5) {
                    vertex(x, this.waterBottomAt(x) + this.chunkOffset(i));
                }
                vertex(x1, this.waterBottomAt(x1) + this.chunkOffset(i));
                endShape();
            }
        }
        noStroke();
    }

    showFloor() {
        const ctx = drawingContext;
        if (this.rupture >= 0.015) {
            // 지반도 고정된 바닥이 아니라 갈라져 솟구치는 단층 조각입니다.
            for (let i = 0; i < 14; i++) {
                const [x0, x1] = this.chunkBounds(i);
                const shift = -this.rupture * (25 + (i * 7 % 5) * 14) - this.escape * (45 + i % 4 * 18);
                ctx.globalAlpha = 1 - this.escape * 0.8;
                ctx.beginPath();
                ctx.moveTo(x0, this.floorAt(x0) + shift);
                for (let x = x0 + 5; x < x1; x += 5) {
                    ctx.lineTo(x, this.floorAt(x) + shift);
                }
                ctx.lineTo(x1, this.floorAt(x1) + shift);
                ctx.lineTo(x1 - 8, height + shift);
                ctx.lineTo(x0 + 8, height + shift);
                ctx.closePath();
                ctx.fillStyle = i % 3 === 0 ? '#0b1a24' : '#07131e';
                ctx.fill();
                ctx.strokeStyle = 'rgba(132, 175, 184, 0.5)';
                ctx.lineWidth = 1;
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
            return;
        }

        ctx.beginPath();
        ctx.moveTo(0, this.floorAt(0));
        for (let x = 5; x <= width; x += 5) ctx.lineTo(x, this.floorAt(x));
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fillStyle = '#03111d';
        ctx.fill();

        noFill();
        stroke(121, 174, 188, 50);
        strokeWeight(1);
        beginShape();
        for (let x = 0; x <= width; x += 8) vertex(x, this.floorAt(x));
        endShape();
        noStroke();
    }

    showSurface() {
        noFill();
        for (let layer = 0; layer < 3; layer++) {
            stroke(150 + layer * 26, 210 + layer * 14, 230 + layer * 8,
                (layer === 0 ? 45 : 100 - layer * 18) * (1 - this.escape * 0.85));
            strokeWeight(layer === 2 ? 1.3 : 3);
            const pieces = this.rupture < 0.015 ? 1 : 14;
            for (let i = 0; i < pieces; i++) {
                const [x0, x1] = pieces === 1 ? [0, width] : this.chunkBounds(i);
                const offset = pieces === 1 ? 0 : this.chunkOffset(i);
                beginShape();
                vertex(x0, this.surfaceAt(x0) + offset + (layer - 1) * 3);
                for (let x = x0 + 5; x < x1; x += 5) {
                    vertex(x, this.surfaceAt(x) + offset + (layer - 1) * 3);
                }
                vertex(x1, this.surfaceAt(x1) + offset + (layer - 1) * 3);
                endShape();
            }
        }
        noStroke();
        for (let x = 10; x < width; x += 14) {
            const i = min(13, floor(x / (width / 14)));
            const [x0, x1] = this.chunkBounds(i);
            if (x < x0 || x > x1) continue;
            const glint = sin(x * 0.033 + this.time * 0.035);
            if (glint < 0.25) continue;
            fill(212, 247, 250, (28 + glint * 66) * (1 - this.escape * 0.85));
            ellipse(x, this.surfaceAt(x) + this.chunkOffset(i) - 2, 4 + glint * 6, 1.4);
        }
    }

    showDebris() {
        noStroke();
        for (const wisp of this.air) {
            fill(175, 204, 210, min(62, wisp.life));
            circle(wisp.x, wisp.y, 1.7);
        }
        for (const drop of this.spray) {
            stroke(162, 228, 238, min(175, drop.life * 2));
            strokeWeight(drop.size * 0.5);
            line(drop.x - drop.vx * 2, drop.y - drop.vy * 2, drop.x, drop.y);
            noStroke();
            fill(164, 222, 236, min(205, drop.life * 3));
            circle(drop.x, drop.y, drop.size);
        }
        for (const piece of this.rubble) {
            fill(93, 119, 130, min(205, piece.life * 3));
            triangle(piece.x, piece.y - piece.size / 2,
                piece.x - piece.size / 2, piece.y + piece.size / 2,
                piece.x + piece.size / 2, piece.y + piece.size / 3);
        }
    }
}
