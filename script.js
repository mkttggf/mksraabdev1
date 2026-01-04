const fileInput = document.getElementById('fileInput');
const uploadArea = document.getElementById('uploadArea');
const editorSection = document.getElementById('editorSection');
const previewCanvas = document.getElementById('previewCanvas');
const widthInput = document.getElementById('widthInput');
const heightInput = document.getElementById('heightInput');
const qualitySlider = document.getElementById('qualitySlider');
const qualityValue = document.getElementById('qualityValue');
const formatSelect = document.getElementById('formatSelect');
const sizeDisplay = document.getElementById('sizeDisplay');
const downloadBtn = document.getElementById('downloadBtn');
const resetBtn = document.getElementById('resetBtn');
const newImageBtn = document.getElementById('newImageBtn');
const lockAspect = document.getElementById('lockAspect');
const originalInfo = document.getElementById('originalInfo');
const newInfo = document.getElementById('newInfo');
const presetSelect = document.getElementById('presetSelect');

let originalImage = null;
let aspectRatio = 1;
let isLocked = true;
let currentImageData = null;

// Upload area events
uploadArea.addEventListener('click', () => fileInput.click());
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});
uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});
uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
});

function handleFile(file) {
    if (!file.type.startsWith('image/')) {
        alert('الرجاء اختيار ملف صورة');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            originalImage = img;
            aspectRatio = img.width / img.height;
            
            previewCanvas.width = img.width;
            previewCanvas.height = img.height;
            
            const ctx = previewCanvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            
            widthInput.value = img.width;
            heightInput.value = img.height;
            
            originalInfo.textContent = `الأصلي: ${img.width} × ${img.height} بكسل`;
            updateInfo();
            updateFileSize();
            
            uploadArea.style.display = 'none';
            editorSection.style.display = 'grid';
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// Lock aspect ratio
lockAspect.addEventListener('click', () => {
    isLocked = !isLocked;
    lockAspect.classList.toggle('locked', isLocked);
    lockAspect.textContent = isLocked ? '🔒' : '🔓';
});

// Width input
widthInput.addEventListener('input', () => {
    if (isLocked && widthInput.value) {
        heightInput.value = Math.round(widthInput.value / aspectRatio);
    }
    updatePreview();
});

// Height input
heightInput.addEventListener('input', () => {
    if (isLocked && heightInput.value) {
        widthInput.value = Math.round(heightInput.value * aspectRatio);
    }
    updatePreview();
});

// Quality slider
qualitySlider.addEventListener('input', (e) => {
    qualityValue.textContent = e.target.value;
    updatePreview();
});

// Format select
formatSelect.addEventListener('change', updatePreview);

// Preset select
presetSelect.addEventListener('change', () => {
    const preset = presetSelect.value;
    if (preset === 'custom') return;
    
    const presets = {
        '4k': { width: 3840, height: 2160 },
        '2k': { width: 2560, height: 1440 },
        '1080p': { width: 1920, height: 1080 },
        '720p': { width: 1280, height: 720 },
        '480p': { width: 854, height: 480 }
    };
    
    if (presets[preset]) {
        const wasLocked = isLocked;
        isLocked = false; // Temporarily unlock to set both dimensions
        
        widthInput.value = presets[preset].width;
        heightInput.value = presets[preset].height;
        
        isLocked = wasLocked; // Restore lock state
        updatePreview();
        
        // Reset to custom after applying
        setTimeout(() => {
            presetSelect.value = 'custom';
        }, 100);
    }
});

function updatePreview() {
    if (!originalImage) return;
    
    const width = parseInt(widthInput.value) || originalImage.width;
    const height = parseInt(heightInput.value) || originalImage.height;
    
    previewCanvas.width = width;
    previewCanvas.height = height;
    
    const ctx = previewCanvas.getContext('2d');
    ctx.drawImage(originalImage, 0, 0, width, height);
    
    updateInfo();
    updateFileSize();
}

function updateInfo() {
    const width = parseInt(widthInput.value) || originalImage.width;
    const height = parseInt(heightInput.value) || originalImage.height;
    newInfo.textContent = `الجديد: ${width} × ${height} بكسل`;
}

function updateFileSize() {
    const quality = qualitySlider.value / 100;
    const format = formatSelect.value;
    
    previewCanvas.toBlob((blob) => {
        if (blob) {
            const sizeInKB = (blob.size / 1024).toFixed(2);
            const sizeInMB = (blob.size / (1024 * 1024)).toFixed(2);
            
            if (blob.size < 1024 * 1024) {
                sizeDisplay.textContent = `${sizeInKB} KB`;
            } else {
                sizeDisplay.textContent = `${sizeInMB} MB`;
            }
            
            currentImageData = blob;
        }
    }, `image/${format}`, quality);
}

// Download button
downloadBtn.addEventListener('click', () => {
    if (!currentImageData) {
        updatePreview();
        setTimeout(() => {
            downloadImage();
        }, 100);
        return;
    }
    downloadImage();
});

function downloadImage() {
    const quality = qualitySlider.value / 100;
    const format = formatSelect.value;
    const width = parseInt(widthInput.value) || originalImage.width;
    const height = parseInt(heightInput.value) || originalImage.height;
    
    previewCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `image_${width}x${height}.${format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, `image/${format}`, quality);
}

// Reset button
resetBtn.addEventListener('click', () => {
    if (originalImage) {
        widthInput.value = originalImage.width;
        heightInput.value = originalImage.height;
        qualitySlider.value = 85;
        qualityValue.textContent = '85';
        formatSelect.value = 'jpeg';
        updatePreview();
    }
});

// New image button
newImageBtn.addEventListener('click', () => {
    uploadArea.style.display = 'block';
    editorSection.style.display = 'none';
    fileInput.value = '';
    originalImage = null;
    currentImageData = null;
});

// Initial update
qualitySlider.addEventListener('input', updateFileSize);
widthInput.addEventListener('input', updateFileSize);
heightInput.addEventListener('input', updateFileSize);
formatSelect.addEventListener('change', updateFileSize);

