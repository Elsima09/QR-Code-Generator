import React, { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Html5QrcodeScanner } from "html5-qrcode";
import "./App.css";

function App() {
  const [qrType, setQrType] = useState("text");
  const [mainData, setMainData] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [paymentName, setPaymentName] = useState("");
  const [paymentNumber, setPaymentNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [qrValue, setQrValue] = useState("QR Generator");
  const [visit, setVisit] = useState(18);
  const [time, setTime] = useState(new Date());
  const [scanResult, setScanResult] = useState("");
  const scannerRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);

    fetch("http://localhost/qr-generator/php/get.php")
      .then((res) => res.json())
      .then((data) => setVisit(data.total_visit))
      .catch(() => setVisit(18));

    return () => clearInterval(timer);
  }, []);

  const makeQR = (e) => {
    e.preventDefault();

    let finalData = "";

    if (qrType === "text") {
      finalData = mainData;
    }

    if (qrType === "link") {
      finalData = mainData.startsWith("http")
        ? mainData
        : "https://" + mainData;
    }

    if (qrType === "whatsapp") {
      finalData = "https://wa.me/" + mainData;
    }

    if (qrType === "email") {
      finalData = `mailto:${mainData}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(message)}`;
    }

    if (qrType === "payment") {
      finalData = `PAYMENT INFO
Nama: ${paymentName}
Nomor/Rekening: ${paymentNumber}
Jumlah: Rp${amount}
Catatan: ${message}`;
    }

    if (!finalData.trim()) {
      alert("Data QR tidak boleh kosong!");
      return;
    }

    setQrValue(finalData);

    const formData = new FormData();
    formData.append("qr_type", qrType);
    formData.append("qr_data", finalData);

    fetch("http://localhost/qr-generator/php/save.php", {
      method: "POST",
      body: formData,
    }).catch(() => {});
  };

  const downloadQR = () => {
    const canvas = document.getElementById("qrCanvas");
    const pngUrl = canvas
      .toDataURL("image/png")
      .replace("image/png", "image/octet-stream");

    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = "qr-code.png";
    link.click();
  };

  const startScanner = () => {
    if (scannerRef.current) return;

    scannerRef.current = new Html5QrcodeScanner("reader", {
      fps: 10,
      qrbox: 250,
    });

    scannerRef.current.render(
      (decodedText) => {
        setScanResult(decodedText);
      },
      () => {}
    );
  };

  return (
    <div>
      <div className="fake-browser">
        <span>←</span>
        <span>→</span>
        <span>⟳</span>
        <span>⌂</span>
        <div className="fake-url">localhost/qr-codegen/index.php</div>
      </div>

      <div className="top-header">
        <div className="logo-box">
          <QRCodeCanvas value="QR Generator" size={55} />
          <div className="logo-text">
            <b>QR</b>
            <small>Generator</small>
          </div>
        </div>

        <div className="clock-box">
          <div className="clock">{time.toLocaleTimeString("en-US")}</div>
          <div className="date">
            {time.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        </div>
      </div>

      <div className="visit-bar">
        This Page is Visited {visit} Times
      </div>

      <div className="main-box">
        <h2>Quick Response (QR) Code Generator</h2>

        <div className="content-row">
          <div className="form-card">
            <h3>Please Fill-out All Fields</h3>

            <form onSubmit={makeQR}>
              <label>QR Type</label>
              <select
                value={qrType}
                onChange={(e) => setQrType(e.target.value)}
                className="form-control"
              >
                <option value="text">Text Bebas</option>
                <option value="link">Link Website</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="email">Email</option>
                <option value="payment">Payment</option>
              </select>

              {qrType !== "payment" && (
                <>
                  <label>{qrType === "email" ? "Email" : "Data QR"}</label>
                  <input
                    className="form-control"
                    placeholder={
                      qrType === "email"
                        ? "Enter your Email"
                        : "Masukkan teks/link/nomor"
                    }
                    value={mainData}
                    onChange={(e) => setMainData(e.target.value)}
                  />
                </>
              )}

              {qrType === "email" && (
                <>
                  <label>Subject</label>
                  <input
                    className="form-control"
                    placeholder="Enter your Email Subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </>
              )}

              {qrType === "payment" && (
                <>
                  <label>Nama Payment</label>
                  <input
                    className="form-control"
                    placeholder="Contoh: DANA / OVO / BCA / QRIS"
                    value={paymentName}
                    onChange={(e) => setPaymentName(e.target.value)}
                  />

                  <label>Nomor / Rekening</label>
                  <input
                    className="form-control"
                    placeholder="Masukkan nomor pembayaran"
                    value={paymentNumber}
                    onChange={(e) => setPaymentNumber(e.target.value)}
                  />

                  <label>Jumlah</label>
                  <input
                    className="form-control"
                    placeholder="Contoh: 50000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </>
              )}

              <label>Message</label>
              <input
                className="form-control"
                placeholder="Enter your message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />

              <button type="submit" className="submit-btn">
                Submit Query
              </button>
            </form>
          </div>

          <div className="middle-text">Barcode Generation</div>

          <div className="result-card">
            <h3>QR Code Result:</h3>

            <div className="qr-frame">
              <QRCodeCanvas
                id="qrCanvas"
                value={qrValue}
                size={210}
                level="H"
              />
            </div>

            <button onClick={downloadQR} className="download-btn">
              Download QR Code
            </button>
          </div>
        </div>
      </div>

      <div className="scan-box">
        <h2>Scan QR Code Menggunakan Kamera</h2>
        <button onClick={startScanner} className="scan-btn">
          Aktifkan Kamera Scan
        </button>
        <div id="reader"></div>

        <h4>Hasil Scan:</h4>
        <p>{scanResult}</p>
      </div>
    </div>
  );
}

export default App;