const cards = document.querySelectorAll('.project-card, .portrait');

cards.forEach(card => {
    card.addEventListener('mousemove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        card.style.transform = `perspective(1000px) rotateX(${-y * 15}deg) rotateY(${x * 15}deg)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = 'none';
    });
});
const sections = document.querySelectorAll('.section');

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    sections.forEach(section => {
        section.classList.add('reveal');
        observer.observe(section);
    });
}

const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
const count = 1000;
let width, height, angle = 0;
let scene = 0;
let mouseX = 0;

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

function shape(i, type) {
    const u = i / count;
    const a = i * 2.39996;
    const z = 1 - 2 * u;
    const r = Math.sqrt(1 - z * z);

    if (type === 0) {
        return [r * Math.cos(a), z, r * Math.sin(a)];
    }
    if (type === 1) {
        const b = u * Math.PI * 20;
        return [
            (1 + 0.35 * Math.cos(b)) * Math.cos(a),
            0.35 * Math.sin(b),
            (1 + 0.35 * Math.cos(b)) * Math.sin(a)
        ];
    }
    if (type === 2) {
        return [Math.cos(a), Math.sin(a), z];
    }
    if (type === 3) {
        const b = u * Math.PI * 8;
        return [Math.cos(b) * 0.7, z, Math.sin(b) * 0.7];
    }
    return [Math.cos(a), 0.3 * Math.sin(a), Math.sin(a)];
}

const points = Array.from({ length: count }, (_, i) => shape(i, 0));
const chapters = document.querySelectorAll('section');

window.addEventListener('scroll', () => {
    chapters.forEach((section, index) => {
        if (section.getBoundingClientRect().top < height / 2) {
            scene = index;
        }
    });
});

window.addEventListener('mousemove', event => {
    mouseX = event.clientX / width - 0.5;
});

function animate() {
    ctx.clearRect(0, 0, width, height);
    angle += 0.008;
    const size = Math.min(width, height) * 0.32;
    const rotation = angle + mouseX;

    points.forEach((point, i) => {
        const target = shape(i, scene);
        for (let j = 0; j < 3; j++) {
            point[j] += (target[j] - point[j]) * 0.04;
        }

        const x = point[0] * Math.cos(rotation) - point[2] * Math.sin(rotation);
        const z = point[0] * Math.sin(rotation) + point[2] * Math.cos(rotation);
        const depth = 3 / (3 - z);
        const screenX = width * 0.72 + x * size * depth;
        const screenY = height * 0.5 + point[1] * size * depth;

        ctx.beginPath();
        ctx.arc(screenX, screenY, 1.5 * depth, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(145, 170, 255, 0.65)';
        ctx.fill();
    });
    requestAnimationFrame(animate);
}

animate();