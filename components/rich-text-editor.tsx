"use client";

import * as React from "react";
import { Color } from "@tiptap/extension-color";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { Table } from "@tiptap/extension-table";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { TableRow } from "@tiptap/extension-table-row";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import StarterKit from "@tiptap/starter-kit";
import { EditorContent, useEditor } from "@tiptap/react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Columns3,
  Eye,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Maximize2,
  Minimize2,
  Palette,
  Pencil,
  Quote,
  Redo,
  Rows3,
  Strikethrough,
  Table2,
  Trash2,
  Undo,
  Unlink,
} from "lucide-react";

import mediaApis from "@/apis/media.api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
};

const CONTENT_STYLES =
  "text-sm text-foreground [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:mt-3 [&_h3]:mb-1.5 [&_p]:mb-2.5 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-2.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-2.5 [&_blockquote]:border-l-4 [&_blockquote]:border-primary/40 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-muted-foreground [&_img]:rounded-xl [&_img]:max-w-full [&_img]:h-auto [&_img]:my-4 [&_img]:border [&_img]:border-border/60 [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_table]:w-full [&_table]:border-collapse [&_table]:my-4 [&_table]:border [&_table]:border-zinc-400 dark:[&_table]:border-zinc-600 [&_th]:border [&_th]:border-zinc-400 dark:[&_th]:border-zinc-600 [&_th]:bg-muted [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-bold [&_td]:border [&_td]:border-zinc-400 dark:[&_td]:border-zinc-600 [&_td]:px-3 [&_td]:py-2";

function ToolbarBtn({
  onClick,
  active,
  disabled,
  title,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-lg text-sm transition-colors cursor-pointer disabled:opacity-40",
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Nhập nội dung...",
  className,
}: RichTextEditorProps) {
  const [uploadingImage, setUploadingImage] = React.useState(false);
  const [isPreview, setIsPreview] = React.useState(false);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [linkDialogOpen, setLinkDialogOpen] = React.useState(false);
  const [linkUrl, setLinkUrl] = React.useState("");
  const [linkOpenInNewTab, setLinkOpenInNewTab] = React.useState(true);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: false,
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          class: "rounded-xl max-w-full h-auto my-4 border border-border/60",
        },
      }),
      LinkExtension.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          class: "text-primary underline underline-offset-2",
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      TextStyle,
      Color,
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: value,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: cn(
          "px-4 py-3 focus:outline-none [&_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&_p.is-editor-empty:first-child::before]:text-muted-foreground/60 [&_p.is-editor-empty:first-child::before]:float-left [&_p.is-editor-empty:first-child::before]:pointer-events-none [&_p.is-editor-empty:first-child::before]:h-0",
          CONTENT_STYLES,
        ),
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  // Đồng bộ nội dung khi chuyển tab ngôn ngữ hoặc khi tự động dịch điền vào
  React.useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML()) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [value, editor]);

  // Nhấn Esc để thoát chế độ toàn màn hình
  React.useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullscreen]);

  const handleOpenLinkDialog = () => {
    if (!editor) return;
    const attrs = editor.getAttributes("link");
    setLinkUrl((attrs.href as string) || "");
    setLinkOpenInNewTab(attrs.target ? attrs.target === "_blank" : true);
    setLinkDialogOpen(true);
  };

  const handleSaveLink = () => {
    if (!editor) return;
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinkDialogOpen(false);
      return;
    }
    const normalizedUrl =
      /^https?:\/\//i.test(trimmed) ||
      trimmed.startsWith("/") ||
      trimmed.startsWith("mailto:") ||
      trimmed.startsWith("tel:")
        ? trimmed
        : `https://${trimmed}`;

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({
        href: normalizedUrl,
        target: linkOpenInNewTab ? "_blank" : null,
        rel: linkOpenInNewTab ? "noopener noreferrer" : null,
      })
      .run();
    setLinkDialogOpen(false);
  };

  const handleInsertImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !editor) return;

    setUploadingImage(true);
    try {
      const res = await mediaApis.uploadImage(file);
      editor.chain().focus().setImage({ src: res.payload.url }).run();
    } catch {
      toast.add({
        title: "Chèn ảnh thất bại",
        description: "Không thể tải ảnh lên máy chủ (tối đa 10MB).",
        type: "error",
      });
    } finally {
      setUploadingImage(false);
    }
  };

  return (
    <div
      className={cn(
        "overflow-hidden border border-border/80 bg-background transition-all",
        isFullscreen
          ? "fixed inset-0 z-50 flex flex-col rounded-none"
          : "rounded-xl focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20",
        className,
      )}
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-muted/40 px-2.5 py-2 shrink-0">
        <div className="flex flex-wrap items-center gap-1">
          <ToolbarBtn
            title="In đậm"
            active={editor?.isActive("bold")}
            disabled={isPreview}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          >
            <Bold className="size-4" />
          </ToolbarBtn>
          <ToolbarBtn
            title="In nghiêng"
            active={editor?.isActive("italic")}
            disabled={isPreview}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
          >
            <Italic className="size-4" />
          </ToolbarBtn>
          <ToolbarBtn
            title="Gạch ngang"
            active={editor?.isActive("strike")}
            disabled={isPreview}
            onClick={() => editor?.chain().focus().toggleStrike().run()}
          >
            <Strikethrough className="size-4" />
          </ToolbarBtn>

          {/* Chọn màu chữ */}
          <label
            title="Chọn màu chữ"
            className={cn(
              "relative inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer",
              isPreview && "pointer-events-none opacity-40",
            )}
          >
            <Palette
              className="size-4"
              style={{
                color:
                  (editor?.getAttributes("textStyle")?.color as string) ||
                  undefined,
              }}
            />
            <input
              type="color"
              disabled={isPreview}
              value={
                (editor?.getAttributes("textStyle")?.color as string) ||
                "#000000"
              }
              onChange={(e) =>
                editor?.chain().focus().setColor(e.target.value).run()
              }
              className="sr-only"
            />
          </label>
          {editor?.getAttributes("textStyle")?.color && (
            <ToolbarBtn
              title="Xóa màu chữ (về mặc định)"
              disabled={isPreview}
              onClick={() => editor?.chain().focus().unsetColor().run()}
            >
              <span className="text-[11px] font-black leading-none">A×</span>
            </ToolbarBtn>
          )}

          <div className="mx-1 h-5 w-px bg-border" />

          <ToolbarBtn
            title="Tiêu đề H2"
            active={editor?.isActive("heading", { level: 2 })}
            disabled={isPreview}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            <Heading2 className="size-4" />
          </ToolbarBtn>
          <ToolbarBtn
            title="Tiêu đề H3"
            active={editor?.isActive("heading", { level: 3 })}
            disabled={isPreview}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 3 }).run()
            }
          >
            <Heading3 className="size-4" />
          </ToolbarBtn>

          <div className="mx-1 h-5 w-px bg-border" />

          <ToolbarBtn
            title="Danh sách gạch đầu dòng"
            active={editor?.isActive("bulletList")}
            disabled={isPreview}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          >
            <List className="size-4" />
          </ToolbarBtn>
          <ToolbarBtn
            title="Danh sách đánh số"
            active={editor?.isActive("orderedList")}
            disabled={isPreview}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered className="size-4" />
          </ToolbarBtn>
          <ToolbarBtn
            title="Trích dẫn"
            active={editor?.isActive("blockquote")}
            disabled={isPreview}
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          >
            <Quote className="size-4" />
          </ToolbarBtn>

          <div className="mx-1 h-5 w-px bg-border" />

          <ToolbarBtn
            title="Căn trái"
            active={editor?.isActive({ textAlign: "left" })}
            disabled={isPreview}
            onClick={() => editor?.chain().focus().setTextAlign("left").run()}
          >
            <AlignLeft className="size-4" />
          </ToolbarBtn>
          <ToolbarBtn
            title="Căn giữa"
            active={editor?.isActive({ textAlign: "center" })}
            disabled={isPreview}
            onClick={() => editor?.chain().focus().setTextAlign("center").run()}
          >
            <AlignCenter className="size-4" />
          </ToolbarBtn>
          <ToolbarBtn
            title="Căn phải"
            active={editor?.isActive({ textAlign: "right" })}
            disabled={isPreview}
            onClick={() => editor?.chain().focus().setTextAlign("right").run()}
          >
            <AlignRight className="size-4" />
          </ToolbarBtn>
          <ToolbarBtn
            title="Căn đều"
            active={editor?.isActive({ textAlign: "justify" })}
            disabled={isPreview}
            onClick={() =>
              editor?.chain().focus().setTextAlign("justify").run()
            }
          >
            <AlignJustify className="size-4" />
          </ToolbarBtn>

          <div className="mx-1 h-5 w-px bg-border" />

          <ToolbarBtn
            title="Chèn / sửa liên kết"
            active={editor?.isActive("link")}
            disabled={isPreview}
            onClick={handleOpenLinkDialog}
          >
            <Link2 className="size-4" />
          </ToolbarBtn>
          {editor?.isActive("link") && (
            <ToolbarBtn
              title="Gỡ liên kết"
              disabled={isPreview}
              onClick={() => editor?.chain().focus().unsetLink().run()}
            >
              <Unlink className="size-4" />
            </ToolbarBtn>
          )}

          <ToolbarBtn
            title="Chèn ảnh vào nội dung"
            disabled={isPreview || uploadingImage}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploadingImage ? (
              <Loader2 className="size-4 animate-spin text-primary" />
            ) : (
              <ImagePlus className="size-4" />
            )}
          </ToolbarBtn>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleInsertImage}
          />

          <div className="mx-1 h-5 w-px bg-border" />

          {/* Tạo & quản lý bảng */}
          <ToolbarBtn
            title="Chèn bảng (3×3)"
            active={editor?.isActive("table")}
            disabled={isPreview}
            onClick={() =>
              editor
                ?.chain()
                .focus()
                .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                .run()
            }
          >
            <Table2 className="size-4" />
          </ToolbarBtn>
          {editor?.isActive("table") && (
            <>
              <ToolbarBtn
                title="Thêm cột bên phải"
                disabled={isPreview}
                onClick={() => editor?.chain().focus().addColumnAfter().run()}
              >
                <Columns3 className="size-4" />
              </ToolbarBtn>
              <ToolbarBtn
                title="Xóa cột hiện tại"
                disabled={isPreview}
                onClick={() => editor?.chain().focus().deleteColumn().run()}
              >
                <span className="text-[11px] font-black leading-none text-destructive">
                  C−
                </span>
              </ToolbarBtn>
              <ToolbarBtn
                title="Thêm dòng bên dưới"
                disabled={isPreview}
                onClick={() => editor?.chain().focus().addRowAfter().run()}
              >
                <Rows3 className="size-4" />
              </ToolbarBtn>
              <ToolbarBtn
                title="Xóa dòng hiện tại"
                disabled={isPreview}
                onClick={() => editor?.chain().focus().deleteRow().run()}
              >
                <span className="text-[11px] font-black leading-none text-destructive">
                  R−
                </span>
              </ToolbarBtn>
              <ToolbarBtn
                title="Xóa bảng"
                disabled={isPreview}
                onClick={() => editor?.chain().focus().deleteTable().run()}
              >
                <Trash2 className="size-4 text-destructive" />
              </ToolbarBtn>
            </>
          )}

          <div className="mx-1 h-5 w-px bg-border" />

          <ToolbarBtn
            title="Hoàn tác"
            disabled={isPreview || !editor?.can().undo()}
            onClick={() => editor?.chain().focus().undo().run()}
          >
            <Undo className="size-4" />
          </ToolbarBtn>
          <ToolbarBtn
            title="Làm lại"
            disabled={isPreview || !editor?.can().redo()}
            onClick={() => editor?.chain().focus().redo().run()}
          >
            <Redo className="size-4" />
          </ToolbarBtn>
        </div>

        {/* Bên phải: Nút Xem trước & Phóng to toàn màn hình */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsPreview((prev) => !prev)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer",
              isPreview
                ? "bg-primary text-primary-foreground"
                : "border border-border/80 bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {isPreview ? (
              <>
                <Pencil className="size-3.5" />
                <span>Soạn thảo</span>
              </>
            ) : (
              <>
                <Eye className="size-3.5" />
                <span>Xem trước</span>
              </>
            )}
          </button>

          <ToolbarBtn
            title={isFullscreen ? "Thu nhỏ (Esc)" : "Phóng to toàn màn hình"}
            active={isFullscreen}
            onClick={() => setIsFullscreen((prev) => !prev)}
          >
            {isFullscreen ? (
              <Minimize2 className="size-4" />
            ) : (
              <Maximize2 className="size-4" />
            )}
          </ToolbarBtn>
        </div>
      </div>

      {/* Vùng soạn thảo hoặc Xem trước */}
      <div
        className={cn(
          "overflow-y-auto",
          isFullscreen ? "flex-1 p-4 sm:p-6" : "min-h-[240px] max-h-[520px]",
        )}
      >
        {isPreview ? (
          <div className={cn("mx-auto max-w-4xl px-4 py-3", CONTENT_STYLES)}>
            {value && value !== "<p></p>" ? (
              <div dangerouslySetInnerHTML={{ __html: value }} />
            ) : (
              <p className="text-muted-foreground italic">
                Chưa có nội dung để xem trước.
              </p>
            )}
          </div>
        ) : (
          <EditorContent
            editor={editor}
            className={isFullscreen ? "mx-auto max-w-4xl" : undefined}
          />
        )}
      </div>

      {/* Dialog chèn / sửa liên kết */}
      <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-black uppercase">
              Chèn liên kết
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-1">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Đường dẫn (URL)
              </label>
              <input
                type="text"
                autoFocus
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSaveLink();
                  }
                }}
                placeholder="https://giakekimphu.com/san-pham/..."
                className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={linkOpenInNewTab}
                onChange={(e) => setLinkOpenInNewTab(e.target.checked)}
                className="size-4 accent-primary rounded cursor-pointer"
              />
              <span>Mở liên kết trong tab mới</span>
            </label>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLinkDialogOpen(false)}
                className="rounded-xl border border-border/80 bg-card px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSaveLink}
                className="rounded-xl bg-primary px-5 py-2 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors cursor-pointer"
              >
                Áp dụng
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
