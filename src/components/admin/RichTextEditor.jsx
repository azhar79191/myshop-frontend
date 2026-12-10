import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import { useCallback, useRef } from 'react'
import { blogApi } from '../../api/blogApi'
import { toast } from '../../i18n/localizedToast'
import {
  Bold, Italic, Heading2, Heading3, List, ListOrdered,
  Quote, Minus, Image as ImageIcon, Link as LinkIcon, Undo, Redo,
} from 'lucide-react'

const ToolbarBtn = ({ onClick, active, title, children }) => (
  <button
    type="button"
    onMouseDown={(e) => { e.preventDefault(); onClick() }}
    title={title}
    className={`p-1.5 rounded text-sm transition-colors ${active ? 'bg-primary text-white' : 'text-primary-300 hover:bg-primary/10 hover:text-primary'}`}
  >
    {children}
  </button>
)

const Divider = () => <span className="w-px h-5 bg-primary-100 mx-0.5 self-center" />

export default function RichTextEditor({ value, onChange, placeholder = 'Start writing...', dir = 'ltr' }) {
  const fileRef = useRef(null)
  const [uploading, setUploading] = [false, () => {}]

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      Image.configure({ inline: false, allowBase64: false }),
      Link.configure({ openOnClick: false, HTMLAttributes: { rel: 'noopener noreferrer' } }),
      Placeholder.configure({ placeholder }),
    ],
    content: value || '',
    onUpdate: ({ editor: e }) => onChange(e.getHTML()),
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[320px] px-4 py-3',
        dir,
      },
    },
  })

  const handleImageUpload = useCallback(async (file) => {
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Use JPEG, PNG or WebP images only')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB')
      return
    }
    setUploading(true)
    try {
      const res = await blogApi.uploadImage(file)
      const url = res.data?.data?.url
      if (url && editor) editor.chain().focus().setImage({ src: url, alt: file.name.replace(/\.[^.]+$/, '') }).run()
    } catch {
      toast.error('Image upload failed')
    } finally {
      setUploading(false)
    }
  }, [editor])

  const handleLink = useCallback(() => {
    if (!editor) return
    const prev = editor.getAttributes('link').href || ''
    const url = window.prompt('Enter URL', prev)
    if (url === null) return
    if (url === '') { editor.chain().focus().unsetLink().run(); return }
    editor.chain().focus().setLink({ href: url }).run()
  }, [editor])

  if (!editor) return null

  return (
    <div className="border border-primary-100 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-gold focus-within:border-transparent">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-primary-100 bg-gray-50">
        <ToolbarBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold"><Bold size={14} /></ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic"><Italic size={14} /></ToolbarBtn>
        <Divider />
        <ToolbarBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="Heading 2"><Heading2 size={14} /></ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="Heading 3"><Heading3 size={14} /></ToolbarBtn>
        <Divider />
        <ToolbarBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet list"><List size={14} /></ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Numbered list"><ListOrdered size={14} /></ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Blockquote"><Quote size={14} /></ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} active={false} title="Divider"><Minus size={14} /></ToolbarBtn>
        <Divider />
        <ToolbarBtn onClick={handleLink} active={editor.isActive('link')} title="Insert link"><LinkIcon size={14} /></ToolbarBtn>
        <ToolbarBtn
          onClick={() => fileRef.current?.click()}
          active={false}
          title="Insert image"
        >
          <ImageIcon size={14} />
        </ToolbarBtn>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => { handleImageUpload(e.target.files?.[0]); e.target.value = '' }}
        />
        <Divider />
        <ToolbarBtn onClick={() => editor.chain().focus().undo().run()} active={false} title="Undo"><Undo size={14} /></ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().redo().run()} active={false} title="Redo"><Redo size={14} /></ToolbarBtn>
        <span className="ml-auto text-xs text-primary-300 pr-1">Rich Text</span>
      </div>

      {/* Editor area */}
      <EditorContent editor={editor} />

      {/* Character count */}
      <div className="px-4 py-1.5 border-t border-primary-100 bg-gray-50 text-xs text-primary-300 text-right">
        {editor.storage.characterCount?.characters?.() ?? editor.getText().length} characters
      </div>
    </div>
  )
}
