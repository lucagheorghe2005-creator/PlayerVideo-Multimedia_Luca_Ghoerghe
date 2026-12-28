"use strict";

const video = document.getElementById("video");
const playButton = document.getElementById("playButton");
const canvas = document.getElementById("canvas");
const context = canvas.getContext("2d", { willReadFrequently: true });
const playlistEl = document.getElementById("playlist");
const normalBtn = document.getElementById("Normal");
const grayscaleBtn = document.getElementById("Grayscale");

let effect = "normal";
let requestId = null;
let currentObjectURL = null;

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
    cancelAnimationFrame(requestId);

    if (currentObjectURL) {
        URL.revokeObjectURL(currentObjectURL);
        currentObjectURL = null;
    }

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
    effect = "grayscale";
})


Normal.addEventListener("click",function(){
    effect = "normal";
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
    cancelAnimationFrame(requestId);
});

video.addEventListener("play", function() {
    playButton.textContent = "Pause";
    updateCanvas();
});

video.addEventListener("loadedmetadata",function(){
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
})


function updateCanvas(){
    console.log("1");
    if (video.paused || video.ended) return;

    context.drawImage(video, 0, 0, canvas.width, canvas.height);


    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    switch(effect){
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
    requestId = requestAnimationFrame(function(){
        updateCanvas()}
    );
    
}

        renderPlaylist();
if (playlistItems.length > 0) {
    loadVideoSource(playlistItems[0].src, 0);
}
