const canvas = document.getElementById('art-canvas');
const ctx = canvas.getContext('2d');

const artModeSelect = document.getElementById('art-mode');
const speedSlider = document.getElementById('param-speed');
const complexitySlider = document.getElementById('param-complexity');
const hueSlider = document.getElementById('param-hue');
const vectorCountBadge = document.getElementById('vector-count');
const btnReset = document.getElementById('btn-reset');
const btnExport = document.getElementById('btn-export');

let globalTimeCounter = 0;
let interactMouseX = 0;
let interactMouseY = 0;
let particlePoolArray = [];

window.addEventListener('mousemove', (e) => {
    interactMouseX = e.clientX;
    interactMouseY = e.clientY;
});

function resizeArtCanvasContext() {
    canvas.width = window.innerWidth * window.devicePixelRatio;
    canvas.height = window.innerHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
}
window.addEventListener('resize', resizeArtCanvasContext);
resizeArtCanvasContext(); 

class ArtParticleNode {
    constructor() {
        this.resetNodeCoordinates();
    }
    resetNodeCoordinates() {
        this.coordX = Math.random() * window.innerWidth;
        this.coordY = Math.random() * window.innerHeight;
        this.velocityVectorX = (Math.random() - 0.5) * 2;
        this.velocityVectorY = (Math.random() - 0.5) * 2;
        this.maxLifespan = 100 + Math.random() * 150;
        this.currentAge = 0;
        this.nodeRadius = 1 + Math.random() * 2;
    }
    updateVectorTrajectory(speedMod) {
        const distanceDeltaX = interactMouseX - this.coordX;
        const distanceDeltaY = interactMouseY - this.coordY;
        const absoluteDistance = Math.sqrt(distanceDeltaX * distanceDeltaX + distanceDeltaY * distanceDeltaY) || 1;
        
        this.velocityVectorX += (distanceDeltaX / absoluteDistance) * 0.15 * speedMod;
        this.velocityVectorY += (distanceDeltaY / absoluteDistance) * 0.15 * speedMod;
        
        this.coordX += this.velocityVectorX * speedMod;
        this.coordY += this.velocityVectorY * speedMod;
        this.currentAge++;
        
        if (this.currentAge >= this.maxLifespan) {
            this.resetNodeCoordinates();
        }
    }
}
function populateParticleMatrixPool(quantity) {
    particlePoolArray = [];
    for (let i = 0; i < quantity; i++) {
        particlePoolArray.push(new ArtParticleNode());
    }
    vectorCountBadge.innerText = quantity;
}
populateParticleMatrixPool(350); 

function renderGenerativeArtPipeline() {
    const selectedMode = artModeSelect.value;
    const computeSpeedModifier = parseFloat(speedSlider.value);
    const complexFactorVal = parseInt(complexitySlider.value);
    const baseHueDegree = parseInt(hueSlider.value);

    globalTimeCounter += 0.01 * computeSpeedModifier;

    if (selectedMode === 'wave') {
        ctx.fillStyle = 'rgba(5, 7, 10, 0.06)';
        ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

        const gridStrideStep = 25;
        let drawnNodeCounter = 0;

        for (let x = 30; x < window.innerWidth - 30; x += gridStrideStep) {
            drawnNodeCounter++;
            
            const verticalWaveOffset = Math.sin(x * 0.005 + globalTimeCounter) * 120 + 
                                     Math.cos(x * 0.02 - globalTimeCounter * 0.5) * 40;
            
            const interactiveModifier = (interactMouseY / window.innerHeight) * 80;
            const targetYCoordinate = (window.innerHeight / 2) + verticalWaveOffset + interactiveModifier;
            
            const segmentDynamicHue = (baseHueDegree + (x * 0.15)) % 360;
            ctx.strokeStyle = `hsla(${segmentDynamicHue}, 85%, 60%, 0.45)`;
            ctx.lineWidth = 1.5;

            ctx.beginPath();
            ctx.moveTo(x, targetYCoordinate - complexFactorVal * 2);
            ctx.lineTo(x + Math.sin(globalTimeCounter) * 10, targetYCoordinate + complexFactorVal * 2);
            ctx.stroke();
        }
        vectorCountBadge.innerText = drawnNodeCounter;

    } else if (selectedMode === 'particle') {
        ctx.fillStyle = 'rgba(5, 7, 10, 0.12)';
        ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

        for (let i = 0; i < particlePoolArray.length; i++) {
            const particle = particlePoolArray[i];
            particle.updateVectorTrajectory(computeSpeedModifier);

            const ageLifePercentage = (1 - (particle.currentAge / particle.maxLifespan));
            const nodeDynamicHue = (baseHueDegree + (particle.velocityVectorX * 25)) % 360;

            ctx.fillStyle = `hsla(${nodeDynamicHue}, 90%, 65%, ${ageLifePercentage * 0.8})`;
            ctx.beginPath();
            ctx.arc(particle.coordX, particle.coordY, particle.nodeRadius * (complexFactorVal / 8), 0, Math.PI * 2);
            ctx.fill();

            if (i < particlePoolArray.length - 1) {
                const companionParticle = particlePoolArray[i + 1];
                const proximityDistanceX = particle.coordX - companionParticle.coordX;
                const proximityDistanceY = particle.coordY - companionParticle.coordY;
                const totalProximity = Math.sqrt(proximityDistanceX * proximityDistanceX + proximityDistanceY * proximityDistanceY);

                if (totalProximity < 75) {
                    ctx.strokeStyle = `hsla(${nodeDynamicHue}, 80%, 50%, ${(1 - totalProximity / 75) * 0.15})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(particle.coordX, particle.coordY);
                    ctx.lineTo(companionParticle.coordX, companionParticle.coordY);
                    ctx.stroke();
                }
            }
        }
    }

    requestAnimationFrame(renderGenerativeArtPipeline);
}
artModeSelect.addEventListener('change', (e) => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (e.target.value === 'particle') {
        populateParticleMatrixPool(350);
    }
});

btnReset.addEventListener('click', () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (artModeSelect.value === 'particle') {
        particlePoolArray.forEach(p => p.resetNodeCoordinates());
    }
});
btnExport.addEventListener('click', () => {
    const dynamicImageURL = canvas.toDataURL('image/png');
    
    const virtualDownloadAnchor = document.createElement('a');
    virtualDownloadAnchor.href = dynamicImageURL;
    virtualDownloadAnchor.download = `BHT_AlgorithmicArt_${Date.now()}.png`;
    document.body.appendChild(virtualDownloadAnchor);
    virtualDownloadAnchor.click();
    document.body.removeChild(virtualDownloadAnchor);
});

window.onload = () => {
    renderGenerativeArtPipeline();
};