let qrCode;
let logoQR;

window.onload = function () {
    loadVisitor();
    updateClock();
    setInterval(updateClock, 1000);

    logoQR = new QRCode(document.getElementById("logoQr"), {
        text: "QR Generator",
        width: 55,
        height: 55
    });

    generateQR("QR Generator");
};

function loadVisitor() {
    fetch("php/get.php")
        .then(response => response.json())
        .then(data => {
            document.getElementById("visitCount").innerText = data.total_visit;
        })
        .catch(() => {
            document.getElementById("visitCount").innerText = "18";
        });
}

function updateClock() {
    const now = new Date();

    document.getElementById("clock").innerText = now.toLocaleTimeString("en-US");

    document.getElementById("dateText").innerText = now.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    });
}

document.getElementById("qrForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const message = document.getElementById("message").value.trim();
    const type = document.getElementById("qrType").value;

    let qrData = "";

    if (type === "email") {
        qrData = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    }

    if (type === "text") {
        qrData = `${subject}\n${message}`;
    }

    if (type === "link") {
        qrData = message.startsWith("http") ? message : "https://" + message;
    }

    if (type === "whatsapp") {
        qrData = "https://wa.me/" + message;
    }

    if (type === "payment") {
        qrData = `PAYMENT\nEmail: ${email}\nSubject: ${subject}\nInfo: ${message}`;
    }

    generateQR(qrData);
    saveQR(type, qrData);
});

function generateQR(text) {
    document.getElementById("qrResult").innerHTML = "";

    qrCode = new QRCode(document.getElementById("qrResult"), {
        text: text,
        width: 210,
        height: 210,
        correctLevel: QRCode.CorrectLevel.H
    });
}

function saveQR(type, data) {
    const formData = new FormData();
    formData.append("qr_type", type);
    formData.append("qr_data", data);

    fetch("php/save.php", {
        method: "POST",
        body: formData
    });
}

function downloadQR() {
    const img = document.querySelector("#qrResult img");

    if (!img) {
        alert("QR Code belum dibuat!");
        return;
    }

    const link = document.createElement("a");
    link.href = img.src;
    link.download = "qr-code.png";
    link.click();
}