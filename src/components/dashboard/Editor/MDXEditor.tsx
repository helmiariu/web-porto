import * as React from 'react';
import {
  MDXEditor,
  headingsPlugin,
  listsPlugin,
  quotePlugin,
  thematicBreakPlugin,
  markdownShortcutPlugin,
  linkPlugin,
  linkDialogPlugin,
  imagePlugin,
  tablePlugin,
  codeBlockPlugin,
  codeMirrorPlugin,
  toolbarPlugin,
  BoldItalicUnderlineToggles,
  UndoRedo,
  BlockTypeSelect,
  ListsToggle,
  CreateLink,
  InsertImage,
  InsertTable,
  ConditionalContents,
  ChangeCodeMirrorLanguage
} from '@mdxeditor/editor';
import '@mdxeditor/editor/style.css';

interface EditorProps {
  markdown: string;
  onChange: (markdown: string) => void;
  readOnly?: boolean;
}

export default function Editor({ markdown, onChange, readOnly = false }: EditorProps) {
  // Callback untuk menangani upload gambar dari tombol toolbar MDXEditor
  async function imageUploadHandler(image: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', image);
    formData.append('slug', 'editor-uploads'); // Simpan di folder editor-uploads di R2

    const response = await fetch('/api/admin/projects/upload-gallery', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Gagal mengunggah gambar ke R2.');
    }

    const data = await response.json();
    return data.path; // Mengembalikan URL path gambar dari R2
  }

  return (
    <div className="w-full border border-border rounded-lg bg-background text-foreground overflow-hidden dark:prose-invert">
      <MDXEditor
        markdown={markdown}
        onChange={onChange}
        readOnly={readOnly}
        plugins={[
          headingsPlugin(),
          listsPlugin(),
          quotePlugin(),
          thematicBreakPlugin(),
          markdownShortcutPlugin(),
          linkPlugin(),
          linkDialogPlugin(),
          tablePlugin(),
          codeBlockPlugin({ defaultCodeBlockLanguage: 'js' }),
          codeMirrorPlugin({
            codeBlockLanguages: {
              js: 'JavaScript',
              ts: 'TypeScript',
              tsx: 'React TSX',
              css: 'CSS',
              html: 'HTML',
              astro: 'Astro',
              bash: 'Bash/Shell'
            }
          }),
          imagePlugin({ imageUploadHandler }),
          toolbarPlugin({
            toolbarContents: () => (
              <div className="flex flex-wrap items-center gap-1.5 p-2 bg-muted/50 border-b border-border/80 w-full">
                <UndoRedo />
                <span className="w-px h-5 bg-border mx-1" />
                <BoldItalicUnderlineToggles />
                <span className="w-px h-5 bg-border mx-1" />
                <BlockTypeSelect />
                <ListsToggle />
                <span className="w-px h-5 bg-border mx-1" />
                <CreateLink />
                <InsertImage />
                <InsertTable />
                <ConditionalContents
                  options={[
                    {
                      when: (editor) => editor?.editorType === 'codeblock',
                      contents: () => <ChangeCodeMirrorLanguage />
                    }
                  ]}
                />
              </div>
            )
          })
        ]}
        contentEditableClassName="prose prose-sm dark:prose-invert max-w-none min-h-[350px] p-4 focus:outline-none scrollbar-thin overflow-y-auto"
      />
    </div>
  );
}
