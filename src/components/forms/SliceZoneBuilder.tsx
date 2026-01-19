import React, { useState } from "react";
import { Button } from "../../components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { Plus, GripVertical, Trash2, Eye, EyeOff } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/Select";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import FieldBuilder from "./FieldBuilder";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  // DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface SliceZoneBuilderProps {
  slices: any[];
  data: any[];
  onChange: (data: any[]) => void;
}

const SortableSlice: React.FC<{
  slice: any;
  sliceDefinition: any;
  index: number;
  onUpdate: (index: number, updates: any) => void;
  onDelete: (index: number) => void;
  onToggleVisibility: (index: number) => void;
}> = ({
  slice,
  sliceDefinition,
  index,
  onUpdate,
  onDelete,
  onToggleVisibility,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: slice.id || `slice-${index}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleFieldChange = (fieldId: string, value: any) => {
    onUpdate(index, {
      ...slice,
      primary: {
        ...slice.primary,
        [fieldId]: value,
      },
    });
  };

  const handleItemChange = (itemIndex: number, fieldId: string, value: any) => {
    const newItems = [...(slice.items || [])];
    newItems[itemIndex] = {
      ...newItems[itemIndex],
      [fieldId]: value,
    };
    onUpdate(index, {
      ...slice,
      items: newItems,
    });
  };

  const addItem = () => {
    const newItems = [...(slice.items || []), {}];
    onUpdate(index, {
      ...slice,
      items: newItems,
    });
  };

  const removeItem = (itemIndex: number) => {
    const newItems = [...(slice.items || [])];
    newItems.splice(itemIndex, 1);
    onUpdate(index, {
      ...slice,
      items: newItems,
    });
  };

  return (
    <div ref={setNodeRef} style={style} className="relative">
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div {...attributes} {...listeners} className="cursor-move">
                <GripVertical className="h-5 w-5 text-gray-400" />
              </div>
              <CardTitle className="text-lg">
                {sliceDefinition?.name || slice.slice_type}
              </CardTitle>
              <Badge variant="outline">{slice.slice_type}</Badge>
              {slice.slice_label && (
                <Badge variant="secondary">{slice.slice_label}</Badge>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onToggleVisibility(index)}
              >
                {slice.hidden ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onDelete(index)}
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </div>
          </div>
        </CardHeader>

        {!slice.hidden && (
          <CardContent className="space-y-6">
            {/* Slice Label */}
            <div className="space-y-2">
              <Label>Slice Label (Optional)</Label>
              <Input
                value={slice.slice_label || ""}
                onChange={(e) =>
                  onUpdate(index, {
                    ...slice,
                    slice_label: e.target.value,
                  })
                }
                placeholder="e.g., Main Hero, Gallery Section"
              />
            </div>

            {/* Primary Fields */}
            {sliceDefinition?.schema?.primary &&
              sliceDefinition.schema.primary.length > 0 && (
                <div className="space-y-4">
                  <Label className="text-sm font-semibold">
                    Primary Fields
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {sliceDefinition.schema.primary.map((field: any) => (
                      <div key={field.id} className="space-y-2">
                        <FieldBuilder
                          field={field}
                          value={slice.primary?.[field.id]}
                          onChange={(value) =>
                            handleFieldChange(field.id, value)
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {/* Repeatable Items */}
            {sliceDefinition?.schema?.items &&
              sliceDefinition.schema.items.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-semibold">Items</Label>
                    <Button type="button" onClick={addItem} size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Item
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {(slice.items || []).map((item: any, itemIndex: number) => (
                      <div
                        key={itemIndex}
                        className="border rounded-lg p-4 space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <Badge variant="outline">Item {itemIndex + 1}</Badge>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(itemIndex)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {sliceDefinition.schema.items.map((field: any) => (
                            <div key={field.id} className="space-y-2">
                              <FieldBuilder
                                field={field}
                                value={item[field.id]}
                                onChange={(value) =>
                                  handleItemChange(itemIndex, field.id, value)
                                }
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    {(slice.items || []).length === 0 && (
                      <div className="text-center py-4 text-gray-500 text-sm">
                        No items added yet. Click "Add Item" to create items.
                      </div>
                    )}
                  </div>
                </div>
              )}
          </CardContent>
        )}
      </Card>
    </div>
  );
};

const SliceZoneBuilder: React.FC<SliceZoneBuilderProps> = ({
  slices,
  data,
  onChange,
}) => {
  const [selectedSlice, setSelectedSlice] = useState<string>("");

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: any) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = data.findIndex(
        (item) => (item.id || `slice-${data.indexOf(item)}`) === active.id
      );
      const newIndex = data.findIndex(
        (item) => (item.id || `slice-${data.indexOf(item)}`) === over.id
      );

      const newData = arrayMove(data, oldIndex, newIndex);
      onChange(newData);
    }
  };

  const addSlice = () => {
    if (!selectedSlice) return;

    const sliceDefinition = slices.find((s) => s.sliceType === selectedSlice);
    if (!sliceDefinition) return;

    const newSlice = {
      id: `slice-${Date.now()}`,
      slice_type: selectedSlice,
      slice_label: "",
      primary: {},
      items: sliceDefinition.schema?.items ? [] : undefined,
      hidden: false,
    };

    onChange([...data, newSlice]);
    setSelectedSlice("");
  };

  const updateSlice = (index: number, updates: any) => {
    const newData = [...data];
    newData[index] = { ...newData[index], ...updates };
    onChange(newData);
  };

  const deleteSlice = (index: number) => {
    const newData = [...data];
    newData.splice(index, 1);
    onChange(newData);
  };

  const toggleSliceVisibility = (index: number) => {
    const newData = [...data];
    newData[index] = {
      ...newData[index],
      hidden: !newData[index].hidden,
    };
    onChange(newData);
  };

  return (
    <div className="space-y-4">
      {/* Add Slice Controls */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-end space-x-4">
            <div className="flex-1 space-y-2">
              <Label>Add New Slice</Label>
              <Select value={selectedSlice} onValueChange={setSelectedSlice}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a slice type" />
                </SelectTrigger>
                <SelectContent>
                  {slices.map((slice) => (
                    <SelectItem key={slice.id} value={slice.sliceType}>
                      {slice.name} ({slice.sliceType})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={addSlice} disabled={!selectedSlice}>
              <Plus className="h-4 w-4 mr-2" />
              Add Slice
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Slice Zone Content */}
      {data.length > 0 ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={data.map((item, index) => item.id || `slice-${index}`)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-4">
              {data.map((slice, index) => {
                const sliceDefinition = slices.find(
                  (s) => s.sliceType === slice.slice_type
                );
                return (
                  <SortableSlice
                    key={slice.id || `slice-${index}`}
                    slice={slice}
                    sliceDefinition={sliceDefinition}
                    index={index}
                    onUpdate={updateSlice}
                    onDelete={deleteSlice}
                    onToggleVisibility={toggleSliceVisibility}
                  />
                );
              })}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8 text-gray-500">
              <p className="mb-2">No slices added yet.</p>
              <p className="text-sm">
                Select a slice type above and click "Add Slice" to get started.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <div>
          {data.length} slice{data.length !== 1 ? "s" : ""} in document
        </div>
        <div>{data.filter((s) => s.hidden).length} hidden</div>
      </div>
    </div>
  );
};

export default SliceZoneBuilder;
