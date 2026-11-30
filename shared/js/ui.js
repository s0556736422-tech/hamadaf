// קובץ משותף: הודעות וחלונות אישור

let messageTimer = null;

// type: "success" או "error"
function showMessage(text, type) {
    const box = document.getElementById("message");
    box.textContent = text;
    box.className = "message " + type;
    box.hidden = false;

    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => {
        box.hidden = true;
    }, 4000);
}

function confirmAction(text) {
    return window.confirm(text);
}