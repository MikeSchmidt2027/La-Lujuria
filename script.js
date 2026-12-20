
/* =========================
   LA LUJURIA - BEAT CATALOG
========================= */

// Aquí agregaremos nuestros beats.
// Los nombres y las rutas deben coincidir
// exactamente con los archivos de tu carpeta.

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
        key: "A major",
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
   ELEMENTS
========================= */

const audio = document.getElementById("audio-player");

const grid = document.getElementById("beat-grid");

const searchInput = document.getElementById("search-input");

const playButton = document.getElementById("play-button");

const nextButton = document.getElementById("next-button");

const previousButton = document.getElementById("previous-button");

const progress = document.getElementById("progress");

const volume = document.getElementById("volume");

const currentCover = document.getElementById("current-cover");

const currentTitle = document.getElementById("current-title");

const currentGenre = document.getElementById("current-genre");

const currentTime = document.getElementById("current-time");

const duration = document.getElementById("duration");

const beatCount = document.getElementById("beat-count");

const emptyMessage = document.getElementById("empty-message");


/* =========================
   PLAYER STATE
========================= */

let currentBeatIndex = -1;

let isPlaying = false;


/* =========================
   RENDER CATALOG
========================= */

function renderBeats(list = beats) {

    grid.innerHTML = "";

    beatCount.textContent =
        `${list.length} beats`;

    emptyMessage.style.display =
        list.length === 0 ? "block" : "none";

    list.forEach((beat, index) => {

        const card = document.createElement("article");

        card.className = "beat-card";

        card.style.animationDelay = `${index * 0.06}s`;

        const coverContainer = document.createElement("div");

        coverContainer.className = "cover-container";

        const image = document.createElement("img");

        image.className = "beat-cover";
        image.src = beat.cover;
        image.alt = `Portada de ${beat.title}`;

        image.onerror = () => {
            image.style.opacity = "0.15";
        };

        const button = document.createElement("button");

        button.className = "card-play";
        button.textContent = "▶";
        button.title = `Reproducir ${beat.title}`;
        button.setAttribute("aria-label", `Reproducir ${beat.title}`);

        button.addEventListener("click", () => {
            playBeat(beat.id);
        });

        coverContainer.appendChild(image);
        coverContainer.appendChild(button);

        const title = document.createElement("h3");

        title.textContent = beat.title;

        const details = document.createElement("p");

        details.textContent =
            `${beat.genre} • ${beat.bpm} BPM • ${beat.key}`;

     // Abrir página de información al pulsar la tarjeta
card.style.cursor = "pointer";

card.addEventListener("click", () => {
    window.location.href = `beat.html?id=${beat.id}`;
});

// El botón de reproducción conserva su función
button.addEventListener("click", (event) => {
    event.stopPropagation();
    playBeat(beat.id);
});

card.appendChild(coverContainer);
card.appendChild(title);
card.appendChild(details);

grid.appendChild(card);

    });

}


/* =========================
   PLAY BEAT
========================= */

function playBeat(id) {

    const index = beats.findIndex(
        beat => beat.id === id
    );

    if (index === -1) return;

    // Si seleccionamos el mismo beat,
    // alternamos reproducción y pausa.

    if (currentBeatIndex === index) {

        togglePlay();
        return;

    }

    currentBeatIndex = index;

    const beat = beats[currentBeatIndex];

    audio.src = beat.audio;

    currentTitle.textContent = beat.title;

    currentGenre.textContent =
        `${beat.genre} • ${beat.bpm} BPM • ${beat.key}`;

    currentCover.src = beat.cover;

    currentCover.onerror = () => {
        currentCover.style.opacity = "0.15";
    };

    currentCover.style.opacity = "1";

    progress.value = 0;

    currentTime.textContent = "0:00";

    duration.textContent = "0:00";

    audio.load();

    audio.play()
        .then(() => {
            isPlaying = true;
            updatePlayButton();
        })
        .catch(error => {
            isPlaying = false;
            updatePlayButton();
            console.error("No se pudo reproducir el beat:", error);
        });

}


/* =========================
   PLAY / PAUSE
========================= */

function togglePlay() {

    if (currentBeatIndex === -1) {

        if (beats.length > 0) {
            playBeat(beats[0].id);
        }

        return;

    }

    if (audio.paused) {

        audio.play()
            .then(() => {
                isPlaying = true;
                updatePlayButton();
            })
            .catch(error => {
                console.error("Error de reproducción:", error);
            });

    } else {

        audio.pause();

        isPlaying = false;

        updatePlayButton();

    }

}


function updatePlayButton() {

    playButton.textContent =
        isPlaying ? "Ⅱ" : "▶";

    playButton.title =
        isPlaying ? "Pausar" : "Reproducir";

    playButton.setAttribute(
        "aria-label",
        isPlaying ? "Pausar" : "Reproducir"
    );

}


/* =========================
   NEXT BEAT
========================= */

function nextBeat() {

    if (beats.length === 0) return;

    const nextIndex =
        currentBeatIndex === -1
            ? 0
            : (currentBeatIndex + 1) % beats.length;

    playBeat(beats[nextIndex].id);

}


/* =========================
   PREVIOUS BEAT
========================= */

function previousBeat() {

    if (beats.length === 0) return;

    // Si han pasado más de 3 segundos,
    // volvemos al inicio del beat actual.

    if (audio.currentTime > 3) {

        audio.currentTime = 0;
        return;

    }

    const previousIndex =
        currentBeatIndex === -1
            ? 0
            : (currentBeatIndex - 1 + beats.length) % beats.length;

    playBeat(beats[previousIndex].id);

}


/* =========================
   TIME FORMAT
========================= */

function formatTime(seconds) {

    if (!Number.isFinite(seconds)) {
        return "0:00";
    }

    const minutes = Math.floor(seconds / 60);

    const remainingSeconds =
        Math.floor(seconds % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;

}


/* =========================
   UPDATE PROGRESS
========================= */

audio.addEventListener("loadedmetadata", () => {

    duration.textContent =
        formatTime(audio.duration);

});


audio.addEventListener("timeupdate", () => {

    if (!Number.isFinite(audio.duration) ||
        audio.duration <= 0) return;

    const percentage =
        (audio.currentTime / audio.duration) * 100;

    progress.value = percentage;

    currentTime.textContent =
        formatTime(audio.currentTime);

});


/* =========================
   SEEK
========================= */

progress.addEventListener("input", () => {

    if (!Number.isFinite(audio.duration) ||
        audio.duration <= 0) return;

    audio.currentTime =
        (progress.value / 100) * audio.duration;

});


/* =========================
   VOLUME
========================= */

audio.volume = Number(volume.value);

volume.addEventListener("input", () => {

    audio.volume = Number(volume.value);

});


/* =========================
   PLAYER BUTTONS
========================= */

playButton.addEventListener("click", togglePlay);

nextButton.addEventListener("click", nextBeat);

previousButton.addEventListener("click", previousBeat);


/* =========================
   AUTO NEXT
========================= */

audio.addEventListener("ended", () => {

    nextBeat();

});


/* =========================
   SEARCH
========================= */

searchInput.addEventListener("input", () => {

    const search = searchInput.value
        .trim()
        .toLowerCase();

    const filteredBeats = beats.filter(beat => {

        return (
            beat.title.toLowerCase().includes(search) ||
            beat.genre.toLowerCase().includes(search) ||
            beat.key.toLowerCase().includes(search) ||
            String(beat.bpm).includes(search)
        );

    });

    renderBeats(filteredBeats);

});


/* =========================
   AUDIO ERRORS
========================= */

audio.addEventListener("error", () => {

    if (audio.currentSrc) {
        console.error(
            "No se pudo cargar el archivo de audio. Revisa su ruta y formato."
        );
    }

});


/* =========================
   INITIALIZE
========================= */

renderBeats();

updatePlayButton();
