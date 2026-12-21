import mongoose, { Schema, type Document, type Model } from "mongoose";
import {
  ADMIN_ROLES,
  ALL_MODULES,
  type AdminRole,
  type ModulePermission,
} from "@/types/permissions";

export interface IAdmin extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: AdminRole;
  permissions: ModulePermission[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AdminSchema = new Schema<IAdmin>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 180,
    },
    phone: {
      type: String,
      required: false,
      trim: true,
      maxlength: 25,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ADMIN_ROLES,
      required: true,
      default: "STAFF",
    },
    permissions: {
      type: [String],
      enum: ALL_MODULES,
      default: [],
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

AdminSchema.index({ role: 1, isActive: 1 });
AdminSchema.index({ name: 1 });

export const Admin: Model<IAdmin> =
  mongoose.models.Admin || mongoose.model<IAdmin>("Admin", AdminSchema);
