export const ADMIN_ROLES = ["SUPER_ADMIN", "STAFF"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const MODULES = {
  ENQUIRIES: "enquiries",
  CUSTOMERS: "customers",
  DOCUMENTS: "documents",
  PACKAGES: "packages",
} as const;

export type ModulePermission = (typeof MODULES)[keyof typeof MODULES];

export const ALL_MODULES: ModulePermission[] = Object.values(MODULES);

export interface ModuleOption {
  key: ModulePermission;
  label: string;
  description: string;
}

export const MODULE_OPTIONS: ModuleOption[] = [
  {
    key: MODULES.ENQUIRIES,
    label: "Enquiries",
    description: "Access and manage customer enquiries and statuses",
  },
  {
    key: MODULES.CUSTOMERS,
    label: "Customers",
    description: "Access and manage customer profiles and conversions",
  },
  {
    key: MODULES.DOCUMENTS,
    label: "Documents",
    description: "Upload, view, download, and manage private customer files",
  },
  {
    key: MODULES.PACKAGES,
    label: "Packages",
    description: "Create, update, and manage service packages",
  },
];
