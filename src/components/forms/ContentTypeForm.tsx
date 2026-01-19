import React from "react";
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
import { Switch } from "../../components/ui/Switch";
import { Badge } from "../../components/ui/Badge";
import { CONTENT_TYPE_FIELD_TYPES } from "../../lib/constants";

const contentTypeSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  schema: z.object({
    fields: z.array(
      z.object({
        id: z.string().min(1, "Field ID is required"),
        type: z.enum(["text", "uid", "boolean", "number", "date", "select"]),
        label: z.string().min(1, "Label is required"),
        required: z.boolean().optional(),
        config: z.record(z.any()).optional(),
      })
    ),
  }),
});

type ContentTypeFormData = z.infer<typeof contentTypeSchema>;

interface ContentTypeFormProps {
  initialData?: any;
  onSubmit: (data: ContentTypeFormData) => Promise<void>;
  isLoading?: boolean;
}

const ContentTypeForm: React.FC<ContentTypeFormProps> = ({
  initialData,
  onSubmit,
  isLoading = false,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<ContentTypeFormData>({
    resolver: zodResolver(contentTypeSchema),
    defaultValues: initialData || {
      name: "",
      description: "",
      schema: {
        fields: [
          { id: "title", type: "text", label: "Title", required: true },
          { id: "uid", type: "uid", label: "URL Slug", required: true },
        ],
      },
    },
  });

  const fields = watch("schema.fields");

  const handleFormSubmit = async (data: ContentTypeFormData) => {
    await onSubmit(data);
  };

  const addField = () => {
    const newField = {
      id: `field_${Date.now()}`,
      type: "text" as const,
      label: "New Field",
      required: false,
      config: {},
    };
    setValue("schema.fields", [...fields, newField]);
  };

  const removeField = (index: number) => {
    const newFields = [...fields];
    newFields.splice(index, 1);
    setValue("schema.fields", newFields);
  };

  const updateField = (index: number, updates: Partial<any>) => {
    const newFields = [...fields];
    newFields[index] = { ...newFields[index], ...updates };
    setValue("schema.fields", newFields);
  };

  const moveField = (fromIndex: number, toIndex: number) => {
    const newFields = [...fields];
    const [removed] = newFields.splice(fromIndex, 1);
    newFields.splice(toIndex, 0, removed);
    setValue("schema.fields", newFields);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Content Type Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="e.g., page, blog_post"
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                {...register("description")}
                placeholder="Describe this content type"
                rows={2}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Fields</CardTitle>
            <Button type="button" onClick={addField} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Field
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="border rounded-lg p-4 space-y-4">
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
                    onClick={() => removeField(index)}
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
                        updateField(index, { id: e.target.value })
                      }
                      placeholder="field_id"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Label *</Label>
                    <Input
                      value={field.label}
                      onChange={(e) =>
                        updateField(index, { label: e.target.value })
                      }
                      placeholder="Field Label"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select
                      value={field.type}
                      onValueChange={(value: any) =>
                        updateField(index, { type: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CONTENT_TYPE_FIELD_TYPES.map((type) => (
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
                          updateField(index, { required: checked })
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
                        updateField(index, {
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

                {(field.type === "number" || field.type === "date") && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Placeholder</Label>
                      <Input
                        value={field.config?.placeholder || ""}
                        onChange={(e) =>
                          updateField(index, {
                            config: {
                              ...field.config,
                              placeholder: e.target.value,
                            },
                          })
                        }
                        placeholder="Enter a number..."
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}

            {fields.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No fields added yet. Click "Add Field" to get started.
              </div>
            )}
          </div>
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
            ? "Update Content Type"
            : "Create Content Type"}
        </Button>
      </div>
    </form>
  );
};

export default ContentTypeForm;
