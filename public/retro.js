/* ==========================================================================
   retro.js - Funciones noventosas (Winamp WebAudio, Guestbook, Contador)
   ========================================================================== */

(function () {
    "use strict";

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

    /* --- 2. Mini Winamp (Sintetizador WebAudio estilo SoundBlaster) --- */
    function initWinampPlayer() {
        var playBtn = document.getElementById("winamp-play");
        var stopBtn = document.getElementById("winamp-stop");
        var statusEl = document.getElementById("winamp-status");
        if (!playBtn || !stopBtn || !statusEl) return;

        var audioCtx = null;
        var timerId = null;
        var isPlaying = false;
        var step = 0;

        // Melodía retro en Bm/G/D/A inspirada en rock nacional noventoso (FM synth)
        var melody = [
            493.88, 0, 587.33, 659.25, 587.33, 493.88, 392.00, 0,
            392.00, 440.00, 493.88, 587.33, 493.88, 440.00, 293.66, 0,
            293.66, 369.99, 440.00, 587.33, 554.37, 440.00, 329.63, 0,
            440.00, 493.88, 554.37, 659.25, 587.33, 554.37, 493.88, 0
        ];
        var bass = [
            123.47, 123.47, 123.47, 123.47, 98.00, 98.00, 98.00, 98.00,
            146.83, 146.83, 146.83, 146.83, 110.00, 110.00, 110.00, 110.00
        ];

        function playTone(freq, durationSec, type, volume) {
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
            var mFreq = melody[step % melody.length];
            var bFreq = bass[Math.floor(step / 2) % bass.length];
            playTone(mFreq, 0.19, "square", 0.045);
            if (step % 2 === 0) {
                playTone(bFreq, 0.36, "triangle", 0.07);
            }
            step = (step + 1) % melody.length;
        }

        playBtn.addEventListener("click", function () {
            if (isPlaying) return;
            var Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) {
                statusEl.textContent = "Tu navegador no soporta SoundBlaster WebAudio";
                return;
            }
            if (!audioCtx) {
                audioCtx = new Ctx();
            }
            if (audioCtx.state === "suspended") {
                audioCtx.resume();
            }
            isPlaying = true;
            statusEl.textContent = "► REPRODUCIENDO: Soda_98_MIDI.mid [128kbps]";
            tick();
            timerId = window.setInterval(tick, 210);
        });

        stopBtn.addEventListener("click", function () {
            if (timerId) {
                window.clearInterval(timerId);
                timerId = null;
            }
            isPlaying = false;
            step = 0;
            statusEl.textContent = "■ DETENIDO - Apretá PLAY para música MIDI";
        });
    }

    /* --- 3. Libro de Visitas interactivo --- */
    function initGuestbook() {
        var form = document.getElementById("guestbook-form");
        var listEl = document.getElementById("guestbook-entries");
        if (!form || !listEl) return;

        var defaultEntries = [
            {
                nombre: "el_pibe_modem98",
                ciudad: "Caballito, BsAs",
                mood: "🎸",
                fecha: "14/08/1998",
                mensaje: "Muy buena tu página che! Me encantó el bebé bailarín, tardó 2 minutos en cargar con mi módem de 33.6k pero valió la pena jajaja. Pasate por mi web en GeoCities!"
            },
            {
                nombre: "CyberTina_AR",
                ciudad: "Rosario, SF",
                mood: "💾",
                fecha: "02/11/1998",
                mensaje: "Aguante Soda Stereo en MIDI y el HTML hecho a pulmón en el Bloc de Notas!! Te agregué a mis marcadores de Netscape."
            }
        ];

        function loadEntries() {
            try {
                var raw = localStorage.getItem("guilledipa_guestbook");
                if (raw) {
                    var parsed = JSON.parse(raw);
                    if (Array.isArray(parsed) && parsed.length > 0) {
                        return parsed;
                    }
                }
            } catch (e) {
                // fallback a entradas por defecto
            }
            return defaultEntries;
        }

        function saveEntries(entries) {
            try {
                localStorage.setItem("guilledipa_guestbook", JSON.stringify(entries));
            } catch (e) {
                // ignorar si storage está bloqueado
            }
        }

        function renderEntries(entries) {
            listEl.innerHTML = "";
            entries.forEach(function (entry) {
                var box = document.createElement("div");
                box.className = "guestbook-entry";

                var meta = document.createElement("div");
                meta.className = "guestbook-meta";
                meta.textContent = (entry.mood || "👾") + " " + entry.nombre +
                    (entry.ciudad ? " (" + entry.ciudad + ")" : "") +
                    " — [" + entry.fecha + "]";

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
                window.alert("¡Completá tu nombre y un mensaje para firmar el Libro de Visitas!");
                return;
            }

            var hoy = new Date();
            var fechaStr = String(hoy.getDate()).padStart(2, "0") + "/" +
                String(hoy.getMonth() + 1).padStart(2, "0") + "/" + hoy.getFullYear();

            entries.unshift({
                nombre: nombre,
                ciudad: ciudad || "Superautopista",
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
        });
    }

    /* --- 4. Webring navegable --- */
    function initWebring() {
        var prevBtn = document.getElementById("webring-prev");
        var randBtn = document.getElementById("webring-random");
        var nextBtn = document.getElementById("webring-next");
        if (!prevBtn || !randBtn || !nextBtn) return;

        var sites = [
            "https://neocities.org/browse",
            "https://gifcities.org/",
            "https://web.archive.org/",
            "links.html"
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

    document.addEventListener("DOMContentLoaded", function () {
        initVisitorCounter();
        initWinampPlayer();
        initGuestbook();
        initWebring();
    });
})();
