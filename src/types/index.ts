export interface SliceDefinition {
  id: string;
  sliceType: string;
  name: string;
  description?: string;
  schema: SliceSchema;
  itemsSchema?: SliceSchema;
  createdAt: string;
  updatedAt: string;
}

export interface SliceSchema {
  primary: SliceField[];
  items?: SliceField[];
}

export interface SliceField {
  id: string;
  type:
    | "text"
    | "rich_text"
    | "number"
    | "boolean"
    | "image"
    | "group"
    | "select"
    | "date";
  label: string;
  required?: boolean;
  config?: Record<string, any>;
}

export interface ContentType {
  id: string;
  name: string;
  description?: string;
  schema: ContentTypeSchema;
  createdAt: string;
  updatedAt: string;
  _count?: {
    documents: number;
  };
}

export interface ContentTypeSchema {
  fields: ContentTypeField[];
}

export interface ContentTypeField {
  id: string;
  type: "text" | "uid" | "boolean" | "number" | "date" | "select";
  label: string;
  required?: boolean;
  config?: Record<string, any>;
}

export interface Document {
  id: string;
  uid: string;
  title: string;
  contentType: string;
  data: DocumentData;
  status: "draft" | "published";
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentData {
  title: string;
  uid: string;
  body: SliceData[];
  [key: string]: any;
}

export interface SliceData {
  slice_type: string;
  slice_label?: string;
  primary: Record<string, any>;
  items?: Array<Record<string, any>>;
}

export interface Asset {
  id: string;
  filename: string;
  mimeType: string;
  url: string;
  size: number;
  width?: number;
  height?: number;
  altText?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface DashboardStats {
  totalDocuments: number;
  publishedDocuments: number;
  draftDocuments: number;
  totalContentTypes: number;
  totalSlices: number;
  totalAssets: number;
  recentDocuments: Document[];
}
