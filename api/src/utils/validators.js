import { z } from "zod";

export const mobile = z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10 digit Indian mobile number");
export const pin = z.string().regex(/^[1-9]\d{5}$/, "Enter a valid 6 digit PIN code");
export const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Za-z]/, "Password needs a letter")
  .regex(/\d/, "Password needs a number");

export const addressSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: mobile,
  line1: z.string().trim().min(2).max(120),
  line2: z.string().trim().max(120).optional().default(""),
  city: z.string().trim().min(2).max(60),
  state: z.string().trim().min(2).max(60),
  pin,
  isDefault: z.boolean().optional(),
  label: z.string().trim().max(20).optional(),
});

export const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Andaman and Nicobar Islands","Chandigarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Jammu and Kashmir","Ladakh","Lakshadweep","Puducherry",
];
