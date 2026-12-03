/**
 * Panel de edición del catálogo.
 * Guarda todo en la hoja "Catalogo-tienda"; el catálogo en Vercel lee esa misma hoja.
 * Solo pueden guardar las personas que tienen permiso de Editor en la hoja.
 */
const SHEET_ID = '1yx4QmajScVgwVEzg-3f9q7nllV3qQIljcP2UlMlDRw8';
const CATALOGO_URL = 'https://tienda-deportiva-4w5k.vercel.app/';
const CARPETA_FOTOS = 'Fotos catálogo';
const CAMPOS = ['activo', 'nombre', 'categoria', 'precio', 'estado', 'tallas', 'colores', 'fotos', 'nota', 'stock'];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Panel')
    .setTitle('Panel de la tienda')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function hoja_(nombre) {
  const sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName(nombre);
  if (!sh) throw new Error('No encuentro la pestaña "' + nombre + '" en la hoja.');
  return sh;
}

function encabezados_(sh) {
  const h = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0]
    .map(function (x) { return String(x).trim().toLowerCase(); });
  CAMPOS.forEach(function (c) {
    if (h.indexOf(c) < 0) { sh.getRange(1, h.length + 1).setValue(c); h.push(c); }
  });
  return h;
}

function obtenerDatos() {
  const sh = hoja_('Catalogo');
  const h = encabezados_(sh);
  const n = sh.getLastRow();
  const vals = n > 1 ? sh.getRange(2, 1, n - 1, h.length).getDisplayValues() : [];
  const prendas = [];
  vals.forEach(function (r, i) {
    const o = { fila: i + 2 };
    CAMPOS.forEach(function (c) { o[c] = r[h.indexOf(c)] || ''; });
    if (String(o.nombre).trim()) prendas.push(o);
  });
  return { prendas: prendas, ajustes: obtenerAjustes_(), catalogo: CATALOGO_URL };
}

function guardarPrenda(p) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = hoja_('Catalogo');
    const h = encabezados_(sh);
    const colNombre = h.indexOf('nombre') + 1;
    const original = String(p.nombreOriginal || '').trim();
    let fila = Number(p.fila) || 0;
    if (fila && String(sh.getRange(fila, colNombre).getValue()).trim() !== original) {
      // Alguien movió las filas: buscar la prenda por su nombre.
      fila = 0;
      if (original && sh.getLastRow() > 1) {
        const nombres = sh.getRange(2, colNombre, sh.getLastRow() - 1, 1).getValues()
          .map(function (r) { return String(r[0]).trim(); });
        const k = nombres.indexOf(original);
        if (k >= 0) fila = k + 2;
      }
    }
    if (!fila) fila = sh.getLastRow() + 1;
    const fila_vals = sh.getRange(fila, 1, 1, h.length).getValues()[0];
    CAMPOS.forEach(function (c) {
      if (!(c in p)) return;
      let v = p[c];
      if (c === 'precio') v = (v === '' || v == null) ? '' : Number(v);
      fila_vals[h.indexOf(c)] = v;
    });
    sh.getRange(fila, 1, 1, h.length).setValues([fila_vals]);
    return { fila: fila };
  } finally {
    lock.releaseLock();
  }
}

function subirFoto(base64, tipo, nombre) {
  const it = DriveApp.getFoldersByName(CARPETA_FOTOS);
  const carpeta = it.hasNext() ? it.next() : DriveApp.createFolder(CARPETA_FOTOS);
  const blob = Utilities.newBlob(Utilities.base64Decode(base64), tipo || 'image/jpeg', nombre || 'foto.jpg');
  const f = carpeta.createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return 'https://drive.google.com/file/d/' + f.getId() + '/view';
}

function obtenerAjustes_() {
  const sh = hoja_('Ajustes');
  const o = {};
  if (sh.getLastRow() < 1) return o;
  sh.getRange(1, 1, sh.getLastRow(), 2).getDisplayValues().forEach(function (r) {
    const k = String(r[0]).trim().toLowerCase();
    if (k && k !== 'clave') o[k] = r[1];
  });
  return o;
}

function guardarAjustes(o) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = hoja_('Ajustes');
    const claves = sh.getLastRow() ? sh.getRange(1, 1, sh.getLastRow(), 1).getValues()
      .map(function (r) { return String(r[0]).trim().toLowerCase(); }) : [];
    Object.keys(o).forEach(function (k) {
      let i = claves.indexOf(k);
      if (i < 0) { sh.appendRow([k, '']); claves.push(k); i = claves.length - 1; }
      sh.getRange(i + 1, 2).setNumberFormat('@').setValue(String(o[k]));
    });
    return true;
  } finally {
    lock.releaseLock();
  }
}
