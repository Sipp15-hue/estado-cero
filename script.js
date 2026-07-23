const API_KEY = "AQ.Ab8RN6JWxk02T4bSniryQ9MvzftQGazIL8cEqcGPZ3UpkFeDUw";

/**
 * ESTADO CERO: El último en salir que apague la luz
 * Vintage Bakelite Radio Transmitter, Accumulative Speech Recognition,
 * Gemini 2.5 Flash Engine & 100% Mobile (9:16) / Widescreen (16:9) Responsiveness.
 */

document.addEventListener('DOMContentLoaded', () => {

    // =========================================================================
    // 1. GAME STATE
    // =========================================================================
    const gameState = {
        presidentName: '',
        partyName: '',
        partyColor: 'rojo',
        week: 1,
        month: 1,
        year: 1,
        maxWeeks: 260, // 5 Años = 60 Meses = 260 Semanas

        // Core Game Variables
        caja: 100,        // $M USD
        inflacion: 85,    // %
        estabilidad: 30,  // %
        lealtad: 15,      // % (Critical Start)

        // Presidential Identity Matrix (from Inaugural Speech)
        presidentialMatrix: null,

        // Tracking
        bankruptWeeks: 0,
        eagleUsedYear: 0,
        decreesCount: 0,
        pendingEvaluation: null, // Pending decree object for preview modal

        // End Game Flags
        isGameOver: false,
        endReason: null
    };

    // Sarcastic Name Censorship Filter List
    const forbiddenTerms = [
        'psuv', 'chávez', 'chavez', 'maduro', 'vente', 'ad', 
        'primero justicia', 'pérez jiménez', 'perez jimenez', 
        'trump', 'milei', 'bukele'
    ];

    const sarcasticMessages = [
        "EXPEDIENTE RECHAZADO: El Servicio de Inteligencia de la Redacción ha vetado este nombre por falta de originalidad geopolítica.",
        "CENSURA DE ARCHIVO: Ese nombre causó estragos en el pasado. El Consejo de Transición exige una identidad sin antecedentes trágicos.",
        "ACCESO DENEGADO: El departamento de archivos ha clasificado esa entrada en la sección de 'Candidatos sin Imaginación'.",
        "VETO PRESIDENCIAL: El algoritmo anticliché ha bloqueado la entrada. Pruebe con un nombre más digno de este desastre."
    ];

    // 5 Exact Party Color Modifiers
    const colorModifiers = {
        rojo: { hex: '#a32222', name: 'Rojo Rojito', cajaBonus: -10, inflacionBonus: 0, estabilidadBonus: 0, lealtadBonus: 10 },
        azul: { hex: '#1c3b5e', name: 'Azul Tecnócrata', cajaBonus: 20, inflacionBonus: 0, estabilidadBonus: -10, lealtadBonus: 0 },
        negro: { hex: '#33373b', name: 'Negro Austero', cajaBonus: 0, inflacionBonus: -15, estabilidadBonus: 0, lealtadBonus: -10 },
        blanco: { hex: '#e6dfd1', name: 'Blanco Conciso', cajaBonus: 0, inflacionBonus: 10, estabilidadBonus: 15, lealtadBonus: 0 },
        rosado: { hex: '#b85c7a', name: 'Rosado Populista', cajaBonus: 0, inflacionBonus: 0, estabilidadBonus: 10, lealtadBonus: 5 }
    };

    // Random Monthly Events
    const randomEvents = [
        {
            title: "Huelga General Petrolera",
            desc: "Sindicatos paralizan refinerías exigiendo ajustes salariales.",
            caja: -15, inflacion: +6, estabilidad: -8, lealtad: 0, type: 'critical'
        },
        {
            title: "Descubrimiento de Minas de Litio",
            desc: "Se firman contratos de concesión minera internacional.",
            caja: +30, inflacion: 0, estabilidad: +4, lealtad: +2, type: 'positive'
        },
        {
            title: "Rumor de Cuartelazo en el Batallón",
            desc: "Manifiestos sediciosos circulan entre tenientes y capitanes.",
            caja: 0, inflacion: 0, estabilidad: -5, lealtad: -10, type: 'critical'
        },
        {
            title: "Donación de Ayuda Humanitaria",
            desc: "Organismos internacionales envían trigo y medicinas.",
            caja: +5, inflacion: -4, estabilidad: +10, lealtad: 0, type: 'positive'
        },
        {
            title: "Falla de la Red Eléctrica Nacional",
            desc: "Apagones prolongados desatan saqueos e impaciencia popular.",
            caja: -8, inflacion: +5, estabilidad: -12, lealtad: -3, type: 'warning'
        }
    ];

    // DOM Elements References
    const stages = {
        1: document.getElementById('stage-1'),
        2: document.getElementById('stage-2'),
        3: document.getElementById('stage-3'),
        35: document.getElementById('stage-3-speech'),
        4: document.getElementById('stage-4'),
        5: document.getElementById('stage-5')
    };

    const btnStart = document.getElementById('btn-start');
    const btnIntroContinue = document.getElementById('btn-intro-continue');

    const setupForm = document.getElementById('setup-form');
    const inputPresident = document.getElementById('input-president');
    const inputParty = document.getElementById('input-party');
    const colorOpts = document.querySelectorAll('.color-opt');
    const alertBox = document.getElementById('sarcastic-alert');
    const alertMessage = document.getElementById('alert-message');

    // Stage 3-Speech Elements
    const inputSpeechText = document.getElementById('input-speech-text');
    const btnSubmitSpeech = document.getElementById('btn-submit-speech');
    const speechWordCount = document.getElementById('speech-word-count');
    const speechCharCount = document.getElementById('speech-char-count');
    const btnToggleRadioSpeech = document.getElementById('btn-toggle-radio-speech');
    const ledRadioSpeech = document.getElementById('led-radio-speech');
    const radioSpectrumSpeech = document.getElementById('radio-spectrum-speech');
    const pauseBannerSpeech = document.getElementById('pause-banner-speech');
    const btnResumeSpeech = document.getElementById('btn-resume-speech');

    // Stage 4 HUD Elements
    const hudPresidentName = document.getElementById('hud-president-name');
    const hudPartyName = document.getElementById('hud-party-name');
    const hudPartyDot = document.getElementById('hud-party-dot');
    const hudWeek = document.getElementById('hud-week');
    const hudMonth = document.getElementById('hud-month');
    const hudYear = document.getElementById('hud-year');
    const hudProgressFill = document.getElementById('hud-progress-fill');

    // Stat Values & Meters
    const valCaja = document.getElementById('val-caja');
    const valInflacion = document.getElementById('val-inflacion');
    const valEstabilidad = document.getElementById('val-estabilidad');
    const valLealtad = document.getElementById('val-lealtad');

    const meterCaja = document.getElementById('meter-caja');
    const meterInflacion = document.getElementById('meter-inflacion');
    const meterEstabilidad = document.getElementById('meter-estabilidad');
    const meterLealtad = document.getElementById('meter-lealtad');
    const cardLealtad = document.getElementById('card-lealtad');
    const tagCriticalMilitary = document.getElementById('tag-critical-military');

    // Time Advancement Buttons
    const btnStep1w = document.getElementById('btn-step-1w');
    const btnStep1m = document.getElementById('btn-step-1m');

    // Main Decree Controls & Radio
    const inputDecreeText = document.getElementById('input-decree-text');
    const btnAnalyzePlan = document.getElementById('btn-analyze-plan');
    const btnToggleRadioDecree = document.getElementById('btn-toggle-radio-decree');
    const ledRadioDecree = document.getElementById('led-radio-decree');
    const radioSpectrumDecree = document.getElementById('radio-spectrum-decree');
    const pauseBannerDecree = document.getElementById('pause-banner-decree');
    const btnResumeDecree = document.getElementById('btn-resume-decree');
    const decreeWordCount = document.getElementById('decree-word-count');
    const decreeCharCount = document.getElementById('decree-char-count');
    const stampAnimOverlay = document.getElementById('stamp-anim-overlay');
    const presetTags = document.querySelectorAll('.btn-tag');
    const btnCallEagle = document.getElementById('btn-call-eagle');

    // Modal Preview Elements (Personalized Audit Breakdown)
    const modalPreview = document.getElementById('modal-preview');
    const modalDecreeSummary = document.getElementById('modal-decree-summary');
    const modalSectorsText = document.getElementById('modal-sectors-text');
    const modalAdjustmentText = document.getElementById('modal-adjustment-text');
    const modalRisksText = document.getElementById('modal-risks-text');
    const modalWeeksText = document.getElementById('modal-weeks-text');
    const btnCancelModal = document.getElementById('btn-cancel-modal');
    const btnAuthorizeModal = document.getElementById('btn-authorize-modal');

    // Radio State Tracking Variables
    let activeRadioSession = {
        isTransmitting: false,
        targetTextarea: null,
        wordCountElem: null,
        charCountElem: null,
        ledElem: null,
        canvasElem: null,
        pauseBannerElem: null,
        toggleBtnElem: null,
        audioContext: null,
        audioAnalyser: null,
        micStream: null,
        animFrame: null,
        speechRecognizer: null
    };

    // Log & Restart
    const gameLog = document.getElementById('game-log');
    const btnClearLog = document.getElementById('btn-clear-log');
    const btnRestart = document.getElementById('btn-restart');

    // =========================================================================
    // 2. STAGE NAVIGATION & THEME
    // =========================================================================
    function showStage(stageKey) {
        Object.keys(stages).forEach(key => {
            const stage = stages[key];
            if (key === String(stageKey)) {
                stage.classList.remove('hidden');
                stage.classList.add('fade-in');
            } else {
                stage.classList.add('hidden');
                stage.classList.remove('fade-in');
            }
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    btnStart.addEventListener('click', () => showStage(2));
    btnIntroContinue.addEventListener('click', () => showStage(3));

    colorOpts.forEach(opt => {
        opt.addEventListener('click', () => {
            colorOpts.forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            gameState.partyColor = opt.getAttribute('data-color');
            applyThemeColor(gameState.partyColor);
        });
    });

    function applyThemeColor(colorKey) {
        const theme = colorModifiers[colorKey] || colorModifiers.rojo;
        document.documentElement.style.setProperty('--party-color', theme.hex);
    }

    // Live Word and Character Counter Listener
    inputSpeechText.addEventListener('input', () => updateLiveCounters(inputSpeechText, speechWordCount, speechCharCount));
    inputDecreeText.addEventListener('input', () => updateLiveCounters(inputDecreeText, decreeWordCount, decreeCharCount));

    function updateLiveCounters(textarea, wordElem, charElem) {
        const text = textarea.value;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const chars = text.length;
        if (wordElem) wordElem.textContent = words;
        if (charElem) charElem.textContent = chars;
    }

    // =========================================================================
    // 3. ETAPA 3: SETUP FORM & REGISTRATION
    // =========================================================================
    setupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const presName = inputPresident.value.trim();
        const partyName = inputParty.value.trim();

        if (!presName || !partyName) {
            showAlert("FALTAN DATOS OFICIALES: Debes completar todos los campos del expediente.");
            return;
        }

        if (checkForbiddenName(presName) || checkForbiddenName(partyName)) {
            const randomMsg = sarcasticMessages[Math.floor(Math.random() * sarcasticMessages.length)];
            showAlert(randomMsg);
            return;
        }

        hideAlert();
        gameState.presidentName = presName;
        gameState.partyName = partyName;

        // Apply passive color bonuses
        const colorData = colorModifiers[gameState.partyColor];
        gameState.caja = Math.max(10, gameState.caja + colorData.cajaBonus);
        gameState.inflacion = Math.max(10, gameState.inflacion + colorData.inflacionBonus);
        gameState.estabilidad = Math.max(10, gameState.estabilidad + colorData.estabilidadBonus);
        gameState.lealtad = Math.max(10, gameState.lealtad + colorData.lealtadBonus);

        showStage(35);
    });

    function checkForbiddenName(text) {
        const clean = text.toLowerCase().trim();
        return forbiddenTerms.some(term => clean.includes(term));
    }

    function showAlert(msg) {
        alertMessage.textContent = msg;
        alertBox.classList.remove('hidden');
    }

    function hideAlert() {
        alertBox.classList.add('hidden');
    }

    // =========================================================================
    // 4. ETAPA 3-SPEECH: PRIMER DISCURSO NACIONAL & MATRIZ IDENTITARIA
    // =========================================================================
    btnSubmitSpeech.addEventListener('click', async () => {
        stopBakeliteRadio(); // Stop radio if transmitting

        const speechText = inputSpeechText.value.trim();
        if (!speechText) {
            alert("MINISTERIO: Debes redactar o transmitir tu primer mensaje a la nación antes de emitir la señal.");
            return;
        }

        btnSubmitSpeech.disabled = true;
        btnSubmitSpeech.textContent = "ANALIZANDO MATRIZ IDENTITARIA CON GEMINI...";

        let matrix;
        if (API_KEY && API_KEY.trim() !== "") {
            matrix = await analyzeInauguralSpeechGemini(speechText);
        } else {
            matrix = analyzeInauguralSpeechLocal(speechText);
        }

        gameState.presidentialMatrix = matrix;

        addLogEntry(`[SEMANA 1] DISCURSO INAUGURAL EMITIDO: "${speechText.substring(0, 55)}..." ➔ Matriz: ${matrix.matrizResumen}`, 'positive');

        initDashboardHUD();
        showStage(4);
    });

    // Gemini API Call to analyze Inaugural Speech
    async function analyzeInauguralSpeechGemini(speechText) {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;
        
        const promptText = `Eres el evaluador de la Inteligencia Geopolítica en 'ESTADO CERO'.
El recién nombrado Presidente Interino ha emitido su Discurso de Toma de Posesión en Cadena Nacional:

"${speechText}"

Analiza el discurso y extrae la 'Matriz Identitaria Presidencial' en 4 dimensiones:
1. origenSocial (Aristócrata, Clase Trabajadora, Clase Media, o Extranjero)
2. estiloDiscursivo (Realismo Crudo, Populismo, Idealismo Unificador, o Polarización)
3. enfoqueMilitar (Purga Militar, Conciliación de Cuartel, Enjuiciamiento Cívico, o Intervención Externa)
4. matrizResumen (Resumen satírico y conciso en español de máx 150 caracteres para la memoria del Estado).

Devuelve ÚNICAMENTE un objeto JSON válido con esa estructura exacta (sin markdown ni comillas triples):
{
  "origenSocial": "...",
  "estiloDiscursivo": "...",
  "enfoqueMilitar": "...",
  "matrizResumen": "..."
}`;

        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: promptText }] }],
                    generationConfig: { response_mime_type: "application/json" }
                })
            });

            if (!response.ok) throw new Error("HTTP Status error");

            const data = await response.json();
            const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!rawText) throw new Error("Respuesta vacía");

            return JSON.parse(rawText);
        } catch (err) {
            console.warn("Error en análisis de discurso por Gemini, ejecutando fallback local:", err);
            return analyzeInauguralSpeechLocal(speechText);
        }
    }

    function analyzeInauguralSpeechLocal(speechText) {
        return {
            origenSocial: "Clase Trabajadora / Popular",
            estiloDiscursivo: "Realismo Crudo & Pragmatismo",
            enfoqueMilitar: "Conciliación de Cuartel",
            matrizResumen: "Líder pragmático de base popular enfocado en la estabilidad y contención militar."
        };
    }

    // =========================================================================
    // 5. RADIO TRANSMISOR ANALÓGICO Y TRANSCRIPCIÓN ACUMULATIVA (NO OVERWRITING)
    // =========================================================================
    
    // Toggle Radio Transmit for Speech Stage
    btnToggleRadioSpeech.addEventListener('click', () => {
        toggleBakeliteRadio({
            targetTextarea: inputSpeechText,
            wordCountElem: speechWordCount,
            charCountElem: speechCharCount,
            ledElem: ledRadioSpeech,
            canvasElem: radioSpectrumSpeech,
            pauseBannerElem: pauseBannerSpeech,
            toggleBtnElem: btnToggleRadioSpeech
        });
    });

    btnResumeSpeech.addEventListener('click', () => {
        if (activeRadioSession.pauseBannerElem) activeRadioSession.pauseBannerElem.classList.add('hidden');
        if (activeRadioSession.speechRecognizer) {
            try { activeRadioSession.speechRecognizer.start(); } catch(e) {}
        }
    });

    // Toggle Radio Transmit for Decrees Stage 4
    btnToggleRadioDecree.addEventListener('click', () => {
        toggleBakeliteRadio({
            targetTextarea: inputDecreeText,
            wordCountElem: decreeWordCount,
            charCountElem: decreeCharCount,
            ledElem: ledRadioDecree,
            canvasElem: radioSpectrumDecree,
            pauseBannerElem: pauseBannerDecree,
            toggleBtnElem: btnToggleRadioDecree
        });
    });

    btnResumeDecree.addEventListener('click', () => {
        if (activeRadioSession.pauseBannerElem) activeRadioSession.pauseBannerElem.classList.add('hidden');
        if (activeRadioSession.speechRecognizer) {
            try { activeRadioSession.speechRecognizer.start(); } catch(e) {}
        }
    });

    function toggleBakeliteRadio(config) {
        if (activeRadioSession.isTransmitting) {
            stopBakeliteRadio();
        } else {
            startBakeliteRadio(config);
        }
    }

    async function startBakeliteRadio(config) {
        activeRadioSession = {
            ...activeRadioSession,
            ...config,
            isTransmitting: true
        };

        config.ledElem.classList.add('active-on-air');
        config.toggleBtnElem.classList.add('transmitting');
        config.toggleBtnElem.innerHTML = '<span>🔴</span> CORTE / DETENER';
        config.pauseBannerElem.classList.add('hidden');

        try {
            // Web Audio API Stream & Canvas Frequency Visualizer
            activeRadioSession.micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            activeRadioSession.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const source = activeRadioSession.audioContext.createMediaStreamSource(activeRadioSession.micStream);
            activeRadioSession.audioAnalyser = activeRadioSession.audioContext.createAnalyser();
            activeRadioSession.audioAnalyser.fftSize = 64;
            source.connect(activeRadioSession.audioAnalyser);

            drawRadioSpectrumCanvas(config.canvasElem);

            // SpeechRecognition Setup for ACCUMULATIVE Spanish Transcription
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (SpeechRecognition) {
                const recognizer = new SpeechRecognition();
                recognizer.continuous = true;
                recognizer.interimResults = false; // Only finalize chunks to append cleanly
                recognizer.lang = 'es-VE'; // Spanish

                recognizer.onresult = (event) => {
                    let newChunks = '';
                    for (let i = event.resultIndex; i < event.results.length; i++) {
                        if (event.results[i].isFinal) {
                            newChunks += event.results[i][0].transcript.trim() + ' ';
                        }
                    }

                    if (newChunks) {
                        // ACCUMULATIVE CONCATENATION: NEVER OVERWRITE PREVIOUS TEXT!
                        const existingText = config.targetTextarea.value;
                        config.targetTextarea.value = existingText ? existingText.trim() + ' ' + newChunks : newChunks;
                        updateLiveCounters(config.targetTextarea, config.wordCountElem, config.charCountElem);
                    }
                };

                recognizer.onend = () => {
                    if (activeRadioSession.isTransmitting) {
                        config.pauseBannerElem.classList.remove('hidden');
                    }
                };

                recognizer.onerror = (err) => {
                    console.warn("Speech recognition notice:", err.error);
                };

                recognizer.start();
                activeRadioSession.speechRecognizer = recognizer;
            } else {
                alert("Speech Recognition no nativo. Puedes escribir directamente en el área de texto.");
            }
        } catch (err) {
            console.error("No se pudo iniciar el transmisor de radio:", err);
            alert("No se pudo conectar al micrófono para la transmisión por radio.");
            stopBakeliteRadio();
        }
    }

    function drawRadioSpectrumCanvas(canvas) {
        const ctx = canvas.getContext('2d');
        canvas.width = canvas.parentElement.clientWidth || 300;
        const bufferLength = activeRadioSession.audioAnalyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        function renderRadioFrame() {
            if (!activeRadioSession.isTransmitting) return;
            activeRadioSession.animFrame = requestAnimationFrame(renderRadioFrame);
            activeRadioSession.audioAnalyser.getByteFrequencyData(dataArray);

            ctx.fillStyle = '#080604';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            let barWidth = (canvas.width / bufferLength) * 2.2;
            let barHeight;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
                barHeight = dataArray[i] / 3;

                ctx.fillStyle = `rgb(${barHeight + 120}, ${barHeight + 100}, 50)`;
                ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

                x += barWidth + 2;
            }
        }

        renderRadioFrame();
    }

    function stopBakeliteRadio() {
        if (!activeRadioSession.isTransmitting) return;

        activeRadioSession.isTransmitting = false;

        if (activeRadioSession.ledElem) activeRadioSession.ledElem.classList.remove('active-on-air');
        if (activeRadioSession.toggleBtnElem) {
            activeRadioSession.toggleBtnElem.classList.remove('transmitting');
            activeRadioSession.toggleBtnElem.innerHTML = '<span>📻</span> TRANSMITIR / CORTE';
        }
        if (activeRadioSession.pauseBannerElem) activeRadioSession.pauseBannerElem.classList.add('hidden');

        if (activeRadioSession.animFrame) cancelAnimationFrame(activeRadioSession.animFrame);
        if (activeRadioSession.speechRecognizer) {
            try { activeRadioSession.speechRecognizer.stop(); } catch(e) {}
        }
        if (activeRadioSession.micStream) {
            activeRadioSession.micStream.getTracks().forEach(track => track.stop());
        }
        if (activeRadioSession.audioContext) {
            activeRadioSession.audioContext.close();
        }
    }

    // Preset Suggestions Click
    presetTags.forEach(tag => {
        tag.addEventListener('click', () => {
            const text = tag.getAttribute('data-preset');
            inputDecreeText.value = text;
            inputDecreeText.focus();
            updateLiveCounters(inputDecreeText, decreeWordCount, decreeCharCount);
        });
    });

    // =========================================================================
    // 6. HUD UPDATE & METERS
    // =========================================================================
    function initDashboardHUD() {
        hudPresidentName.textContent = gameState.presidentName.toUpperCase();
        hudPartyName.textContent = gameState.partyName.toUpperCase();
        hudPartyDot.style.backgroundColor = colorModifiers[gameState.partyColor].hex;
        updateHUD();
    }

    function updateHUD() {
        hudWeek.textContent = gameState.week;
        hudMonth.textContent = gameState.month;
        hudYear.textContent = gameState.year;

        const progressPct = ((gameState.week / gameState.maxWeeks) * 100).toFixed(1);
        hudProgressFill.style.width = `${progressPct}%`;

        // Clamp values
        gameState.caja = Math.max(0, gameState.caja);
        gameState.inflacion = Math.max(0, gameState.inflacion);
        gameState.estabilidad = Math.max(0, Math.min(100, gameState.estabilidad));
        gameState.lealtad = Math.max(0, Math.min(100, gameState.lealtad));

        valCaja.textContent = `$${gameState.caja}M`;
        valInflacion.textContent = `${gameState.inflacion}%`;
        valEstabilidad.textContent = `${gameState.estabilidad}%`;
        valLealtad.textContent = `${gameState.lealtad}%`;

        meterCaja.style.width = `${Math.min(100, gameState.caja)}%`;
        meterInflacion.style.width = `${Math.min(100, gameState.inflacion / 5)}%`;
        meterEstabilidad.style.width = `${gameState.estabilidad}%`;
        meterLealtad.style.width = `${gameState.lealtad}%`;

        // Critical Military Warning Tag
        if (gameState.lealtad <= 20) {
            cardLealtad.classList.add('critical-border');
            tagCriticalMilitary.style.display = 'inline-block';
        } else {
            cardLealtad.classList.remove('critical-border');
            tagCriticalMilitary.style.display = 'none';
        }
    }

    // Direct Time Control Buttons in Sidebar
    btnStep1w.addEventListener('click', () => {
        if (gameState.isGameOver) return;
        advanceTime(1);
        addLogEntry(`[SEMANA ${gameState.week}] TIEMPO AVANZADO: Transcurrió 1 semana sin nuevos decretos.`, 'normal');
    });

    btnStep1m.addEventListener('click', () => {
        if (gameState.isGameOver) return;
        advanceTime(4);
        addLogEntry(`[SEMANA ${gameState.week}] TIEMPO AVANZADO: Transcurrió 1 mes (4 semanas) de gestión continua.`, 'normal');
    });

    // =========================================================================
    // 7. EVALUATION PREVIEW & AUTHORIZATION FLOW (HYPER-PERSONALIZED GEMINI 2.5 FLASH)
    // =========================================================================
    btnAnalyzePlan.addEventListener('click', async () => {
        if (gameState.isGameOver) return;

        stopBakeliteRadio(); // Stop radio if transmitting

        const decreeText = inputDecreeText.value.trim();
        if (!decreeText) {
            alert("MINISTERIO: Debes redactar o transmitir un plan de acción antes de solicitar el análisis.");
            return;
        }

        btnAnalyzePlan.disabled = true;
        btnAnalyzePlan.textContent = "CONSULTANDO INTEL DE GEMINI...";

        let evalResult;
        if (API_KEY && API_KEY.trim() !== "") {
            evalResult = await evaluateDecreeGemini(decreeText);
        } else {
            evalResult = evaluateDecreeLocal(decreeText);
        }

        gameState.pendingEvaluation = {
            rawText: decreeText,
            ...evalResult
        };

        // Populate personalized audit modal elements
        modalDecreeSummary.textContent = `"${decreeText}"`;
        modalSectorsText.textContent = evalResult.analisisSectores || "Análisis general de gremios y sectores sociales.";
        modalAdjustmentText.textContent = evalResult.explicacionAjuste || "Desglose cuantitativo según reacciones observadas.";
        modalRisksText.textContent = evalResult.riesgosEspecificos || "Riesgo moderado de fricción presupuestaria o reacción opositora.";
        modalWeeksText.textContent = evalResult.semanasRequeridas || 1;

        modalPreview.classList.remove('hidden');

        btnAnalyzePlan.disabled = false;
        btnAnalyzePlan.textContent = "ANALIZAR PLAN DE ACCIÓN";
    });

    btnCancelModal.addEventListener('click', () => {
        modalPreview.classList.add('hidden');
        gameState.pendingEvaluation = null;
        inputDecreeText.focus();
    });

    btnAuthorizeModal.addEventListener('click', () => {
        if (!gameState.pendingEvaluation) return;

        const evalData = gameState.pendingEvaluation;
        modalPreview.classList.add('hidden');

        triggerRubberStampAnim();

        // Apply metrics deltas
        const deltas = evalData.deltas || evalData;
        gameState.caja += deltas.caja || 0;
        gameState.inflacion += deltas.inflacion || 0;
        gameState.estabilidad += deltas.estabilidad || 0;
        gameState.lealtad += deltas.lealtad || 0;
        gameState.decreesCount++;

        const weeksToAdvance = evalData.semanasRequeridas || evalData.weeksPassed || 1;

        addLogEntry(`[SEMANA ${gameState.week}] DECISIÓN N° ${gameState.decreesCount}: "${evalData.rawText.substring(0, 55)}..." ➔ ${evalData.summary}`, 'decree-log');

        inputDecreeText.value = '';
        updateLiveCounters(inputDecreeText, decreeWordCount, decreeCharCount);
        gameState.pendingEvaluation = null;

        advanceTime(weeksToAdvance);
    });

    function triggerRubberStampAnim() {
        stampAnimOverlay.classList.remove('trigger-stamp');
        void stampAnimOverlay.offsetWidth; // Force reflow
        stampAnimOverlay.classList.add('trigger-stamp');
    }

    // GOOGLE GEMINI 2.5 FLASH API INTEGRATION (Hyper-Personalized Prompt)
    async function evaluateDecreeGemini(decreeText) {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;
        
        const matrixContext = gameState.presidentialMatrix ? 
            `Matriz Presidencial: ${JSON.stringify(gameState.presidentialMatrix)}` : 'Matriz Presidencial Estándar';

        const promptText = `Eres la Inteligencia Geopolítica del Ministerio en 'ESTADO CERO'.
${matrixContext}

El Presidente propone la siguiente Decisión Geopolítica / Plan de Acción:

"${decreeText}"

Estado actual del Estado:
- Caja Nacional: $${gameState.caja}M USD
- Inflación Anual: ${gameState.inflacion}%
- Estabilidad Social: ${gameState.estabilidad}%
- Lealtad Militar: ${gameState.lealtad}%

Realiza un análisis de feedback HIPER-PERSONALIZADO, narrativo y detallado basado en las medidas exactas que ha redactado o dictado el jugador.
Devuelve ÚNICAMENTE un objeto JSON válido con esta estructura exacta (sin markdown extra ni comillas triples):
{
  "analisisSectores": "<Explicación de qué sectores específicos de la sociedad o economía se benefician y cuáles se perjudican directamente por la medida propuesta>",
  "explicacionAjuste": "<Desglose lógico de por qué las métricas suben o bajan en esos porcentajes cuantitativos debido a la reacción social o económica>",
  "riesgosEspecificos": "<Detalle de posibles efectos colaterales o riesgos a mediano plazo>",
  "semanasRequeridas": <entero entre 1 y 4, tiempo de ejecución en semanas, por defecto 1>,
  "deltas": {
    "caja": <número entero delta, ej: 20 o -15>,
    "inflacion": <número entero delta, ej: 10 o -5>,
    "estabilidad": <número entero delta, ej: 8 o -12>,
    "lealtad": <número entero delta, ej: 14 o -6>
  },
  "summary": "<Resumen burocrático conciso para la Gaceta Oficial (máx 180 caracteres)>"
}`;

        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: promptText }] }],
                    generationConfig: { response_mime_type: "application/json" }
                })
            });

            if (!response.ok) throw new Error("HTTP Error");

            const data = await response.json();
            const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!rawText) throw new Error("Respuesta vacía");

            const parsed = JSON.parse(rawText);
            return {
                analisisSectores: parsed.analisisSectores || "Análisis general de gremios y sectores sociales.",
                explicacionAjuste: parsed.explicacionAjuste || "Ajustes cuantitativos por dinámica socioeconómica.",
                riesgosEspecificos: parsed.riesgosEspecificos || "Riesgo moderado de fricción presupuestaria u opositora.",
                semanasRequeridas: Math.max(1, Math.min(4, Number(parsed.semanasRequeridas) || 1)),
                deltas: {
                    caja: Number(parsed.deltas?.caja) || 0,
                    inflacion: Number(parsed.deltas?.inflacion) || 0,
                    estabilidad: Number(parsed.deltas?.estabilidad) || 0,
                    lealtad: Number(parsed.deltas?.lealtad) || 0
                },
                summary: parsed.summary || "Plan de acción autorizado por el Ministerio."
            };
        } catch (err) {
            console.warn("Gemini API error, ejecutando simulación local:", err);
            return evaluateDecreeLocal(decreeText);
        }
    }

    function evaluateDecreeLocal(text) {
        const lower = text.toLowerCase();
        
        let deltaCaja = 0;
        let deltaInflacion = 0;
        let deltaEstabilidad = 0;
        let deltaLealtad = 0;
        let weeks = 1;
        let sectores = "Los gremios involucrados reaccionan con cautela a la medida propuesta.";
        let ajuste = "El cambio en los indicadores refleja el impacto directo en la liquidez y la percepción pública.";
        let risks = "Posible incremento en el descontento de sectores no beneficiados.";
        let summaryParts = [];

        const hasMilitary = /militar|militares|cuartel|general|oficial|bono militar|tropa|armas|sueldo militar|soldado/.test(lower);
        const hasMoneyPrint = /imprimir|emision|billete|maquinita|inyeccion|dinero|impresion/.test(lower);
        const hasSubsidy = /subsidio|alimento|pan|comida|pueblo|social|salud|escuela|beca|pension/.test(lower);
        const hasAusterity = /ajuste|impuesto|recorte|austeridad|privatizar|gasto|arancel/.test(lower);
        const hasRepression = /reprimir|policia|orden|patrulla|toque de queda|detener|censura|guardia/.test(lower);

        if (hasMilitary) {
            deltaLealtad += 14;
            deltaCaja -= 16;
            sectores = "Los mandos militares aprueban el incentivo económico, pero los gremios civiles critican la preferencia presupuestaria.";
            ajuste = "La lealtad militar sube +14% por la mejora salarial, compensando el egreso fiscal de -$16M USD.";
            risks = "Alto costo presupuestario y tensión con sindicatos civiles.";
            summaryParts.push("Fidelización militar (-$16M, +14% Lealtad)");
        }

        if (hasMoneyPrint) {
            deltaCaja += 25;
            deltaInflacion += 16;
            deltaEstabilidad -= 5;
            sectores = "El tesoro nacional obtiene liquidez inmediata, pero comerciantes y asalariados sufren la devaluación del poder adquisitivo.";
            ajuste = "La liquidez sube +$25M USD, pero la inflación aumenta +16% deteriorando la estabilidad social en -5%.";
            risks = "Hiperinflación descontrolada y pérdida de confianza monetaria.";
            summaryParts.push("Emisión monetaria (+$25M, +16% Inflación)");
        }

        if (hasSubsidy) {
            deltaEstabilidad += 12;
            deltaCaja -= 14;
            deltaInflacion += 3;
            sectores = "Las familias trabajadoras celebran la asistencia alimentaria, mientras la oposición cuestiona el déficit público.";
            ajuste = "La estabilidad social repunta +12% por el alivio popular, recortando -$14M USD de la caja nacional.";
            risks = "Drenaje continuo de las reservas internacionales.";
            summaryParts.push("Distribución de subsidios (+12% Estabilidad)");
        }

        if (hasAusterity) {
            deltaCaja += 22;
            deltaInflacion -= 10;
            deltaEstabilidad -= 14;
            weeks = 2;
            sectores = "Organismos internacionales y analistas respaldan la disciplina fiscal, pero los empleados públicos convocan a paro.";
            ajuste = "La caja recupera +$22M USD y frena la inflación en -10%, pero la tensión social erosiona la estabilidad en -14%.";
            risks = "Estallidos de protesta laboral e indignación de gremios estatales.";
            summaryParts.push("Ajuste fiscal en 2 semanas");
        }

        if (hasRepression) {
            deltaEstabilidad -= 10;
            deltaLealtad += 8;
            sectores = "La fuerza armada afianza el control de calles, pero organismos internacionales y grupos civiles denuncian abusos.";
            ajuste = "La lealtad militar sube +8% por la cuota de poder otorgada, pero la paciencia social cae -10%.";
            risks = "Condena internacional e intensificación de focos de protesta subterránea.";
            summaryParts.push("Patrullaje de contención (+8% Lealtad)");
        }

        if (summaryParts.length === 0) {
            deltaCaja += Math.floor(Math.random() * 10) - 5;
            deltaEstabilidad += Math.floor(Math.random() * 8) - 4;
            deltaLealtad += Math.floor(Math.random() * 6) - 3;
            summaryParts.push("Plan de acción estándar tramitado por los despachos ministeriales.");
        }

        return {
            analisisSectores: sectores,
            explicacionAjuste: ajuste,
            riesgosEspecificos: risks,
            semanasRequeridas: weeks,
            deltas: {
                caja: deltaCaja,
                inflacion: deltaInflacion,
                estabilidad: deltaEstabilidad,
                lealtad: deltaLealtad
            },
            summary: summaryParts.join(" | ")
        };
    }

    // Eagle Rescue Button
    btnCallEagle.addEventListener('click', () => {
        if (gameState.eagleUsedYear === gameState.year) {
            alert("SELLO RESTRINGIDO: El Rescate Departamental solo se puede solicitar 1 vez por año.");
            return;
        }

        gameState.eagleUsedYear = gameState.year;
        gameState.caja += 50;
        gameState.estabilidad -= 8;
        addLogEntry(`[SEMANA ${gameState.week}] RESCATE DEPARTAMENTAL: Organismos extranjeros inyectan $50M USD a la tesorería a cambio de concesiones.`, 'positive');
        updateHUD();
    });

    // =========================================================================
    // 8. TIME ENGINE & GAME OVER CONDITIONS
    // =========================================================================
    function advanceTime(weeksCount) {
        for (let i = 0; i < weeksCount; i++) {
            gameState.week++;

            gameState.month = Math.floor((gameState.week - 1) / 4) + 1;
            gameState.year = Math.floor((gameState.month - 1) / 12) + 1;

            // Passive weekly decay
            gameState.caja -= 2;
            gameState.inflacion += 1;
            gameState.estabilidad -= 1;
            gameState.lealtad -= 1;

            if (gameState.caja <= 0) {
                gameState.bankruptWeeks++;
            } else {
                gameState.bankruptWeeks = 0;
            }

            if (gameState.week % 4 === 0) {
                triggerRandomMonthlyEvent();
            }

            if (checkGameOver()) {
                break;
            }
        }

        updateHUD();
    }

    function triggerRandomMonthlyEvent() {
        const evt = randomEvents[Math.floor(Math.random() * randomEvents.length)];
        gameState.caja += evt.caja;
        gameState.inflacion += evt.inflacion;
        gameState.estabilidad += evt.estabilidad;
        gameState.lealtad += evt.lealtad;

        addLogEntry(`[MES ${gameState.month}] EVENTO NACIONAL: ${evt.title} - ${evt.desc}`, evt.type);
    }

    function checkGameOver() {
        if (gameState.lealtad <= 0) {
            triggerEndGame('COUP', "GOLPE DE ESTADO MILITAR: Los tanques han rodeado el Despacho Presidencial. Los generales han tomado el mando.");
            return true;
        }

        if (gameState.estabilidad <= 0) {
            triggerEndGame('RIOT', "ESTALLIDO SOCIAL TOTAL: Muchedumbres han tomado las sedes ministeriales.");
            return true;
        }

        if (gameState.bankruptWeeks >= 3) {
            triggerEndGame('BANKRUPT', "BANCARROTA DEFINITIVA: Sin liquidez para salarios mínimos ni servicios públicos, el Estado se extinguió.");
            return true;
        }

        if (gameState.inflacion >= 1000) {
            triggerEndGame('HYPERINFLATION', "COLAPSO HYPERINFLACIONARIO: La moneda perdió todo valor y la autoridad central se ha disuelto.");
            return true;
        }

        if (gameState.week >= gameState.maxWeeks) {
            triggerEndGame('VICTORY', "TRANSCURSO COMPLETO DEL MANDATO: Has mantenido la soberanía del Estado durante los 5 años de transición.");
            return true;
        }

        return false;
    }

    // =========================================================================
    // 9. ETAPA 5: FINAL EVALUATION REPORT
    // =========================================================================
    function triggerEndGame(reasonCode, textSummary) {
        gameState.isGameOver = true;
        gameState.endReason = reasonCode;

        document.getElementById('eval-final-president').textContent = gameState.presidentName;
        document.getElementById('eval-final-party').textContent = gameState.partyName;
        document.getElementById('eval-final-weeks').textContent = `${gameState.week} / ${gameState.maxWeeks}`;
        document.getElementById('eval-final-caja').textContent = `$${gameState.caja}M USD`;
        document.getElementById('eval-final-inflacion').textContent = `${gameState.inflacion}%`;
        document.getElementById('eval-narrative-summary').textContent = textSummary;

        const evalStamp = document.getElementById('eval-stamp');
        const evalTitle = document.getElementById('eval-verdict-title');

        if (reasonCode === 'VICTORY') {
            evalStamp.textContent = "MANDATO CUMPLIDO";
            evalStamp.className = "stamp-badge stamp-approved";
            evalTitle.textContent = "SUPERVIVENCIA DEL ESTADO";
        } else {
            evalStamp.textContent = "EXPEDIENTE CERRADO";
            evalStamp.className = "stamp-badge stamp-classified";
            evalTitle.textContent = "COLAPSO DE LA JUNTA";
        }

        document.getElementById('eval-econ-pct').textContent = `${Math.min(100, Math.max(0, gameState.estabilidad))}%`;
        document.getElementById('eval-coup-pct').textContent = `${Math.min(100, Math.max(0, 100 - gameState.lealtad))}%`;
        document.getElementById('eval-social-pct').textContent = `${Math.min(100, Math.max(0, 100 - gameState.estabilidad))}%`;

        showStage(5);
    }

    btnRestart.addEventListener('click', () => {
        window.location.reload();
    });

    function addLogEntry(text, type = 'normal') {
        const div = document.createElement('div');
        div.className = `log-entry ${type}`;
        div.textContent = text;
        gameLog.insertBefore(div, gameLog.firstChild);
    }

    btnClearLog.addEventListener('click', () => {
        gameLog.innerHTML = '';
    });
});
