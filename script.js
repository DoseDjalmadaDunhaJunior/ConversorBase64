(function() {
    'use strict';

    // Cache DOM elements for better performance
    const dom = {
        uploadArea: document.getElementById('uploadArea'),
        fileInput: document.getElementById('fileInput'),
        previewContainer: document.getElementById('previewContainer'),
        previewImage: document.getElementById('previewImage'),
        imageInfo: document.getElementById('imageInfo'),
        outputSection: document.getElementById('outputSection'),
        base64Output: document.getElementById('base64Output'),
        outputStats: document.getElementById('outputStats'),
        removeBtn: document.getElementById('removeBtn'),
        copyBtn: document.getElementById('copyBtn'),
        downloadBtn: document.getElementById('downloadBtn'),
        toast: document.getElementById('toast'),
        toastMessage: document.querySelector('.toast-message')
    };

    // Application state
    let currentFile = null;
    let currentBase64 = '';
    let toastTimeout = null;

    // Attach event listeners
    function initialize() {
        dom.uploadArea.addEventListener('click', () => dom.fileInput.click());
        dom.fileInput.addEventListener('change', handleFileSelect);
        dom.removeBtn.addEventListener('click', resetApp);
        dom.copyBtn.addEventListener('click', copyToClipboard);
        dom.downloadBtn.addEventListener('click', downloadBase64);

        setupDragAndDrop();
        preventGlobalDragDrop();
    }

    function setupDragAndDrop() {
        dom.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            dom.uploadArea.classList.add('drag-over');
        });

        dom.uploadArea.addEventListener('dragleave', () => {
            dom.uploadArea.classList.remove('drag-over');
        });

        dom.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            dom.uploadArea.classList.remove('drag-over');
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) {
                handleFile(file);
            }
        });
    }

    function preventGlobalDragDrop() {
        document.addEventListener('dragover', (e) => e.preventDefault());
        document.addEventListener('drop', (e) => e.preventDefault());
    }

    // Core functions
    function handleFileSelect(e) {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            handleFile(file);
        }
    }

    function handleFile(file) {
        currentFile = file;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            currentBase64 = e.target.result;
            dom.previewImage.src = currentBase64;

            updateUI(true);
            updateImageInfo(file);
            updateBase64Output(currentBase64);

            const img = new Image();
            img.onload = () => updateImageDimensions(img.width, img.height);
            img.src = currentBase64;
        };
        reader.readAsDataURL(file);
    }

    function updateUI(isFileLoaded) {
        dom.uploadArea.style.display = isFileLoaded ? 'none' : 'block';
        dom.previewContainer.style.display = isFileLoaded ? 'block' : 'none';
        dom.outputSection.style.display = isFileLoaded ? 'block' : 'none';
    }

    function updateImageInfo(file) {
        const sizeKB = (file.size / 1024).toFixed(2);
        const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
        const sizeDisplay = file.size < 1024 * 1024 ? `${sizeKB} KB` : `${sizeMB} MB`;

        dom.imageInfo.innerHTML = `
            <div><strong>📄 Nome:</strong> ${file.name}</div>
            <div><strong>📦 Tamanho:</strong> ${sizeDisplay}</div>
            <div><strong>🎨 Tipo:</strong> ${file.type || 'Desconhecido'}</div>
            <div id="imageDimensions"><strong>📐 Dimensões:</strong> Carregando...</div>
        `;
    }

    function updateImageDimensions(width, height) {
        const dimensionsElement = document.getElementById('imageDimensions');
        if (dimensionsElement) {
            dimensionsElement.innerHTML = `<strong>📐 Dimensões:</strong> ${width} × ${height} px`;
        }
    }

    function updateBase64Output(base64String) {
        dom.base64Output.value = base64String;

        const charCount = base64String.length;
        const sizeKB = (charCount / 1024).toFixed(2);
        const sizeMB = (charCount / (1024 * 1024)).toFixed(2);
        const sizeDisplay = charCount < 1024 * 1024 ? `${sizeKB} KB` : `${sizeMB} MB`;
        const lineCount = Math.ceil(charCount / 80);

        dom.outputStats.innerHTML = `
            <div><strong>📊 Caracteres:</strong> ${charCount.toLocaleString('pt-BR')}</div>
            <div><strong>💾 Tamanho:</strong> ${sizeDisplay}</div>
            <div><strong>📝 Linhas (~80):</strong> ${lineCount.toLocaleString('pt-BR')}</div>
        `;
    }

    function resetApp() {
        currentFile = null;
        currentBase64 = '';
        dom.fileInput.value = '';
        dom.previewImage.src = '';
        dom.base64Output.value = '';
        dom.imageInfo.innerHTML = '';
        dom.outputStats.innerHTML = '';
        updateUI(false);
    }

    function copyToClipboard() {
        if (!currentBase64) return;

        navigator.clipboard.writeText(currentBase64)
            .then(() => showToast('Código copiado com sucesso! ✓'))
            .catch(() => {
                // Fallback for older browsers
                dom.base64Output.select();
                document.execCommand('copy');
                showToast('Código copiado com sucesso! ✓');
            });
    }

    function downloadBase64() {
        if (!currentBase64 || !currentFile) return;

        const fileName = `${currentFile.name.split('.')[0]}_base64.txt`;
        const blob = new Blob([currentBase64], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();

        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 0);

        showToast('Arquivo baixado com sucesso! 💾');
    }

    function showToast(message) {
        if (toastTimeout) clearTimeout(toastTimeout);

        dom.toastMessage.textContent = message;
        dom.toast.classList.add('show');

        toastTimeout = setTimeout(() => {
            dom.toast.classList.remove('show');
        }, 3000);
    }

    // Initialize the application
    initialize();

})();
