/* ==========================================================================
   retro.js - Chiches de 1998 (SoundBlaster MIDI, Encuesta, Guestbook)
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

    /* --- 2. Mini Winamp (Sintetizador FM estilo SoundBlaster 16) --- */
    function initWinampPlayer() {
        var playBtn = document.getElementById("winamp-play");
        var stopBtn = document.getElementById("winamp-stop");
        var statusEl = document.getElementById("winamp-status");
        var trackSel = document.getElementById("winamp-track");
        if (!playBtn || !stopBtn || !statusEl) return;

        var audioCtx = null;
        var timerId = null;
        var isPlaying = false;
        var step = 0;

        var tracks = {
            soda: {
                label: "Soda_Ligera.mid [14KB]",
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
                label: "DOOM_E1M1.mid [18KB]",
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
                label: "Charly_98.mid [11KB]",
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

        function getCurrentTrack() {
            var key = trackSel ? trackSel.value : "soda";
            return tracks[key] || tracks.soda;
        }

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
            var tr = getCurrentTrack();
            var mFreq = tr.melody[step % tr.melody.length];
            var bFreq = tr.bass[Math.floor(step / 2) % tr.bass.length];
            playTone(mFreq, (tr.tempoMs / 1000) * 0.9, "square", 0.045);
            if (step % 2 === 0) {
                playTone(bFreq, (tr.tempoMs / 1000) * 1.7, "triangle", 0.07);
            }
            step = (step + 1) % tr.melody.length;
        }

        function startPlayback() {
            var Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) {
                statusEl.textContent = "Tu navegador no banca SoundBlaster";
                return;
            }
            if (!audioCtx) {
                audioCtx = new Ctx();
            }
            if (audioCtx.state === "suspended") {
                audioCtx.resume();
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
            statusEl.textContent = "[] DETENIDO - Apretá PLAY, che";
        }

        playBtn.addEventListener("click", function () {
            if (!isPlaying) startPlayback();
        });

        stopBtn.addEventListener("click", stopPlayback);

        if (trackSel) {
            trackSel.addEventListener("change", function () {
                if (isPlaying) {
                    startPlayback();
                } else {
                    statusEl.textContent = "[] Listo: " + getCurrentTrack().label;
                }
            });
        }
    }

    /* --- 3. Encuesta de la Semana (barras HTML de 1998) --- */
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

    /* --- 4. Libro de Visitas interactivo --- */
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
                String(hoy.getMonth() + 1).padStart(2, "0") + "/" + hoy.getFullYear();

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
        });
    }

    /* --- 5. Webring navegable --- */
    function initWebring() {
        var randBtn = document.getElementById("webring-random");
        if (!randBtn) return;

        var sites = [
            "intereses.html",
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

    document.addEventListener("DOMContentLoaded", function () {
        initVisitorCounter();
        initWinampPlayer();
        initPoll();
        initGuestbook();
        initWebring();
    });
})();
