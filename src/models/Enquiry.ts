import mongoose, { Schema, type Document, type Model } from "mongoose";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/types/entities";

export interface IEnquiry extends Document {
  _id: mongoose.Types.ObjectId;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  message: string;
  status: EnquiryStatus;
  internalNotes: string;
  createdAt: Date;
  updatedAt: Date;
}

const EnquirySchema = new Schema<IEnquiry>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 25,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 180,
    },
    address: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      required: true,
      default: "Pending",
    },
    internalNotes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 4000,
    },
  },
  {
    timestamps: true,
  }
);

EnquirySchema.index({ status: 1, createdAt: -1 });
EnquirySchema.index({ createdAt: -1 });
EnquirySchema.index({ email: 1 });
EnquirySchema.index({ phone: 1 });
EnquirySchema.index({ fullName: 1 });

export const Enquiry: Model<IEnquiry> =
  mongoose.models.Enquiry || mongoose.model<IEnquiry>("Enquiry", EnquirySchema);
