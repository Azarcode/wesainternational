import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

function loadEnvFileIfExists(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFileIfExists(path.resolve(process.cwd(), ".env.local"));
loadEnvFileIfExists(path.resolve(process.cwd(), ".env"));

const MONGODB_URI = process.env.MONGODB_URI?.trim();
const EMAIL = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
const PASSWORD = process.env.SUPER_ADMIN_PASSWORD;
const NAME = process.env.SUPER_ADMIN_NAME?.trim() || "Super Admin";

if (!MONGODB_URI) {
  console.error("Error: MONGODB_URI is required.");
  process.exit(1);
}

if (!EMAIL || !PASSWORD) {
  console.error(
    "Error: Set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD in your environment before running this seed script."
  );
  process.exit(1);
}

if (PASSWORD.length < 8) {
  console.error("Error: SUPER_ADMIN_PASSWORD must be at least 8 characters.");
  process.exit(1);
}

const AdminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, required: false, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["SUPER_ADMIN", "STAFF"],
      required: true,
    },
    permissions: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Admin = mongoose.models.Admin || mongoose.model("Admin", AdminSchema);

async function run() {
  try {
    await mongoose.connect(MONGODB_URI, { bufferCommands: false });

    const existingSuperAdmin = await Admin.findOne({ role: "SUPER_ADMIN" });
    if (existingSuperAdmin) {
      if (existingSuperAdmin.phone) {
        await Admin.updateOne(
          { _id: existingSuperAdmin._id },
          { $unset: { phone: 1 } }
        );
      }
      console.log(
        `Super Admin already exists (${existingSuperAdmin.email}). No duplicate created.`
      );
      return;
    }

    const existingByEmail = await Admin.findOne({ email: EMAIL });
    if (existingByEmail) {
      console.error(
        `An account with email ${EMAIL} already exists with role ${existingByEmail.role}.`
      );
      process.exitCode = 1;
      return;
    }

    const passwordHash = await bcrypt.hash(PASSWORD, 12);
    const created = await Admin.create({
      name: NAME,
      email: EMAIL,
      passwordHash,
      role: "SUPER_ADMIN",
      permissions: [],
      isActive: true,
    });

    console.log(`Super Admin created successfully: ${created.email}`);
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error("Failed to seed Super Admin:", err);
  process.exit(1);
});
