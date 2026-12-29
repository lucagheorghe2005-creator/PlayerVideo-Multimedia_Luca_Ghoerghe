"use strict";

const video = document.getElementById("video");
const playButton = document.getElementById("playButton");
const canvas = document.getElementById("canvas");
const context = canvas.getContext("2d", { willReadFrequently: true });
const playlistEl = document.getElementById("playlist");
const normalBtn = document.getElementById("Normal");
const grayscaleBtn = document.getElementById("Grayscale");

let filtruImagine = "normal";
let AnimationFrameId = null;
let VideoURL = null;
let PlayListIndex = -1;

const playlistItems = [
    { title: "Video 1", src: "Media/video1.mp4" },
    { title: "Video 2", src: "Media/video2.mp4" },
    { title: "Video 3", src: "Media/video3.mp4" },
    { title: "Video 4", src: "Media/video4.mp4" }
];

function setActivePlaylistItem(index) {
    const items = playlistEl.querySelectorAll("button");
    items.forEach((btn, i) => {
        btn.classList.toggle("active", i === index);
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

function renderPlaylist() {
    playlistEl.innerHTML = "";

    playlistItems.forEach((item, index) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = item.title;

        btn.addEventListener("click", () => {
            loadVideoSource(item.src, index);
            video.play().catch(() => {});
        });

        li.appendChild(btn);
        playlistEl.appendChild(li);
    });
}


const Grayscale = document.getElementById("Grayscale")

Grayscale.addEventListener("click", function(){
    filtruImagine = "grayscale";
})


Normal.addEventListener("click",function(){
    filtruImagine = "normal";
})




playButton.addEventListener("click", function(){ 
    if (video.paused) {
        video.play();
        playButton.innerText = "Play";
    } else {
        video.pause();
        playButton.innerText = "Pause";

    }
});

video.addEventListener("pause", function() {
    playButton.textContent = "Play";
    cancelAnimationFrame(AnimationFrameId);
});

video.addEventListener("play", function() {
    playButton.textContent = "Pause";
    updateCanvas();
});

video.addEventListener("loadedmetadata",function(){
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
})

video.addEventListener("ended", function () {
    cancelAnimationFrame(AnimationFrameId);

    if (PlayListIndex >= 0 && PlayListIndex + 1 < playlistItems.length) {
        const nextIndex = PlayListIndex + 1;
        loadVideoSource(playlistItems[nextIndex].src, nextIndex);
        video.play().catch(() => {});
    } else {
        const nextIndex = 0;
        loadVideoSource(playlistItems[nextIndex].src, nextIndex);
        video.play().catch(() => {});
    }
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
if (playlistItems.length > 0) {
    loadVideoSource(playlistItems[0].src, 0);
}
