"use client";

import * as React from "react";
import ImageExtension from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import StarterKit from "@tiptap/starter-kit";
import { EditorContent, useEditor } from "@tiptap/react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Eye,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Loader2,
  Maximize2,
  Minimize2,
  Pencil,
  Quote,
  Redo,
  Strikethrough,
  Undo,
} from "lucide-react";

import mediaApis from "@/apis/media.api";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
};

const CONTENT_STYLES =
  "text-sm text-foreground [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:mt-3 [&_h3]:mb-1.5 [&_p]:mb-2.5 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-2.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-2.5 [&_blockquote]:border-l-4 [&_blockquote]:border-primary/40 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-muted-foreground [&_img]:rounded-xl [&_img]:max-w-full [&_img]:h-auto [&_img]:my-4 [&_img]:border [&_img]:border-border/60";

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Nhập nội dung...",
  className,
}: RichTextEditorProps) {
  const [uploadingImage, setUploadingImage] = React.useState(false);
  const [isPreview, setIsPreview] = React.useState(false);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          class: "rounded-xl max-w-full h-auto my-4 border border-border/60",
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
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

  const ToolbarBtn = ({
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
  }) => (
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
    </div>
  );
}
