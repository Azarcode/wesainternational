import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ICustomer extends Document {
  _id: mongoose.Types.ObjectId;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  sourceEnquiryId?: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema = new Schema<ICustomer>(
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
    sourceEnquiryId: {
      type: Schema.Types.ObjectId,
      ref: "Enquiry",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

CustomerSchema.index({ email: 1 });
CustomerSchema.index({ phone: 1 });
CustomerSchema.index({ fullName: 1 });
CustomerSchema.index({ createdAt: -1 });
CustomerSchema.index(
  { sourceEnquiryId: 1 },
  {
    unique: true,
    partialFilterExpression: { sourceEnquiryId: { $type: "objectId" } },
  }
);

export const Customer: Model<ICustomer> =
  mongoose.models.Customer ||
  mongoose.model<ICustomer>("Customer", CustomerSchema);
