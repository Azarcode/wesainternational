import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ICustomerDocument extends Document {
  _id: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  originalFileName: string;
  objectKey: string;
  fileType: string;
  fileSize: number;
  uploadedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const DocumentSchema = new Schema<ICustomerDocument>(
  {
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      index: true,
    },
    originalFileName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    objectKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    fileType: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    fileSize: {
      type: Number,
      required: true,
      min: 1,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

DocumentSchema.index({ customerId: 1, createdAt: -1 });

export const CustomerDocument: Model<ICustomerDocument> =
  mongoose.models.Document ||
  mongoose.model<ICustomerDocument>("Document", DocumentSchema);
