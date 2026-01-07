// Elementos do DOM
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const previewContainer = document.getElementById('previewContainer');
const previewImage = document.getElementById('previewImage');
const imageInfo = document.getElementById('imageInfo');
const outputSection = document.getElementById('outputSection');
const base64Output = document.getElementById('base64Output');
const outputStats = document.getElementById('outputStats');
const removeBtn = document.getElementById('removeBtn');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const toast = document.getElementById('toast');

// Estado da aplicação
let currentFile = null;
let currentBase64 = '';

// Event Listeners
uploadArea.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', handleFileSelect);
removeBtn.addEventListener('click', resetApp);
copyBtn.addEventListener('click', copyToClipboard);
downloadBtn.addEventListener('click', downloadBase64);

// Drag and Drop
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('image/')) {
        handleFile(files[0]);
    }
});

// Funções principais
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        handleFile(file);
    }
}

function handleFile(file) {
    currentFile = file;
    
    // Criar preview da imagem
    const reader = new FileReader();
    reader.onload = (e) => {
        currentBase64 = e.target.result;

        // ⚡ Bolt: Performance Optimization & Race Condition Fix
        // Attach the onload handler *before* setting the src to avoid a race condition
        // where the image loads before the listener is attached. This is also more
        // memory-efficient than creating a new Image object.
        previewImage.onload = () => {
            updateImageDimensions(previewImage.naturalWidth, previewImage.naturalHeight);
            // Clean up the event listener to prevent it from firing again unnecessarily.
            previewImage.onload = null;
        };

        // Set the src to trigger the image load and the onload handler above.
        previewImage.src = currentBase64;
        
        // Mostrar preview e esconder upload area
        uploadArea.style.display = 'none';
        previewContainer.style.display = 'block';
        outputSection.style.display = 'block';
        
        // Atualizar informações da imagem
        updateImageInfo(file);
        
        // Atualizar output base64
        updateBase64Output(currentBase64);
    };
    
    reader.readAsDataURL(file);
}

function updateImageInfo(file) {
    const sizeKB = (file.size / 1024).toFixed(2);
    const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    const sizeDisplay = file.size < 1024 * 1024 ? `${sizeKB} KB` : `${sizeMB} MB`;
    
    const fileType = file.type || 'Desconhecido';
    const fileName = file.name;
    
    imageInfo.innerHTML = `
        <div><strong>📄 Nome:</strong> ${fileName}</div>
        <div><strong>📦 Tamanho:</strong> ${sizeDisplay}</div>
        <div><strong>🎨 Tipo:</strong> ${fileType}</div>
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
    base64Output.value = base64String;
    
    // Atualizar estatísticas
    const base64Size = base64String.length;
    const base64SizeKB = (base64Size / 1024).toFixed(2);
    const base64SizeMB = (base64Size / (1024 * 1024)).toFixed(2);
    const sizeDisplay = base64Size < 1024 * 1024 ? `${base64SizeKB} KB` : `${base64SizeMB} MB`;
    
    // Calcular quantidade de linhas (aproximado, 80 caracteres por linha)
    const lines = Math.ceil(base64Size / 80);
    
    outputStats.innerHTML = `
        <div><strong>📊 Caracteres:</strong> ${base64Size.toLocaleString('pt-BR')}</div>
        <div><strong>💾 Tamanho:</strong> ${sizeDisplay}</div>
        <div><strong>📝 Linhas (~80 chars):</strong> ${lines.toLocaleString('pt-BR')}</div>
    `;
}

function resetApp() {
    // Resetar variáveis
    currentFile = null;
    currentBase64 = '';
    
    // Resetar UI
    uploadArea.style.display = 'block';
    previewContainer.style.display = 'none';
    outputSection.style.display = 'none';
    previewImage.src = '';
    base64Output.value = '';
    fileInput.value = '';
    imageInfo.innerHTML = '';
    outputStats.innerHTML = '';
}

function copyToClipboard() {
    if (!currentBase64) return;
    
    // Copiar para clipboard
    navigator.clipboard.writeText(currentBase64).then(() => {
        showToast('Código copiado com sucesso! ✓');
    }).catch(err => {
        // Fallback para navegadores mais antigos
        base64Output.select();
        document.execCommand('copy');
        showToast('Código copiado com sucesso! ✓');
    });
}

function downloadBase64() {
    if (!currentBase64 || !currentFile) return;
    
    const fileName = currentFile.name.split('.')[0] + '_base64.txt';
    const blob = new Blob([currentBase64], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('Arquivo baixado com sucesso! 💾');
}

function showToast(message) {
    const toastMessage = toast.querySelector('.toast-message');
    toastMessage.textContent = message;
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Prevenir comportamentos padrão de drag and drop no documento
document.addEventListener('dragover', (e) => e.preventDefault());
document.addEventListener('drop', (e) => e.preventDefault());
