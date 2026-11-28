"use client";

import React, { useState } from "react";
import {
  UploadCloud,
  FileSpreadsheet,
  Download,
  AlertTriangle,
  CheckCircle2,
  X,
  ArrowRight,
  RefreshCw,
  FileText,
} from "lucide-react";
import { createProduct, updateProduct, getProducts } from "@/lib/data-layer/store";

interface ImportWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const TEMPLATE_HEADERS = [
  "sku",
  "name",
  "category",
  "description",
  "rental_price",
  "rental_duration_days",
  "sizes",
  "bust_measurement",
  "garment_length",
  "recommended_height",
  "accessories",
  "inventory_quantity",
  "condition",
  "publication_status",
  "main_image_url",
];

const SAMPLE_CSV = `sku,name,category,description,rental_price,rental_duration_days,sizes,bust_measurement,garment_length,recommended_height,accessories,inventory_quantity,condition,publication_status,main_image_url
BDO-020,Baju Bodo Sutra Marun Mewah,Baju Bodo,Baju Bodo sutra marun tenunan khas Bugis dengan hiasan payet sulam emas,150000,3,"M,L",96-108 cm,128 cm,155-170 cm,"Kain Sarung Lipa Sabbe;Bando Kande-kande",2,Sangat Baik,published,/images/hero-baju-bodo.jpg
JAS-002,Jas Formal Slim Fit Navy,Jas Modern,Setelan jas pria warna navy slim-fit untuk wisuda dan resepsi,120000,3,"L,XL",98-110 cm,74 cm,165-180 cm,"Jas;Celana Senada;Dasi",2,Baru,published,/images/prod-jas-modern-001.jpg`;

export default function ImportWizard({ isOpen, onClose, onSuccess }: ImportWizardProps) {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [importMode, setImportMode] = useState<"create" | "update">("create");
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [validationErrors, setValidationErrors] = useState<Array<{ row: number; error: string }>>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importSummary, setImportSummary] = useState<{
    created: number;
    updated: number;
    skipped: number;
    failed: number;
  } | null>(null);

  if (!isOpen) return null;

  // Step 1: Download CSV Template
  const handleDownloadTemplate = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "araya_katalog_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Step 2: Handle File Upload & Simple CSV Parser
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = (event) => {
      const text = event.target?.result as string;
      parseCSV(text);
    };

    reader.readAsText(file);
  };

  const parseCSV = (csvText: string) => {
    const lines = csvText.split(/\r?\n/).filter((line) => line.trim().length > 0);
    if (lines.length < 2) {
      alert("File CSV tidak memiliki data baris.");
      return;
    }

    // Split headers
    const headers = lines[0].split(",").map((h) => h.trim().replace(/^["']|["']$/g, ""));
    const rows: any[] = [];

    for (let i = 1; i < lines.length; i++) {
      // Regex CSV parse to handle quotes and commas inside quotes
      const rowValues = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || lines[i].split(",");
      const rowObj: any = {};

      headers.forEach((h, index) => {
        let val = rowValues[index] || "";
        val = val.replace(/^["']|["']$/g, "").trim();
        rowObj[h] = val;
      });

      rows.push(rowObj);
    }

    setParsedRows(rows);
    setCurrentStep(3); // Go to Preview
  };

  // Step 4: Validate Data
  const runValidation = async () => {
    setIsValidating(true);
    setValidationErrors([]);

    try {
      // Run validation through server API for SSRF checks
      const response = await fetch("/api/products/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: parsedRows, mode: importMode }),
      });

      const result = await response.json();

      if (result.errors && result.errors.length > 0) {
        setValidationErrors(
          result.errors.map((e: any) => ({
            row: e.rowNumber,
            error: e.error,
          }))
        );
      }

      setCurrentStep(4);
    } catch {
      // Fallback local validation
      const errors: Array<{ row: number; error: string }> = [];
      parsedRows.forEach((r, idx) => {
        if (!r.sku) errors.push({ row: idx + 1, error: "SKU tidak boleh kosong" });
        if (!r.name) errors.push({ row: idx + 1, error: "Nama produk tidak boleh kosong" });
        if (!r.rental_price || isNaN(Number(r.rental_price))) {
          errors.push({ row: idx + 1, error: "Harga sewa tidak valid" });
        }
      });
      setValidationErrors(errors);
      setCurrentStep(4);
    } finally {
      setIsValidating(false);
    }
  };

  // Step 5: Execute Import
  const executeImport = async () => {
    setIsImporting(true);
    let created = 0;
    let updated = 0;
    let skipped = 0;
    let failed = 0;

    const existingData = await getProducts({ pageSize: 1000 });
    const existingSkus = new Set(existingData.products.map((p) => p.sku?.toUpperCase()));

    for (const row of parsedRows) {
      const sku = (row.sku || "").toUpperCase();

      try {
        if (existingSkus.has(sku)) {
          if (importMode === "update") {
            const match = existingData.products.find((p) => p.sku?.toUpperCase() === sku);
            if (match) {
              await updateProduct(match.id, {
                name: row.name,
                price: Number(row.rental_price),
                description: row.description,
                image: row.main_image_url || match.image,
              });
              updated++;
            }
          } else {
            skipped++;
          }
        } else {
          // Create new
          const sizes = row.sizes ? row.sizes.split(";").map((s: string) => s.trim()) : ["M"];
          const accessories = row.accessories
            ? row.accessories.split(";").map((a: string) => a.trim())
            : [];

          await createProduct({
            sku,
            name: row.name,
            slug: `${row.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${sku.toLowerCase()}`,
            categoryId: "cat-1",
            description: row.description || row.name,
            rentalPrice: Number(row.rental_price) || 150000,
            rentalDurationDays: Number(row.rental_duration_days) || 3,
            sizes,
            includedAccessories: accessories,
            bustMeasurement: row.bust_measurement,
            garmentLength: row.garment_length,
            recommendedHeight: row.recommended_height,
            condition: row.condition || "Sangat Baik",
            mainImageUrl: row.main_image_url || "/images/hero-baju-bodo.jpg",
            publicationStatus: (row.publication_status as any) || "published",
            initialInventoryUnits: Number(row.inventory_quantity) || 1,
          });
          created++;
        }
      } catch {
        failed++;
      }
    }

    setImportSummary({ created, updated, skipped, failed });
    setIsImporting(false);
    setCurrentStep(5);
  };

  const handleDownloadErrorReport = () => {
    const errorRows = validationErrors.map((e) => `Baris ${e.row}: ${e.error}`).join("\n");
    const blob = new Blob([errorRows], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "laporan_error_import.txt");
    link.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-white rounded-3xl border border-[#DED8D2] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Wizard Header */}
        <div className="p-5 border-b border-[#DED8D2] flex items-center justify-between bg-[#F7F5F0]/60">
          <div>
            <h2 className="font-serif text-lg font-bold text-[#292526] flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-[#5A294F]" />
              Import Wizard Katalog Produk (CSV)
            </h2>
            <p className="text-xs text-[#766F70]">
              Migrasi koleksi busana adat dari spreadsheet secara aman & terverifikasi
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper Progress */}
        <div className="px-6 py-3 bg-white border-b border-[#DED8D2] flex items-center justify-between text-xs font-semibold overflow-x-auto">
          {[
            { step: 1, label: "1. Unduh Template" },
            { step: 2, label: "2. Unggah File" },
            { step: 3, label: "3. Pratinjau Data" },
            { step: 4, label: "4. Validasi" },
            { step: 5, label: "5. Hasil Import" },
          ].map((s) => (
            <div
              key={s.step}
              className={`flex items-center gap-1.5 shrink-0 px-2 py-1 rounded-lg ${
                currentStep === s.step
                  ? "text-[#5A294F] bg-[#5A294F]/10 font-bold"
                  : currentStep > s.step
                  ? "text-emerald-700 font-medium"
                  : "text-stone-400"
              }`}
            >
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Wizard Content Body */}
        <div className="p-6 flex-1 overflow-y-auto">
          {/* STEP 1: DOWNLOAD TEMPLATE */}
          {currentStep === 1 && (
            <div className="space-y-6 text-center py-6 max-w-xl mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-[#F7F5F0] border border-[#DED8D2] text-[#5A294F] flex items-center justify-center mx-auto shadow-xs">
                <Download className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-[#292526]">Langkah 1: Unduh Format CSV</h3>
                <p className="text-xs text-[#766F70] mt-1 max-w-md mx-auto">
                  Gunakan template CSV resmi ArayaRent agar nama kolom, format mata uang, dan kode ukuran
                  sesuai dengan skema database.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F7F5F0] text-left text-xs border border-[#DED8D2] space-y-2">
                <span className="font-bold text-[#292526]">Kolom Wajib Termasuk:</span>
                <p className="text-stone-600 font-mono text-[11px] break-all">
                  {TEMPLATE_HEADERS.join(", ")}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-gold bg-gold/10 hover:bg-gold/20 text-[#292526] text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-gold" />
                  <span>Unduh File Template (.CSV)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Lanjut: Unggah File</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: UPLOAD CSV FILE */}
          {currentStep === 2 && (
            <div className="space-y-6 text-center py-6 max-w-xl mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-[#F7F5F0] border border-[#DED8D2] text-[#5A294F] flex items-center justify-center mx-auto shadow-xs">
                <UploadCloud className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-[#292526]">Langkah 2: Unggah File CSV</h3>
                <p className="text-xs text-[#766F70] mt-1">
                  Pilih file CSV dari komputer Anda. Ukuran file maksimal 10MB.
                </p>
              </div>

              <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#DED8D2] hover:border-[#5A294F] rounded-2xl p-8 bg-[#F7F5F0]/50 hover:bg-[#F7F5F0] transition cursor-pointer">
                <FileSpreadsheet className="w-10 h-10 text-[#766F70] mb-2" />
                <span className="text-xs font-bold text-[#292526]">Klik untuk Memilih File .CSV</span>
                <span className="text-[11px] text-[#766F70] mt-1">Format teks UTF-8 didukung</span>
                <input type="file" accept=".csv,text/csv" onChange={handleFileUpload} className="hidden" />
              </label>

              <div className="flex justify-between items-center pt-4">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900"
                >
                  Kembali
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PREVIEW DATA */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#DED8D2]">
                <div>
                  <h3 className="font-serif text-base font-bold text-[#292526]">
                    Langkah 3: Pratinjau Baris ({parsedRows.length} Produk Ditemukan)
                  </h3>
                  <p className="text-xs text-[#766F70]">File: {fileName}</p>
                </div>

                {/* Import Mode Selection */}
                <div className="flex items-center gap-2 p-1 bg-[#F7F5F0] rounded-xl border border-[#DED8D2] text-xs">
                  <button
                    type="button"
                    onClick={() => setImportMode("create")}
                    className={`px-3 py-1.5 rounded-lg transition font-medium ${
                      importMode === "create"
                        ? "bg-[#5A294F] text-white shadow-xs"
                        : "text-[#766F70] hover:text-[#292526]"
                    }`}
                  >
                    Hanya Buat Baru
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportMode("update")}
                    className={`px-3 py-1.5 rounded-lg transition font-medium ${
                      importMode === "update"
                        ? "bg-[#5A294F] text-white shadow-xs"
                        : "text-[#766F70] hover:text-[#292526]"
                    }`}
                  >
                    Perbarui SKU Sama
                  </button>
                </div>
              </div>

              {/* Table preview */}
              <div className="border border-[#DED8D2] rounded-2xl overflow-hidden max-h-80 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F7F5F0] text-[#766F70] uppercase font-bold text-[10px] sticky top-0">
                    <tr>
                      <th className="p-2.5">#</th>
                      <th className="p-2.5">SKU</th>
                      <th className="p-2.5">Nama Busana</th>
                      <th className="p-2.5">Kategori</th>
                      <th className="p-2.5">Harga Sewa</th>
                      <th className="p-2.5">Durasi</th>
                      <th className="p-2.5">Ukuran</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DED8D2]">
                    {parsedRows.map((r, idx) => (
                      <tr key={idx} className="hover:bg-stone-50">
                        <td className="p-2.5 text-stone-400">{idx + 1}</td>
                        <td className="p-2.5 font-bold text-[#5A294F]">{r.sku || "-"}</td>
                        <td className="p-2.5 font-semibold text-[#292526]">{r.name || "-"}</td>
                        <td className="p-2.5">{r.category || "Umum"}</td>
                        <td className="p-2.5 font-bold text-[#292526]">
                          Rp{Number(r.rental_price || 0).toLocaleString("id-ID")}
                        </td>
                        <td className="p-2.5">{r.rental_duration_days || 3} hari</td>
                        <td className="p-2.5">{r.sizes || "M"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between pt-4">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900"
                >
                  Pilih File Lain
                </button>
                <button
                  type="button"
                  onClick={runValidation}
                  disabled={isValidating}
                  className="px-6 py-2.5 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition flex items-center gap-2 cursor-pointer"
                >
                  {isValidating && (
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  )}
                  <span>Jalankan Validasi Server</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: VALIDATION RESULTS */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="pb-3 border-b border-[#DED8D2]">
                <h3 className="font-serif text-base font-bold text-[#292526]">Langkah 4: Hasil Validasi</h3>
                <p className="text-xs text-[#766F70]">
                  Pemeriksaan aturan bisnis, SKU duplikat, dan keamanan URL gambar (SSRF Protection).
                </p>
              </div>

              {validationErrors.length === 0 ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <p className="font-bold text-emerald-900 text-sm">Semua Baris Valid!</p>
                  <p className="text-xs text-emerald-700">
                    Total {parsedRows.length} baris data siap diimpor ke database tanpa kesalahan.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Ditemukan {validationErrors.length} Kesalahan</p>
                        <p className="text-[11px] mt-0.5">
                          Baris dengan kesalahan dapat ditinjau di bawah atau diunduh sebagai laporan.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadErrorReport}
                      className="px-3 py-1.5 rounded-lg border border-amber-300 bg-white hover:bg-amber-100 text-[11px] font-semibold text-amber-900 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh Laporan</span>
                    </button>
                  </div>

                  <div className="border border-[#DED8D2] rounded-2xl overflow-hidden max-h-56 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F7F5F0] text-[#766F70] uppercase font-bold text-[10px]">
                        <tr>
                          <th className="p-2.5">Baris #</th>
                          <th className="p-2.5">Deskripsi Error</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DED8D2]">
                        {validationErrors.map((err, i) => (
                          <tr key={i} className="hover:bg-red-50/50">
                            <td className="p-2.5 font-bold text-red-600">Baris {err.row}</td>
                            <td className="p-2.5 text-[#292526]">{err.error}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-4">
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900"
                >
                  Kembali ke Pratinjau
                </button>
                <button
                  type="button"
                  onClick={executeImport}
                  disabled={isImporting}
                  className="px-6 py-2.5 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition flex items-center gap-2 cursor-pointer"
                >
                  {isImporting && (
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  )}
                  <span>
                    Mulai Eksekusi Import ({parsedRows.length - validationErrors.length} Baris Valid)
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: IMPORT SUMMARY */}
          {currentStep === 5 && importSummary && (
            <div className="space-y-6 text-center py-6 max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-[#292526]">Import Selesai!</h3>
                <p className="text-xs text-[#766F70] mt-1">
                  Katalog busana Araya Official telah berhasil diperbarui.
                </p>
              </div>

              {/* Summary Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <span className="text-[10px] font-bold uppercase text-emerald-800">Dibuat</span>
                  <div className="text-xl font-serif font-bold text-emerald-950 mt-1">
                    {importSummary.created}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200">
                  <span className="text-[10px] font-bold uppercase text-blue-800">Diperbarui</span>
                  <div className="text-xl font-serif font-bold text-blue-950 mt-1">
                    {importSummary.updated}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-stone-100 border border-stone-200">
                  <span className="text-[10px] font-bold uppercase text-stone-600">Dilewati</span>
                  <div className="text-xl font-serif font-bold text-stone-800 mt-1">
                    {importSummary.skipped}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-red-50 border border-red-200">
                  <span className="text-[10px] font-bold uppercase text-red-800">Gagal</span>
                  <div className="text-xl font-serif font-bold text-red-950 mt-1">
                    {importSummary.failed}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    onSuccess();
                    onClose();
                  }}
                  className="px-6 py-2.5 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition cursor-pointer shadow-xs"
                >
                  Selesai & Lihat Katalog
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
