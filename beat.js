
/* =========================
   LA LUJURIA - BEAT DETAILS
========================= */

const beats = [

    {
        id: 1,
        title: "Trap Style 2016",
        genre: "Trap",
        bpm: 140,
        key: "F minor",
        audio: "assets/audio/TRAP-MELODY.wav",
        cover: "assets/covers/trap 2016.jpg"
    },

    {
        id: 2,
        title: "Trap Style Bad Bunny 2017",
        genre: "Trap",
        bpm: 130,
        key: "F# minor",
        audio: "assets/audio/TRAP-VOLVER.wav",
        cover: "assets/covers/newyork.jpg"
    },

    {
        id: 3,
        title: "Dark Night",
        genre: "Trap",
        bpm: 110,
        key: "D minor",
        audio: "assets/audio/TRAP-SHADOW.wav",
        cover: "assets/covers/smile.jpg"
    },

    {
        id: 4,
        title: "AfroBeach",
        genre: "Afrobeats",
        bpm: 110,
        key: "D minor",
        audio: "assets/audio/AFROBEAT-VERANO.wav",
        cover: "assets/covers/playa.jpg"
    },

    {
        id: 5,
        title: "Trap Sex",
        genre: "Trap",
        bpm: 120,
        key: "F minor",
        audio: "assets/audio/Trap Sex 120 bpm f minor.wav",
        cover: "assets/covers/chupeta.jpg"
    }

];


/* =========================
   GET SELECTED BEAT
========================= */

const params = new URLSearchParams(window.location.search);

const beatId = Number(params.get("id"));

const beat = beats.find(item => item.id === beatId);


/* =========================
   CHECK BEAT
========================= */

if (!beat) {

    document.querySelector(".beat-page").innerHTML = `
        <h1>Beat no encontrado</h1>
        <a href="index.html">Volver al catálogo</a>
    `;

} else {


    /* =========================
       ELEMENTS
    ========================= */

    const audio = document.getElementById("detail-audio");

    const canvas = document.getElementById("waveform");

    const ctx = canvas.getContext("2d");

    const wavePlay = document.getElementById("wave-play");

    const waveCurrent = document.getElementById("wave-current");

    const waveDuration = document.getElementById("wave-duration");

    const waveTrackName = document.getElementById("wave-track-name");


    /* =========================
       LOAD BEAT INFORMATION
    ========================= */

    document.title = `${beat.title} | LA LUJURIA`;

    document.getElementById("detail-cover").src = beat.cover;

    document.getElementById("detail-title").textContent = beat.title;

    document.getElementById("detail-genre").textContent = beat.genre;

    document.getElementById("detail-bpm").textContent = `${beat.bpm} BPM`;

    document.getElementById("detail-key").textContent = beat.key;

    waveTrackName.textContent = beat.title;

    audio.src = beat.audio;

    audio.load();


    /* =========================
       WAVEFORM STATE
    ========================= */

    let waveformData = [];

    let waveformReady = false;


    /* =========================
       FORMAT TIME
    ========================= */

    function formatWaveTime(seconds) {

        if (!Number.isFinite(seconds)) return "0:00";

        const minutes = Math.floor(seconds / 60);

        const secs = Math.floor(seconds % 60);

        return `${minutes}:${String(secs).padStart(2, "0")}`;

    }


    /* =========================
       RESIZE CANVAS
    ========================= */

    function resizeWaveform() {

        const rect = canvas.getBoundingClientRect();

        const pixelRatio = window.devicePixelRatio || 1;

        canvas.width = Math.round(rect.width * pixelRatio);

        canvas.height = Math.round(rect.height * pixelRatio);

        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

        drawWaveform();

    }


    /* =========================
       DRAW WAVEFORM
    ========================= */

    function drawWaveform() {

        const width = canvas.clientWidth;

        const height = canvas.clientHeight;

        if (!width || !height) return;

        ctx.clearRect(0, 0, width, height);

        const totalBars = waveformData.length
            ? Math.min(waveformData.length, Math.floor(width / 4))
            : Math.floor(width / 5);

        if (totalBars === 0) return;

        const barWidth = 2.5;

        const gap = totalBars > 1
            ? (width - totalBars * barWidth) / (totalBars - 1)
            : 0;

        const progressPercent = audio.duration > 0
            ? audio.currentTime / audio.duration
            : 0;

        for (let i = 0; i < totalBars; i++) {

            const dataIndex = waveformData.length
                ? Math.floor(i * waveformData.length / totalBars)
                : 0;

            const amplitude = waveformData[dataIndex] || 0.12;

            const barHeight = Math.max(
                5,
                amplitude * height * 0.9
            );

            const x = i * (barWidth + gap);

            const y = (height - barHeight) / 2;

            const played = i / totalBars <= progressPercent;

            ctx.fillStyle = played ? "#B65BFF" : "#59436B";

            ctx.beginPath();

            ctx.roundRect(
                x,
                y,
                barWidth,
                barHeight,
                3
            );

            ctx.fill();

        }

    }


    /* =========================
       GENERATE REAL WAVEFORM
    ========================= */

    async function generateWaveform() {

        try {

            const response = await fetch(beat.audio);

            if (!response.ok) {
                throw new Error("No se pudo cargar el WAV.");
            }

            const arrayBuffer = await response.arrayBuffer();

            const AudioContextClass =
                window.AudioContext || window.webkitAudioContext;

            const audioContext = new AudioContextClass();

            const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

            const channelData = audioBuffer.getChannelData(0);

            const bars = 180;

            const samplesPerBar = Math.floor(
                channelData.length / bars
            );

            waveformData = [];

            for (let i = 0; i < bars; i++) {

                let maximum = 0;

                const start = i * samplesPerBar;

                const end = Math.min(
                    start + samplesPerBar,
                    channelData.length
                );

                for (let j = start; j < end; j++) {

                    const value = Math.abs(channelData[j]);

                    if (value > maximum) {
                        maximum = value;
                    }

                }

                waveformData.push(maximum);

            }

            waveformReady = true;

            drawWaveform();

            await audioContext.close();

        } catch (error) {

            console.error(
                "Error generando la forma de onda:",
                error
            );

            waveformData = Array.from(
                { length: 180 },
                (_, i) => 0.15 + Math.abs(Math.sin(i * 0.35)) * 0.65
            );

            waveformReady = false;

            drawWaveform();

        }

    }


    /* =========================
       PLAY / PAUSE
    ========================= */

    function updateWavePlayButton() {

        wavePlay.textContent = audio.paused ? "▶" : "Ⅱ";

        wavePlay.setAttribute(
            "aria-label",
            audio.paused ? "Reproducir" : "Pausar"
        );

    }

    wavePlay.addEventListener("click", () => {

        if (audio.paused) {

            audio.play().catch(error => {
                console.error("Error reproduciendo:", error);
            });

        } else {

            audio.pause();

        }

    });


    document.getElementById("detail-play").addEventListener("click", () => {

        if (audio.paused) {

            audio.play().catch(error => {
                console.error("Error reproduciendo:", error);
            });

        } else {

            audio.pause();

        }

    });


    audio.addEventListener("play", updateWavePlayButton);

    audio.addEventListener("pause", updateWavePlayButton);

    audio.addEventListener("ended", updateWavePlayButton);


    /* =========================
       UPDATE AUDIO TIME
    ========================= */

    audio.addEventListener("timeupdate", () => {

        waveCurrent.textContent =
            formatWaveTime(audio.currentTime);

        drawWaveform();

    });


    audio.addEventListener("loadedmetadata", () => {

        waveDuration.textContent =
            formatWaveTime(audio.duration);

    });


    /* =========================
       SEEK WAVEFORM
    ========================= */

    function seekWaveform(event) {

        if (!Number.isFinite(audio.duration) || audio.duration <= 0) {
            return;
        }

        const rect = canvas.getBoundingClientRect();

        const position = event.clientX - rect.left;

        const percentage = Math.max(
            0,
            Math.min(1, position / rect.width)
        );

        audio.currentTime = percentage * audio.duration;

        drawWaveform();

    }

    canvas.addEventListener("click", seekWaveform);


    /* =========================
       SHARE BEAT
    ========================= */

    document.getElementById("share-button").addEventListener("click", async () => {

        try {

            await navigator.clipboard.writeText(window.location.href);

            alert("¡Enlace copiado!");

        } catch (error) {

            prompt("Copia este enlace:", window.location.href);

        }

    });


    /* =========================
       RESIZE
    ========================= */

    window.addEventListener("resize", resizeWaveform);


    /* =========================
       INITIALIZE
    ========================= */

    resizeWaveform();

    generateWaveform();

    updateWavePlayButton();

}
