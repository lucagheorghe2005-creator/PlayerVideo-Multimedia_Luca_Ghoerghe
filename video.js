"use strict";

const video = document.getElementById("video");
const playButton = document.getElementById("playButton");
const canvas = document.getElementById("canvas");
const context = canvas.getContext("2d", { willReadFrequently: true });
const playlistEl = document.getElementById("playlist");
const normalBtn = document.getElementById("Normal");
const grayscaleBtn = document.getElementById("Grayscale");
const pixelateBtn = document.getElementById("Pixelate");
const thresholdBtn = document.getElementById("Threshold");
const mirrorBtn = document.getElementById("Mirror");
const butonFiltru = document.getElementById("filtruDropdownButon");
const meniuFiltru = document.getElementById("filtruDropdownMeniu");

const videoInput = document.getElementById("videoInput");
const dropZone = document.getElementById("dropZone");

let filtruImagine = "normal";
let AnimationFrameId = null;
let PlayListIndex = -1;

let isOverlayVisible = true;
let overlayHideTimeout = null;
let isScrubbing = false;
let isAdjustingVolume = false;

const overlayHitboxes = {
    prev: null,
    play: null,
    next: null,
    progress: null,
    volume: null
};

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

        row.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            e.stopPropagation();
            openDeleteModal(index);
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
    pixelateBtn.classList.toggle("active", name === "pixelate");
    thresholdBtn.classList.toggle("active", name === "threshold");
    mirrorBtn.classList.toggle("active", name === "mirror");

    const labels = {
        normal: "Filtru: Normal",
        grayscale: "Filtru: Grayscale",
        pixelate: "Filtru: Pixelate",
        threshold: "Filtru: Threshold",
        mirror: "Filtru: Mirror"
    };
    butonFiltru.textContent = labels[name] || "Filtru";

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
pixelateBtn.addEventListener("click", () => setActiveFilter("pixelate"));
thresholdBtn.addEventListener("click", () => setActiveFilter("threshold"));
mirrorBtn.addEventListener("click", () => setActiveFilter("mirror"));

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

let lastHover = { x: -1, y: -1 };

function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };

    return {
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height)
    };
}

function pointInRect(x, y, rect) {
    if (!rect) return false;
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function showOverlayTemporarily() {
    isOverlayVisible = true;
    clearTimeout(overlayHideTimeout);
    if (!video.paused && !video.ended) {
        overlayHideTimeout = setTimeout(() => {
            if (!isScrubbing && !isAdjustingVolume) {
                isOverlayVisible = false;
            }
        }, 2500);
    }
}

function playPreviousVideo() {
    if (playlistItems.length === 0) return;
    const prevIndex = PlayListIndex > 0 ? PlayListIndex - 1 : playlistItems.length - 1;
    loadVideoSource(playlistItems[prevIndex].src, prevIndex);
    video.play().catch(() => {});
}

function playNextVideo() {
    if (playlistItems.length === 0) return;
    const nextIndex =
        PlayListIndex >= 0 && PlayListIndex + 1 < playlistItems.length
            ? PlayListIndex + 1
            : 0;
    loadVideoSource(playlistItems[nextIndex].src, nextIndex);
    video.play().catch(() => {});
}

function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
}

function drawCanvasOverlay(width, height, hoverX, hoverY) {
    if (!isOverlayVisible && !video.paused && !video.ended) {
        overlayHitboxes.prev = null;
        overlayHitboxes.play = null;
        overlayHitboxes.next = null;
        overlayHitboxes.progress = null;
        overlayHitboxes.volume = null;
        return;
    }

    const barHeight = Math.max(64, Math.round(height * 0.16));
    const padX = Math.max(16, Math.round(width * 0.03));
    const barY = height - barHeight;

    const grad = context.createLinearGradient(0, barY - 30, 0, height);
    grad.addColorStop(0, "rgba(19, 42, 19, 0)");
    grad.addColorStop(0.35, "rgba(19, 42, 19, 0.72)");
    grad.addColorStop(1, "rgba(19, 42, 19, 0.92)");
    context.fillStyle = grad;
    context.fillRect(0, barY - 30, width, barHeight + 30);

    const progH = Math.max(6, Math.round(barHeight * 0.11));
    const progX = padX;
    const progY = barY + Math.round(barHeight * 0.16);
    const progW = width - padX * 2;
    overlayHitboxes.progress = { x: progX, y: progY - 8, w: progW, h: progH + 16 };

    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 1;
    const progressRatio = Math.min(1, Math.max(0, video.currentTime / duration));

    context.fillStyle = "rgba(239, 229, 208, 0.3)";
    drawRoundedRect(context, progX, progY, progW, progH, progH / 2);
    context.fill();

    context.fillStyle = "rgba(144, 169, 85, 0.95)";
    drawRoundedRect(context, progX, progY, progW * progressRatio, progH, progH / 2);
    context.fill();

    const btnSize = Math.max(30, Math.round(barHeight * 0.45));
    const btnY = progY + progH + Math.round(barHeight * 0.14);
    const gap = Math.max(10, Math.round(width * 0.015));

    const prevRect = { x: padX, y: btnY, w: btnSize * 1.4, h: btnSize };
    const playRect = { x: prevRect.x + prevRect.w + gap, y: btnY, w: btnSize * 1.4, h: btnSize };
    const nextRect = { x: playRect.x + playRect.w + gap, y: btnY, w: btnSize * 1.4, h: btnSize };

    overlayHitboxes.prev = prevRect;
    overlayHitboxes.play = playRect;
    overlayHitboxes.next = nextRect;

    const buttons = [
        { rect: prevRect, label: "⏮" },
        { rect: playRect, label: video.paused ? "▶" : "⏸" },
        { rect: nextRect, label: "⏭" }
    ];

    context.font = `bold ${Math.max(14, Math.round(btnSize * 0.48))}px sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";

    for (const b of buttons) {
        const isHover = pointInRect(hoverX, hoverY, b.rect);
        context.fillStyle = isHover ? "rgba(144, 169, 85, 0.55)" : "rgba(49, 87, 44, 0.75)";
        context.strokeStyle = "rgba(239, 229, 208, 0.85)";
        context.lineWidth = 1.5;

        drawRoundedRect(context, b.rect.x, b.rect.y, b.rect.w, b.rect.h, 6);
        context.fill();
        context.stroke();

        context.fillStyle = "#efe5d0";
        context.fillText(b.label, b.rect.x + b.rect.w / 2, b.rect.y + b.rect.h / 2 + 1);
    }

    const volW = Math.min(180, Math.max(90, Math.round(width * 0.16)));
    const volH = Math.max(8, Math.round(barHeight * 0.13));
    const volX = width - padX - volW;
    const volY = btnY + Math.round((btnSize - volH) / 2);
    overlayHitboxes.volume = { x: volX, y: volY - 10, w: volW, h: volH + 20 };

    context.textAlign = "right";
    context.textBaseline = "middle";
    context.font = `bold ${Math.max(12, Math.round(btnSize * 0.36))}px sans-serif`;
    context.fillStyle = "#efe5d0";
    context.fillText(`Vol ${Math.round(video.volume * 100)}%`, volX - 10, btnY + btnSize / 2);

    context.fillStyle = "rgba(239, 229, 208, 0.3)";
    drawRoundedRect(context, volX, volY, volW, volH, volH / 2);
    context.fill();

    context.fillStyle = "rgba(239, 229, 208, 0.92)";
    drawRoundedRect(context, volX, volY, volW * video.volume, volH, volH / 2);
    context.fill();
}

function applySeekFromX(x) {
    const r = overlayHitboxes.progress;
    if (!r || !Number.isFinite(video.duration) || video.duration <= 0) return;
    video.currentTime = Math.min(1, Math.max(0, (x - r.x) / r.w)) * video.duration;
}

function applyVolumeFromX(x) {
    const r = overlayHitboxes.volume;
    if (!r) return;
    video.volume = Math.min(1, Math.max(0, (x - r.x) / r.w));
}

canvas.addEventListener("mousemove", (e) => {
    const pos = getCanvasCoords(e);
    lastHover = pos;
    showOverlayTemporarily();

    if (isScrubbing) applySeekFromX(pos.x);
    else if (isAdjustingVolume) applyVolumeFromX(pos.x);

    const overAny =
        pointInRect(pos.x, pos.y, overlayHitboxes.prev) ||
        pointInRect(pos.x, pos.y, overlayHitboxes.play) ||
        pointInRect(pos.x, pos.y, overlayHitboxes.next) ||
        pointInRect(pos.x, pos.y, overlayHitboxes.progress) ||
        pointInRect(pos.x, pos.y, overlayHitboxes.volume);

    canvas.style.cursor = overAny ? "pointer" : "default";
});

canvas.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    const pos = getCanvasCoords(e);
    showOverlayTemporarily();

    if (pointInRect(pos.x, pos.y, overlayHitboxes.progress)) {
        isScrubbing = true;
        applySeekFromX(pos.x);
        return;
    }
    if (pointInRect(pos.x, pos.y, overlayHitboxes.volume)) {
        isAdjustingVolume = true;
        applyVolumeFromX(pos.x);
        return;
    }
    if (pointInRect(pos.x, pos.y, overlayHitboxes.prev)) playPreviousVideo();
    else if (pointInRect(pos.x, pos.y, overlayHitboxes.play)) {
        if (!video.src) return;
        video.paused ? video.play() : video.pause();
    } else if (pointInRect(pos.x, pos.y, overlayHitboxes.next)) playNextVideo();
});

window.addEventListener("mouseup", () => {
    isScrubbing = false;
    isAdjustingVolume = false;
});

canvas.addEventListener("mouseleave", () => {
    lastHover = { x: -1, y: -1 };
    canvas.style.cursor = "default";
});

function updateCanvas(){
    const width = canvas.width;
    const height = canvas.height;
    console.log("1");
    if (video.paused || video.ended) return;

    context.drawImage(video, 0, 0, width, height);


    const imageData = context.getImageData(0, 0, width, height);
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
            context.putImageData(imageData, 0, 0);
            break;

    case "threshold": {
        const threshold = 128;
        for (let i = 0; i < data.length; i += 4) {
            const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            const val = lum >= threshold ? 255 : 0;
            data[i] = data[i + 1] = data[i + 2] = val;
        }
        context.putImageData(imageData, 0, 0);
        break;
    }

    case "pixelate": {
        const blockSize = 10;
        for (let y = 0; y < height; y += blockSize) {
            for (let x = 0; x < width; x += blockSize) {
                let r = 0, g = 0, b = 0, count = 0;

                for (let by = 0; by < blockSize && y + by < height; by++) {
                    for (let bx = 0; bx < blockSize && x + bx < width; bx++) {
                        const idx = ((y + by) * width + (x + bx)) * 4;
                        r += data[idx];
                        g += data[idx + 1];
                        b += data[idx + 2];
                        count++;
                    }
                }

                const avgR = Math.round(r / count);
                const avgG = Math.round(g / count);
                const avgB = Math.round(b / count);

                for (let by = 0; by < blockSize && y + by < height; by++) {
                    for (let bx = 0; bx < blockSize && x + bx < width; bx++) {
                        const idx = ((y + by) * width + (x + bx)) * 4;
                        data[idx] = avgR;
                        data[idx + 1] = avgG;
                        data[idx + 2] = avgB;
                    }
                }
            }
        }
        context.putImageData(imageData, 0, 0);
        break;
    }

        case "mirror": {
            for (let y = 0; y < height; y++) {
                for (let x = 0; x < Math.floor(width / 2); x++) {
                    const left = (y * width + x) * 4;
                    const right = (y * width + (width - 1 - x)) * 4;

                    for (let c = 0; c < 4; c++) {
                        const tmp = data[left + c];
                        data[left + c] = data[right + c];
                        data[right + c] = tmp;
                    }
                }   
            }
        context.putImageData(imageData, 0, 0);
        break;
        }
    }
    drawCanvasOverlay(width, height, lastHover.x, lastHover.y);
    AnimationFrameId = requestAnimationFrame(updateCanvas);

    
}

renderPlaylist();
setActiveFilter("normal");
if (playlistItems.length > 0) {
    loadVideoSource(playlistItems[0].src, 0);
}

function removePlaylistItem(index) {
    if (index < 0 || index >= playlistItems.length) return;

    const removed = playlistItems[index];
    if (removed?.isObjectURL) {
        URL.revokeObjectURL(removed.src);
    }

    const wasPlayingCurrent = index === PlayListIndex;
    playlistItems.splice(index, 1);

    if (playlistItems.length === 0) {
        PlayListIndex = -1;
        video.pause();
        cancelAnimationFrame(AnimationFrameId);
        video.removeAttribute("src");
        video.load();
        context.clearRect(0, 0, canvas.width, canvas.height);
        playButton.textContent = "Play";
        renderPlaylist();
        return;
    }

    if (index < PlayListIndex) {
        PlayListIndex--;
    } else if (wasPlayingCurrent) {
        const nextIndex = Math.min(index, playlistItems.length - 1);
        loadVideoSource(playlistItems[nextIndex].src, nextIndex);
        video.play().catch(() => {});
    }

    renderPlaylist();
}

const deleteModal = document.getElementById("deleteModal");
const deleteModalText = document.getElementById("deleteModalText");
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");

let pendingDeleteIndex = null;

function openDeleteModal(index) {
    const item = playlistItems[index];
    if (!item) return;

    pendingDeleteIndex = index;
    deleteModalText.textContent = `Vrei sa stergi acest videoclip? (${item.title})`;
    deleteModal.showModal();
}

confirmDeleteBtn.addEventListener("click", () => {
    if (pendingDeleteIndex !== null) {
        removePlaylistItem(pendingDeleteIndex);
        pendingDeleteIndex = null;
    }
    deleteModal.close();
});

cancelDeleteBtn.addEventListener("click", () => {
    pendingDeleteIndex = null;
    deleteModal.close();
});

deleteModal.addEventListener("cancel", () => {
    pendingDeleteIndex = null;
});

function addVideoFiles(fileList) {
    const files = Array.from(fileList || []).filter(file =>
        file.type.startsWith("video/")
    );
    if (files.length === 0) return;

    const wasEmpty = playlistItems.length === 0;

    files.forEach(file => {
        const url = URL.createObjectURL(file);
        const cleanTitle = file.name.replace(/\.[^/.]+$/, "");
        playlistItems.push({
            title: cleanTitle,
            src: url,
            isObjectURL: true
        });
    });

    renderPlaylist();

    if (wasEmpty) {
        loadVideoSource(playlistItems[0].src, 0);
    }
}

videoInput.addEventListener("change", (e) => {
    addVideoFiles(e.target.files);
    e.target.value = ""; // permite reselectarea aceluiași fișier
});

["dragenter", "dragover"].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.classList.add("drag-over");
    });
});

["dragleave", "drop"].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.classList.remove("drag-over");
    });
});

dropZone.addEventListener("drop", (e) => {
    addVideoFiles(e.dataTransfer?.files);
});