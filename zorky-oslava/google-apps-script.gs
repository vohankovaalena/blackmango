/**
 * Google Apps Script pro ukládání potvrzení účasti (RSVP) do Google Tabulky
 * Tabulka: https://docs.google.com/spreadsheets/d/1opaot7V1VK_6vlmVmdx7oLRQKbF_jMo04Zhs60AYRVs/edit
 *
 * POSTUP NASAZENÍ (cca 2 minuty):
 * 1. Otevři Google Tabulku výše.
 * 2. V horním menu klikni na: Rozšíření -> Apps Script.
 * 3. Smaž výchozí kód a vlož celý obsah tohoto souboru. Ulož (Ctrl+S).
 * 4. Vpravo nahoře klikni na: Nasadit -> Nové nasazení.
 * 5. Vyber typ: Webová aplikace (ikona ozubeného kola).
 *    - Popis: Zorka oslava RSVP
 *    - Spustit jako: Já
 *    - Kdo má přístup: Kdokoliv
 * 6. Klikni na Nasadit, povol oprávnění (Pokročilé -> Přejít na projekt) a zkopíruj URL webové aplikace.
 * 7. Zkopírovanou URL vlož do souboru zorky-oslava/script.js do konstanty GOOGLE_SCRIPT_URL.
 */

const SHEET_ID = "1opaot7V1VK_6vlmVmdx7oLRQKbF_jMo04Zhs60AYRVs";
const HEADERS = [
  "Čas odeslání",
  "Jméno",
  "Přijde?",
  "Počet dětí",
  "Doprovod (dospělí)",
  "Alergie / vzkaz"
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const data = JSON.parse(rawBody);

    // Ochrana proti spam botům (skryté honeypot pole musí zůstat prázdné)
    if (data.website) {
      return jsonResponse({ status: "ok" });
    }

    const guestName = String(data.guestName || "").trim();
    if (!guestName) {
      return jsonResponse({ status: "error", message: "Chybí jméno hosta." });
    }

    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sheet = ss.getSheets()[0];

    // Pokud je tabulka prázdná, doplníme hlavičkový řádek
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
    }

    const attending = data.attending === "ano";
    const timestamp = Utilities.formatDate(new Date(), "Europe/Prague", "d. M. yyyy HH:mm:ss");

    sheet.appendRow([
      timestamp,
      guestName,
      attending ? "Ano" : "Ne",
      attending ? Number(data.kidsCount || 1) : 0,
      attending ? Number(data.adultsCount || 0) : 0,
      String(data.guestNote || "").trim()
    ]);

    return jsonResponse({ status: "ok" });
  } catch (err) {
    return jsonResponse({ status: "error", message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return jsonResponse({ status: "ok", service: "Zorka 6 RSVP" });
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
