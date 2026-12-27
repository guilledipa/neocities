/* ==========================================================================
   retro.js - Chiches de 1998 (SoundBlaster MIDI, Módem 0610, ICQ Uh-oh!,
              Estrellitas, Papel Tapiz, AltaVista, mIRC #argentina,
              Buscaminas Win95, Trivia '98, Encuesta, Guestbook y Webring)
   ========================================================================== */

(function () {
    "use strict";

    var sharedAudioCtx = null;

    function getAudioContext() {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        if (!sharedAudioCtx) {
            sharedAudioCtx = new Ctx();
        }
        if (sharedAudioCtx.state === "suspended") {
            sharedAudioCtx.resume();
        }
        return sharedAudioCtx;
    }

    /* --- 0. Detección de Frameset (oculta barra duplicada en frame contenido) --- */
    function initFrameMode() {
        if (window.name === "contenido") {
            document.body.classList.add("in-frame");
        }
    }

    /* --- 1. Contador de visitas LED --- */
    function initVisitorCounter() {
        var counterEl = document.getElementById("visitor-counter");
        if (!counterEl) return;

        var baseCount = 1337;
        try {
            var stored = parseInt(localStorage.getItem("guilledipa_visits"), 10);
            if (isNaN(stored) || stored < baseCount) {
                stored = baseCount + 1;
            } else {
                stored += 1;
            }
            localStorage.setItem("guilledipa_visits", String(stored));
            counterEl.textContent = String(stored).padStart(7, "0");
        } catch (e) {
            counterEl.textContent = "0001338";
        }
    }

    /* --- 2. Selector de Papel Tapiz + Botón Favoritos --- */
    function applyWallpaper(theme) {
        var classes = ["wp-stars", "wp-marble", "wp-grid", "wp-bricks"];
        classes.forEach(function (cls) {
            document.body.classList.remove(cls);
        });
        if (theme && classes.indexOf("wp-" + theme) !== -1) {
            document.body.classList.add("wp-" + theme);
        }
    }

    function initWallpaperSelector() {
        var sel = document.getElementById("wallpaper-select");
        var isMarblePage = document.body.classList.contains("marble-theme");
        var saved = null;
        try {
            saved = localStorage.getItem("guilledipa_wallpaper");
        } catch (e) {}

        if (saved && !isMarblePage && window.name !== "menu") {
            applyWallpaper(saved);
        }

        if (sel) {
            if (saved) {
                sel.value = saved;
            } else if (isMarblePage) {
                sel.value = "marble";
            }

            sel.addEventListener("change", function () {
                var val = sel.value;
                try {
                    localStorage.setItem("guilledipa_wallpaper", val);
                } catch (e) {}
                if (window.name !== "menu") {
                    applyWallpaper(val);
                }
                try {
                    if (window.parent && window.parent.frames && window.parent.frames.contenido) {
                        var doc = window.parent.frames.contenido.document;
                        if (doc && doc.body) {
                            ["wp-stars", "wp-marble", "wp-grid", "wp-bricks"].forEach(function (c) {
                                doc.body.classList.remove(c);
                            });
                            doc.body.classList.add("wp-" + val);
                        }
                    }
                } catch (e) {}
            });
        }

        var favBtn = document.getElementById("fav-btn");
        if (favBtn) {
            favBtn.addEventListener("click", function () {
                window.alert("Para guardar GuilleDiPa '98 en Favoritos:\n\nApretá Ctrl + D (o Cmd + D en Mac) y ¡listo el pollo!");
            });
        }
    }

    /* --- 3. Mini Winamp v1.92 (Sintetizador FM + Ecualizador + MIDIs reales) --- */
    function initWinampPlayer() {
        var playBtn = document.getElementById("winamp-play");
        var stopBtn = document.getElementById("winamp-stop");
        var statusEl = document.getElementById("winamp-status");
        var eqEl = document.getElementById("winamp-eq");
        var trackSel = document.getElementById("winamp-track");
        var dlLink = document.getElementById("winamp-download");
        if (!playBtn || !stopBtn || !statusEl) return;

        var timerId = null;
        var isPlaying = false;
        var step = 0;

        var tracks = {
            soda: {
                label: "Soda_Ligera.mid [1KB]",
                file: "audio/soda_ligera.mid",
                fileName: "soda_ligera.mid",
                tempoMs: 210,
                melody: [
                    493.88, 0, 587.33, 659.25, 587.33, 493.88, 392.00, 0,
                    392.00, 440.00, 493.88, 587.33, 493.88, 440.00, 293.66, 0,
                    293.66, 369.99, 440.00, 587.33, 554.37, 440.00, 329.63, 0,
                    440.00, 493.88, 554.37, 659.25, 587.33, 554.37, 493.88, 0
                ],
                bass: [
                    123.47, 123.47, 123.47, 123.47, 98.00, 98.00, 98.00, 98.00,
                    146.83, 146.83, 146.83, 146.83, 110.00, 110.00, 110.00, 110.00
                ]
            },
            doom: {
                label: "DOOM_E1M1.mid [1KB]",
                file: "audio/doom_e1m1.mid",
                fileName: "doom_e1m1.mid",
                tempoMs: 135,
                melody: [
                    164.81, 164.81, 329.63, 164.81, 164.81, 293.66, 164.81, 164.81,
                    261.63, 164.81, 164.81, 233.08, 164.81, 164.81, 246.94, 261.63,
                    164.81, 164.81, 329.63, 164.81, 164.81, 293.66, 164.81, 164.81,
                    261.63, 164.81, 164.81, 233.08, 0, 0, 233.08, 246.94
                ],
                bass: [
                    82.41, 82.41, 82.41, 82.41, 82.41, 82.41, 82.41, 82.41,
                    82.41, 82.41, 82.41, 82.41, 77.78, 77.78, 82.41, 87.31
                ]
            },
            charly: {
                label: "Charly_98.mid [1KB]",
                file: "audio/charly_98.mid",
                fileName: "charly_98.mid",
                tempoMs: 185,
                melody: [
                    329.63, 392.00, 440.00, 440.00, 392.00, 329.63, 293.66, 0,
                    261.63, 293.66, 329.63, 392.00, 329.63, 293.66, 261.63, 0,
                    329.63, 392.00, 440.00, 523.25, 493.88, 440.00, 392.00, 0,
                    440.00, 392.00, 329.63, 293.66, 261.63, 293.66, 329.63, 0
                ],
                bass: [
                    110.00, 110.00, 110.00, 110.00, 130.81, 130.81, 98.00, 98.00,
                    110.00, 110.00, 110.00, 110.00, 98.00, 98.00, 130.81, 130.81
                ]
            }
        };

        var eqChars = ["_", ".", ":", "|", "#"];

        function getCurrentTrack() {
            var key = trackSel ? trackSel.value : "soda";
            return tracks[key] || tracks.soda;
        }

        function updateDownloadLink() {
            if (!dlLink) return;
            var tr = getCurrentTrack();
            dlLink.setAttribute("href", tr.file);
            dlLink.textContent = tr.fileName;
        }

        function updateEq(active, freq) {
            if (!eqEl) return;
            if (!active) {
                eqEl.textContent = "[__________]";
                return;
            }
            var out = "[";
            for (var i = 0; i < 10; i++) {
                var lvl = freq > 0 ? ((step * 3 + i * 7) % 5) : 0;
                out += eqChars[lvl];
            }
            eqEl.textContent = out + "]";
        }

        function playTone(audioCtx, freq, durationSec, type, volume) {
            if (!audioCtx || freq <= 0) return;
            var now = audioCtx.currentTime;
            var osc = audioCtx.createOscillator();
            var gain = audioCtx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + durationSec + 0.02);
        }

        function tick() {
            var audioCtx = getAudioContext();
            var tr = getCurrentTrack();
            var mFreq = tr.melody[step % tr.melody.length];
            var bFreq = tr.bass[Math.floor(step / 2) % tr.bass.length];
            playTone(audioCtx, mFreq, (tr.tempoMs / 1000) * 0.9, "square", 0.045);
            if (step % 2 === 0) {
                playTone(audioCtx, bFreq, (tr.tempoMs / 1000) * 1.7, "triangle", 0.07);
            }
            updateEq(true, mFreq);
            step = (step + 1) % tr.melody.length;
        }

        function startPlayback() {
            var audioCtx = getAudioContext();
            if (!audioCtx) {
                statusEl.textContent = "Tu navegador no banca SoundBlaster";
                return;
            }
            if (timerId) {
                window.clearInterval(timerId);
            }
            var tr = getCurrentTrack();
            isPlaying = true;
            step = 0;
            statusEl.textContent = "> SONANDO: " + tr.label;
            tick();
            timerId = window.setInterval(tick, tr.tempoMs);
        }

        function stopPlayback() {
            if (timerId) {
                window.clearInterval(timerId);
                timerId = null;
            }
            isPlaying = false;
            step = 0;
            updateEq(false, 0);
            statusEl.textContent = "[] DETENIDO - Apretá PLAY";
        }

        updateDownloadLink();
        updateEq(false, 0);

        playBtn.addEventListener("click", function () {
            if (!isPlaying) startPlayback();
        });

        stopBtn.addEventListener("click", stopPlayback);

        if (trackSel) {
            trackSel.addEventListener("change", function () {
                updateDownloadLink();
                if (isPlaying) {
                    startPlayback();
                } else {
                    statusEl.textContent = "[] Listo: " + getCurrentTrack().label;
                }
            });
        }
    }

    /* --- 4. Simulador Módem 56k (0610) + Sonido ICQ "Uh-oh!" --- */
    function initModemSimulator() {
        var btn = document.getElementById("modem-connect-btn");
        var statusEl = document.getElementById("modem-status");
        var speedEl = document.getElementById("modem-speed");
        if (!btn || !statusEl || !speedEl) return;

        var isDialing = false;
        var isConnected = true;
        var timers = [];

        function clearModemTimers() {
            timers.forEach(function (id) { window.clearTimeout(id); });
            timers = [];
        }

        function playDualTone(ctx, startOffset, dur, f1, f2, vol) {
            var now = ctx.currentTime + startOffset;
            var gain = ctx.createGain();
            gain.gain.setValueAtTime(vol, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

            var o1 = ctx.createOscillator();
            o1.frequency.setValueAtTime(f1, now);
            o1.connect(gain);
            o1.start(now);
            o1.stop(now + dur);

            if (f2 > 0) {
                var o2 = ctx.createOscillator();
                o2.frequency.setValueAtTime(f2, now);
                o2.connect(gain);
                o2.start(now);
                o2.stop(now + dur);
            }
            gain.connect(ctx.destination);
        }

        function playHandshakeNoise(ctx, startOffset, dur) {
            var sampleRate = ctx.sampleRate;
            var frameCount = Math.floor(sampleRate * dur);
            var buffer = ctx.createBuffer(1, frameCount, sampleRate);
            var data = buffer.getChannelData(0);
            for (var i = 0; i < frameCount; i++) {
                data[i] = (Math.random() * 2 - 1) * 0.35;
            }
            var src = ctx.createBufferSource();
            src.buffer = buffer;

            var filter = ctx.createBiquadFilter();
            filter.type = "bandpass";
            filter.frequency.setValueAtTime(1650, ctx.currentTime + startOffset);
            filter.Q.setValueAtTime(2.5, ctx.currentTime + startOffset);

            var gain = ctx.createGain();
            gain.gain.setValueAtTime(0.08, ctx.currentTime + startOffset);
            gain.gain.exponentialRampToValueAtTime(0.002, ctx.currentTime + startOffset + dur);

            src.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            src.start(ctx.currentTime + startOffset);
        }

        function runDialup() {
            if (isDialing) return;
            var ctx = getAudioContext();
            isDialing = true;
            isConnected = false;
            clearModemTimers();

            btn.textContent = "Marcando...";
            statusEl.textContent = "ATDT 0610-444-1998";
            speedEl.textContent = "Tono de línea...";

            if (ctx) {
                playDualTone(ctx, 0.0, 0.45, 425, 0, 0.04);
                var dtmf = [
                    [941, 1336], [770, 1477], [697, 1209],
                    [941, 1336], [852, 1477], [852, 1336]
                ];
                dtmf.forEach(function (pair, idx) {
                    playDualTone(ctx, 0.55 + idx * 0.13, 0.09, pair[0], pair[1], 0.05);
                });
                playDualTone(ctx, 1.55, 0.35, 2100, 0, 0.05);
                playDualTone(ctx, 1.95, 0.25, 1300, 2400, 0.04);
                playHandshakeNoise(ctx, 2.25, 0.95);
                playDualTone(ctx, 2.35, 0.15, 1800, 980, 0.03);
                playDualTone(ctx, 2.65, 0.2, 2225, 1200, 0.03);
            }

            timers.push(window.setTimeout(function () {
                statusEl.textContent = "Conectando Ciudad...";
                speedEl.textContent = "Negociando V.90...";
            }, 1450));

            timers.push(window.setTimeout(function () {
                isDialing = false;
                isConnected = true;
                statusEl.textContent = "[*] EN LINEA (0610)";
                speedEl.textContent = "49.333 bps (56k)";
                btn.textContent = "Reconectar 0610";
            }, 3300));
        }

        btn.addEventListener("click", function () {
            if (isConnected && !isDialing) {
                runDialup();
            }
        });
    }

    function initIcqUhOh() {
        var btn = document.getElementById("icq-uhoh-btn");
        var box = document.getElementById("icq-status-box");
        if (!btn) return;

        btn.addEventListener("click", function () {
            var ctx = getAudioContext();
            if (ctx) {
                var now = ctx.currentTime;
                // Primer golpe ("Uh-")
                var o1 = ctx.createOscillator();
                var g1 = ctx.createGain();
                o1.type = "triangle";
                o1.frequency.setValueAtTime(520, now);
                o1.frequency.exponentialRampToValueAtTime(640, now + 0.09);
                g1.gain.setValueAtTime(0.12, now);
                g1.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
                o1.connect(g1);
                g1.connect(ctx.destination);
                o1.start(now);
                o1.stop(now + 0.12);

                // Segundo golpe ("-oh!")
                var o2 = ctx.createOscillator();
                var g2 = ctx.createGain();
                o2.type = "triangle";
                o2.frequency.setValueAtTime(760, now + 0.15);
                o2.frequency.exponentialRampToValueAtTime(420, now + 0.30);
                g2.gain.setValueAtTime(0.14, now + 0.15);
                g2.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
                o2.connect(g2);
                g2.connect(ctx.destination);
                o2.start(now + 0.15);
                o2.stop(now + 0.33);
            }

            if (box) {
                box.innerHTML = "UIN: 14829301<br>[!] 1 MENSAJE NUEVO";
                box.style.color = "#FFFF00";
                window.setTimeout(function () {
                    box.innerHTML = "UIN: 14829301<br>[*] CONECTADO";
                    box.style.color = "#00FF00";
                }, 2200);
            }
        });
    }

    /* --- 5. Reloj Tarifa Reducida 1998 --- */
    function initClock98() {
        var clockEl = document.getElementById("clock-98");
        var tarifaEl = document.getElementById("tarifa-98");
        if (!clockEl || !tarifaEl) return;

        function updateClock() {
            var now = new Date();
            var dd = String(now.getDate()).padStart(2, "0");
            var mm = String(now.getMonth() + 1).padStart(2, "0");
            var hhNum = now.getHours();
            var hh = String(hhNum).padStart(2, "0");
            var mi = String(now.getMinutes()).padStart(2, "0");
            var ss = String(now.getSeconds()).padStart(2, "0");

            clockEl.textContent = dd + "/" + mm + "/1998 " + hh + ":" + mi + ":" + ss;

            if (hhNum >= 22 || hhNum < 8) {
                tarifaEl.textContent = "TARIFA REDUCIDA (22-08hs)";
                tarifaEl.style.color = "#00FF00";
            } else {
                tarifaEl.textContent = "PULSO CARO (Cuidá el tel!)";
                tarifaEl.style.color = "#FFFF00";
            }
        }

        updateClock();
        window.setInterval(updateClock, 1000);
    }

    /* --- 6. Estrellitas siguiendo el mouse (Dynamic Drive '98) --- */
    function initMouseStars() {
        var toggleBtn = document.getElementById("stars-toggle");
        var enabled = true;
        try {
            if (localStorage.getItem("guilledipa_stars") === "off") {
                enabled = false;
            }
        } catch (e) {}

        function syncButtonLabel() {
            if (!toggleBtn) return;
            toggleBtn.textContent = enabled ? "Estrellitas: ON" : "Estrellitas: OFF";
        }
        syncButtonLabel();

        if (toggleBtn) {
            toggleBtn.addEventListener("click", function () {
                enabled = !enabled;
                try {
                    localStorage.setItem("guilledipa_stars", enabled ? "on" : "off");
                } catch (e) {}
                syncButtonLabel();
            });
        }

        var colors = ["#FFFF00", "#00FFFF", "#00FF00", "#FF66FF", "#FFFFFF"];
        var glyphs = ["*", "+", "."];
        var lastSpawn = 0;

        document.addEventListener("mousemove", function (ev) {
            if (!enabled) return;
            var now = Date.now();
            if (now - lastSpawn < 45) return;
            lastSpawn = now;

            var el = document.createElement("span");
            el.className = "retro-sparkle";
            el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
            el.style.color = colors[Math.floor(Math.random() * colors.length)];
            el.style.left = (ev.pageX + 8 + Math.floor(Math.random() * 10 - 5)) + "px";
            el.style.top = (ev.pageY + 8 + Math.floor(Math.random() * 10 - 5)) + "px";
            document.body.appendChild(el);

            window.setTimeout(function () {
                el.style.top = (parseInt(el.style.top, 10) + 10) + "px";
            }, 140);

            window.setTimeout(function () {
                if (el.parentNode) {
                    el.parentNode.removeChild(el);
                }
            }, 420);
        });
    }

    /* --- 7. Buscador estilo AltaVista '98 --- */
    function initAltaVistaSearch() {
        var form = document.getElementById("altavista-form");
        var input = document.getElementById("altavista-query");
        var out = document.getElementById("altavista-results");
        if (!form || !input || !out) return;

        var catalog = [
            {
                title: "Mis Apps de Android — En Criollo y Laboratorio GuilleDiPa",
                url: "apps.html",
                desc: "Mis aplicaciones para Android: conocé En Criollo (audios a texto 100% local en tu teléfono) y futuros proyectos.",
                keys: "android apps en criollo encriollo audios transcripcion resumenes google drive ecos movil celular"
            },
            {
                title: "En Criollo — Web Oficial con Fileteados Porteños",
                url: "encriollo/index.html",
                desc: "Landing de la app Android En Criollo (ar.com.encriollo), contacto soporte@latitud34.casa y Política de Privacidad.",
                keys: "en criollo encriollo ar.com.encriollo fileteado porteño soporte latitud34 android"
            },
            {
                title: "Nunca Taxi — Taller, Reventa y Picadas (Argentina '98)",
                url: "nunca-taxi/index.html",
                desc: "Juego retro Android inspirado en MS-DOS, Hot Rod 1 y 2, tuercas, Argentina y fernet. Screenshots, clásicos reales y roadmap.",
                keys: "nunca taxi autos clasicos falcon torino chevy fernet hot rod street rod dos picadas galvez obd tuneo album figuritas"
            },
            {
                title: "Kit de Software '98 (Estilo TUCOWS - 5 Vaquitas)",
                url: "software.html",
                desc: "Los infaltables apenas formateás: ICQ 98a, Winamp, mIRC, WinZip, ARJ, GetRight y RealPlayer.",
                keys: "software programas tucows vaquitas icq winamp mirc winzip arj getright realplayer shockwave"
            },
            {
                title: "Descargas y Trucos '98 (Doom II, Age of Empires, MIDIs)",
                url: "descargas.html",
                desc: "Bajate soda_ligera.mid, doom_e1m1.mid, charly_98.mid, IDDQD, IDKFA, PEPPERONI PIZZA y BIGDADDY.",
                keys: "descargas trucos cheats doom age of empires duke nukem quake midi midis soda charly disquetes"
            },
            {
                title: "Chat mIRC 5.4 — Canal #argentina (irc.ciudad.com.ar)",
                url: "chat.html",
                desc: "Chateá en vivo con nicks de 1998 y probá comandos /nick, /slap, /me y /whois.",
                keys: "chat mirc irc argentina ciudad internet dcc slap nick canal"
            },
            {
                title: "Arena LAN & Juegos '98: Quake 3, StarCraft, Warcraft, Red Alert, Doom, Wolf3D",
                url: "juegos.html",
                desc: "Salón de la fama competitivo LAN (Q3A, StarCraft, Warcraft I/II/III, C&C Red Alert, Doom, Wolfenstein 3D), Buscaminas Win95 y Trivia.",
                keys: "juegos buscaminas minesweeper trivia win95 windows 95 vicios quake q3a starcraft warcraft red alert command conquer doom wolfenstein lan"
            },
            {
                title: "Mis Intereses y Mi Compu '98 (Pentium II + Voodoo2)",
                url: "intereses.html",
                desc: "Especificaciones de la compu soñada: Pentium II 300 MHz, 64MB RAM, 3dfx Voodoo2, SoundBlaster 16, US Robotics 56k.",
                keys: "intereses compu pc pentium voodoo2 soundblaster modem 56k juegos soda"
            },
            {
                title: "Bitácora del Webmaster '98 (Galería Jardín y 0610)",
                url: "bitacora.html",
                desc: "Crónicas de trasnoches con tarifa reducida, GetRight al 94%, disquetes Verbatim y Galería Jardín.",
                keys: "bitacora diario galeria jardin getright verbatim 0610 ciber"
            },
            {
                title: "Museo de GIFs Animados y Arte ASCII",
                url: "gifs.html",
                desc: "Todos los GIFs del sitio (baby.gif, botones 88x31, separadores de fuego) más galería de Arte ASCII.",
                keys: "gifs baby ooga chaka 88x31 botones ascii arte marble marmol"
            },
            {
                title: "Links '98 y la Superautopista (Portales Argentinos)",
                url: "links.html",
                desc: "Enlaces de archivo a Ciudad Internet, El Sitio, Clarín Digital, AltaVista, Yahoo!, TUCOWS y Winamp.",
                keys: "links enlaces ciudad el sitio clarin altavista yahoo tucows winamp mirc"
            },
            {
                title: "Modo Marcos (Frameset Clásico con Winamp continuo)",
                url: "frames.html",
                desc: "Navegá todo GuilleDiPa '98 con menú fijo a la izquierda para que no se corte la música MIDI.",
                keys: "frames frameset marcos winamp continuo"
            }
        ];

        form.addEventListener("submit", function (ev) {
            ev.preventDefault();
            var q = input.value.trim().toLowerCase();
            if (!q) {
                out.innerHTML = "<font color='#800000'><b>Escribí alguna palabra para buscar (ej: doom, midi, mirc, voodoo2).</b></font>";
                return;
            }
            var terms = q.split(/\s+/);
            var matches = [];
            catalog.forEach(function (item) {
                var hay = (item.title + " " + item.desc + " " + item.keys).toLowerCase();
                var score = 0;
                terms.forEach(function (t) {
                    if (hay.indexOf(t) !== -1) score += 1;
                });
                if (score > 0) {
                    matches.push({ item: item, score: score });
                }
            });

            matches.sort(function (a, b) { return b.score - a.score; });
            out.innerHTML = "";

            if (matches.length === 0) {
                out.innerHTML = "<font size='2'>AltaVista encontró <b>0 documentos</b> para \"" +
                    q.replace(/</g, "&lt;") + "\". Probá con: <i>doom, midi, mirc, 0610, gif, buscaminas</i>.</font>";
                return;
            }

            var html = "<font size='2'>AltaVista encontró <b>" + matches.length + "</b> páginas locales (0.04 seg):</font><br><br>";
            matches.forEach(function (m, idx) {
                var pct = Math.min(99, 72 + m.score * 13);
                html += "<div style='margin-bottom:8px; font-size:12px;'>" +
                    "<b>" + (idx + 1) + ". <a href='" + m.item.url + "'>" + m.item.title + "</a></b> " +
                    "<font color='#008000'>[" + pct + "%]</font><br>" +
                    m.item.desc + "<br>" +
                    "<font size='1' color='#666666'>URL: guilledipa.neocities.org/" + m.item.url + "</font>" +
                    "</div>";
            });
            out.innerHTML = html;
        });
    }

    /* --- 8. Chat mIRC 5.4 (#argentina) --- */
    function initMircChat() {
        var logEl = document.getElementById("mirc-log");
        var form = document.getElementById("mirc-form");
        var nickInput = document.getElementById("mirc-nick-input");
        var msgInput = document.getElementById("mirc-msg-input");
        var selfNickEl = document.getElementById("mirc-self-nick");
        if (!logEl || !form || !nickInput || !msgInput) return;

        function timeStamp() {
            var d = new Date();
            return "[" + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") + "]";
        }

        function appendLine(text, color) {
            var row = document.createElement("div");
            row.style.color = color || "#000000";
            row.textContent = timeStamp() + " " + text;
            logEl.appendChild(row);
            logEl.scrollTop = logEl.scrollHeight;
        }

        appendLine("* Now talking in #argentina", "#008000");
        appendLine("* Topic is '¡Aguante el 0610, Soda Stereo y los MP3 por DCC!'", "#008000");
        appendLine("* Set by GuilleDiPa on Sat Nov 14 22:01:12 1998", "#008000");
        appendLine("<+el_pibe_0610> buenas noches gente! recien pude enganchar linea despues de 4 intentos", "#000000");
        appendLine("<+CyberTina> holaaa! alguien tiene la letra de De Musica Ligera o el midi?", "#000000");
        appendLine("<@GuilleDiPa> bajate soda_ligera.mid desde mi pagina de GeoCities, pesa 1KB!", "#000080");
        appendLine("<Voodoo2_Man> che quien se prende a un Quake II o Doom II por modem?", "#000000");

        var ambient = [
            ["Locutorio_Flores", "aca en el ciber de Rivadavia se cayo la conexion 2 veces ya :-("],
            ["SodaFan98", "alguien sabe como poner el Winamp en ingles a espanol?"],
            ["+CyberTina", "jajaja recien me sono el ICQ uh-oh! y casi salto de la silla"],
            ["+el_pibe_0610", "che no levanten el telefono que estoy bajando el mIRC 5.4 por TUCOWS!"],
            ["@GuilleDiPa", "si quieren probar comandos tiren /slap CyberTina o /me toma mate"],
            ["Voodoo2_Man", "en Galeria Jardin me pasaron 85 mangos la caja de disquetes Verbatim"]
        ];
        var ambIdx = 0;

        window.setInterval(function () {
            var item = ambient[ambIdx % ambient.length];
            ambIdx += 1;
            appendLine("<" + item[0] + "> " + item[1], "#000000");
        }, 6500);

        nickInput.addEventListener("change", function () {
            var clean = nickInput.value.trim().replace(/\s+/g, "_") || "Visitante_98";
            nickInput.value = clean;
            if (selfNickEl) selfNickEl.textContent = clean;
        });

        form.addEventListener("submit", function (ev) {
            ev.preventDefault();
            var nick = nickInput.value.trim().replace(/\s+/g, "_") || "Visitante_98";
            nickInput.value = nick;
            if (selfNickEl) selfNickEl.textContent = nick;

            var txt = msgInput.value.trim();
            if (!txt) return;
            msgInput.value = "";

            if (txt.indexOf("/clear") === 0) {
                logEl.innerHTML = "";
                appendLine("* Ventana limpiada", "#008000");
                return;
            }
            if (txt.indexOf("/nick ") === 0) {
                var nuevo = txt.slice(6).trim().replace(/\s+/g, "_");
                if (nuevo) {
                    appendLine("* " + nick + " is now known as " + nuevo, "#008000");
                    nickInput.value = nuevo;
                    if (selfNickEl) selfNickEl.textContent = nuevo;
                }
                return;
            }
            if (txt.indexOf("/slap ") === 0) {
                var target = txt.slice(6).trim() || "el_pibe_0610";
                appendLine("* " + nick + " slaps " + target + " around a bit with a large trout", "#800080");
                return;
            }
            if (txt.indexOf("/me ") === 0) {
                appendLine("* " + nick + " " + txt.slice(4).trim(), "#800080");
                return;
            }
            if (txt.indexOf("/whois ") === 0) {
                var who = txt.slice(7).trim() || "GuilleDiPa";
                appendLine("* [WHOIS " + who + "] usuario@200.42.19.98.ciudad.com.ar (Buenos Aires, AR)", "#000080");
                appendLine("* [WHOIS " + who + "] using irc.ciudad.com.ar (Ciudad Internet IRC)", "#000080");
                return;
            }
            if (txt.indexOf("/help") === 0) {
                appendLine("* Comandos: /nick <apodo>, /slap <nick>, /me <accion>, /whois <nick>, /clear", "#008000");
                return;
            }

            appendLine("<" + nick + "> " + txt, "#000000");
        });
    }

    /* --- 9. Buscaminas Windows 95 (9x9, 10 minas) --- */
    function initMinesweeper() {
        var boardEl = document.getElementById("mines-board");
        var countEl = document.getElementById("mines-count");
        var timerEl = document.getElementById("mines-timer");
        var resetBtn = document.getElementById("mines-reset");
        var flagModeBtn = document.getElementById("mines-flag-mode");
        var statusEl = document.getElementById("mines-status");
        if (!boardEl || !countEl || !timerEl || !resetBtn) return;

        var SIZE = 9;
        var MINES = 10;
        var grid = [];
        var gameOver = false;
        var firstClick = true;
        var flagMode = false;
        var flagsUsed = 0;
        var revealedCount = 0;
        var seconds = 0;
        var timerId = null;

        var numColors = ["", "#0000FF", "#008000", "#FF0000", "#000080", "#800000", "#008080", "#000000", "#808080"];

        function fmt3(n) {
            var val = Math.max(0, Math.min(999, n));
            return String(val).padStart(3, "0");
        }

        function stopTimer() {
            if (timerId) {
                window.clearInterval(timerId);
                timerId = null;
            }
        }

        function startTimer() {
            stopTimer();
            timerId = window.setInterval(function () {
                seconds += 1;
                timerEl.textContent = fmt3(seconds);
            }, 1000);
        }

        function placeMines(safeR, safeC) {
            var placed = 0;
            while (placed < MINES) {
                var r = Math.floor(Math.random() * SIZE);
                var c = Math.floor(Math.random() * SIZE);
                if (grid[r][c].mine || (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1)) {
                    continue;
                }
                grid[r][c].mine = true;
                placed += 1;
            }
            for (var rr = 0; rr < SIZE; rr++) {
                for (var cc = 0; cc < SIZE; cc++) {
                    if (grid[rr][cc].mine) continue;
                    var adj = 0;
                    for (var dr = -1; dr <= 1; dr++) {
                        for (var dc = -1; dc <= 1; dc++) {
                            var nr = rr + dr, nc = cc + dc;
                            if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && grid[nr][nc].mine) {
                                adj += 1;
                            }
                        }
                    }
                    grid[rr][cc].adj = adj;
                }
            }
        }

        function renderBoard() {
            boardEl.innerHTML = "";
            for (var r = 0; r < SIZE; r++) {
                var tr = document.createElement("tr");
                for (var c = 0; c < SIZE; c++) {
                    var cell = grid[r][c];
                    var td = document.createElement("td");
                    td.className = "mine-cell";
                    td.setAttribute("data-r", String(r));
                    td.setAttribute("data-c", String(c));

                    if (cell.open) {
                        td.classList.add("mine-open");
                        if (cell.mine) {
                            td.classList.add("mine-boom");
                            td.textContent = "*";
                        } else if (cell.adj > 0) {
                            td.textContent = String(cell.adj);
                            td.style.color = numColors[cell.adj];
                        }
                    } else if (cell.flagged) {
                        td.textContent = "P";
                        td.style.color = "#FF0000";
                    }

                    tr.appendChild(td);
                }
                boardEl.appendChild(tr);
            }
            countEl.textContent = fmt3(MINES - flagsUsed);
        }

        function revealCell(r, c) {
            var cell = grid[r][c];
            if (cell.open || cell.flagged || gameOver) return;

            if (firstClick) {
                firstClick = false;
                placeMines(r, c);
                startTimer();
            }

            cell.open = true;
            revealedCount += 1;

            if (cell.mine) {
                gameOver = true;
                stopTimer();
                resetBtn.textContent = "X-(";
                if (statusEl) statusEl.textContent = "¡BOOM! Pisaste una mina.";
                for (var rr = 0; rr < SIZE; rr++) {
                    for (var cc = 0; cc < SIZE; cc++) {
                        if (grid[rr][cc].mine) grid[rr][cc].open = true;
                    }
                }
                renderBoard();
                return;
            }

            if (cell.adj === 0) {
                for (var dr = -1; dr <= 1; dr++) {
                    for (var dc = -1; dc <= 1; dc++) {
                        var nr = r + dr, nc = c + dc;
                        if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
                            revealCell(nr, nc);
                        }
                    }
                }
            }

            if (revealedCount === SIZE * SIZE - MINES) {
                gameOver = true;
                stopTimer();
                resetBtn.textContent = "B-)";
                if (statusEl) statusEl.textContent = "¡GANASTE, GROSO! (" + seconds + " seg)";
            }
        }

        function toggleFlag(r, c) {
            var cell = grid[r][c];
            if (cell.open || gameOver) return;
            cell.flagged = !cell.flagged;
            flagsUsed += cell.flagged ? 1 : -1;
            renderBoard();
        }

        function resetGame() {
            stopTimer();
            grid = [];
            for (var r = 0; r < SIZE; r++) {
                var row = [];
                for (var c = 0; c < SIZE; c++) {
                    row.push({ mine: false, open: false, flagged: false, adj: 0 });
                }
                grid.push(row);
            }
            gameOver = false;
            firstClick = true;
            flagsUsed = 0;
            revealedCount = 0;
            seconds = 0;
            timerEl.textContent = "000";
            resetBtn.textContent = ":-)";
            if (statusEl) statusEl.textContent = "¡A jugar!";
            renderBoard();
        }

        boardEl.addEventListener("click", function (ev) {
            var td = ev.target;
            if (!td || td.tagName !== "TD") return;
            var r = parseInt(td.getAttribute("data-r"), 10);
            var c = parseInt(td.getAttribute("data-c"), 10);
            if (flagMode) {
                toggleFlag(r, c);
            } else {
                revealCell(r, c);
                renderBoard();
            }
        });

        boardEl.addEventListener("contextmenu", function (ev) {
            ev.preventDefault();
            var td = ev.target;
            if (!td || td.tagName !== "TD") return;
            var r = parseInt(td.getAttribute("data-r"), 10);
            var c = parseInt(td.getAttribute("data-c"), 10);
            toggleFlag(r, c);
        });

        resetBtn.addEventListener("click", resetGame);

        if (flagModeBtn) {
            flagModeBtn.addEventListener("click", function () {
                flagMode = !flagMode;
                flagModeBtn.textContent = flagMode ? "Modo Bandera: ON" : "Modo Bandera: OFF";
            });
        }

        resetGame();
    }

    /* --- 10. Trivia Argentina '98 --- */
    function initTrivia98() {
        var form = document.getElementById("trivia-form");
        var resEl = document.getElementById("trivia-result");
        if (!form || !resEl) return;

        var answers = {
            q1: "b",
            q2: "a",
            q3: "c",
            q4: "a",
            q5: "b",
            q6: "b"
        };

        form.addEventListener("submit", function (ev) {
            ev.preventDefault();
            var score = 0;
            var keys = Object.keys(answers);
            keys.forEach(function (q) {
                var sel = form.querySelector('input[name="' + q + '"]:checked');
                if (sel && sel.value === answers[q]) {
                    score += 1;
                }
            });

            var rank = "Novato de Locutorio";
            if (score === 6) rank = "WEBMASTER SUPREMO DE GEOCITIES 1998";
            else if (score >= 4) rank = "Veterano del 0610 y Galería Jardín";
            else if (score >= 2) rank = "Usuario de Ciudad Internet";

            resEl.innerHTML = "<pre class='cheat-pre'>\n" +
                "+============================================================+\n" +
                "|            DIPLOMA OFICIAL DE INTERNET ARGENTINA '98       |\n" +
                "+============================================================+\n" +
                "  PUNTAJE OBTENIDO : " + score + " / " + keys.length + "\n" +
                "  RANGO ALCANZADO  : " + rank + "\n" +
                "  CERTIFICADO POR  : GuilleDiPa Webring #042 (Nov 1998)\n" +
                "+============================================================+\n" +
                "</pre>";
        });
    }

    /* --- 11. Encuesta de la Semana (barras HTML de 1998) --- */
    function initPoll() {
        var form = document.getElementById("retro-poll-form");
        var resultsEl = document.getElementById("retro-poll-results");
        if (!form || !resultsEl) return;

        var defaultVotes = {
            "56k": 14,
            "33k": 9,
            "ciber": 6,
            "facu": 4
        };

        var labels = {
            "56k": "Módem 56k (0610)",
            "33k": "Módem 28.8k / 33.6k",
            "ciber": "Locutorio / Ciber",
            "facu": "Desde la facu / laburo"
        };

        var colors = {
            "56k": "#00FF00",
            "33k": "#00FFFF",
            "ciber": "#FF00FF",
            "facu": "#FFFF00"
        };

        function loadVotes() {
            try {
                var raw = localStorage.getItem("guilledipa_poll_98");
                if (raw) {
                    var parsed = JSON.parse(raw);
                    if (parsed && typeof parsed["56k"] === "number") {
                        return parsed;
                    }
                }
            } catch (e) {}
            return defaultVotes;
        }

        function renderResults(votes) {
            var total = 0;
            Object.keys(labels).forEach(function (k) {
                total += votes[k] || 0;
            });
            resultsEl.innerHTML = "";

            var header = document.createElement("div");
            header.style.marginBottom = "6px";
            header.style.color = "#00FF00";
            header.style.fontWeight = "bold";
            header.textContent = "Resultados parciales (" + total + " votos):";
            resultsEl.appendChild(header);

            Object.keys(labels).forEach(function (k) {
                var count = votes[k] || 0;
                var pct = total > 0 ? Math.round((count / total) * 100) : 0;

                var row = document.createElement("div");
                row.style.marginBottom = "6px";
                row.style.fontSize = "12px";

                var txt = document.createElement("div");
                txt.textContent = labels[k] + " - " + pct + "% (" + count + ")";
                row.appendChild(txt);

                var barTable = document.createElement("table");
                barTable.setAttribute("border", "1");
                barTable.setAttribute("cellpadding", "0");
                barTable.setAttribute("cellspacing", "0");
                barTable.setAttribute("width", "100%");
                barTable.style.backgroundColor = "#000000";

                var tr = document.createElement("tr");
                var tdFill = document.createElement("td");
                tdFill.setAttribute("width", Math.max(pct, 2) + "%");
                tdFill.setAttribute("bgcolor", colors[k]);
                tdFill.style.height = "10px";
                tdFill.style.padding = "0";
                tdFill.style.border = "0";

                var tdRest = document.createElement("td");
                tdRest.setAttribute("width", Math.max(100 - pct, 0) + "%");
                tdRest.style.height = "10px";
                tdRest.style.padding = "0";
                tdRest.style.border = "0";

                tr.appendChild(tdFill);
                if (pct < 100) tr.appendChild(tdRest);
                barTable.appendChild(tr);
                row.appendChild(barTable);
                resultsEl.appendChild(row);
            });
        }

        var votes = loadVotes();
        renderResults(votes);

        form.addEventListener("submit", function (ev) {
            ev.preventDefault();
            var selected = form.querySelector('input[name="conexion"]:checked');
            if (!selected) {
                window.alert("¡Elegí una opción antes de votar, che!");
                return;
            }
            try {
                if (localStorage.getItem("guilledipa_poll_voted") === "1") {
                    window.alert("¡Ya votaste en esta encuesta! (1 voto por compu)");
                    return;
                }
                votes[selected.value] = (votes[selected.value] || 0) + 1;
                localStorage.setItem("guilledipa_poll_98", JSON.stringify(votes));
                localStorage.setItem("guilledipa_poll_voted", "1");
            } catch (e) {
                votes[selected.value] = (votes[selected.value] || 0) + 1;
            }
            renderResults(votes);
        });
    }

    /* --- 12. Libro de Visitas interactivo --- */
    function initGuestbook() {
        var form = document.getElementById("guestbook-form");
        var listEl = document.getElementById("guestbook-entries");
        if (!form || !listEl) return;

        var defaultEntries = [
            {
                nombre: "el_pibe_0610",
                ciudad: "Caballito, Capital Federal",
                mood: "8-)",
                fecha: "14/08/1998",
                mensaje: "¡Muy copada tu página, che! Me re colgué mirando al bebé bailarín, tardó 2 minutos en bajar con el módem de 33.6k pero valió la pena jajaja. ¡Pasate por mi sitio en GeoCities y agregame al ICQ!"
            },
            {
                nombre: "CyberTina_Rosario",
                ciudad: "Rosario, Santa Fe",
                mood: ":-D",
                fecha: "02/11/1998",
                mensaje: "¡Aguante Soda Stereo en MIDI y las webs hechas a pulmón en el Bloc de Notas! Te agregué a los Favoritos del Netscape. ¡Un abrazo grande!"
            }
        ];

        function loadEntries() {
            try {
                var raw = localStorage.getItem("guilledipa_guestbook_v2");
                if (raw) {
                    var parsed = JSON.parse(raw);
                    if (Array.isArray(parsed) && parsed.length > 0) {
                        return parsed;
                    }
                }
            } catch (e) {}
            return defaultEntries;
        }

        function saveEntries(entries) {
            try {
                localStorage.setItem("guilledipa_guestbook_v2", JSON.stringify(entries));
            } catch (e) {}
        }

        function renderEntries(entries) {
            listEl.innerHTML = "";
            entries.forEach(function (entry) {
                var box = document.createElement("div");
                box.className = "guestbook-entry";

                var meta = document.createElement("div");
                meta.className = "guestbook-meta";
                meta.textContent = "[" + (entry.mood || ":-)") + "] " + entry.nombre +
                    (entry.ciudad ? " (" + entry.ciudad + ")" : "") +
                    " - [" + entry.fecha + "]";

                var body = document.createElement("div");
                body.textContent = entry.mensaje;

                box.appendChild(meta);
                box.appendChild(body);
                listEl.appendChild(box);
            });
        }

        var entries = loadEntries();
        renderEntries(entries);

        form.addEventListener("submit", function (ev) {
            ev.preventDefault();
            var nombre = document.getElementById("gb-nombre").value.trim();
            var ciudad = document.getElementById("gb-ciudad").value.trim();
            var mood = document.getElementById("gb-mood").value;
            var mensaje = document.getElementById("gb-mensaje").value.trim();

            if (!nombre || !mensaje) {
                window.alert("¡Che, completá tu nombre y dejá un saludo para firmar el Libro de Visitas!");
                return;
            }

            var hoy = new Date();
            var fechaStr = String(hoy.getDate()).padStart(2, "0") + "/" +
                String(hoy.getMonth() + 1).padStart(2, "0") + "/1998";

            entries.unshift({
                nombre: nombre,
                ciudad: ciudad || "Argentina",
                mood: mood,
                fecha: fechaStr,
                mensaje: mensaje
            });

            if (entries.length > 20) {
                entries = entries.slice(0, 20);
            }

            saveEntries(entries);
            renderEntries(entries);
            form.reset();
            window.alert("¡Gracias por firmar el Libro de Visitas, che! Tu firma ya quedó guardada.");
        });
    }

    /* --- 13. Webring navegable --- */
    function initWebring() {
        var randBtn = document.getElementById("webring-random");
        if (!randBtn) return;

        var sites = [
            "apps.html",
            "encriollo/index.html",
            "nunca-taxi/index.html",
            "intereses.html",
            "software.html",
            "descargas.html",
            "bitacora.html",
            "chat.html",
            "juegos.html",
            "gifs.html",
            "links.html",
            "https://web.archive.org/web/19981202230410/http://www.ciudad.com.ar/",
            "https://web.archive.org/web/19981212021455/http://www.altavista.com/"
        ];

        randBtn.addEventListener("click", function (ev) {
            ev.preventDefault();
            var target = sites[Math.floor(Math.random() * sites.length)];
            if (target.indexOf("http") === 0) {
                window.open(target, "_blank", "noopener,noreferrer");
            } else {
                window.location.href = target;
            }
        });
    }

    /* --- 14. Seleccionar fácil el código HTML de enlace 88x31 --- */
    function initBannerCopy() {
        var snippet = document.getElementById("banner-code");
        if (!snippet) return;
        snippet.addEventListener("click", function () {
            snippet.select();
        });
    }

    /* --- 15. Easter Egg: Pantallazo Azul Windows 95 (BSOD) --- */
    function initBsodEasterEgg() {
        var btns = document.querySelectorAll(".bsod-trigger");
        if (!btns || btns.length === 0) return;

        function showBsod() {
            if (document.getElementById("win95-bsod-overlay")) return;
            var overlay = document.createElement("div");
            overlay.id = "win95-bsod-overlay";
            overlay.className = "bsod-overlay";
            overlay.innerHTML =
                "<div class='bsod-title'>Windows</div>" +
                "<div class='bsod-body'>" +
                "<p>Ha ocurrido una excepción fatal 0E en 0028:C0011E36 en el VXD VMM(01) + 00010E36. La aplicación actual se cerrará.</p>" +
                "<p>* Presione cualquier tecla o haga click para volver a GuilleDiPa '98.<br>" +
                "* Presione CTRL+ALT+SUPR si quiere perder la descarga del MP3 al 94% por el 0610.</p>" +
                "<p style='text-align:center; margin-top:30px;'>Presione cualquier tecla para continuar <span class='blink'>_</span></p>" +
                "</div>";

            function closeBsod() {
                if (overlay.parentNode) {
                    overlay.parentNode.removeChild(overlay);
                }
                document.removeEventListener("keydown", closeBsod);
            }

            overlay.addEventListener("click", closeBsod);
            document.addEventListener("keydown", closeBsod);
            document.body.appendChild(overlay);
        }

        for (var i = 0; i < btns.length; i++) {
            btns[i].addEventListener("click", showBsod);
        }
    }

    document.addEventListener("DOMContentLoaded", function () {
        initFrameMode();
        initVisitorCounter();
        initWallpaperSelector();
        initWinampPlayer();
        initModemSimulator();
        initIcqUhOh();
        initClock98();
        initMouseStars();
        initAltaVistaSearch();
        initMircChat();
        initMinesweeper();
        initTrivia98();
        initPoll();
        initGuestbook();
        initWebring();
        initBannerCopy();
        initBsodEasterEgg();
    });
})();
