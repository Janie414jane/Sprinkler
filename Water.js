// 점묘화 스타일의 수면.
// 불꽃이 맞으면 피가 물속으로 번지고, 붉은 물결이 퍼집니다.
const WATER_COLORS = [
    [10, 28, 44],
    [12, 36, 54],
    [15, 44, 62],
    [9, 24, 38],
    [18, 52, 72],
    [13, 40, 58],
    [20, 60, 82]
];

const WATER_GLINT_COLORS = [
    [80, 170, 210],
    [120, 205, 235],
    [60, 140, 185],
    [150, 225, 245]
];

const FOAM_COLORS = [
    [238, 250, 255],
    [196, 236, 248],
    [158, 218, 240],
    [255, 255, 255]
];

// 물속에 번지는 피
const BLOOD_COLORS = [
    [122, 10, 16],
    [88, 5, 10],
    [156, 16, 24],
    [68, 3, 7]
];

// 피가 물결처럼 퍼질 때 쓰는 그라데이션
const BLOOD_WAVE_COLORS = [
    [255, 96, 96],
    [228, 44, 60],
    [184, 22, 40],
    [136, 12, 26],
    [92, 6, 16]
];

// 그냥 물보라가 퍼질 때의 색
const WATER_WAVE_COLORS = [
    [200, 242, 255],
    [140, 214, 240],
    [96, 178, 214],
    [70, 140, 178]
];

function mixColor(a, b, t) {
    return [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t
    ];
}

class Water {
    constructor(stains = []) {
        this.dots = [];
        this.foam = [];
        this.blasts = [];
        this.ripples = [];
        this.clouds = [];
        this.bubbles = [];
        this.blooms = [];
        // 리셋해도 지워지지 않고 덧쓰이는 이전의 흔적
        this.stains = stains;
        this.t = 0;

        for (let i = 0; i < 3500; i++) {
            const x = random(width);
            const y = random(height);
            const glint = random() < 0.08;

            this.dots.push({
                homeX: x,
                homeY: y,
                x,
                y,
                vx: 0,
                vy: 0,
                phase: random(TWO_PI),
                size: glint ? random(2, 3.6) : random(1.6, 4),
                color: glint ? random(WATER_GLINT_COLORS) : random(WATER_COLORS)
            });
        }
    }

    // 불꽃이 맞은 자리: 물을 튀기고 피를 퍼뜨립니다.
    hit(x, y, radius) {
        for (const dot of this.dots) {
            const dx = dot.x - x;
            const dy = dot.y - y;
            const d = sqrt(dx * dx + dy * dy);
            if (d > radius) continue;

            const closeness = 1 - d / radius;
            const push = (0.6 + closeness * 2.6) * random(0.6, 1.4);
            const a = atan2(dy, dx) + random(-0.4, 0.4);

            dot.vx += cos(a) * push;
            dot.vy += sin(a) * push;
        }

        this.spawnFoam(x, y, radius);
        this.spawnBlood(x, y, radius);
        this.spawnBlast(x, y, radius, true);
        this.addRipple(x, y, radius, true);
        this.blooms.push({ x, y, r: radius * 1.5, life: 220, sinking: false });
        if (this.blooms.length > 24) this.blooms.shift();

        // 물속에 남는 흔적
        this.stains.push({ x, y, r: radius * 0.42 });
        if (this.stains.length > 40) this.stains.shift();
    }

    // 물속으로 스며들어 번지는 피
    spawnBlood(x, y, radius) {
        const count = floor(7 + radius * 0.25);

        for (let i = 0; i < count; i++) {
            const a = random(TWO_PI);
            const d = random(radius * 0.25);
            const life = random(90, 170);

            this.clouds.push({
                x: x + cos(a) * d,
                y: y + sin(a) * d,
                vx: cos(a) * random(0.05, 0.45),
                vy: sin(a) * random(0.05, 0.45) - 0.06,
                r: random(3, 9),
                grow: random(0.06, 0.17),
                life,
                maxLife: life,
                color: random(BLOOD_COLORS)
            });
        }

        if (this.clouds.length > 400) {
            this.clouds.splice(0, this.clouds.length - 400);
        }
    }

    // 빗나간 불꽃이나 돌고래가 물을 박차고 나올 때의 작은 물보라
    splash(x, y, radius) {
        this.spawnFoam(x, y, radius * 0.7, 12, false);
        this.addRipple(x, y, radius * 0.8, false);
    }

    // 몸은 아래로 잠기고, 작은 기포만 반대 방향으로 떠오릅니다.
    sink(x, y) {
        this.addRipple(x, y, 20, false);
        for (const bloom of this.blooms) {
            if (dist(x, y, bloom.x, bloom.y) < 55) bloom.sinking = true;
        }
        for (let i = 0; i < 14; i++) {
            this.bubbles.push({
                x: x + random(-18, 18),
                y: y + random(-12, 12),
                vx: random(-0.25, 0.25),
                vy: random(-0.7, -0.35),
                size: random(2, 4),
                life: random(45, 90)
            });
        }
    }

    spawnFoam(x, y, radius, count = 0, bloody = true) {
        const n = count || floor(14 + radius * 0.5);

        for (let i = 0; i < n; i++) {
            const angle = random(TWO_PI);
            const speed = random(0.6, 2.6 + radius * 0.03);
            const life = random(20, 46);

            this.foam.push({
                x: x + random(-5, 5),
                y: y + random(-5, 5),
                vx: cos(angle) * speed,
                vy: sin(angle) * speed - random(0.2, 1.4),
                life,
                maxLife: life,
                size: random(1.2, 3.4),
                color: bloody && random() < 0.25 ? random(BLOOD_COLORS) : random(FOAM_COLORS)
            });
        }

        if (this.foam.length > 900) {
            this.foam.splice(0, this.foam.length - 900);
        }
    }

    spawnBlast(x, y, radius, blood = false) {
        this.blasts.push({
            x,
            y,
            maxRadius: radius * 1.5,
            life: 22,
            maxLife: 22,
            blood
        });
    }

    // 물결: 피가 퍼지면 붉은 그라데이션, 물보라는 푸른 그라데이션
    addRipple(x, y, radius, blood = false) {
        const jitter = [];
        for (let i = 0; i < 18; i++) jitter.push(random(-1.6, 1.6));

        this.ripples.push({
            x,
            y,
            r: radius,
            age: 0,
            life: 85,
            blood,
            offset: floor(random(5)),
            jitter
        });

        if (this.ripples.length > 60) this.ripples.shift();
    }

    updateRipples() {
        for (const ripple of this.ripples) ripple.age++;
        this.ripples = this.ripples.filter(ripple => ripple.age < ripple.life);
    }

    drawRipples() {
        push();
        blendMode(ADD);

        for (const ripple of this.ripples) {
            const palette = ripple.blood ? BLOOD_WAVE_COLORS : WATER_WAVE_COLORS;
            const k = constrain(ripple.age / ripple.life, 0, 1);
            const fade = 1 - k;
            const base = ripple.r * (0.6 + 1.2 * k);

            const glow = palette[(ripple.offset + 2) % palette.length];
            noStroke();
            fill(glow[0], glow[1], glow[2], 16 * fade);
            circle(ripple.x, ripple.y, base * 2.6);

            // 동심원 띠를 색 순서로 쌓아 그라데이션을 만듭니다.
            const bands = 18;
            const shift = floor(ripple.age * 0.18);

            for (let i = 0; i < bands; i++) {
                const t = i / bands;
                const rr = base * (1 - t * 0.92) + ripple.jitter[i];
                const ca = palette[(ripple.offset + i + shift) % palette.length];
                const cb = palette[(ripple.offset + i + 2 + shift) % palette.length];
                const col = mixColor(ca, cb, t);

                noFill();
                stroke(col[0], col[1], col[2], 70 * fade);
                strokeWeight(base * 0.09 + 1.2);
                circle(ripple.x, ripple.y, rr * 2);
            }

            const core = palette[(ripple.offset + shift + 1) % palette.length];
            noStroke();
            fill(core[0], core[1], core[2], 110 * fade);
            circle(ripple.x, ripple.y, base * 0.28);
        }

        pop();
    }

    update() {
        this.t++;

        // 수면은 잔잔하게 흔들리고, 충격을 받으면 퍼졌다가 천천히 돌아옵니다.
        for (const dot of this.dots) {
            dot.vx *= 0.94;
            dot.vy *= 0.94;
            dot.x += dot.vx;
            dot.y += dot.vy;

            dot.x += (dot.homeX - dot.x) * 0.02;
            dot.y += (dot.homeY - dot.y) * 0.02;
        }

        // 물보라
        for (const grain of this.foam) {
            grain.x += grain.vx;
            grain.y += grain.vy;
            grain.vx *= 0.94;
            grain.vy = grain.vy * 0.94 + 0.05;
            grain.life--;
        }
        this.foam = this.foam.filter(grain => grain.life > 0);

        // 충격파
        for (const blast of this.blasts) blast.life--;
        this.blasts = this.blasts.filter(blast => blast.life > 0);

        // 번지는 피
        // 물속의 피는 바깥으로 밀려났다가, 천천히 제 중심으로 모여들며 떠오릅니다.
        for (const cloud of this.clouds) {
            cloud.x += cloud.vx;
            cloud.y += cloud.vy;
            cloud.vx *= 0.995;
            cloud.vy = constrain(cloud.vy * 0.99 - 0.0035, -0.42, 0.6);
            cloud.r += cloud.grow * 0.6;
            cloud.life--;
        }
        this.clouds = this.clouds.filter(cloud => cloud.life > 0);

        for (const bloom of this.blooms) {
            bloom.r = min(135, bloom.r + 0.24);
            // 피가 물든 바다는 몸이 떠 있는 동안 남고, 잠길 때 천천히 옅어집니다.
            if (bloom.sinking) bloom.life--;
        }
        this.blooms = this.blooms.filter(bloom => bloom.life > 0);

        for (const bubble of this.bubbles) {
            bubble.x += bubble.vx;
            bubble.y += bubble.vy;
            bubble.life--;
        }
        this.bubbles = this.bubbles.filter(bubble => bubble.life > 0);

        this.updateRipples();
    }

    show() {
        // 물빛이 도는 배경
        noStroke();
        fill(5, 16, 27, 200);
        rect(0, 0, width, height);

        // 리셋해도 지워지지 않은 이전의 흔적 (덧쓰인 시)
        if (this.stains.length > 0) {
            const tint = constrain(16 + this.stains.length * 1.6, 16, 56);

            for (const stain of this.stains) {
                fill(64, 5, 9, tint);
                circle(stain.x, stain.y, stain.r * 2);
            }
        }

        for (const dot of this.dots) {
            const ox = sin(this.t * 0.02 + dot.phase) * 2;
            const oy = cos(this.t * 0.017 + dot.phase) * 2;

            fill(...dot.color);
            circle(dot.x + ox, dot.y + oy, dot.size);
        }

        // 넓고 흐린 혈색: 붉은 물결 아래 바다 자체가 천천히 물듭니다.
        drawingContext.save();
        for (const bloom of this.blooms) {
            const fade = min(1, bloom.life / 100);
            const gradient = drawingContext.createRadialGradient(
                bloom.x, bloom.y, 0, bloom.x, bloom.y, bloom.r
            );
            gradient.addColorStop(0, `rgba(180, 12, 26, ${0.32 * fade})`);
            gradient.addColorStop(0.55, `rgba(110, 6, 17, ${0.16 * fade})`);
            gradient.addColorStop(1, 'rgba(60, 3, 8, 0)');
            drawingContext.fillStyle = gradient;
            drawingContext.fillRect(
                bloom.x - bloom.r, bloom.y - bloom.r, bloom.r * 2, bloom.r * 2
            );
        }
        drawingContext.restore();

        // 번지는 피 (물속에 스며드는 느낌으로 반투명하게)
        for (const cloud of this.clouds) {
            const fade = cloud.life / cloud.maxLife;
            const alpha = 46 * pow(fade, 0.8);
            fill(cloud.color[0], cloud.color[1], cloud.color[2], alpha);
            circle(cloud.x, cloud.y, cloud.r * 2);
        }

        // 물보라
        for (const grain of this.foam) {
            const fade = grain.life / grain.maxLife;
            fill(...grain.color, 220 * fade);
            circle(grain.x, grain.y, grain.size * (0.5 + fade * 0.6));
        }

        for (const bubble of this.bubbles) {
            noFill();
            stroke(145, 205, 230, min(120, bubble.life * 2));
            strokeWeight(1);
            circle(bubble.x, bubble.y, bubble.size);
        }

        // 충격파 테두리
        for (const blast of this.blasts) {
            const t = blast.life / blast.maxLife;
            const grow = 1 - t;
            const r = blast.maxRadius * (0.25 + 0.75 * grow);
            const palette = blast.blood ? BLOOD_WAVE_COLORS : WATER_WAVE_COLORS;
            const col = palette[0];

            noFill();
            stroke(col[0], col[1], col[2], 90 * t);
            strokeWeight(0.8 + 2 * t);
            circle(blast.x, blast.y, r * 2);
        }
        noStroke();

        this.drawRipples();
    }
}
