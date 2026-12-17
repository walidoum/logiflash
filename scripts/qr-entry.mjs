// Point d'entrée pour embarquer la bibliothèque qrcode dans web/vendor/qrcode.js (aucun appel réseau).
import QRCode from "qrcode";
window.QRCode = QRCode;
