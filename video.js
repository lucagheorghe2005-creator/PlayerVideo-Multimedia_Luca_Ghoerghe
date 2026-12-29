"use strict";

const video = document.getElementById("video");
const playButton = document.getElementById("playButton");
const canvas = document.getElementById("canvas");
const context = canvas.getContext("2d", { willReadFrequently: true });
const playlistEl = document.getElementById("playlist");
const normalBtn = document.getElementById("Normal");
const grayscaleBtn = document.getElementById("Grayscale");
const butonFiltru = document.getElementById("filterDropdownBtn");
const meniuFiltru = document.getElementById("filterDropdownMenu");

let filtruImagine = "normal";
let AnimationFrameId = null;
let PlayListIndex = -1;

const playlistItems = [
    { title: "Video 1", src: "Media/video1.mp4" },
    { title: "Video 2", src: "Media/video2.mp4" },
    { title: "Video 3", src: "Media/video3.mp4" },
    { title: "Video 4", src: "Media/video4.mp4" }
];

function setActivePlaylistItem(index) {
    const items = playlistEl.querySelectorAll(".playlist-item");
    items.forEach((item, i) => {
        item.classList.toggle("active", i === index);
    });
}

function loadVideoSource(src, index = -1) {
    video.pause();
    cancelAnimationFrame(AnimationFrameId);

    PlayListIndex = index;
    video.src = src;
    video.load();
    playButton.textContent = "Play";
    setActivePlaylistItem(index);
}

function movePlaylistItem(fromIndex, toIndex) {
    if (
        toIndex < 0 ||
        toIndex >= playlistItems.length ||
        fromIndex === toIndex
    ) {
        return;
    }

    const [movedItem] = playlistItems.splice(fromIndex, 1);
    playlistItems.splice(toIndex, 0, movedItem);

    if (PlayListIndex === fromIndex) {
        PlayListIndex = toIndex;
    } else if (fromIndex < PlayListIndex && toIndex >= PlayListIndex) {
        PlayListIndex--;
    } else if (fromIndex > PlayListIndex && toIndex <= PlayListIndex) {
        PlayListIndex++;
    }

    renderPlaylist();
}

function renderPlaylist() {
    playlistEl.innerHTML = "";

    playlistItems.forEach((item, index) => {
        const li = document.createElement("li");

        const row = document.createElement("div");
        row.className = "playlist-item";
        row.classList.toggle("active", index === PlayListIndex);
        row.setAttribute("role", "button");
        row.tabIndex = 0;

        row.addEventListener("click", () => {
            loadVideoSource(item.src, index);
            video.play().catch(() => {});
        });

        row.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                loadVideoSource(item.src, index);
                video.play().catch(() => {});
            }
        });

        const title = document.createElement("span");
        title.className = "playlist-title";
        title.textContent = item.title;

        const actions = document.createElement("span");
        actions.className = "playlist-actions";

        const downBtn = document.createElement("button");
        downBtn.type = "button";
        downBtn.className = "move-btn";
        downBtn.textContent = "Jos";
        downBtn.disabled = index === playlistItems.length - 1;
        downBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            movePlaylistItem(index, index + 1);
        });

        const upBtn = document.createElement("button");
        upBtn.type = "button";
        upBtn.className = "move-btn";
        upBtn.textContent = "Sus";
        upBtn.disabled = index === 0;
        upBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            movePlaylistItem(index, index - 1);
        });

        actions.append(downBtn, upBtn);
        row.append(title, actions);
        li.appendChild(row);
        playlistEl.appendChild(li);
    });
}

function setActiveFilter(name) {
    filtruImagine = name;
    normalBtn.classList.toggle("active", name === "normal");
    grayscaleBtn.classList.toggle("active", name === "grayscale");
    butonFiltru.textContent = name === "grayscale" ? "Filtru: Grayscale" : "Filtru: Normal";
    meniuFiltru.classList.remove("open");
    butonFiltru.setAttribute("aria-expanded", "false");
}

butonFiltru.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = meniuFiltru.classList.toggle("open");
    butonFiltru.setAttribute("aria-expanded", String(isOpen));
});

document.addEventListener("click", (e) => {
    if (!meniuFiltru.contains(e.target) && e.target !== butonFiltru) {
        meniuFiltru.classList.remove("open");
        butonFiltru.setAttribute("aria-expanded", "false");
    }
});

normalBtn.addEventListener("click", () => setActiveFilter("normal"));
grayscaleBtn.addEventListener("click", () => setActiveFilter("grayscale"));

playButton.addEventListener("click", function () {
    if (!video.src) return;
    if (video.paused) {
        video.play();
    } else {
        video.pause();
    }
});

video.addEventListener("pause", function () {
    playButton.textContent = "Play";
    cancelAnimationFrame(AnimationFrameId);
});

video.addEventListener("play", function () {
    playButton.textContent = "Pause";
    cancelAnimationFrame(AnimationFrameId);
    updateCanvas();
});

video.addEventListener("loadedmetadata", function () {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
});

video.addEventListener("ended", function () {
    cancelAnimationFrame(AnimationFrameId);

    const nextIndex =
        PlayListIndex >= 0 && PlayListIndex + 1 < playlistItems.length
            ? PlayListIndex + 1
            : 0;

    loadVideoSource(playlistItems[nextIndex].src, nextIndex);
    video.play().catch(() => {});
});


function updateCanvas(){
    console.log("1");
    if (video.paused || video.ended) return;

    context.drawImage(video, 0, 0, canvas.width, canvas.height);


    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    switch(filtruImagine){
        case "normal":
            break;
        case "grayscale":
            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];     
                const g = data[i + 1]; 
                const b = data[i + 2]; 
        
                const average = Math.round((r + g + b) / 3); 
        
                data[i] = data[i + 1] = data[i + 2] = average; 
            }
    }

    context.putImageData(imageData, 0, 0);
    AnimationFrameId = requestAnimationFrame(function(){
        updateCanvas()}
    );
    
}

renderPlaylist();
setActiveFilter("normal");
if (playlistItems.length > 0) {
    loadVideoSource(playlistItems[0].src, 0);
}
