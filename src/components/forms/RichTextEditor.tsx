import React from "react";
import { Textarea } from "../../components/ui/Textarea";
import { Bold, Italic, List, ListOrdered, Link } from "lucide-react";
import { Button } from "../../components/ui/Button";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = "Enter rich text...",
  className,
}) => {
  const insertTag = (startTag: string, endTag: string = "") => {
    const textarea = document.createElement("textarea");
    textarea.innerHTML = value || "";
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    const newText =
      value.substring(0, start) +
      startTag +
      selectedText +
      endTag +
      value.substring(end);
    onChange(newText);
  };

  const formatBold = () => insertTag("<strong>", "</strong>");
  const formatItalic = () => insertTag("<em>", "</em>");
  const formatList = () => insertTag("<ul>\n<li>", "</li>\n</ul>");
  const formatOrderedList = () => insertTag("<ol>\n<li>", "</li>\n</ol>");
  const formatLink = () => {
    const url = prompt("Enter URL:");
    if (url) {
      insertTag(`<a href="${url}">`, "</a>");
    }
  };

  return (
    <div className={className}>
      {/* Toolbar */}
      <div className="flex items-center space-x-1 mb-2 border rounded-t-lg p-2 bg-gray-50">
        <Button type="button" variant="ghost" size="sm" onClick={formatBold}>
          <Bold className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={formatItalic}>
          <Italic className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={formatList}>
          <List className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={formatOrderedList}
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={formatLink}>
          <Link className="h-4 w-4" />
        </Button>
      </div>

      {/* Text Area */}
      <Textarea
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={6}
        className="rounded-t-none"
      />

      {/* Preview */}
      {value && (
        <div className="mt-4 p-4 border rounded-lg bg-gray-50">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Preview:</h4>
          <div
            className="prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: value }}
          />
        </div>
      )}
    </div>
  );
};

export default RichTextEditor;
