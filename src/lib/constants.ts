export const FIELD_TYPES = [
  { value: "text", label: "Text", icon: "text" },
  { value: "rich_text", label: "Rich Text", icon: "type" },
  { value: "number", label: "Number", icon: "hash" },
  { value: "boolean", label: "Boolean", icon: "toggle-left" },
  { value: "image", label: "Image", icon: "image" },
  { value: "select", label: "Select", icon: "list" },
  { value: "date", label: "Date", icon: "calendar" },
  { value: "group", label: "Group", icon: "layers" },
];

export const CONTENT_TYPE_FIELD_TYPES = [
  { value: "text", label: "Text" },
  { value: "uid", label: "URL Slug" },
  { value: "boolean", label: "Boolean" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
  { value: "select", label: "Select" },
];

export const SLICE_TYPES = [
  { value: "hero", label: "Hero Section" },
  { value: "gallery", label: "Image Gallery" },
  { value: "text", label: "Text Content" },
  { value: "features", label: "Features Grid" },
  { value: "cta", label: "Call to Action" },
  { value: "testimonials", label: "Testimonials" },
  { value: "team", label: "Team Members" },
  { value: "pricing", label: "Pricing Table" },
];

export const DEFAULT_SLICE_SCHEMA = {
  primary: [
    {
      id: "title",
      type: "text" as const,
      label: "Title",
      required: true,
    },
  ],
  items: [],
};

export const DEFAULT_CONTENT_TYPE_SCHEMA = {
  fields: [
    {
      id: "title",
      type: "text" as const,
      label: "Title",
      required: true,
    },
    {
      id: "uid",
      type: "uid" as const,
      label: "URL Slug",
      required: true,
    },
  ],
};
