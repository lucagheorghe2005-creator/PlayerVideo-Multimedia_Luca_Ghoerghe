"use strict";

const video = document.getElementById("video");
const playButton = document.getElementById("playButton");
const canvas = document.getElementById("canvas");
const context = canvas.getContext("2d");
let effect ="normal";
const videoInput = document.getElementById("videoInput");

let requestId;


const Normal = document.getElementById("Normal")


videoInput.addEventListener("change", function() {
    const file = this.files[0];

    if (!file) return;

    video.pause();
    cancelAnimationFrame(requestId);


    let videoURL = URL.createObjectURL(file);
    video.src = videoURL;
    video.load();

    playButton.textContent = "Play";
});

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

    context.drawImage(video,0,0);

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