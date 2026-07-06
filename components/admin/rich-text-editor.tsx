"use client"

import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Underline from "@tiptap/extension-underline"
import TextAlign from "@tiptap/extension-text-align"
import { TextStyle } from "@tiptap/extension-text-style"
import { Color } from "@tiptap/extension-color"
import Highlight from "@tiptap/extension-highlight"
import Link from "@tiptap/extension-link"
import Image from "@tiptap/extension-image"
import Placeholder from "@tiptap/extension-placeholder"
import { useCallback, useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Link as LinkIcon,
  Image as ImageIcon,
  Quote,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Palette,
  Code,
  Undo,
  Redo,
  RemoveFormatting,
  Minus,
  Type,
  Upload,
  Loader2,
  LinkIcon as UrlIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface RichTextEditorProps {
  content: string
  onChange: (content: string) => void
  placeholder?: string
  className?: string
}

const colors = [
  "#000000", "#374151", "#6B7280", "#9CA3AF",
  "#EF4444", "#F97316", "#F59E0B", "#EAB308",
  "#22C55E", "#14B8A6", "#3B82F6", "#6366F1",
  "#8B5CF6", "#A855F7", "#EC4899", "#F43F5E",
]

const fontSizes = [
  { label: "Small", value: "0.875em" },
  { label: "Normal", value: "1em" },
  { label: "Large", value: "1.25em" },
  { label: "XL", value: "1.5em" },
  { label: "2XL", value: "2em" },
]

export default function RichTextEditor({
  content,
  onChange,
  placeholder = "Start writing...",
  className,
}: RichTextEditorProps) {
  const [mode, setMode] = useState<"visual" | "html">("visual")
  const [htmlContent, setHtmlContent] = useState(content)
  const [showLinkInput, setShowLinkInput] = useState(false)
  const [linkUrl, setLinkUrl] = useState("")
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [showHighlightPicker, setShowHighlightPicker] = useState(false)
  const [showFontSize, setShowFontSize] = useState(false)
  const [showImageMenu, setShowImageMenu] = useState(false)
  const [imageUrl, setImageUrl] = useState("")
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Underline,
      TextStyle,
      Color,
      Highlight.configure({
        multicolor: true,
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Link.configure({
        openOnClick: false,
      }),
      Image.configure({
        inline: true,
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      onChange(html)
      setHtmlContent(html)
    },
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none min-h-[200px] focus:outline-none p-4",
      },
    },
  })

  const setLink = useCallback(() => {
    if (!editor) return

    if (linkUrl === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run()
    } else {
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: linkUrl })
        .run()
    }
    setShowLinkInput(false)
    setLinkUrl("")
  }, [editor, linkUrl])

  const addImageFromUrl = useCallback(() => {
    if (imageUrl && editor) {
      editor.chain().focus().setImage({ src: imageUrl }).run()
      setImageUrl("")
      setShowImageMenu(false)
    }
  }, [editor, imageUrl])

  const handleImageUpload = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0 || !editor) return

    setIsUploadingImage(true)
    
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) continue

        const formData = new FormData()
        formData.append("file", file)

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        })

        const data = await response.json()
        
        if (!response.ok) {
          throw new Error(data.error || "Upload failed")
        }

        editor.chain().focus().setImage({ src: data.url }).run()
      }
      setShowImageMenu(false)
    } catch (error) {
      console.error("Image upload error:", error)
      alert(error instanceof Error ? error.message : "Failed to upload image. Please try again.")
    } finally {
      setIsUploadingImage(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }, [editor])

  const handleHtmlChange = (value: string) => {
    setHtmlContent(value)
    onChange(value)
    if (editor) {
      editor.commands.setContent(value)
    }
  }

  const handleModeChange = (newMode: string) => {
    if (newMode === "html" && editor) {
      setHtmlContent(editor.getHTML())
    }
    setMode(newMode as "visual" | "html")
  }

  if (!editor) {
    return null
  }

  const ToolbarButton = ({
    onClick,
    isActive,
    children,
    title,
  }: {
    onClick: () => void
    isActive?: boolean
    children: React.ReactNode
    title: string
  }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={cn(
        "p-2 rounded hover:bg-muted transition-colors",
        isActive && "bg-muted text-primary"
      )}
    >
      {children}
    </button>
  )

  return (
    <div className={cn("border rounded-lg overflow-hidden bg-background", className)}>
      <Tabs value={mode} onValueChange={handleModeChange}>
        <div className="border-b bg-muted/30 px-2 py-1 flex items-center justify-between">
          <TabsList className="h-8">
            <TabsTrigger value="visual" className="text-xs px-3 py-1">
              Visual Editor
            </TabsTrigger>
            <TabsTrigger value="html" className="text-xs px-3 py-1">
              HTML Code
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="visual" className="mt-0">
          {/* Toolbar */}
          <div className="border-b p-2 flex flex-wrap gap-1 items-center">
            {/* Undo/Redo */}
            <div className="flex items-center gap-0.5 border-r pr-2 mr-2">
              <ToolbarButton
                onClick={() => editor.chain().focus().undo().run()}
                title="Undo"
              >
                <Undo className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().redo().run()}
                title="Redo"
              >
                <Redo className="w-4 h-4" />
              </ToolbarButton>
            </div>

            {/* Headings */}
            <div className="flex items-center gap-0.5 border-r pr-2 mr-2">
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                isActive={editor.isActive("heading", { level: 1 })}
                title="Heading 1"
              >
                <Heading1 className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                isActive={editor.isActive("heading", { level: 2 })}
                title="Heading 2"
              >
                <Heading2 className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                isActive={editor.isActive("heading", { level: 3 })}
                title="Heading 3"
              >
                <Heading3 className="w-4 h-4" />
              </ToolbarButton>
            </div>

            {/* Text formatting */}
            <div className="flex items-center gap-0.5 border-r pr-2 mr-2">
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleBold().run()}
                isActive={editor.isActive("bold")}
                title="Bold"
              >
                <Bold className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleItalic().run()}
                isActive={editor.isActive("italic")}
                title="Italic"
              >
                <Italic className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                isActive={editor.isActive("underline")}
                title="Underline"
              >
                <UnderlineIcon className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleStrike().run()}
                isActive={editor.isActive("strike")}
                title="Strikethrough"
              >
                <Strikethrough className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleCode().run()}
                isActive={editor.isActive("code")}
                title="Code"
              >
                <Code className="w-4 h-4" />
              </ToolbarButton>
            </div>

            {/* Colors */}
            <div className="flex items-center gap-0.5 border-r pr-2 mr-2 relative">
              <div className="relative">
                <ToolbarButton
                  onClick={() => {
                    setShowColorPicker(!showColorPicker)
                    setShowHighlightPicker(false)
                    setShowFontSize(false)
                  }}
                  title="Text Color"
                >
                  <Palette className="w-4 h-4" />
                </ToolbarButton>
                {showColorPicker && (
                  <div className="absolute top-full left-0 mt-1 p-2 bg-background border rounded-lg shadow-lg z-10 grid grid-cols-4 gap-1">
                    {colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => {
                          editor.chain().focus().setColor(color).run()
                          setShowColorPicker(false)
                        }}
                        className="w-6 h-6 rounded border"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                )}
              </div>
              <div className="relative">
                <ToolbarButton
                  onClick={() => {
                    setShowHighlightPicker(!showHighlightPicker)
                    setShowColorPicker(false)
                    setShowFontSize(false)
                  }}
                  isActive={editor.isActive("highlight")}
                  title="Highlight"
                >
                  <Highlighter className="w-4 h-4" />
                </ToolbarButton>
                {showHighlightPicker && (
                  <div className="absolute top-full left-0 mt-1 p-2 bg-background border rounded-lg shadow-lg z-10 grid grid-cols-4 gap-1">
                    {colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => {
                          editor.chain().focus().toggleHighlight({ color }).run()
                          setShowHighlightPicker(false)
                        }}
                        className="w-6 h-6 rounded border"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        editor.chain().focus().unsetHighlight().run()
                        setShowHighlightPicker(false)
                      }}
                      className="w-6 h-6 rounded border flex items-center justify-center text-xs"
                    >
                      <RemoveFormatting className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Alignment */}
            <div className="flex items-center gap-0.5 border-r pr-2 mr-2">
              <ToolbarButton
                onClick={() => editor.chain().focus().setTextAlign("left").run()}
                isActive={editor.isActive({ textAlign: "left" })}
                title="Align Left"
              >
                <AlignLeft className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().setTextAlign("center").run()}
                isActive={editor.isActive({ textAlign: "center" })}
                title="Align Center"
              >
                <AlignCenter className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().setTextAlign("right").run()}
                isActive={editor.isActive({ textAlign: "right" })}
                title="Align Right"
              >
                <AlignRight className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().setTextAlign("justify").run()}
                isActive={editor.isActive({ textAlign: "justify" })}
                title="Justify"
              >
                <AlignJustify className="w-4 h-4" />
              </ToolbarButton>
            </div>

            {/* Lists */}
            <div className="flex items-center gap-0.5 border-r pr-2 mr-2">
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                isActive={editor.isActive("bulletList")}
                title="Bullet List"
              >
                <List className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                isActive={editor.isActive("orderedList")}
                title="Numbered List"
              >
                <ListOrdered className="w-4 h-4" />
              </ToolbarButton>
            </div>

            {/* Block elements */}
            <div className="flex items-center gap-0.5 border-r pr-2 mr-2">
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                isActive={editor.isActive("blockquote")}
                title="Quote"
              >
                <Quote className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().setHorizontalRule().run()}
                title="Horizontal Rule"
              >
                <Minus className="w-4 h-4" />
              </ToolbarButton>
            </div>

            {/* Link and Image */}
            <div className="flex items-center gap-0.5 relative">
              <div className="relative">
                <ToolbarButton
                  onClick={() => setShowLinkInput(!showLinkInput)}
                  isActive={editor.isActive("link")}
                  title="Link"
                >
                  <LinkIcon className="w-4 h-4" />
                </ToolbarButton>
                {showLinkInput && (
                  <div className="absolute top-full left-0 mt-1 p-2 bg-background border rounded-lg shadow-lg z-10 flex gap-2">
                    <Input
                      type="url"
                      placeholder="https://..."
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      className="w-48 h-8 text-sm"
                    />
                    <Button size="sm" onClick={setLink} className="h-8">
                      Add
                    </Button>
                  </div>
                )}
              </div>
              <div className="relative">
                <ToolbarButton
                  onClick={() => {
                    setShowImageMenu(!showImageMenu)
                    setShowLinkInput(false)
                    setShowColorPicker(false)
                    setShowHighlightPicker(false)
                  }}
                  title="Insert Image"
                >
                  <ImageIcon className="w-4 h-4" />
                </ToolbarButton>
                {showImageMenu && (
                  <div className="absolute top-full right-0 mt-1 p-3 bg-background border rounded-lg shadow-lg z-10 w-64">
                    <div className="space-y-3">
                      {/* Upload from device */}
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                          Upload from device
                        </label>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={(e) => handleImageUpload(e.target.files)}
                          className="hidden"
                          id="image-upload"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="w-full"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isUploadingImage}
                        >
                          {isUploadingImage ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <Upload className="w-4 h-4 mr-2" />
                              Choose Files
                            </>
                          )}
                        </Button>
                      </div>

                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs">
                          <span className="bg-background px-2 text-muted-foreground">or</span>
                        </div>
                      </div>

                      {/* Insert from URL */}
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                          Insert from URL
                        </label>
                        <div className="flex gap-2">
                          <Input
                            type="url"
                            placeholder="https://..."
                            value={imageUrl}
                            onChange={(e) => setImageUrl(e.target.value)}
                            className="h-8 text-sm"
                          />
                          <Button
                            type="button"
                            size="sm"
                            onClick={addImageFromUrl}
                            className="h-8 px-3"
                            disabled={!imageUrl}
                          >
                            Add
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Clear formatting */}
            <div className="flex items-center ml-auto">
              <ToolbarButton
                onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
                title="Clear Formatting"
              >
                <RemoveFormatting className="w-4 h-4" />
              </ToolbarButton>
            </div>
          </div>

          {/* Editor content */}
          <EditorContent
            editor={editor}
            className="min-h-[200px] [&_.ProseMirror]:min-h-[200px] [&_.ProseMirror_p.is-editor-empty:first-child::before]:text-muted-foreground [&_.ProseMirror_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&_.ProseMirror_p.is-editor-empty:first-child::before]:float-left [&_.ProseMirror_p.is-editor-empty:first-child::before]:h-0 [&_.ProseMirror_p.is-editor-empty:first-child::before]:pointer-events-none"
          />
        </TabsContent>

        <TabsContent value="html" className="mt-0">
          <Textarea
            value={htmlContent}
            onChange={(e) => handleHtmlChange(e.target.value)}
            className="min-h-[300px] font-mono text-sm border-0 rounded-none resize-none focus-visible:ring-0"
            placeholder="Enter HTML code..."
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
