(() => {
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const html = document.documentElement;
    const themeToggle = document.getElementById('theme-toggle');
    const dotsDropdown = document.getElementById('dots-dropdown');
    const dotsDropdownBtn = document.getElementById('dots-dropdown-btn');
    const dotsDropdownLabel = document.getElementById('dots-dropdown-label');
    const dotsDropdownMenu = document.getElementById('dots-dropdown-menu');
    const dotsCustomColor = document.getElementById('dots-custom-color');
    const preloader = document.getElementById('preloader');
    const scrollHint = document.getElementById('scroll-hint');
    const scrollSections = document.querySelectorAll('.scroll-section');

    // 1. Modo claro / oscuro
    const applyTheme = (theme) => {
        html.setAttribute('data-theme', theme);
        localStorage.setItem('portfolio-theme', theme);
        const icon = themeToggle.querySelector('i');
        if (icon) {
            icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
        }
    };

    const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
    applyTheme(savedTheme);

    themeToggle.addEventListener('click', () => {
        const current = html.getAttribute('data-theme');
        applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    // 1b. Modo del efecto de puntos (blanco y negro por defecto / arcoíris / colores fijos / personalizado)
    let dotsMode = localStorage.getItem('portfolio-dots-mode-v2') || 'mono';
    let dotsTitle = localStorage.getItem('portfolio-dots-title-v2') || 'Blanco / Negro';
    let customColorHex = localStorage.getItem('portfolio-dots-custom-color') || '#38bdf8';

    const hexToRgb = (hex) => {
        const clean = hex.replace('#', '');
        const num = parseInt(clean, 16);
        return {
            r: (num >> 16) & 255,
            g: (num >> 8) & 255,
            b: num & 255,
        };
    };
    let customRgb = hexToRgb(customColorHex);

    if (dotsDropdown && dotsDropdownBtn && dotsDropdownMenu && dotsCustomColor) {
        dotsCustomColor.value = customColorHex;
        dotsCustomColor.hidden = dotsTitle !== 'Personalizado';

        const options = dotsDropdownMenu.querySelectorAll('li');
        options.forEach((opt) => {
            const match = opt.getAttribute('title') === dotsTitle;
            opt.classList.toggle('is-selected', match);
        });

        dotsDropdownBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !dotsDropdownMenu.hidden;
            dotsDropdownMenu.hidden = isOpen;
            dotsDropdownBtn.setAttribute('aria-expanded', String(!isOpen));
        });

        options.forEach((opt) => {
            opt.addEventListener('click', () => {
                const mode = opt.getAttribute('data-mode');
                const fixedColor = opt.getAttribute('data-color');
                dotsMode = mode === 'fixed' ? 'custom' : mode;
                dotsTitle = opt.getAttribute('title') || '';

                if (fixedColor) {
                    customColorHex = fixedColor;
                    customRgb = hexToRgb(fixedColor);
                    localStorage.setItem('portfolio-dots-custom-color', fixedColor);
                } else if (mode === 'custom') {
                    customColorHex = dotsCustomColor.value;
                    customRgb = hexToRgb(customColorHex);
                }

                localStorage.setItem('portfolio-dots-mode-v2', dotsMode);
                localStorage.setItem('portfolio-dots-title-v2', dotsTitle);
                dotsCustomColor.hidden = mode !== 'custom';

                options.forEach((o) => o.classList.remove('is-selected'));
                opt.classList.add('is-selected');
                dotsDropdownMenu.hidden = true;
                dotsDropdownBtn.setAttribute('aria-expanded', 'false');
            });
        });

        document.addEventListener('click', (e) => {
            if (!dotsDropdown.contains(e.target)) {
                dotsDropdownMenu.hidden = true;
                dotsDropdownBtn.setAttribute('aria-expanded', 'false');
            }
        });

        dotsCustomColor.addEventListener('input', () => {
            customColorHex = dotsCustomColor.value;
            customRgb = hexToRgb(customColorHex);
            localStorage.setItem('portfolio-dots-custom-color', customColorHex);
        });
    }

    // 2. Pantalla de carga real + simulada (mínimo 2 segundos)
    document.body.classList.add('is-loading');

    const preloaderTextEl = document.getElementById('preloader-typewriter');
    let preloaderActive = true;
    if (preloaderTextEl) {
        const preloaderPhrases = ['Cargando', 'Preparando proyectos', 'Configurando entorno', 'Casi listo'];
        let pIdx = 0;
        let cIdx = preloaderPhrases[0].length;
        let pDeleting = true;

        const tickPreloader = () => {
            if (!preloaderActive) return;
            const phrase = preloaderPhrases[pIdx];
            if (!pDeleting) {
                cIdx += 1;
                preloaderTextEl.textContent = phrase.slice(0, cIdx);
                if (cIdx === phrase.length) {
                    pDeleting = true;
                    setTimeout(tickPreloader, 500);
                    return;
                }
                setTimeout(tickPreloader, 45);
            } else {
                cIdx -= 1;
                preloaderTextEl.textContent = phrase.slice(0, cIdx);
                if (cIdx === 0) {
                    pDeleting = false;
                    let nextIdx = pIdx;
                    while (nextIdx === pIdx && preloaderPhrases.length > 1) {
                        nextIdx = Math.floor(Math.random() * preloaderPhrases.length);
                    }
                    pIdx = nextIdx;
                    setTimeout(tickPreloader, 180);
                    return;
                }
                setTimeout(tickPreloader, 30);
            }
        };

        setTimeout(tickPreloader, 450);
    }

    const minDelay = new Promise((resolve) => setTimeout(resolve, 2000));
    const pageLoad = new Promise((resolve) => {
        if (document.readyState === 'complete') {
            resolve();
        } else {
            window.addEventListener('load', resolve, { once: true });
        }
    });

    Promise.all([minDelay, pageLoad]).then(() => {
        preloaderActive = false;
        window.scrollTo(0, 0);
        preloader.classList.add('is-hidden');
        document.body.classList.remove('is-loading');

        // 3. Mensaje tenue a los 3 segundos tras terminar la pantalla de carga
        const hintTimer = setTimeout(() => {
            if (window.scrollY < 40 && scrollHint) {
                scrollHint.classList.add('is-visible');
            }
        }, 3000);

        const hideHintOnScroll = () => {
            if (window.scrollY >= 40) {
                clearTimeout(hintTimer);
                if (scrollHint) {
                    scrollHint.classList.remove('is-visible');
                }
                window.removeEventListener('scroll', hideHintOnScroll);
            }
        };

        window.addEventListener('scroll', hideHintOnScroll, { passive: true });
    });

    // 4. Animación intercalada al deslizar
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.16,
            rootMargin: '0px 0px -40px 0px',
        }
    );

    scrollSections.forEach((section) => observer.observe(section));

    // 4b. Easter egg de 10 clics para romper y revelar (perfil y formación) + sonido cristal y reflejo
    let audioCtx = null;
    const playGlassSound = (isShatter) => {
        try {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            if (!audioCtx) audioCtx = new Ctx();
            if (audioCtx.state === 'suspended') audioCtx.resume();

            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            if (!isShatter) {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(1400 + Math.random() * 500, now);
                osc.frequency.exponentialRampToValueAtTime(520, now + 0.06);
                gain.gain.setValueAtTime(0.08, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(now);
                osc.stop(now + 0.07);
            } else {
                // Sonido de cristal rompiéndose
                [1800, 2400, 3100, 1250].forEach((freq, idx) => {
                    const o = audioCtx.createOscillator();
                    const g = audioCtx.createGain();
                    o.type = 'sine';
                    o.frequency.setValueAtTime(freq, now + idx * 0.025);
                    o.frequency.exponentialRampToValueAtTime(400, now + idx * 0.025 + 0.14);
                    g.gain.setValueAtTime(0.07, now + idx * 0.025);
                    g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.025 + 0.15);
                    o.connect(g);
                    g.connect(audioCtx.destination);
                    o.start(now + idx * 0.025);
                    o.stop(now + idx * 0.025 + 0.16);
                });
            }
        } catch (_) {
            // Ignorar si el navegador bloquea audio
        }
    };

    const shatterResetters = [];
    let hasDamagedImage = false;

    const setupShatterEasterEgg = (frame) => {
        if (!frame) return;
        const cover = frame.querySelector('.profile-cover');
        const crackLines = frame.querySelectorAll('.crack-line');
        if (!cover) return;

        let clicks = 0;
        const maxClicks = 10;

        // Reflejo de cristal cada 3, 4 o 5 segundos
        const scheduleGlint = () => {
            if (clicks >= maxClicks) return;
            const delay = (3 + Math.floor(Math.random() * 3)) * 1000;
            setTimeout(() => {
                if (clicks >= maxClicks) return;
                cover.classList.remove('is-glinting');
                void cover.offsetWidth;
                cover.classList.add('is-glinting');
                scheduleGlint();
            }, delay);
        };
        scheduleGlint();

        shatterResetters.push(() => {
            const wasBroken = clicks >= maxClicks;
            clicks = 0;
            crackLines.forEach((line) => line.classList.remove('is-active'));
            cover.style.opacity = '';
            cover.style.pointerEvents = '';
            frame.style.cursor = 'pointer';
            frame.setAttribute('title', 'Haz clic...');
            if (wasBroken) scheduleGlint();
        });

        frame.addEventListener('click', () => {
            if (clicks >= maxClicks) return;
            clicks += 1;
            hasDamagedImage = true;

            playGlassSound(clicks >= maxClicks);

            frame.classList.remove('is-hit');
            void frame.offsetWidth;
            frame.classList.add('is-hit');

            if (clicks <= crackLines.length) {
                crackLines[clicks - 1].classList.add('is-active');
            }

            if (clicks >= maxClicks) {
                const rect = frame.getBoundingClientRect();
                cover.style.opacity = '0';
                cover.style.pointerEvents = 'none';
                frame.style.cursor = 'default';
                frame.removeAttribute('title');

                const shardShapes = [
                    'polygon(0% 0%, 55% 0%, 35% 45%)',
                    'polygon(55% 0%, 100% 0%, 70% 40%, 35% 45%)',
                    'polygon(0% 0%, 35% 45%, 0% 60%)',
                    'polygon(70% 40%, 100% 0%, 100% 55%)',
                    'polygon(35% 45%, 70% 40%, 60% 75%, 25% 65%)',
                    'polygon(0% 60%, 35% 45%, 25% 65%, 0% 100%)',
                    'polygon(70% 40%, 100% 55%, 100% 100%, 60% 75%)',
                    'polygon(0% 100%, 25% 65%, 60% 75%, 45% 100%)',
                    'polygon(45% 100%, 60% 75%, 100% 100%)',
                ];

                const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg-secondary').trim();
                const border = getComputedStyle(document.documentElement).getPropertyValue('--border-color').trim();

                shardShapes.forEach((shape) => {
                    const shard = document.createElement('div');
                    shard.style.position = 'fixed';
                    shard.style.left = `${rect.left}px`;
                    shard.style.top = `${rect.top}px`;
                    shard.style.width = `${rect.width}px`;
                    shard.style.height = `${rect.height}px`;
                    shard.style.backgroundColor = bg;
                    shard.style.border = `1px solid ${border}`;
                    shard.style.clipPath = shape;
                    shard.style.zIndex = '9998';
                    shard.style.pointerEvents = 'none';
                    document.body.appendChild(shard);

                    const driftX = (Math.random() - 0.5) * 240;
                    const fallY = window.innerHeight - rect.top + 140;
                    const rot = (Math.random() - 0.5) * 180;
                    const duration = 850 + Math.random() * 450;

                    const anim = shard.animate(
                        [
                            { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
                            { transform: `translate(${driftX}px, ${fallY}px) rotate(${rot}deg)`, opacity: 0.15 },
                        ],
                        {
                            duration,
                            easing: 'cubic-bezier(0.32, 0, 0.85, 0.6)',
                            fill: 'forwards',
                        }
                    );

                    anim.onfinish = () => shard.remove();
                });
            }
        });
    };

    setupShatterEasterEgg(document.getElementById('profile-frame'));
    setupShatterEasterEgg(document.getElementById('formacion-frame'));

    // 5. Puntos interactivos en el fondo que se alejan del puntero
    const canvas = document.getElementById('bg-dots');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        const spacing = 24;
        let dots = [];
        let ripples = [];
        const mouse = { x: -9999, y: -9999, moved: false };

        const initDots = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            dots = [];
            for (let x = spacing / 2; x < canvas.width; x += spacing) {
                for (let y = spacing / 2; y < canvas.height; y += spacing) {
                    dots.push({
                        homeX: x,
                        homeY: y,
                        x,
                        y,
                        vx: 0,
                        vy: 0,
                        hue: 0,
                        pulseStart: -9999,
                        phase: (x * 0.031 + y * 0.047) % (Math.PI * 2),
                    });
                }
            }
        };

        window.addEventListener('resize', initDots);
        window.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
            mouse.moved = true;
        }, { passive: true });
        window.addEventListener('mousedown', (e) => {
            const maxRadius = Math.hypot(
                Math.max(e.clientX, window.innerWidth - e.clientX),
                Math.max(e.clientY, window.innerHeight - e.clientY)
            ) + 40;
            ripples.push({
                x: e.clientX,
                y: e.clientY,
                radius: 0,
                maxRadius,
                strength: 24,
            });
        }, { passive: true });

        const animateDots = (time = 0) => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const isDark = html.getAttribute('data-theme') === 'dark';
            ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(0, 0, 0, 0.18)';
            const t = time * 0.0018;
            const repelRadius = 130;
            const repelForce = 28;

            for (let r = ripples.length - 1; r >= 0; r--) {
                ripples[r].radius += 11;
                if (ripples[r].radius > ripples[r].maxRadius) {
                    ripples.splice(r, 1);
                }
            }

            for (let i = 0; i < dots.length; i++) {
                const dot = dots[i];

                // Flujo líquido uniforme
                const waveX = Math.sin(t + dot.homeY * 0.015) * 4;
                const waveY = Math.cos(t * 0.9 + dot.homeX * 0.015) * 4;

                let targetX = dot.homeX + waveX;
                let targetY = dot.homeY + waveY;

                const dx = targetX - mouse.x;
                const dy = targetY - mouse.y;
                const dist = Math.hypot(dx, dy);

                if (dist < repelRadius && dist > 0) {
                    const strength = (1 - dist / repelRadius) * repelForce;
                    targetX += (dx / dist) * strength;
                    targetY += (dy / dist) * strength;
                    if (mouse.moved) {
                        if (time - dot.pulseStart > 1000) {
                            dot.hue = Math.random() * 360;
                        }
                        dot.pulseStart = time;
                    }
                }

                // Ondas expansivas al hacer clic
                for (let r = 0; r < ripples.length; r++) {
                    const rip = ripples[r];
                    const rdx = dot.homeX - rip.x;
                    const rdy = dot.homeY - rip.y;
                    const rDist = Math.hypot(rdx, rdy);
                    const band = 36;
                    if (Math.abs(rDist - rip.radius) < band && rDist > 0) {
                        const waveForce = (1 - Math.abs(rDist - rip.radius) / band) * (1 - rip.radius / rip.maxRadius) * rip.strength;
                        targetX += (rdx / rDist) * waveForce;
                        targetY += (rdy / rDist) * waveForce;
                        if (time - dot.pulseStart > 1000) {
                            dot.hue = Math.random() * 360;
                        }
                        dot.pulseStart = time;
                    }
                }

                dot.x += (targetX - dot.x) * 0.14;
                dot.y += (targetY - dot.y) * 0.14;

                const elapsed = time - dot.pulseStart;
                const pulse = elapsed >= 0 && elapsed < 1000 ? 1 - elapsed / 1000 : 0;

                ctx.beginPath();
                const radius = 2.2 + pulse * 1.1;
                if (pulse > 0.02) {
                    if (dotsMode === 'rainbow') {
                        ctx.fillStyle = isDark
                            ? `hsla(${dot.hue}, 70%, 62%, ${(0.22 + pulse * 0.42).toFixed(2)})`
                            : `hsla(${dot.hue}, 95%, 45%, ${(0.35 + pulse * 0.55).toFixed(2)})`;
                    } else if (dotsMode === 'custom') {
                        ctx.fillStyle = `rgba(${customRgb.r}, ${customRgb.g}, ${customRgb.b}, ${(0.28 + pulse * 0.55).toFixed(2)})`;
                    } else {
                        ctx.fillStyle = isDark
                            ? `rgba(255, 255, 255, ${(0.22 + pulse * 0.35).toFixed(2)})`
                            : `rgba(0, 0, 0, ${(0.20 + pulse * 0.35).toFixed(2)})`;
                    }
                } else {
                    ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(0, 0, 0, 0.18)';
                }
                ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
                ctx.fill();
            }

            mouse.moved = false;
            requestAnimationFrame(animateDots);
        };

        initDots();
        animateDots();
    }

    // 6. Barra de progreso, indicador activo en menú y botón "Volver arriba"
    const scrollProgress = document.getElementById('scroll-progress');
    const backToTop = document.getElementById('back-to-top');
    const navLinks = document.querySelectorAll('header nav a');
    const sections = [
        { id: 'presentacion', link: navLinks[0] },
        { id: 'conocimientos', link: navLinks[1] },
        { id: 'proyectos', link: navLinks[2] },
        { id: 'contacto', link: navLinks[3] },
    ];

    const onScrollUI = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (scrollProgress && docHeight > 0) {
            scrollProgress.style.width = `${(scrollTop / docHeight) * 100}%`;
        }

        if (backToTop) {
            backToTop.classList.toggle('is-visible', scrollTop > 320);
        }

        let current = sections[0];
        for (const item of sections) {
            const el = document.getElementById(item.id);
            if (el && el.getBoundingClientRect().top <= 140) {
                current = item;
            }
        }
        navLinks.forEach((a) => a.classList.remove('active'));
        if (current && current.link) {
            current.link.classList.add('active');
        }
    };

    window.addEventListener('scroll', onScrollUI, { passive: true });
    onScrollUI();

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // 7. Cursor personalizado magnético
    const customCursor = document.getElementById('custom-cursor');
    if (customCursor && window.matchMedia('(pointer: fine)').matches) {
        window.addEventListener('mousemove', (e) => {
            customCursor.style.left = `${e.clientX}px`;
            customCursor.style.top = `${e.clientY}px`;
            if (e.target.closest('header, footer')) {
                customCursor.classList.remove('is-visible');
            } else {
                customCursor.classList.add('is-visible');
            }
        }, { passive: true });

        window.addEventListener('mouseleave', () => {
            customCursor.classList.remove('is-visible');
        });

        window.addEventListener('mousedown', () => customCursor.classList.add('is-clicking'));
        window.addEventListener('mouseup', () => customCursor.classList.remove('is-clicking'));

        const hoverTargets = document.querySelectorAll('a, button, .shatter-frame, .project-box, .typewriter-line');
        hoverTargets.forEach((el) => {
            el.addEventListener('mouseenter', () => customCursor.classList.add('is-hover'));
            el.addEventListener('mouseleave', () => customCursor.classList.remove('is-hover'));
        });
    }

    // 8. Efecto tilt 3D en imágenes y tarjeta de correo
    const tiltElements = document.querySelectorAll('.illustration-media, .profile-frame, .email-card');
    tiltElements.forEach((el) => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            el.style.transform = `perspective(700px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
        });
        el.addEventListener('mouseleave', () => {
            el.style.transform = '';
        });
    });

    // 9. Copiar correo con un clic + toast
    const copyEmailBtn = document.getElementById('copy-email-btn');
    const toast = document.getElementById('toast');
    if (copyEmailBtn && toast) {
        let toastTimer;
        copyEmailBtn.addEventListener('click', () => {
            navigator.clipboard.writeText('kevinalexismartinez09.dev@gmail.com').then(() => {
                clearTimeout(toastTimer);
                toast.classList.add('is-visible');
                toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
            });
        });
    }

    // 10. Máquina de escribir (pausa al bajar, continúa al volver arriba + invitación a terminal)
    const typewriterEl = document.getElementById('typewriter-text');
    if (typewriterEl) {
        const phrases = ['Desarrollo Web', 'Redes de computadoras', 'Servidores Linux', 'Bases de Datos'];
        const hintPhrases = [
            '¿Y si presionas aquí?',
            'Tal vez algo pase al hacer Ctrl+K...',
            'Dicen que Ctrl+K esconde algo',
            '¿Qué pasará si haces clic aquí?',
            'Hay una consola esperando... (Ctrl+K)',
        ];
        let phraseIdx = 0;
        let charIdx = 0;
        let isDeleting = false;
        let showingHint = false;
        let currentHint = hintPhrases[0];
        let normalCount = 0;

        const pickNextGap = (prevGap) => {
            const options = [3, 4, 5].filter((n) => n !== prevGap);
            return options[Math.floor(Math.random() * options.length)];
        };
        let nextHintAfter = 3 + Math.floor(Math.random() * 3);
        let lastGap = nextHintAfter;

        const tickTypewriter = () => {
            const currentPhrase = showingHint ? currentHint : phrases[phraseIdx];
            if (!isDeleting) {
                charIdx += 1;
                typewriterEl.textContent = currentPhrase.slice(0, charIdx);
                if (charIdx === currentPhrase.length) {
                    isDeleting = true;
                    setTimeout(tickTypewriter, showingHint ? 1700 : 1300);
                    return;
                }
                setTimeout(tickTypewriter, 70);
            } else {
                charIdx -= 1;
                typewriterEl.textContent = currentPhrase.slice(0, charIdx);
                if (charIdx === 0) {
                    isDeleting = false;
                    if (showingHint) {
                        showingHint = false;
                        normalCount = 0;
                        nextHintAfter = pickNextGap(lastGap);
                        lastGap = nextHintAfter;
                    } else {
                        normalCount += 1;
                        phraseIdx = (phraseIdx + 1) % phrases.length;
                        if (normalCount >= nextHintAfter) {
                            showingHint = true;
                            currentHint = hintPhrases[Math.floor(Math.random() * hintPhrases.length)];
                        }
                    }
                    setTimeout(tickTypewriter, 350);
                    return;
                }
                setTimeout(tickTypewriter, 40);
            }
        };

        tickTypewriter();
    }

    // 11. Proyectos y conocimientos: barra sincronizada con el temporizador de 1s
    const projectBoxes = document.querySelectorAll('.project-box');
    projectBoxes.forEach((box) => {
        let progress = 0;
        let hovering = false;
        let lastTime = 0;
        let rafId = null;
        let cooldownUntil = 0;

        const step = (now) => {
            if (!lastTime) lastTime = now;
            const dt = now - lastTime;
            lastTime = now;

            if (hovering) {
                progress = Math.min(1, progress + dt / 1000);
                if (progress >= 1) {
                    box.classList.add('is-expanded');
                }
            } else {
                progress = Math.max(0, progress - dt / 250);
                box.classList.remove('is-expanded');
            }

            box.style.setProperty('--load-progress', `${(progress * 100).toFixed(1)}%`);

            if ((hovering && progress < 1) || (!hovering && progress > 0)) {
                rafId = requestAnimationFrame(step);
            } else {
                rafId = null;
                lastTime = 0;
            }
        };

        box.addEventListener('mouseenter', () => {
            if (performance.now() < cooldownUntil) return;
            hovering = true;
            lastTime = 0;
            if (!rafId) rafId = requestAnimationFrame(step);
        });

        box.addEventListener('mouseleave', () => {
            if (box.classList.contains('is-expanded')) {
                cooldownUntil = performance.now() + 450;
            }
            hovering = false;
            box.classList.remove('is-expanded');
            lastTime = 0;
            if (!rafId && progress > 0) rafId = requestAnimationFrame(step);
        });

        box.addEventListener('click', (e) => {
            if (e.target.closest('.three-box')) return;
            if (window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 820) {
                box.classList.toggle('is-expanded');
            }
        });
    });

    // 12. Terminal interactiva (Ctrl+K o clic en la etiqueta)
    const terminalModal = document.getElementById('terminal-modal');
    const terminalOutput = document.getElementById('terminal-output');
    const terminalForm = document.getElementById('terminal-form');
    const terminalInput = document.getElementById('terminal-input');
    const terminalClose = document.getElementById('terminal-close');
    const typewriterTrigger = document.getElementById('typewriter-trigger');

    if (terminalModal && terminalOutput && terminalForm && terminalInput) {
        const printLine = (text, className = '') => {
            const p = document.createElement('p');
            if (className) p.className = className;
            p.textContent = text;
            terminalOutput.appendChild(p);
            terminalOutput.scrollTop = terminalOutput.scrollHeight;
        };

        const showHelp = () => {
            printLine('Comandos disponibles:');
            printLine('  help      - Muestra esta lista de comandos');
            printLine('  about     - Información sobre Kevin Alexis Martínez Cruz');
            printLine('  skills    - Áreas de conocimiento técnico');
            printLine('  projects  - Proyectos destacados');
            printLine('  contact   - Correo y redes de contacto');
            printLine('  theme     - Cambia entre modo oscuro y claro');
            printLine('  repair    - Repara las imágenes rotas');
            printLine('  clear     - Limpia la terminal');
            printLine('  exit      - Cierra la terminal');
        };

        const openTerminal = () => {
            terminalModal.hidden = false;
            if (terminalOutput.children.length === 0) {
                printLine('Bienvenido a la terminal del portafolio.');
                showHelp();
            }
            setTimeout(() => terminalInput.focus(), 50);
        };

        const closeTerminal = () => {
            terminalModal.hidden = true;
        };

        if (typewriterTrigger) {
            typewriterTrigger.addEventListener('click', openTerminal);
        }

        if (terminalClose) {
            terminalClose.addEventListener('click', closeTerminal);
        }

        terminalModal.addEventListener('click', (e) => {
            if (e.target === terminalModal) closeTerminal();
        });

        window.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (terminalModal.hidden) openTerminal();
                else closeTerminal();
            } else if (e.key === 'Escape' && !terminalModal.hidden) {
                closeTerminal();
            }
        });

        terminalForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const cmd = terminalInput.value.trim().toLowerCase();
            terminalInput.value = '';
            if (!cmd) return;

            printLine(`>_ ${cmd}`, 'terminal-cmd-echo');

            switch (cmd) {
                case 'help':
                    showHelp();
                    break;
                case 'about':
                    printLine('Kevin Alexis Martínez Cruz — Pasante en Ingeniería Informática (ITSRV).');
                    printLine('Interés principal: administración de servidores, servicios de red y desarrollo de soluciones.');
                    break;
                case 'skills':
                    printLine('• Desarrollo de software (HTML, CSS, JS, Angular, PHP, Python, Flask)');
                    printLine('• Redes de computadoras (LAN, IPv4/IPv6, Cisco, VLAN, RIPv2, OSPF, EIGRP)');
                    printLine('• Servidores Linux (Debian, Ubuntu, Red Hat, Rocky, Apache, DNS, VPN, SSH)');
                    printLine('• Bases de datos (MySQL, SQL, CRUD, Replicación)');
                    break;
                case 'projects':
                    printLine('1. Sistema de tickets de soporte técnico (Centro de Cómputo ITSRV)');
                    printLine('2. Base de datos distribuida (Replicación MySQL + Web + DNS)');
                    printLine('3. PokeAPI (Buscador de Pokémon en Angular con API online)');
                    break;
                case 'contact':
                    printLine('Correo: kevinalexismartinez09.dev@gmail.com');
                    printLine('GitHub: https://github.com/lkevinmtz');
                    printLine('Instagram: https://www.instagram.com/lkevinmtz09');
                    break;
                case 'theme':
                    themeToggle.click();
                    printLine(`Tema cambiado a: ${html.getAttribute('data-theme')}`);
                    break;
                case 'repair':
                    if (!hasDamagedImage) {
                        printLine('No hay imágenes dañadas que reparar.');
                    } else {
                        shatterResetters.forEach((reset) => reset());
                        hasDamagedImage = false;
                        printLine('Imágenes reparadas. ¡Ya puedes volver a romperlas!');
                    }
                    break;
                case 'clear':
                    terminalOutput.innerHTML = '';
                    break;
                case 'exit':
                    closeTerminal();
                    break;
                default:
                    printLine(`Comando no reconocido: "${cmd}". Escribe "help" para ver opciones.`);
            }
        });
    }

    // 13. Modelos 3D detallados a color con Three.js
    if (typeof THREE !== 'undefined') {
        const threeBoxes = document.querySelectorAll('.three-box');
        const threeScenes = [];

        const mat = (color, opts = {}) =>
            new THREE.MeshStandardMaterial({
                color,
                roughness: opts.roughness ?? 0.35,
                metalness: opts.metalness ?? 0.25,
                emissive: opts.emissive ?? 0x000000,
                emissiveIntensity: opts.emissiveIntensity ?? 0,
            });

        const buildDetailedModel = (type) => {
            const group = new THREE.Group();
            const updaters = [];

            const cDark = 0x27272a;
            const cMid = 0x52525b;
            const cLight = 0xa1a1aa;
            const cBright = 0xe4e4e7;
            const isDark = true;

            if (type === 'software') {
                // Laptop abierta con pantalla iluminada y líneas de código
                const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 1.2), mat(cMid, { metalness: 0.45 }));
                base.position.set(0, -0.35, 0.2);
                const keyboard = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.02, 0.72), mat(cDark));
                keyboard.position.set(0, -0.30, 0.12);

                const screenPivot = new THREE.Group();
                screenPivot.position.set(0, -0.31, -0.38);
                screenPivot.rotation.x = -0.32;

                const lid = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.15, 0.06), mat(cMid, { metalness: 0.45 }));
                lid.position.set(0, 0.58, 0);
                const screen = new THREE.Mesh(
                    new THREE.PlaneGeometry(1.6, 1.0),
                    mat(0x0a0a0a, { emissive: 0x0a0a0a, emissiveIntensity: 0.4 })
                );
                screen.position.set(0, 0.58, 0.035);
                screenPivot.add(lid, screen);

                const codeColors = [0xffffff, 0xd4d4d8, 0xa1a1aa, 0xe4e4e7, 0x71717a];
                for (let i = 0; i < 5; i++) {
                    const w = 0.55 + (i % 3) * 0.28;
                    const line = new THREE.Mesh(
                        new THREE.BoxGeometry(w, 0.055, 0.01),
                        mat(codeColors[i], { emissive: codeColors[i], emissiveIntensity: 0.7 })
                    );
                    line.position.set(-0.68 + w / 2, 0.88 - i * 0.15, 0.042);
                    screenPivot.add(line);
                }

                group.add(base, keyboard, screenPivot);
            } else if (type === 'networks') {
                // Router con antenas + paquetes de datos
                const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.28, 0.9), mat(cDark, { metalness: 0.45 }));
                group.add(body);

                [-0.55, 0.55].forEach((x) => {
                    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.85, 10), mat(cMid));
                    ant.position.set(x, 0.52, -0.25);
                    group.add(ant);
                });

                for (let i = 0; i < 4; i++) {
                    const port = new THREE.Mesh(
                        new THREE.BoxGeometry(0.14, 0.1, 0.04),
                        mat(cBright, { emissive: 0xffffff, emissiveIntensity: isDark ? 0.6 : 0.2 })
                    );
                    port.position.set(-0.42 + i * 0.28, 0, 0.46);
                    group.add(port);
                }

                const packet = new THREE.Mesh(
                    new THREE.SphereGeometry(0.1, 12, 12),
                    mat(isDark ? 0xffffff : 0x0a0a0a, { emissive: 0xffffff, emissiveIntensity: isDark ? 0.8 : 0.15 })
                );
                group.add(packet);
                updaters.push((t) => {
                    packet.position.set(Math.cos(t * 2.2) * 1.15, Math.sin(t * 1.6) * 0.45, Math.sin(t * 2.2) * 0.85);
                });
            } else if (type === 'servers') {
                // Rack de servidores con 4 unidades y LEDs parpadeantes
                const frame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.95, 1.05), mat(cDark, { metalness: 0.5 }));
                group.add(frame);

                const leds = [];
                for (let i = 0; i < 4; i++) {
                    const y = 0.62 - i * 0.42;
                    const unit = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.28, 1.1), mat(cMid, { metalness: 0.45 }));
                    unit.position.y = y;
                    group.add(unit);

                    const ledColor = i % 2 === 0 ? 0xffffff : 0xa1a1aa;
                    const ledMat = mat(ledColor, { emissive: ledColor, emissiveIntensity: 0.9 });
                    const led = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), ledMat);
                    led.position.set(0.48, y, 0.57);
                    group.add(led);
                    leds.push({ ledMat, offset: i * 1.3 });
                }

                updaters.push((t) => {
                    leds.forEach(({ ledMat, offset }) => {
                        ledMat.emissiveIntensity = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 4 + offset));
                    });
                });
            } else if (type === 'database') {
                // 3 cilindros metálicos apilados con aros luminosos
                for (let i = -1; i <= 1; i++) {
                    const cyl = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.88, 0.88, 0.42, 28),
                        mat(cLight, { metalness: 0.65, roughness: 0.25 })
                    );
                    cyl.position.y = i * 0.56;
                    group.add(cyl);

                    const ringColor = i === 0 ? 0xffffff : cBright;
                    const ring = new THREE.Mesh(
                        new THREE.TorusGeometry(0.89, 0.04, 10, 32),
                        mat(ringColor, { emissive: ringColor, emissiveIntensity: isDark ? 0.8 : 0.2 })
                    );
                    ring.rotation.x = Math.PI / 2;
                    ring.position.y = i * 0.56;
                    group.add(ring);
                }
            } else if (type === 'tickets') {
                // 3 tarjetas flotantes con pestañas de estado
                const statusColors = [0x27272a, 0x71717a, 0xd4d4d8];
                for (let i = -1; i <= 1; i++) {
                    const card = new THREE.Mesh(
                        new THREE.BoxGeometry(1.45, 0.9, 0.07),
                        mat(isDark ? 0xe4e4e7 : 0x171717, { roughness: 0.4 })
                    );
                    card.position.set(i * 0.22, i * 0.2, i * 0.34);
                    card.rotation.y = i * 0.16;

                    const badgeColor = statusColors[i + 1];
                    const badge = new THREE.Mesh(
                        new THREE.BoxGeometry(0.32, 0.14, 0.09),
                        mat(badgeColor, { emissive: badgeColor, emissiveIntensity: 0.2 })
                    );
                    badge.position.set(-0.45, 0.28, 0);
                    card.add(badge);
                    group.add(card);
                }
            } else if (type === 'distributed-db') {
                // Nodo central + 4 nodos satélite conectados
                const center = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.45, 0.45, 0.75, 24),
                    mat(cBright, { emissive: 0xffffff, emissiveIntensity: isDark ? 0.25 : 0.05, metalness: 0.55 })
                );
                group.add(center);

                const satMat = mat(cMid, { metalness: 0.55 });
                const linkMat = mat(cLight, { emissive: 0xffffff, emissiveIntensity: isDark ? 0.4 : 0.1 });

                for (let i = 0; i < 4; i++) {
                    const angle = (i / 4) * Math.PI * 2;
                    const x = Math.cos(angle) * 1.2;
                    const z = Math.sin(angle) * 1.2;
                    const node = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.46, 20), satMat);
                    node.position.set(x, 0, z);
                    group.add(node);

                    const link = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.2, 8), linkMat);
                    link.position.set(x / 2, 0, z / 2);
                    link.rotation.z = Math.PI / 2;
                    link.rotation.y = -angle;
                    group.add(link);
                }
            } else if (type === 'pokeapi') {
                // Pokébola 3D monocromática
                const topHemi = new THREE.Mesh(
                    new THREE.SphereGeometry(1.0, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
                    mat(isDark ? 0x52525b : 0x0a0a0a, { roughness: 0.25, metalness: 0.2 })
                );
                const botHemi = new THREE.Mesh(
                    new THREE.SphereGeometry(1.0, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
                    mat(isDark ? 0xe4e4e7 : 0x262626, { roughness: 0.2, metalness: 0.1 })
                );
                const band = new THREE.Mesh(
                    new THREE.CylinderGeometry(1.02, 1.02, 0.16, 32),
                    mat(0x09090b, { roughness: 0.4 })
                );
                const btnOuter = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.26, 0.26, 0.12, 24),
                    mat(0x09090b)
                );
                btnOuter.rotation.x = Math.PI / 2;
                btnOuter.position.z = 0.98;

                const btnInner = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.16, 0.16, 0.14, 24),
                    mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.35 })
                );
                btnInner.rotation.x = Math.PI / 2;
                btnInner.position.z = 0.99;

                group.add(topHemi, botHemi, band, btnOuter, btnInner);
            }

            return { group, updaters };
        };

        threeBoxes.forEach((box) => {
            const type = box.getAttribute('data-model');
            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
            camera.position.z = 3.6;

            const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            renderer.setSize(box.clientWidth || 260, box.clientHeight || 260);
            box.appendChild(renderer.domElement);

            scene.add(new THREE.AmbientLight(0xffffff, 0.75));
            const dirLight = new THREE.DirectionalLight(0xffffff, 0.95);
            dirLight.position.set(3, 4, 5);
            scene.add(dirLight);
            const fillLight = new THREE.DirectionalLight(0xffffff, 0.35);
            fillLight.position.set(-3, -2, 2);
            scene.add(fillLight);

            let { group, updaters } = buildDetailedModel(type, html.getAttribute('data-theme') === 'dark');
            scene.add(group);

            let targetRotX = 0.25;
            let targetRotY = 0;
            let isDragging = false;
            let prevX = 0;
            let prevY = 0;

            box.addEventListener('pointerdown', (e) => {
                isDragging = true;
                prevX = e.clientX;
                prevY = e.clientY;
            });
            window.addEventListener('pointerup', () => { isDragging = false; });
            window.addEventListener('pointermove', (e) => {
                if (!isDragging) return;
                targetRotY += (e.clientX - prevX) * 0.012;
                targetRotX += (e.clientY - prevY) * 0.012;
                prevX = e.clientX;
                prevY = e.clientY;
            }, { passive: true });

            threeScenes.push({ box, renderer, scene, type, getGroup: () => group, setModel: (g, u) => { group = g; updaters = u; } });

            const animate3D = (time = 0) => {
                requestAnimationFrame(animate3D);
                const t = time * 0.001;
                if (!isDragging) targetRotY += 0.007;
                group.rotation.x += (targetRotX - group.rotation.x) * 0.08;
                group.rotation.y += (targetRotY - group.rotation.y) * 0.08;
                updaters.forEach((fn) => fn(t));
                renderer.render(scene, camera);
            };
            animate3D();
        });

        themeToggle.addEventListener('click', () => {
            const isDark = html.getAttribute('data-theme') === 'dark';
            threeScenes.forEach(({ scene, type, getGroup, setModel }) => {
                const oldGroup = getGroup();
                const rotX = oldGroup.rotation.x;
                const rotY = oldGroup.rotation.y;
                scene.remove(oldGroup);
                const next = buildDetailedModel(type, isDark);
                next.group.rotation.set(rotX, rotY, 0);
                scene.add(next.group);
                setModel(next.group, next.updaters);
            });
        });

        window.addEventListener('resize', () => {
            threeScenes.forEach(({ box, renderer }) => {
                const w = box.clientWidth || 260;
                const h = box.clientHeight || 260;
                renderer.setSize(w, h);
            });
        });
    }
})();
