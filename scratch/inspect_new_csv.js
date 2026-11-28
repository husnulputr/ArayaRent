const fs = require('fs');
const path = require('path');

const csvPath = 'C:\\Users\\LENOVO\\.gemini\\antigravity-ide\\brain\\c6cd26d6-87c1-4314-82bb-c87086e5fb70\\.user_uploaded\\media_1793673295634.csv';
const content = fs.readFileSync(csvPath, 'utf8');

function parseCSVLine(text) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (inQuotes && text[i+1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += c;
    }
  }
  result.push(cur.trim());
  return result;
}

const lines = content.split('\n').filter(l => l.trim().length > 0);
const headers = parseCSVLine(lines[0]);
console.log('Headers count:', headers.length);

const items = [];
for (let i = 1; i < lines.length; i++) {
  const row = parseCSVLine(lines[i]);
  const obj = {};
  headers.forEach((h, idx) => {
    obj[h] = row[idx] || '';
  });
  items.push(obj);
}

console.log(`Parsed ${items.length} items from CSV:`);
items.forEach((item, idx) => {
  console.log(`${idx+1}. SKU: ${item['Kode SKU / Produk']}, Name: ${item['Nama Produk Busana']}, Cat: ${item['Kategori Busana']}, Price: Rp${Number(item['Harga Sewa Standar (Rp)']).toLocaleString('id-ID')}, Sizes: ${item['Pilihan Ukuran Tersedia']}, Physical Units: ${item['Jumlah Unit Fisik Awal Dibuat']}, Admin Notes: ${item['Catatan Internal Admin (Privat)']}`);
});
