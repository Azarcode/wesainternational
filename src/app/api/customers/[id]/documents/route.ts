import { NextResponse } from "next/server";
import { requireModulePermission } from "@/lib/auth/session";
import { handleApiError, ValidationError } from "@/lib/errors";
import {
  listCustomerDocuments,
  uploadCustomerDocument,
} from "@/services/document.service";
import { MODULES } from "@/types/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireModulePermission(MODULES.DOCUMENTS);
    const { id } = await context.params;
    const documents = await listCustomerDocuments(id);

    return NextResponse.json({
      success: true,
      data: { documents },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireModulePermission(MODULES.DOCUMENTS);
    const { id: customerId } = await context.params;
    const formData = await request.formData();

    const fileEntries = [
      ...formData.getAll("files"),
      ...formData.getAll("file"),
    ].filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (fileEntries.length === 0) {
      throw new ValidationError("Please select at least one document to upload");
    }

    const uploadedDocuments = [];
    for (const file of fileEntries) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const doc = await uploadCustomerDocument({
        customerId,
        rawFileName: file.name,
        buffer,
        uploadedBy: admin.id,
      });
      uploadedDocuments.push(doc);
    }

    return NextResponse.json(
      {
        success: true,
        data: { documents: uploadedDocuments },
        message:
          uploadedDocuments.length === 1
            ? "Document uploaded successfully"
            : `${uploadedDocuments.length} documents uploaded successfully`,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
