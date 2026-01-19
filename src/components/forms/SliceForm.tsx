import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import { Textarea } from "../../components/ui/Textarea";
import { Plus, Trash2, GripVertical } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/Select";
import { Badge } from "../../components/ui/Badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/Tabs";
import { FIELD_TYPES } from "../../lib/constants";
import { Switch } from "../ui/Switch";

const sliceSchema = z.object({
  sliceType: z.string().min(1, "Slice type is required"),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  schema: z.object({
    primary: z.array(
      z.object({
        id: z.string().min(1, "Field ID is required"),
        type: z.enum([
          "text",
          "rich_text",
          "number",
          "boolean",
          "image",
          "group",
          "select",
          "date",
        ]),
        label: z.string().min(1, "Label is required"),
        required: z.boolean().optional(),
        config: z.record(z.any()).optional(),
      })
    ),
    items: z
      .array(
        z.object({
          id: z.string().min(1, "Field ID is required"),
          type: z.enum([
            "text",
            "rich_text",
            "number",
            "boolean",
            "image",
            "group",
            "select",
            "date",
          ]),
          label: z.string().min(1, "Label is required"),
          required: z.boolean().optional(),
          config: z.record(z.any()).optional(),
        })
      )
      .optional(),
  }),
});

type SliceFormData = z.infer<typeof sliceSchema>;

interface SliceFormProps {
  initialData?: any;
  onSubmit: (data: SliceFormData) => Promise<void>;
  isLoading?: boolean;
}

const SliceForm: React.FC<SliceFormProps> = ({
  initialData,
  onSubmit,
  isLoading = false,
}) => {
  const [activeTab, setActiveTab] = useState<"primary" | "items">("primary");

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<SliceFormData>({
    resolver: zodResolver(sliceSchema),
    defaultValues: initialData || {
      sliceType: "",
      name: "",
      description: "",
      schema: {
        primary: [
          { id: "title", type: "text", label: "Title", required: true },
        ],
        items: [],
      },
    },
  });

  const primaryFields = watch("schema.primary");
  const itemsFields = watch("schema.items") || [];

  const handleFormSubmit = async (data: SliceFormData) => {
    await onSubmit(data);
  };

  const addField = (type: "primary" | "items") => {
    const newField = {
      id: `field_${Date.now()}`,
      type: "text" as const,
      label: "New Field",
      required: false,
      config: {},
    };

    if (type === "primary") {
      setValue("schema.primary", [...primaryFields, newField]);
    } else {
      setValue("schema.items", [...itemsFields, newField]);
    }
  };

  const removeField = (type: "primary" | "items", index: number) => {
    if (type === "primary") {
      const newFields = [...primaryFields];
      newFields.splice(index, 1);
      setValue("schema.primary", newFields);
    } else {
      const newFields = [...itemsFields];
      newFields.splice(index, 1);
      setValue("schema.items", newFields);
    }
  };

  const updateField = (
    type: "primary" | "items",
    index: number,
    updates: Partial<any>
  ) => {
    if (type === "primary") {
      const newFields = [...primaryFields];
      newFields[index] = { ...newFields[index], ...updates };
      setValue("schema.primary", newFields);
    } else {
      const newFields = [...itemsFields];
      newFields[index] = { ...newFields[index], ...updates };
      setValue("schema.items", newFields);
    }
  };

  const moveField = (
    type: "primary" | "items",
    fromIndex: number,
    toIndex: number
  ) => {
    if (type === "primary") {
      const newFields = [...primaryFields];
      const [removed] = newFields.splice(fromIndex, 1);
      newFields.splice(toIndex, 0, removed);
      setValue("schema.primary", newFields);
    } else {
      const newFields = [...itemsFields];
      const [removed] = newFields.splice(fromIndex, 1);
      newFields.splice(toIndex, 0, removed);
      setValue("schema.items", newFields);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Slice Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sliceType">Slice Type *</Label>
              <Input
                id="sliceType"
                {...register("sliceType")}
                placeholder="e.g., hero, gallery"
              />
              {errors.sliceType && (
                <p className="text-sm text-red-500">
                  {errors.sliceType.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="e.g., Hero Section"
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                {...register("description")}
                placeholder="Describe this slice"
                rows={2}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Field Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs
            value={activeTab}
            onValueChange={(value) => setActiveTab(value as any)}
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="primary">Primary Fields</TabsTrigger>
              <TabsTrigger value="items">Repeatable Items</TabsTrigger>
            </TabsList>

            <TabsContent value="primary" className="space-y-4">
              <div className="flex justify-end">
                <Button
                  type="button"
                  onClick={() => addField("primary")}
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Primary Field
                </Button>
              </div>

              <div className="space-y-4">
                {primaryFields.map((field, index) => (
                  <div
                    key={field.id}
                    className="border rounded-lg p-4 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <GripVertical className="h-5 w-5 text-gray-400 cursor-move" />
                        <Badge variant="outline">{field.type}</Badge>
                        <span className="font-medium">{field.label}</span>
                        {field.required && (
                          <Badge variant="destructive" className="text-xs">
                            Required
                          </Badge>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeField("primary", index)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label>Field ID</Label>
                        <Input
                          value={field.id}
                          onChange={(e) =>
                            updateField("primary", index, {
                              id: e.target.value,
                            })
                          }
                          placeholder="field_id"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Label *</Label>
                        <Input
                          value={field.label}
                          onChange={(e) =>
                            updateField("primary", index, {
                              label: e.target.value,
                            })
                          }
                          placeholder="Field Label"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Type</Label>
                        <Select
                          value={field.type}
                          onValueChange={(value: any) =>
                            updateField("primary", index, { type: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {FIELD_TYPES.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex items-end space-x-2">
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={field.required || false}
                            onCheckedChange={(checked) =>
                              updateField("primary", index, {
                                required: checked,
                              })
                            }
                          />
                          <Label>Required</Label>
                        </div>
                      </div>
                    </div>

                    {/* Field-specific configuration */}
                    {field.type === "select" && (
                      <div className="space-y-2">
                        <Label>Options (comma-separated)</Label>
                        <Input
                          value={field.config?.options?.join(", ") || ""}
                          onChange={(e) =>
                            updateField("primary", index, {
                              config: {
                                ...field.config,
                                options: e.target.value
                                  .split(",")
                                  .map((o) => o.trim()),
                              },
                            })
                          }
                          placeholder="Option 1, Option 2, Option 3"
                        />
                      </div>
                    )}

                    {field.type === "number" && (
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label>Min Value</Label>
                          <Input
                            type="number"
                            value={field.config?.min || ""}
                            onChange={(e) =>
                              updateField("primary", index, {
                                config: {
                                  ...field.config,
                                  min: parseInt(e.target.value) || undefined,
                                },
                              })
                            }
                            placeholder="Minimum"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Max Value</Label>
                          <Input
                            type="number"
                            value={field.config?.max || ""}
                            onChange={(e) =>
                              updateField("primary", index, {
                                config: {
                                  ...field.config,
                                  max: parseInt(e.target.value) || undefined,
                                },
                              })
                            }
                            placeholder="Maximum"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Default Value</Label>
                          <Input
                            type="number"
                            value={field.config?.defaultValue || ""}
                            onChange={(e) =>
                              updateField("primary", index, {
                                config: {
                                  ...field.config,
                                  defaultValue:
                                    parseInt(e.target.value) || undefined,
                                },
                              })
                            }
                            placeholder="Default"
                          />
                        </div>
                      </div>
                    )}

                    {(field.type === "text" || field.type === "rich_text") && (
                      <div className="space-y-2">
                        <Label>Placeholder</Label>
                        <Input
                          value={field.config?.placeholder || ""}
                          onChange={(e) =>
                            updateField("primary", index, {
                              config: {
                                ...field.config,
                                placeholder: e.target.value,
                              },
                            })
                          }
                          placeholder="Enter text..."
                        />
                      </div>
                    )}
                  </div>
                ))}

                {primaryFields.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No primary fields added yet. Click "Add Primary Field" to
                    get started.
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="items" className="space-y-4">
              <div className="flex justify-end">
                <Button
                  type="button"
                  onClick={() => addField("items")}
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Item Field
                </Button>
              </div>

              <div className="space-y-4">
                {itemsFields.map((field, index) => (
                  <div
                    key={field.id}
                    className="border rounded-lg p-4 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <GripVertical className="h-5 w-5 text-gray-400 cursor-move" />
                        <Badge variant="outline">{field.type}</Badge>
                        <span className="font-medium">{field.label}</span>
                        {field.required && (
                          <Badge variant="destructive" className="text-xs">
                            Required
                          </Badge>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeField("items", index)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label>Field ID</Label>
                        <Input
                          value={field.id}
                          onChange={(e) =>
                            updateField("items", index, { id: e.target.value })
                          }
                          placeholder="field_id"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Label *</Label>
                        <Input
                          value={field.label}
                          onChange={(e) =>
                            updateField("items", index, {
                              label: e.target.value,
                            })
                          }
                          placeholder="Field Label"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Type</Label>
                        <Select
                          value={field.type}
                          onValueChange={(value: any) =>
                            updateField("items", index, { type: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {FIELD_TYPES.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex items-end space-x-2">
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={field.required || false}
                            onCheckedChange={(checked) =>
                              updateField("items", index, { required: checked })
                            }
                          />
                          <Label>Required</Label>
                        </div>
                      </div>
                    </div>

                    {/* Field-specific configuration for items */}
                    {field.type === "select" && (
                      <div className="space-y-2">
                        <Label>Options (comma-separated)</Label>
                        <Input
                          value={field.config?.options?.join(", ") || ""}
                          onChange={(e) =>
                            updateField("items", index, {
                              config: {
                                ...field.config,
                                options: e.target.value
                                  .split(",")
                                  .map((o) => o.trim()),
                              },
                            })
                          }
                          placeholder="Option 1, Option 2, Option 3"
                        />
                      </div>
                    )}
                  </div>
                ))}

                {itemsFields.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No item fields added yet. Add fields to create repeatable
                    items for this slice.
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <div className="flex justify-end space-x-4">
        <Button type="button" variant="outline">
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading
            ? "Saving..."
            : initialData
            ? "Update Slice"
            : "Create Slice"}
        </Button>
      </div>
    </form>
  );
};

export default SliceForm;
