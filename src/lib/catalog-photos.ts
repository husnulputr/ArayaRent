import fs from "fs";
import path from "path";
import type { Product } from "@/types";

// Path definitions
const PRODUCTS_DATA_PATH = path.join(process.cwd(), "src/data/products.ts");
const SEED_DATA_PATH = path.join(process.cwd(), "src/lib/data-layer/seedData.ts");
const PUBLIC_PRODUCTS_IMG_DIR = path.join(process.cwd(), "public/images/products");

/**
 * Normalizes a string for comparison: removes punctuation, whitespace, and lowercases.
 * e.g. "BDO-0001" -> "bdo0001", "BDO 01" -> "bdo01"
 */
export function normalizeKey(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/**
 * Extract clean base name without file extension and trailing metadata
 */
export function extractBaseName(filename: string): string {
  const ext = path.extname(filename);
  const base = path.basename(filename, ext);
  return base;
}

/**
 * Read current products from src/data/products.ts
 */
export function getProductsFromDisk(): Product[] {
  try {
    if (!fs.existsSync(PRODUCTS_DATA_PATH)) {
      return [];
    }
    const content = fs.readFileSync(PRODUCTS_DATA_PATH, "utf8");
    const arrayStart = content.indexOf("[", content.indexOf("="));
    const arrayEnd = content.lastIndexOf("]");
    if (arrayStart === -1 || arrayEnd === -1) {
      return [];
    }
    const jsonStr = content.substring(arrayStart, arrayEnd + 1);
    return JSON.parse(jsonStr) as Product[];
  } catch (error) {
    console.error("[getProductsFromDisk error]:", error);
    return [];
  }
}

/**
 * Save updated products to src/data/products.ts and src/lib/data-layer/seedData.ts
 */
export function saveProductsToDisk(updatedProducts: Product[]): boolean {
  try {
    // 1. Update src/data/products.ts
    const productsFileContent = `import type { Product } from "@/types";\n\nexport const products: Product[] = ${JSON.stringify(
      updatedProducts,
      null,
      2
    )};\n`;
    fs.writeFileSync(PRODUCTS_DATA_PATH, productsFileContent, "utf8");

    // 2. Update src/lib/data-layer/seedData.ts
    if (fs.existsSync(SEED_DATA_PATH)) {
      const seedContent = fs.readFileSync(SEED_DATA_PATH, "utf8");
      const startMarker = "export const initialProducts: Product[] = [";
      const endMarker = "export const initialInventoryUnits: InventoryUnit[] = [";

      const startIndex = seedContent.indexOf(startMarker);
      const endIndex = seedContent.indexOf(endMarker);

      if (startIndex !== -1 && endIndex !== -1) {
        const closingIndex = seedContent.lastIndexOf("];", endIndex);
        if (closingIndex !== -1) {
          const exportStr = `export const initialProducts: Product[] = ${JSON.stringify(
            updatedProducts,
            null,
            2
          )};`;
          const newSeedContent =
            seedContent.substring(0, startIndex) +
            exportStr +
            "\n\n" +
            seedContent.substring(endIndex);
          fs.writeFileSync(SEED_DATA_PATH, newSeedContent, "utf8");
        }
      }
    }

    return true;
  } catch (error) {
    console.error("[saveProductsToDisk error]:", error);
    return false;
  }
}

/**
 * Intelligently find matching product for a given file name.
 */
export function findMatchingProduct(
  filename: string,
  products: Product[]
): Product | null {
  const base = extractBaseName(filename).trim();
  const baseNorm = normalizeKey(base);

  // 1. Exact match on SKU
  for (const p of products) {
    if (p.sku && p.sku.toLowerCase() === base.toLowerCase()) {
      return p;
    }
  }

  // 2. Exact match on ID or Slug
  for (const p of products) {
    if (p.id.toLowerCase() === base.toLowerCase() || p.slug.toLowerCase() === base.toLowerCase()) {
      return p;
    }
  }

  // 3. Normalized comparison against SKU
  for (const p of products) {
    if (p.sku && normalizeKey(p.sku) === baseNorm) {
      return p;
    }
  }

  // 4. Normalized comparison against slug or id
  for (const p of products) {
    if (normalizeKey(p.slug) === baseNorm || normalizeKey(p.id) === baseNorm) {
      return p;
    }
  }

  // 5. SKU contains number padding variation
  // e.g. "BDO-1" matches "BDO-0001", "BDO 05" matches "BDO-0005"
  const prefixNumMatch = base.match(/^([a-zA-Z]+)[-_ ]*0*([0-9]+)$/);
  if (prefixNumMatch) {
    const [, prefix, num] = prefixNumMatch;
    const normPrefix = prefix.toLowerCase();
    const intVal = parseInt(num, 10);

    for (const p of products) {
      if (!p.sku) continue;
      const pMatch = p.sku.match(/^([a-zA-Z]+)[-_ ]*0*([0-9]+)$/);
      if (pMatch) {
        const [, pPrefix, pNum] = pMatch;
        if (pPrefix.toLowerCase() === normPrefix && parseInt(pNum, 10) === intVal) {
          return p;
        }
      }
    }
  }

  // 6. Name match
  for (const p of products) {
    if (normalizeKey(p.name) === baseNorm) {
      return p;
    }
  }

  // 7. Check if filename starts with SKU (e.g. "BDO-0001_tampak_depan.jpg")
  for (const p of products) {
    if (!p.sku) continue;
    const pSkuNorm = normalizeKey(p.sku);
    if (baseNorm.startsWith(pSkuNorm)) {
      return p;
    }
  }

  return null;
}

/**
 * Scan public/images/products directory and sync all matched images with products.
 */
export function scanAndSyncProductsDirectory(): {
  scanned: number;
  matched: number;
  updatedProducts: Product[];
  unmatchedFiles: string[];
} {
  if (!fs.existsSync(PUBLIC_PRODUCTS_IMG_DIR)) {
    fs.mkdirSync(PUBLIC_PRODUCTS_IMG_DIR, { recursive: true });
    return { scanned: 0, matched: 0, updatedProducts: [], unmatchedFiles: [] };
  }

  const files = fs.readdirSync(PUBLIC_PRODUCTS_IMG_DIR);
  const validExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".svg"]);
  const imageFiles = files.filter((f) =>
    validExtensions.has(path.extname(f).toLowerCase())
  );

  const products = getProductsFromDisk();
  let matchedCount = 0;
  const unmatchedFiles: string[] = [];

  for (const file of imageFiles) {
    const matched = findMatchingProduct(file, products);
    if (matched) {
      const publicUrl = `/images/products/${file}`;
      matched.image = publicUrl;
      if (!matched.galleryImages || matched.galleryImages.length === 0) {
        matched.galleryImages = [publicUrl];
      } else if (!matched.galleryImages.includes(publicUrl)) {
        matched.galleryImages = [publicUrl, ...matched.galleryImages.filter((img) => img !== publicUrl)];
      }
      matched.updatedAt = new Date().toISOString();
      matchedCount++;
    } else {
      unmatchedFiles.push(file);
    }
  }

  if (matchedCount > 0) {
    saveProductsToDisk(products);
  }

  return {
    scanned: imageFiles.length,
    matched: matchedCount,
    updatedProducts: products,
    unmatchedFiles,
  };
}
