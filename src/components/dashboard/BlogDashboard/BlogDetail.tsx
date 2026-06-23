import * as React from 'react';
import { Save, Upload, X, Check, Star, Eye, EyeOff, Edit } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { ProjectDetailRenderer } from '../../components/ProjectDetailRenderer';
import type { Blog } from './types';
import { MDXEditorWrapper } from '../Editor/MDXEditorWrapper';

interface BlogDetailProps {
  selectedBlog: Blog | null;
  onClose: () => void;
  onSave: (formData: FormData) => Promise<void>;
  saving: boolean;
}

export function BlogDetail({
  selectedBlog,
  onClose,
  onSave,
  saving,
}: BlogDetailProps) {
  // Form States
  const [title, setTitle] = React.useState('');
  const [slug, setSlug] = React.useState('');
  const [subtitle, setSubtitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [summary, setSummary] = React.useState('');
  const [content, setContent] = React.useState('');
  const [tagsInput, setTagsInput] = React.useState('');
  const [isFeatured, setIsFeatured] = React.useState(false);
  const [isHidden, setIsHidden] = React.useState(false);
  const [heroImageUrl, setHeroImageUrl] = React.useState('');
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState('');

  // UI States
  const [activeTab, setActiveTab] = React.useState<'edit' | 'preview'>('edit');
  const [msg, setMsg] = React.useState('');

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const loadedBlogIdRef = React.useRef<number | null | undefined>(undefined);

  // Load blog values into state
  React.useEffect(() => {
    // Coba muat dari draft sessionStorage terlebih dahulu
    const draftStr = sessionStorage.getItem('admin_blog_draft');
    if (draftStr) {
      try {
        const draft = JSON.parse(draftStr);
        const currentId = selectedBlog ? selectedBlog.id : null;
        if (draft.blogId === currentId) {
          setTitle(draft.title || '');
          setSlug(draft.slug || '');
          setSubtitle(draft.subtitle || '');
          setDescription(draft.description || '');
          setSummary(draft.summary || '');
          setContent(draft.content || '');
          setTagsInput(draft.tagsInput || '');
          setIsFeatured(draft.isFeatured || false);
          setIsHidden(draft.isHidden || false);
          setHeroImageUrl(draft.heroImageUrl || '');
          setImageFile(null);
          setImagePreview(draft.imagePreview || '');
          setMsg('');
          setActiveTab('edit');
          loadedBlogIdRef.current = currentId;
          return;
        }
      } catch (e) {
        console.error("Gagal memuat draft blog dari sessionStorage:", e);
      }
    }

    if (selectedBlog) {
      setTitle(selectedBlog.title);
      setSlug(selectedBlog.slug);
      setSubtitle(selectedBlog.subtitle || '');
      setDescription(selectedBlog.description);
      setSummary(selectedBlog.summary || '');
      setContent(selectedBlog.content);
      setIsFeatured(selectedBlog.isFeatured);
      setIsHidden(selectedBlog.isHidden || false);
      setHeroImageUrl(selectedBlog.image || '');
      setImageFile(null);
      setImagePreview(selectedBlog.image || '');

      let parsedTags: string[] = [];
      try {
        parsedTags = JSON.parse(selectedBlog.tags || '[]');
      } catch (e) { }
      setTagsInput(parsedTags.join(', '));
      loadedBlogIdRef.current = selectedBlog.id;
    } else {
      // Clear form for new blog
      setTitle('');
      setSlug('');
      setSubtitle('');
      setDescription('');
      setSummary('');
      setContent('');
      setIsFeatured(false);
      setIsHidden(false);
      setHeroImageUrl('');
      setImageFile(null);
      setImagePreview('');
      setTagsInput('');
      loadedBlogIdRef.current = null;
    }
    setMsg('');
    setActiveTab('edit');
  }, [selectedBlog]);

  // Simpan draft secara real-time ke sessionStorage
  React.useEffect(() => {
    const currentId = selectedBlog ? selectedBlog.id : null;
    if (loadedBlogIdRef.current !== currentId) {
      return;
    }

    const draft = {
      blogId: currentId,
      title,
      slug,
      subtitle,
      description,
      summary,
      content,
      tagsInput,
      isFeatured,
      isHidden,
      heroImageUrl,
      imagePreview
    };
    sessionStorage.setItem('admin_blog_draft', JSON.stringify(draft));
  }, [selectedBlog, title, slug, subtitle, description, summary, content, tagsInput, isFeatured, isHidden, heroImageUrl, imagePreview]);

  // Handle title change and auto-generate slug
  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!selectedBlog) {
      const generated = val
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
      setSlug(generated);
    }
  };

  // Canvas Image compression to WebP on client-side
  const compressToWebP = (file: File, maxWidth = 1200, quality = 0.8): Promise<File> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          canvas.toBlob((blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, "") + ".webp", {
                type: 'image/webp',
                lastModified: Date.now()
              });
              resolve(compressedFile);
            } else {
              reject(new Error("Canvas blob creation failed"));
            }
          }, 'image/webp', quality);
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  // Image Selection Handler
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setMsg('Mengompresi gambar...');
      const compressed = await compressToWebP(file);
      setImageFile(compressed);
      setImagePreview(URL.createObjectURL(compressed));
      setMsg('Gambar terkompresi ke WebP siap diunggah.');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      console.error(err);
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setMsg('Gambar dipilih (kompresi gagal, menggunakan file asli).');
      setTimeout(() => setMsg(''), 3000);
    }
  };

  // Form Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !slug || !description || !content) {
      setMsg('Semua kolom utama wajib diisi.');
      return;
    }

    // Parse tags array
    const tagsArr = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);

    const formData = new FormData();
    if (selectedBlog?.id) {
      formData.append('id', selectedBlog.id.toString());
    }
    formData.append('title', title);
    formData.append('slug', slug);
    formData.append('subtitle', subtitle);
    formData.append('description', description);
    formData.append('summary', summary || description);
    formData.append('content', content);
    formData.append('tags', JSON.stringify(tagsArr));
    formData.append('isFeatured', isFeatured ? 'true' : 'false');
    formData.append('isHidden', isHidden ? 'true' : 'false');

    if (imageFile) {
      formData.append('file', imageFile);
    } else {
      formData.append('image', heroImageUrl);
    }

    try {
      await onSave(formData);
      sessionStorage.removeItem('admin_blog_draft');
      setMsg('✅ Artikel blog berhasil disimpan!');
      setTimeout(() => setMsg(''), 4000);
    } catch (err: any) {
      setMsg(err.message || 'Gagal menyimpan artikel.');
    }
  };

  return (
    <div className="flex-grow flex flex-col h-full bg-card/40 rounded-2xl border border-border/60 overflow-hidden shadow-xs">
      {/* Header bar */}
      <div className="px-6 py-4 border-b border-border/60 bg-muted/20 flex items-center justify-between gap-4 shrink-0">
        <div className="min-w-0">
          <h4 className="font-bold text-md text-foreground truncate">
            {selectedBlog ? `Edit: ${selectedBlog.title}` : 'Buat Artikel Baru'}
          </h4>
          <p className="text-[10px] text-muted-foreground truncate font-mono">
            {slug ? `/blog/${slug}` : 'Tentukan judul artikel'}
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted cursor-pointer transition-colors"
          title="Tutup & Kembali"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Editor & Preview Area */}
      <div className="flex-1 overflow-y-auto px-6 py-5 bg-muted/5 scrollbar-thin min-h-0">
        <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)} className="space-y-5">
          <TabsList className="w-full justify-start border-b border-border/40 rounded-none h-9 bg-transparent p-0 flex overflow-x-auto scrollbar-none flex-nowrap shrink-0">
            <TabsTrigger
              value="edit"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Edit className="h-3.5 w-3.5 mr-1.5" /> Detail Artikel
            </TabsTrigger>
            <TabsTrigger
              value="preview"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Eye className="h-3.5 w-3.5 mr-1.5" /> Pratinjau Tampilan
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: FORM EDITOR */}
          <TabsContent value="edit" className="space-y-6 pt-1 focus-visible:outline-none">
            {msg && (
              <div className="p-3 text-xs bg-primary/10 border border-primary/20 rounded-xl text-primary font-medium flex items-center gap-2 animate-in fade-in-30">
                <Check className="h-4 w-4 shrink-0" />
                <span>{msg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Row 1: Title & Slug */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Judul Artikel</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                    required
                    placeholder="Masukkan judul artikel"
                  />
                </div>
                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Slug URL (Unique)</label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                    required
                    placeholder="contoh-slug-artikel"
                  />
                </div>
              </div>

              {/* Row 2: Subtitle & Tags */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Subjudul (Subtitle)</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                    placeholder="Masukkan subjudul tambahan jika ada"
                  />
                </div>
                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Tags (Pisahkan dengan koma)</label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                    placeholder="contoh: astro, react, tailwind"
                  />
                </div>
              </div>

              {/* Row 3: Description & Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Deskripsi Singkat</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                    required
                    placeholder="Masukkan ringkasan pendek artikel untuk halaman katalog"
                  />
                </div>
                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold text-foreground">SEO Summary (Meta Description)</label>
                  <input
                    type="text"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                    placeholder="Deskripsi pencarian Google (kosongkan untuk samakan dengan deskripsi)"
                  />
                </div>
              </div>

              {/* Row 4: Hero Image Selection & Preview */}
              <div className="grid gap-3">
                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Gambar Banner Artikel (Hero Image WebP)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={heroImageUrl}
                      onChange={(e) => {
                        setHeroImageUrl(e.target.value);
                        setImagePreview(e.target.value);
                      }}
                      className="h-9 flex-1 rounded-lg border border-border bg-background px-3 py-1 text-xs shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                      placeholder="Masukkan URL gambar atau gunakan tombol upload"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      ref={fileInputRef}
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="h-9 px-3 rounded-lg border border-border bg-background hover:bg-muted text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload</span>
                    </button>
                  </div>
                </div>

                {imagePreview && (
                  <div className="flex flex-wrap gap-3 items-start">
                    <div
                      className="relative h-20 border border-border rounded-xl bg-muted/50 overflow-hidden flex items-center justify-center shrink-0 max-w-[240px]"
                      style={{ minWidth: '80px' }}
                    >
                      <img
                        src={imagePreview}
                        alt="Preview Hero"
                        className="h-full w-auto max-w-[240px] object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImagePreview('');
                          setImageFile(null);
                          setHeroImageUrl('');
                        }}
                        className="absolute top-1 right-1 p-1 bg-black/60 text-white rounded-full hover:bg-black/80 transition-colors"
                        title="Hapus gambar"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Switches */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <div className="flex gap-4">
                  {/* Featured switch */}
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="isFeaturedBlog"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary h-4.5 w-4.5 cursor-pointer"
                    />
                    <label
                      htmlFor="isFeaturedBlog"
                      className="text-xs font-bold cursor-pointer select-none flex items-center gap-1.5 text-foreground"
                    >
                      <Star className={`h-4.5 w-4.5 ${isFeatured ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
                      <span>Featured Article</span>
                    </label>
                  </div>

                  {/* Hidden switch */}
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="isHiddenBlog"
                      checked={isHidden}
                      onChange={(e) => setIsHidden(e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary h-4.5 w-4.5 cursor-pointer"
                    />
                    <label
                      htmlFor="isHiddenBlog"
                      className="text-xs font-bold cursor-pointer select-none flex items-center gap-1.5 text-foreground"
                    >
                      {isHidden ? (
                        <EyeOff className="h-4.5 w-4.5 text-destructive" />
                      ) : (
                        <Eye className="h-4.5 w-4.5 text-muted-foreground" />
                      )}
                      <span>Sembunyikan / Simpan sebagai Draft</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Row 5: Content Markdown MDXEditor */}
              <div className="grid gap-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-foreground">Isi Konten Artikel (Markdown / MDX Style)</label>
                  <span className="text-[10px] text-muted-foreground">Tulis konten lengkap artikel blog secara visual di bawah</span>
                </div>
                <MDXEditorWrapper
                  value={content}
                  onChange={setContent}
                  disabled={saving}
                />
              </div>

              {/* Actions Footer */}
              <div className="flex gap-2 pt-2 justify-end border-t border-border/20">
                <button
                  type="submit"
                  disabled={saving}
                  className="h-9 px-6 rounded-lg bg-primary text-primary-foreground text-xs font-semibold shadow-xs hover:bg-primary/95 flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <div className="h-3 w-3 animate-spin rounded-full border border-t-transparent border-primary-foreground"></div>
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-3.5 w-3.5" />
                      <span>Simpan Artikel</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </TabsContent>

          {/* TAB 2: LIVE PREVIEW */}
          <TabsContent value="preview" className="pt-1 focus-visible:outline-none">
            <div className="w-full max-w-[52rem] mx-auto flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                {title && (
                  <>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground leading-snug">{title}</h1>
                    {subtitle && <p className="text-base sm:text-lg text-muted-foreground italic font-normal">{subtitle}</p>}
                  </>
                )}
              </div>

              {imagePreview && (
                <div className="w-full aspect-video overflow-hidden rounded-xl border bg-muted shadow-sm">
                  <img src={imagePreview} alt="Preview Banner" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="w-full min-h-60">
                {content ? (
                  <ProjectDetailRenderer content={content} />
                ) : (
                  <p className="text-xs text-muted-foreground text-center py-12 border border-dashed border-border/60 rounded-xl bg-card/10">Belum ada konten untuk dipratinjau.</p>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
