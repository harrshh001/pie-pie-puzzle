// Game State
const totalPieces = 6;
const targetNumerator = 2;
let currentShaded = 0;

// Audio setup (using Web Audio API for synthesized sounds)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    if (type === 'pop') { 
        // Add/Remove sound
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(400, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'success') { 
        // Win sound
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
        oscillator.frequency.setValueAtTime(554, audioCtx.currentTime + 0.1);
        oscillator.frequency.setValueAtTime(659, audioCtx.currentTime + 0.2);
        gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.5);
    }
}

// Geometry logic for SVG pie slices
function getCoordinatesForPercent(percent) {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
}

function renderCircle() {
    const svg = document.getElementById('fraction-circle');
    svg.innerHTML = ''; // clear existing slices

    let cumulativePercent = 0;
    const slicePercent = 1 / totalPieces;

    for (let i = 0; i < totalPieces; i++) {
        const [startX, startY] = getCoordinatesForPercent(cumulativePercent);
        cumulativePercent += slicePercent;
        const [endX, endY] = getCoordinatesForPercent(cumulativePercent);

        const largeArcFlag = slicePercent > 0.5 ? 1 : 0;

        // Scale coordinates to fit inside SVG (Radius 100, Center 110,110)
        const pathData = [
            `M 110 110`, 
            `L ${startX * 100 + 110} ${startY * 100 + 110}`, 
            `A 100 100 0 ${largeArcFlag} 1 ${endX * 100 + 110} ${endY * 100 + 110}`, 
            `Z` 
        ].join(' ');

        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', pathData);
        
        // Apply color based on state
        if (i < currentShaded) {
            path.setAttribute('class', 'shaded');
        } else {
            path.setAttribute('class', 'unshaded');
        }

        svg.appendChild(path);
    }
    
    checkWinCondition();
    updateButtons();
}

function addPiece() {
    if (currentShaded < totalPieces) {
        currentShaded++;
        playSound('pop');
        renderCircle();
    }
}

function removePiece() {
    if (currentShaded > 0) {
        currentShaded--;
        playSound('pop');
        renderCircle();
    }
}

function updateButtons() {
    document.getElementById('btn-add').disabled = (currentShaded === totalPieces);
    document.getElementById('btn-remove').disabled = (currentShaded === 0);
}

function checkWinCondition() {
    const feedbackMessage = document.getElementById('feedback');
    if (currentShaded === targetNumerator) {
        feedbackMessage.innerText = "🎉 Correct! Great job!";
        feedbackMessage.style.color = "#4CAF50";
        playSound('success');
    } else {
        feedbackMessage.innerText = "";
    }
}

// Initial render when the script loads
renderCircle();