import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  rememberMe: z.boolean().default(false),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const bookingStatusUpdateSchema = z.object({
  bookingStatus: z.enum(["pending", "confirmed", "ongoing", "completed", "cancelled"]),
  paymentStatus: z.enum(["pending", "paid", "failed", "expired", "refunded"]),
  adminNotes: z.string().optional(),
});

export type BookingStatusUpdateValues = z.infer<typeof bookingStatusUpdateSchema>;

export const returnInspectionSchema = z.object({
  actualReturnDate: z.string().min(1, "Waktu pengembalian wajib diisi"),
  conditionAfter: z.enum(["Sempurna", "Baik", "Kerusakan Ringan", "Kerusakan Berat"]),
  missingAccessories: z.array(z.string()).default([]),
  damageNotes: z.string().optional(),
  lateDays: z.coerce.number().int().min(0).default(0),
  lateFeeAssessed: z.coerce.number().min(0).default(0),
  inspectionResult: z.enum(["Sempurna", "Denda Keterlambatan", "Kerusakan Ringan", "Aksesoris Hilang"]),
  adminNotes: z.string().optional(),
  statusAfter: z.enum(["Available", "Maintenance", "Inactive"]).default("Available"),
});

export type ReturnInspectionValues = z.infer<typeof returnInspectionSchema>;
