import * as React from 'react';
import { Save, Upload, X, Check, Star, Eye, EyeOff, Edit } from 'lucide-react';
import { Icon } from '@iconify/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { ProjectDetailRenderer } from '../../components/ProjectDetailRenderer';
import type { Project, SoftwareTool } from './types';

interface ProjectDetailProps {
  selectedProject: Project | null;
  softwareTools: SoftwareTool[];
  onClose: () => void;
  onSave: (formData: FormData) => Promise<void>;
  saving: boolean;
}

export function ProjectDetail({
  selectedProject,
  softwareTools,
  onClose,
  onSave,
  saving,
}: ProjectDetailProps) {
  // Form States
  const [title, setTitle] = React.useState('');
  const [slug, setSlug] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [content, setContent] = React.useState('');
  const [isFeatured, setIsFeatured] = React.useState(false);
  const [isHidden, setIsHidden] = React.useState(false);
  const [selectedTechs, setSelectedTechs] = React.useState<string[]>([]);
  const [heroImageUrl, setHeroImageUrl] = React.useState('');
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState('');

  // UI States
  const [showTechDropdown, setShowTechDropdown] = React.useState(false);
  const [searchTechQuery, setSearchTechQuery] = React.useState('');
  const [activeTab, setActiveTab] = React.useState<'edit' | 'preview'>('edit');
  const [msg, setMsg] = React.useState('');

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const loadedProjectIdRef = React.useRef<number | null | undefined>(undefined);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea height
  React.useEffect(() => {
    if (activeTab === 'edit') {
      const textarea = textareaRef.current;
      if (textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = `${textarea.scrollHeight}px`;
      }
    }
  }, [content, activeTab]);

  // Load project values into state
  React.useEffect(() => {
    // Coba muat dari draft sessionStorage terlebih dahulu
    const draftStr = sessionStorage.getItem('admin_project_draft');
    if (draftStr) {
      try {
        const draft = JSON.parse(draftStr);
        const currentId = selectedProject ? selectedProject.id : null;
        if (draft.projectId === currentId) {
          setTitle(draft.title || '');
          setSlug(draft.slug || '');
          setDescription(draft.description || '');
          setContent(draft.content || '');
          setIsFeatured(draft.isFeatured || false);
          setIsHidden(draft.isHidden || false);
          setSelectedTechs(draft.selectedTechs || []);
          setHeroImageUrl(draft.heroImageUrl || '');
          setImageFile(null);
          setImagePreview(draft.imagePreview || '');
          setMsg('');
          setActiveTab('edit');
          loadedProjectIdRef.current = currentId;
          return;
        }
      } catch (e) {
        console.error("Gagal memuat draft proyek dari sessionStorage:", e);
      }
    }

    if (selectedProject) {
      setTitle(selectedProject.title);
      setSlug(selectedProject.slug);
      setDescription(selectedProject.description);
      setContent(selectedProject.content);
      setIsFeatured(selectedProject.isFeatured);
      setIsHidden(selectedProject.isHidden || false);
      setHeroImageUrl(selectedProject.heroImage);
      setImageFile(null);
      setImagePreview(selectedProject.heroImage);

      let techs: string[] = [];
      try {
        techs = JSON.parse(selectedProject.techStack || '[]');
      } catch (e) { }
      setSelectedTechs(techs);
      loadedProjectIdRef.current = selectedProject.id;
    } else {
      // Clear form for new project
      setTitle('');
      setSlug('');
      setDescription('');
      setContent('');
      setIsFeatured(false);
      setIsHidden(false);
      setHeroImageUrl('');
      setImageFile(null);
      setImagePreview('');
      setSelectedTechs([]);
      loadedProjectIdRef.current = null;
    }
    setMsg('');
    setActiveTab('edit');
  }, [selectedProject]);

  // Simpan draft secara real-time ke sessionStorage
  React.useEffect(() => {
    const currentId = selectedProject ? selectedProject.id : null;
    if (loadedProjectIdRef.current !== currentId) {
      return;
    }

    const draft = {
      projectId: currentId,
      title,
      slug,
      description,
      content,
      isFeatured,
      isHidden,
      selectedTechs,
      heroImageUrl,
      imagePreview
    };
    sessionStorage.setItem('admin_project_draft', JSON.stringify(draft));
  }, [selectedProject, title, slug, description, content, isFeatured, isHidden, selectedTechs, heroImageUrl, imagePreview]);

  // Handle title change and auto-generate slug
  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!selectedProject) {
      // Auto-generate slug for new project only
      const generated = val
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '') // remove special chars
        .replace(/\s+/g, '-') // spaces to dashes
        .replace(/-+/g, '-'); // collapse multiple dashes
      setSlug(generated);
    }
  };

  // Tech stack checklist toggler
  const handleToggleTech = (techSlug: string) => {
    if (selectedTechs.includes(techSlug)) {
      setSelectedTechs(selectedTechs.filter((s) => s !== techSlug));
    } else {
      setSelectedTechs([...selectedTechs, techSlug]);
    }
  };

  // Client-Side Canvas Image compression to WebP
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
      // Compress and convert to webp on client-side
      const compressed = await compressToWebP(file);
      setImageFile(compressed);
      setImagePreview(URL.createObjectURL(compressed));
      setMsg('Gambar terkompresi ke WebP siap diunggah.');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      console.error(err);
      setImageFile(file); // fallback to original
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

    const formData = new FormData();
    if (selectedProject?.id) {
      formData.append('id', selectedProject.id.toString());
    }
    formData.append('title', title);
    formData.append('slug', slug);
    formData.append('description', description);
    formData.append('content', content);
    formData.append('techStack', JSON.stringify(selectedTechs));
    formData.append('isFeatured', isFeatured ? 'true' : 'false');
    formData.append('isHidden', isHidden ? 'true' : 'false');

    if (imageFile) {
      formData.append('file', imageFile);
    } else {
      formData.append('heroImage', heroImageUrl);
    }

    try {
      await onSave(formData);
      sessionStorage.removeItem('admin_project_draft');
      setMsg('Proyek berhasil disimpan!');
      setTimeout(() => setMsg(''), 3000);
    } catch (err: any) {
      setMsg(err.message || 'Gagal menyimpan proyek.');
    }
  };

  return (
    <div className="flex-grow flex flex-col h-full bg-card/40 rounded-2xl border border-border/60 overflow-hidden shadow-xs">
      {/* Header bar */}
      <div className="px-6 py-4 border-b border-border/60 bg-muted/20 flex items-center justify-between gap-4 shrink-0">
        <div className="min-w-0">
          <h4 className="font-bold text-md text-foreground truncate">
            {selectedProject ? `Edit: ${selectedProject.title}` : 'Buat Proyek Baru'}
          </h4>
          <p className="text-[10px] text-muted-foreground truncate font-mono">
            {slug ? `/project/${slug}` : 'Tentukan judul proyek'}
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
              <Edit className="h-3.5 w-3.5 mr-1.5" /> Detail Proyek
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
                  <label className="text-xs font-semibold text-foreground">Judul Proyek</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                    required
                    placeholder="Masukkan judul proyek"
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
                    placeholder="contoh-slug-proyek"
                  />
                </div>
              </div>

              {/* Row 2: Description */}
              <div className="grid gap-1.5">
                <label className="text-xs font-semibold text-foreground">Deskripsi Singkat</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                  required
                  placeholder="Masukkan ringkasan pendek proyek untuk halaman katalog"
                />
              </div>

              {/* Row 3: Hero Image Selection & Preview */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                <div className="md:col-span-8 grid gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Gambar Utama (Hero Image WebP)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={heroImageUrl}
                      onChange={(e) => {
                        setHeroImageUrl(e.target.value);
                        setImagePreview(e.target.value);
                      }}
                      className="h-9 flex-1 rounded-lg border border-border bg-background px-3 py-1 text-xs shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                      placeholder="Masukkan URL gambar atau gunakan upload di samping"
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
                  <div className="!bg-blue-500 md:col-span-4 h-20 border border-border rounded-xl bg-muted overflow-hidden flex items-center justify-center relative">
                    <img src={imagePreview} alt="Preview Hero" className="h-full w-full object-cover" />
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
                )}
              </div>

              {/* Row 4: Tech Stack Dropdown Checklist (mimicking software checklist) & Featured Option */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <div className="grid gap-1.5 relative">
                  <label className="text-xs font-semibold text-foreground">Teknologi / Stack Pendukung</label>
                  {showTechDropdown ? (
                    <input
                      type="text"
                      autoFocus
                      value={searchTechQuery}
                      onChange={(e) => setSearchTechQuery(e.target.value)}
                      placeholder="Ketik untuk mencari teknologi..."
                      className="h-9 w-full rounded-lg border border-primary bg-background px-3 text-xs shadow-xs focus:outline-none focus:ring-1 focus:ring-primary transition-colors text-foreground"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowTechDropdown(true)}
                      className="h-9 w-full rounded-lg border border-border bg-background px-3 text-xs text-left shadow-xs flex items-center justify-between cursor-pointer focus:outline-none transition-colors"
                    >
                      <span className="truncate">
                        {selectedTechs.length === 0
                          ? 'Pilih teknologi stack...'
                          : `${selectedTechs.length} teknologi terpilih`}
                      </span>
                      <span className="text-muted-foreground text-[10px]">▼</span>
                    </button>
                  )}

                  {showTechDropdown && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => { setShowTechDropdown(false); setSearchTechQuery(''); }} />
                      <div className="absolute top-full left-0 right-0 mt-1.5 z-50 rounded-lg border border-border bg-popover text-popover-foreground shadow-md max-h-60 overflow-y-auto p-1.5 space-y-1 animate-in fade-in-30">
                        {(() => {
                          const query = searchTechQuery.toLowerCase().trim();
                          const filteredTools = query
                            ? softwareTools.filter((t) => t.name.toLowerCase().includes(query))
                            : softwareTools;

                          if (filteredTools.length === 0) {
                            return (
                              <p className="text-xs text-muted-foreground p-3 text-center">
                                {softwareTools.length === 0
                                  ? 'Belum ada master teknologi terdaftar. Buat di tab "Master Teknologi" terlebih dahulu.'
                                  : 'Tidak ada teknologi yang cocok.'}
                              </p>
                            );
                          }

                          return filteredTools.map((tool) => {
                            const isChecked = selectedTechs.includes(tool.slug);
                            return (
                              <div
                                key={tool.slug}
                                onClick={() => handleToggleTech(tool.slug)}
                                className="flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-semibold rounded-md hover:bg-accent hover:text-accent-foreground cursor-pointer transition-colors"
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => { }} // handled by parent div
                                  className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5"
                                />
                                {tool.iconType === 'iconify' ? (
                                  <Icon
                                    icon={tool.iconValue}
                                    style={{ color: tool.color || undefined }}
                                    className="h-3.5 w-3.5 shrink-0"
                                  />
                                ) : tool.color ? (
                                  <div
                                    className="h-3.5 w-3.5 shrink-0"
                                    style={{
                                      backgroundColor: tool.color,
                                      WebkitMaskImage: `url(/api/assets/${tool.iconValue})`,
                                      maskImage: `url(/api/assets/${tool.iconValue})`,
                                      WebkitMaskSize: 'contain',
                                      maskSize: 'contain',
                                      WebkitMaskRepeat: 'no-repeat',
                                    }}
                                  />
                                ) : (
                                  <img
                                    src={`/api/assets/${tool.iconValue}`}
                                    alt={tool.name}
                                    className="h-3.5 w-3.5 shrink-0 object-contain"
                                  />
                                )}
                                <span className="truncate">{tool.name}</span>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </>
                  )}
                </div>

                {/* Featured & Hidden option container */}
                <div className="flex flex-col sm:flex-row gap-4.5 mt-2 md:mt-0">
                  {/* Featured project switch */}
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="isFeatured"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary h-4.5 w-4.5 cursor-pointer"
                    />
                    <label
                      htmlFor="isFeatured"
                      className="text-xs font-bold cursor-pointer select-none flex items-center gap-1.5 text-foreground"
                    >
                      <Star className={`h-4.5 w-4.5 ${isFeatured ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
                      <span>Featured Project</span>
                    </label>
                  </div>

                  {/* Hidden project switch */}
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="isHidden"
                      checked={isHidden}
                      onChange={(e) => setIsHidden(e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary h-4.5 w-4.5 cursor-pointer"
                    />
                    <label
                      htmlFor="isHidden"
                      className="text-xs font-bold cursor-pointer select-none flex items-center gap-1.5 text-foreground animate-pulse-slow"
                    >
                      {isHidden ? (
                        <EyeOff className="h-4.5 w-4.5 text-destructive" />
                      ) : (
                        <Eye className="h-4.5 w-4.5 text-muted-foreground" />
                      )}
                      <span>Sembunyikan dari Publik</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Row 5: Content Markdown Textarea */}
              <div className="grid gap-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-foreground">Isi Konten Proyek (Markdown / MDX Style)</label>
                  <span className="text-[10px] text-muted-foreground">Mendukung GFM, upload gambar, tabel, dan sintaks kode program</span>
                </div>
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  style={{ minHeight: '180px' }}
                  className="w-full rounded-lg border border-border bg-background p-3 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary font-mono resize-none overflow-hidden"
                  placeholder="# Judul Markdown&#10;&#10;Tulis isi konten disini. Anda dapat membuat kode program:&#10;```javascript&#10;console.log('Hello World');&#10;```"
                  required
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
                      <span>Simpan Proyek</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </TabsContent>

          {/* TAB 2: LIVE PREVIEW */}
          <TabsContent value="preview" className="pt-1 focus-visible:outline-none">
            <div className="w-full max-w-[52rem] mx-auto flex flex-col gap-6">
              {title && (
                <div className="flex flex-col gap-2">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground leading-snug">{title}</h1>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed italic">{description}</p>
                </div>
              )}

              {imagePreview && (
                <div className="w-full aspect-video overflow-hidden rounded-xl border bg-muted shadow-sm">
                  <img src={imagePreview} alt="Preview Banner" className="w-full h-full object-cover" />
                </div>
              )}

              {/* Selected Tech stack list in preview */}
              {selectedTechs.length > 0 && (
                <div className="flex flex-wrap gap-2 items-center border-y py-3 w-full border-border/60">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground mr-1">
                    Tech Stack:
                  </span>
                  {selectedTechs.map((techSlug) => {
                    const tool = softwareTools.find((t) => t.slug === techSlug);
                    if (!tool) return null;
                    return (
                      <div
                        key={tool.slug}
                        className="flex items-center gap-1.5 bg-muted/40 border border-border/20 px-2.5 py-1 rounded-md text-xs font-medium text-foreground"
                      >
                        {tool.iconType === 'iconify' ? (
                          <Icon
                            icon={tool.iconValue}
                            style={{ color: tool.color || undefined }}
                            className="h-4 w-4 shrink-0"
                          />
                        ) : tool.color ? (
                          <div
                            className="h-4 w-4 shrink-0"
                            style={{
                              backgroundColor: tool.color,
                              WebkitMaskImage: `url(/api/assets/${tool.iconValue})`,
                              maskImage: `url(/api/assets/${tool.iconValue})`,
                              WebkitMaskSize: 'contain',
                              maskSize: 'contain',
                              WebkitMaskRepeat: 'no-repeat',
                            }}
                          />
                        ) : (
                          <img
                            src={`/api/assets/${tool.iconValue}`}
                            alt={tool.name}
                            className="h-4 w-4 shrink-0 object-contain"
                          />
                        )}
                        <span className="capitalize">{tool.name}</span>
                      </div>
                    );
                  })}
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
