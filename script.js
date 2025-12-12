// Improved Spotify Clone JavaScript with better error handling and structure

// Global variables
let currentSong = new Audio();
let songs = [];
let currentSongIndex = 0;

// Utility function to format time (seconds to MM:SS format)
function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');

    return `${formattedMinutes}:${formattedSeconds}`;
}

// Extract song name from full path
function getSongNameFromPath(path) {
    return decodeURIComponent(path.split("/").pop());
}

// Improved function to fetch songs with better error handling
async function getSongs() {
    try {
        // More robust URL construction
        let a = await fetch("http://127.0.0.1:3000/spotify clone/Songs/");
        
        
        if (!a.ok) {
            throw new Error(`HTTP error! status: ${a.status}`);
        }
        
        let response = await a.text();
        console.log("Fetched songs response:", response);

        let div = document.createElement("div");
        div.innerHTML = response;

        let as = div.getElementsByTagName("a");
        let songs = [];

        for (let index = 0; index < as.length; index++) {
            const element = as[index];
            if (element.href.endsWith(".mp3")) {
                songs.push(new URL(element.getAttribute('href'), 'http://127.0.0.1:3000').href);
            }
        }

        console.log("Found songs:", songs);
        return songs;
    } catch (error) {
        console.error("Error fetching songs:", error);
        // Return sample songs for demo if fetch fails
        return [
            "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
            "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
        ];
    }
}

// Improved music player function with better state management
const playMusic = (track, pause = false) => {
    try {
        // Stop current song before loading new one
        if (currentSong.src) {
            currentSong.pause();
        }
        
        currentSong.src = track;
        
        if (!pause) {
            currentSong.play().catch(e => console.error("Error playing song:", e));
            updatePlayButton(true);
        }
        
        // Update UI with song info
        const songName = getSongNameFromPath(track);
        document.querySelector(".songinfo").innerHTML = songName;
        document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
        
        console.log("Now playing:", songName);
    } catch (error) {
        console.error("Error in playMusic:", error);
    }
}

// Update play button icon
function updatePlayButton(isPlaying) {
    const playButton = document.getElementById("play");
    if (isPlaying) {
        playButton.src = "img/pause.svg";
        playButton.alt = "Pause button";
    } else {
        playButton.src = "img/play.svg";
        playButton.alt = "Play button";
    }
}

// Create song list item HTML
function createSongListItem(song, index) {
    const songName = getSongNameFromPath(song);
    return `
        <li data-index="${index}">
            <img class="invert" src="img/music.svg" alt="Music icon">
            <div class="info">
                <div class="song-title">${songName}</div>
                <div class="artist">Unknown Artist</div>
            </div>
            <div class="playnow">
                <span>Play Now</span>
                <img class="invert" src="img/play.svg" alt="Play button">
            </div>
        </li>
    `;
}

// Initialize the application
async function main() {
    try {
        console.log("Initializing Spotify Clone...");
        
        // Get songs list
        songs = await getSongs();
        
        if (songs.length === 0) {
            console.warn("No songs found!");
            document.querySelector(".songList ul").innerHTML = 
                '<li style="text-align: center; padding: 20px;">No songs found</li>';
            return;
        }
        
        // Load first song (paused)
        playMusic(songs[0], true);

        // Populate song list
        let songUL = document.querySelector(".songList ul");
        songUL.innerHTML = songs.map((song, index) => createSongListItem(song, index)).join('');

        // Attach event listeners to song items
        const songItems = document.querySelectorAll(".songList li");
        songItems.forEach((item, index) => {
            item.addEventListener("click", () => {
                currentSongIndex = index;
                playMusic(songs[index]);
                
                // Update active song styling
                songItems.forEach(li => li.classList.remove('active'));
                item.classList.add('active');
            });
        });

        // Play/Pause button functionality
        const playButton = document.getElementById("play");
        playButton.addEventListener("click", () => {
            if (currentSong.paused) {
                currentSong.play().catch(e => console.error("Error playing:", e));
                updatePlayButton(true);
            } else {
                currentSong.pause();
                updatePlayButton(false);
            }
        });

        // Previous button functionality
        document.getElementById("previous").addEventListener("click", () => {
            currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
            playMusic(songs[currentSongIndex]);
        });

        // Next button functionality
        document.getElementById("next").addEventListener("click", () => {
            currentSongIndex = (currentSongIndex + 1) % songs.length;
            playMusic(songs[currentSongIndex]);
        });

        // Time update event
        currentSong.addEventListener("timeupdate", () => {
            if (currentSong.duration) {
                const currentTime = secondsToMinutesSeconds(currentSong.currentTime);
                const duration = secondsToMinutesSeconds(currentSong.duration);
                document.querySelector(".songtime").innerHTML = `${currentTime} / ${duration}`;
                
                // Update seekbar
                const progress = (currentSong.currentTime / currentSong.duration) * 100;
                document.querySelector(".circle").style.left = `${progress}%`;
            }
        });

        // Seekbar functionality
        document.querySelector(".seekbar").addEventListener("click", (e) => {
            if (currentSong.duration) {
                const rect = e.target.getBoundingClientRect();
                const percent = (e.offsetX / rect.width) * 100;
                const seekTime = (currentSong.duration * percent) / 100;
                
                currentSong.currentTime = seekTime;
                document.querySelector(".circle").style.left = `${percent}%`;
            }
        });

        // Song ended event - play next
        currentSong.addEventListener("ended", () => {
            currentSongIndex = (currentSongIndex + 1) % songs.length;
            playMusic(songs[currentSongIndex]);
        });

        // Hamburger menu functionality
        document.querySelector(".hamburger").addEventListener("click", () => {
            document.querySelector(".left").style.left = "0";
        });

        // Close menu functionality
        document.querySelector(".close").addEventListener("click", () => {
            document.querySelector(".left").style.left = "-100%";
        });

        // Close menu when clicking outside on mobile
        document.addEventListener("click", (e) => {
            const left = document.querySelector(".left");
            const hamburger = document.querySelector(".hamburger");
            
            if (window.innerWidth <= 1400 && 
                !left.contains(e.target) && 
                !hamburger.contains(e.target) &&
                left.style.left === "0px") {
                left.style.left = "-100%";
            }
        });

        // Keyboard shortcuts
        document.addEventListener("keydown", (e) => {
            switch(e.code) {
                case 'Space':
                    e.preventDefault();
                    document.getElementById("play").click();
                    break;
                case 'ArrowLeft':
                    document.getElementById("previous").click();
                    break;
                case 'ArrowRight':
                    document.getElementById("next").click();
                    break;
            }
        });

        console.log("Spotify Clone initialized successfully!");
        
    } catch (error) {
        console.error("Error initializing app:", error);
    }

    //Add an Event to Volume
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e =>{
        console.log("Setting to volume to:", e.target, e.target.value)
        currentSong.volume = parseInt(e.target.value)/100
        
    }))
}

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", main);