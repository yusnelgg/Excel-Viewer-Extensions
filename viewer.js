const fileUrl = new URLSearchParams(location.search).get("file");

// aplicar tema lo antes posible
chrome.storage.sync.get({ theme: "light" }, (cfg) => {
  if (cfg.theme === "dark") {
    document.body.classList.add("dark");
  }
});

function getRealColumnCount(rows) {
  let max = 0;

  rows.forEach(row => {
    if (!row) return;

    for (let i = row.length - 1; i >= 0; i--) {
      if (row[i] !== null && row[i] !== undefined && row[i] !== "") {
        max = Math.max(max, i + 1);
        break;
      }
    }
  });

  return max;
}

// pedir excel al background
chrome.runtime.sendMessage(
  { type: "FETCH_EXCEL", url: fileUrl },
  (res) => {
    if (chrome.runtime.lastError || !res || !res.buffer) {
      document.getElementById("table").innerText =
        "No se pudo cargar el archivo Excel";
      console.error(res, chrome.runtime.lastError);
      return;
    }

    const buffer = new Uint8Array(res.buffer);
    const wb = XLSX.read(buffer, { type: "array" });

    if (!wb.SheetNames.length) {
      document.getElementById("table").innerText =
        "El archivo no contiene hojas";
      return;
    }

    const sheet = wb.Sheets[wb.SheetNames[0]];

    if (!sheet || !sheet["!ref"]) {
      document.getElementById("table").innerText =
        "La hoja está vacía";
      return;
    }

    const rows = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      blankrows: false
    });

    render(rows, sheet);
  }
);

// convierte índice a letra de columna (A, B, AA...)
function colLetter(n) {
  let s = "";
  while (n >= 0) {
    s = String.fromCharCode((n % 26) + 65) + s;
    n = Math.floor(n / 26) - 1;
  }
  return s;
}

function render(rows) {
  if (!rows.length) {
    document.getElementById("table").innerText =
      "El archivo no contiene datos";
    return;
  }

  const cols = getRealColumnCount(rows);
  const rowsCount = rows.length;

  let html = "<table>";

  /* HEADER letras */
  html += "<thead><tr>";
  html += "<th class='corner'></th>";

  for (let c = 0; c < cols; c++) {
    html += `<th class="col-header">${colLetter(c)}</th>`;
  }

  html += "</tr></thead><tbody>";

  /* FILAS */
  for (let r = 0; r < rowsCount; r++) {
    html += "<tr>";
    html += `<th class="row-header">${r + 1}</th>`;

    const row = rows[r] || [];

    for (let c = 0; c < cols; c++) {
      html += `<td>${row[c] ?? ""}</td>`;
    }

    html += "</tr>";
  }

  html += "</tbody></table>";

  document.getElementById("table").innerHTML = `
    <div class="table-wrapper">
      ${html}
    </div>
  `;
}
