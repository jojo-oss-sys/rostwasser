// Wo läuft das Spiel? Vom Laptop im WLAN geladen gibt es dort einen Spielserver. Von einer Internetseite
// (GitHub Pages) gibt es keinen: Dann führt der Browser der Leinwand den Tisch, und die Handys funken übers Internet.
import { codeLesen } from './funk.js?v=47b709c2ad';
const ort = location.hostname, suche = new URLSearchParams(location.search);
const daheim = ort === 'localhost' || /^\d+(\.\d+){3}$/.test(ort) || ort.startsWith('[') || !ort.includes('.') || /\.(local|localhost|lan|home|box)$/.test(ort);
export const CODE = codeLesen(location.hash);                   // Tischcode aus dem QR-Code
export const NETZ = !daheim || suche.has('netz') || !!CODE;     // mit ?netz lässt es sich am Laptop ausprobieren
