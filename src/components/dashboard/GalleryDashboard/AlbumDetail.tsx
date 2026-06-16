import * as React from 'react';
import { Save, Upload, Edit2, Trash2, X, Check, Star, Eye, EyeOff } from 'lucide-react';
import { Icon } from '@iconify/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import type { Album, SoftwareTool, UploadStatus } from './types';
import { SoftwareManager } from './SoftwareManager.tsx';

interface AlbumDetailProps {
  selectedAlbum: Album;
  onClose: () => void;
  softwareTools: SoftwareTool[];
  albumTitle: string;
  setAlbumTitle: (title: string) => void;
  albumSoftware: string[];
  setAlbumSoftware: (software: string[]) => void;
  albumFeatured: boolean;
  setAlbumFeatured: (val: boolean) => void;
  albumHidden: boolean;
  setAlbumHidden: (val: boolean) => void;
  albumMsg: string;
  setAlbumMsg: (msg: string) => void;
  handleSaveAlbumMetadata: (e: React.FormEvent) => void;
  handleToggleSoftwareForAlbum: (slug: string) => void;
  showSwDropdown: boolean;
  setShowSwDropdown: (show: boolean) => void;
  renamingKey: string | null;
  setRenamingKey: (key: string | null) => void;
  renamingName: string;
  setRenamingName: (name: string) => void;
  renamingLoading: boolean;
  handleRenameFile: (fileKey: string) => void;
  handleDeleteFileFromAlbum: (fileKey: string) => void;
  handleMultiUpload: (e: React.FormEvent) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  uploadFiles: File[];
  setUploadFiles: React.Dispatch<React.SetStateAction<File[]>>;
  uploadStatuses: Record<string, UploadStatus>;
  setUploadStatuses: React.Dispatch<React.SetStateAction<Record<string, UploadStatus>>>;
  uploading: boolean;
  handleClearQueue: () => void;

  // SoftwareManager props
  softwareForm: SoftwareTool;
  setSoftwareForm: React.Dispatch<React.SetStateAction<SoftwareTool>>;
  useOriginalColor: boolean;
  setUseOriginalColor: (use: boolean) => void;
  editingSoftwareId: number | null;
  setEditingSoftwareId: (id: number | null) => void;
  softwareSvgFile: File | null;
  setSoftwareSvgFile: (file: File | null) => void;
  softwareMsg: string;
  setSoftwareMsg: (msg: string) => void;
  handleSaveSoftware: (e: React.FormEvent) => void;
  handleDeleteSoftware: (id: number) => void;
}

export function AlbumDetail({
  selectedAlbum,
  onClose,
  softwareTools,
  albumTitle,
  setAlbumTitle,
  albumSoftware,
  albumFeatured,
  setAlbumFeatured,
  albumHidden,
  setAlbumHidden,
  albumMsg,
  handleSaveAlbumMetadata,
  handleToggleSoftwareForAlbum,
  showSwDropdown,
  setShowSwDropdown,
  renamingKey,
  setRenamingKey,
  renamingName,
  setRenamingName,
  renamingLoading,
  handleRenameFile,
  handleDeleteFileFromAlbum,
  handleMultiUpload,
  fileInputRef,
  uploadFiles,
  setUploadFiles,
  uploadStatuses,
  setUploadStatuses,
  uploading,
  handleClearQueue,
  softwareForm,
  setSoftwareForm,
  useOriginalColor,
  setUseOriginalColor,
  editingSoftwareId,
  setEditingSoftwareId,
  softwareSvgFile,
  setSoftwareSvgFile,
  softwareMsg,
  setSoftwareMsg,
  handleSaveSoftware,
  handleDeleteSoftware,
}: AlbumDetailProps) {
  const [searchSwQuery, setSearchSwQuery] = React.useState('');
  return (
    <div className="flex-1 flex flex-col h-full bg-card/40 rounded-2xl border border-border/60 overflow-hidden shadow-xs">

      {/* Header Detail Sesi */}
      <div className="px-6 py-4 border-b border-border/60 bg-muted/20 flex items-center justify-between gap-4 shrink-0">
        <div className="min-w-0">
          <h4 className="font-bold text-sm text-foreground truncate">
            Album: {selectedAlbum.title}
          </h4>
          <p className="text-[10px] text-muted-foreground truncate font-mono">
            R2: assets/3Dgallery/{selectedAlbum.albumSlug}/
          </p>
        </div>

        {/* X Close / Back Button */}
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted cursor-pointer transition-colors"
          title="Tutup & Kembali"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Detail Controls (Scroll Area) */}
      <div className="flex-1 overflow-y-auto px-6 py-5 bg-muted/5 scrollbar-thin min-h-0">
        <Tabs defaultValue="detail" className="space-y-5">
          <TabsList className="w-full justify-start border-b border-border/40 rounded-none h-9 bg-transparent p-0 flex overflow-x-auto scrollbar-none flex-nowrap shrink-0">
            <TabsTrigger
              value="detail"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Detail & File
            </TabsTrigger>
            <TabsTrigger
              value="preview"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Pratinjau Gambar
            </TabsTrigger>
            <TabsTrigger
              value="software"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Master Software
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: DETAIL & FILE */}
          <TabsContent value="detail" className="space-y-6 pt-1 focus-visible:outline-none">
            {albumMsg && (
              <div className="p-3 text-xs bg-primary/10 border border-primary/20 rounded-xl text-primary font-medium flex items-center gap-2 animate-in fade-in-30">
                <Check className="h-4 w-4 shrink-0" />
                <span>{albumMsg}</span>
              </div>
            )}

            {/* Form Metadata Album */}
            <form onSubmit={handleSaveAlbumMetadata} className="space-y-4 pb-6 border-b border-border/40">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Metadata Album (D1 Database)</h4>

              <div className="grid gap-1.5">
                <label className="text-xs font-semibold text-foreground">Judul Kustom Album</label>
                <input
                  type="text"
                  value={albumTitle}
                  onChange={(e) => setAlbumTitle(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                  required
                  placeholder="Masukkan judul album"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                {/* Checkbox software tools */}
                <div className="grid gap-1.5 relative">
                  <label className="text-xs font-semibold text-foreground">Software 3D Yang Digunakan</label>
                  {showSwDropdown ? (
                    <input
                      type="text"
                      autoFocus
                      value={searchSwQuery}
                      onChange={(e) => setSearchSwQuery(e.target.value)}
                      placeholder="Ketik untuk mencari software..."
                      className="h-9 w-full rounded-lg border border-primary bg-background px-3 text-xs shadow-xs focus:outline-none focus:ring-1 focus:ring-primary transition-colors text-foreground"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowSwDropdown(true)}
                      className="h-9 w-full rounded-lg border border-border bg-background px-3 text-xs text-left shadow-xs flex items-center justify-between cursor-pointer focus:outline-none transition-colors"
                    >
                      <span className="truncate">
                        {albumSoftware.length === 0
                          ? "Pilih software 3D..."
                          : `${albumSoftware.length} software terpilih`
                        }
                      </span>
                      <span className="text-muted-foreground text-[10px]">▼</span>
                    </button>
                  )}

                  {showSwDropdown && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => { setShowSwDropdown(false); setSearchSwQuery(''); }} />
                      <div className="absolute top-full left-0 right-0 mt-1.5 z-50 rounded-lg border border-border bg-popover text-popover-foreground shadow-md max-h-60 overflow-y-auto p-1.5 space-y-1 animate-in fade-in-30">
                        {(() => {
                          const query = searchSwQuery.toLowerCase().trim();
                          const filteredTools = query
                            ? softwareTools.filter((t) => t.name.toLowerCase().includes(query))
                            : softwareTools;

                          if (filteredTools.length === 0) {
                            return (
                              <p className="text-xs text-muted-foreground p-3 text-center">
                                {softwareTools.length === 0
                                  ? 'Belum ada software master terdaftar.'
                                  : 'Tidak ada software yang cocok.'}
                              </p>
                            );
                          }

                          return filteredTools.map((tool) => {
                            const isChecked = albumSoftware.includes(tool.slug);
                            return (
                              <div
                                key={tool.slug}
                                onClick={() => handleToggleSoftwareForAlbum(tool.slug)}
                                className="flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-semibold rounded-md hover:bg-accent hover:text-accent-foreground cursor-pointer transition-colors"
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => { }} // handled by parent div
                                  className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5"
                                />
                                {tool.iconType === 'iconify' ? (
                                  <Icon icon={tool.iconValue} style={{ color: tool.color || undefined }} className="h-3.5 w-3.5 shrink-0" />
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
                  {/* Featured album switch */}
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="albumFeatured"
                      checked={albumFeatured}
                      onChange={(e) => setAlbumFeatured(e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary h-4.5 w-4.5 cursor-pointer"
                    />
                    <label
                      htmlFor="albumFeatured"
                      className="text-xs font-bold cursor-pointer select-none flex items-center gap-1.5 text-foreground"
                    >
                      <Star className={`h-4.5 w-4.5 ${albumFeatured ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
                      <span>Featured Album</span>
                    </label>
                  </div>

                  {/* Hidden album switch */}
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="albumHidden"
                      checked={albumHidden}
                      onChange={(e) => setAlbumHidden(e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary h-4.5 w-4.5 cursor-pointer"
                    />
                    <label
                      htmlFor="albumHidden"
                      className="text-xs font-bold cursor-pointer select-none flex items-center gap-1.5 text-foreground"
                    >
                      {albumHidden ? (
                        <EyeOff className="h-4.5 w-4.5 text-destructive" />
                      ) : (
                        <Eye className="h-4.5 w-4.5 text-muted-foreground" />
                      )}
                      <span>Sembunyikan dari Publik</span>
                    </label>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="h-9 rounded-lg bg-primary text-primary-foreground px-4 text-xs font-semibold shadow-xs hover:bg-primary/90 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Simpan Metadata</span>
              </button>
            </form>

            {/* Kelola Berkas R2 */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Kelola Berkas Album (Cloudflare R2)</h4>

              {/* List files */}
              <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                {selectedAlbum.files.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4 bg-muted/20 border border-dashed rounded-xl">Belum ada file di album ini.</p>
                ) : (
                  selectedAlbum.files.map((file) => {
                    const isRenaming = renamingKey === file.key;
                    return isRenaming ? (
                      <div key={file.key} className="flex items-center gap-2 p-2 rounded-xl bg-muted/60 border border-border text-xs animate-in fade-in-30">
                        <input
                          type="text"
                          value={renamingName}
                          onChange={(e) => setRenamingName(e.target.value)}
                          className="h-7 flex-1 rounded-lg border border-border bg-background px-2 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => handleRenameFile(file.key)}
                          disabled={renamingLoading}
                          className="text-emerald-500 hover:text-emerald-700 p-1 cursor-pointer shrink-0 disabled:opacity-50"
                          title="Simpan"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRenamingKey(null)}
                          className="text-muted-foreground hover:text-foreground p-1 cursor-pointer shrink-0"
                          title="Batal"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div key={file.key} className="flex items-center justify-between p-2.5 rounded-xl bg-muted/30 border border-border text-xs">
                        <span className="font-mono truncate max-w-[200px] text-[11px]" title={file.name}>
                          {file.name}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-muted-foreground font-mono text-[10px]">
                            {(file.size / (1024 * 1024)).toFixed(2)} MB
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingKey(file.key);
                              setRenamingName(file.name);
                            }}
                            className="text-primary hover:text-primary/80 hover:bg-primary/10 p-1.5 rounded-lg transition-colors cursor-pointer"
                            title="Ganti nama file"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteFileFromAlbum(file.key)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-500/10 p-1.5 rounded-lg transition-colors cursor-pointer"
                            title="Hapus file dari R2"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Upload Form */}
              <form onSubmit={handleMultiUpload} className="p-4 border border-dashed border-border/85 rounded-xl bg-card/60 space-y-6">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1.5 cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>Pilih Berkas Upload (Mendukung Multi-select)</span>
                </label>
                <input
                  type="file"
                  multiple
                  ref={fileInputRef}
                  onChange={(e) => {
                    const filesArray = Array.from(e.target.files || []);
                    setUploadFiles(filesArray);
                    setUploadStatuses({}); // reset status unggahan
                  }}
                  className="text-xs w-full cursor-pointer file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-muted file:text-foreground hover:file:bg-muted/80 file:transition-colors"
                />

                {/* Queue list */}
                {uploadFiles.length > 0 && (
                  <div className="space-y-2 border-t border-border/40 pt-3">
                    <h5 className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Antrean Unggah ({uploadFiles.length} berkas)</h5>
                    <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                      {uploadFiles.map((file) => {
                        const status = uploadStatuses[file.name];
                        return (
                          <div key={file.name} className="p-2.5 rounded-lg bg-muted/20 border border-border text-[11px] space-y-1 animate-in fade-in-30">
                            <div className="flex justify-between items-center gap-2">
                              <span className="font-medium truncate max-w-[200px]" title={file.name}>
                                {file.name}
                              </span>
                              <span className="text-[9px] text-muted-foreground shrink-0 font-mono">
                                {(file.size / (1024 * 1024)).toFixed(2)} MB
                              </span>
                            </div>

                            {status && (
                              <div className="space-y-1 pt-0.5">
                                <div className="flex justify-between items-center text-[9px] font-semibold">
                                  {status.status === 'uploading' && (
                                    <span className="text-primary flex items-center gap-1">
                                      <span className="h-2 w-2 rounded-full bg-primary animate-pulse"></span>
                                      Sedang mengunggah... {status.progress}%
                                    </span>
                                  )}
                                  {status.status === 'completed' && (
                                    <span className="text-emerald-500 flex items-center gap-0.5">
                                      <Check className="h-3 w-3" />
                                      Selesai 100%
                                    </span>
                                  )}
                                  {status.status === 'failed' && (
                                    <span className="text-red-500 truncate max-w-[180px]" title={status.error}>
                                      Gagal: {status.error || 'Terjadi kesalahan'}
                                    </span>
                                  )}
                                </div>
                                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                  <div
                                    className={`h-full transition-all duration-300 ${status.status === 'completed'
                                      ? 'bg-emerald-500'
                                      : status.status === 'failed'
                                        ? 'bg-red-500'
                                        : 'bg-primary'
                                      }`}
                                    style={{ width: `${status.progress}%` }}
                                  ></div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {uploadFiles.length > 0 && uploadFiles.every(f => uploadStatuses[f.name]?.status === 'completed' || uploadStatuses[f.name]?.status === 'failed') ? (
                  <button
                    type="button"
                    onClick={handleClearQueue}
                    className="h-8 w-full rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Bersihkan Antrean ({uploadFiles.length} Berkas)</span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={uploadFiles.length === 0 || uploading}
                    className="h-8 w-full rounded-lg bg-primary text-primary-foreground text-xs font-semibold shadow-xs hover:bg-primary/95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    {uploading ? (
                      <>
                        <div className="h-3 w-3 animate-spin rounded-full border border-t-transparent border-primary-foreground"></div>
                        <span>Mengunggah Antrean...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-3.5 w-3.5" />
                        <span>Mulai Unggah {uploadFiles.length > 0 ? `${uploadFiles.length} Berkas` : "Berkas"}</span>
                      </>
                    )}
                  </button>
                )}
              </form>
            </div>
          </TabsContent>

          {/* TAB 2: PRATINJAU GAMBAR */}
          <TabsContent value="preview" className="space-y-4 pt-1 focus-visible:outline-none">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {selectedAlbum.files.filter(f => /\.(jpg|jpeg|png|webp|avif|gif|svg)$/i.test(f.name)).length === 0 ? (
                <div className="col-span-full py-8 text-center text-xs text-muted-foreground bg-muted/20 border border-dashed rounded-xl">
                  Tidak ada render gambar di album ini.
                </div>
              ) : (
                selectedAlbum.files
                  .filter(f => /\.(jpg|jpeg|png|webp|avif|gif|svg)$/i.test(f.name))
                  .map((file) => (
                    <div key={file.key} className="relative group aspect-square rounded-xl border border-border/80 overflow-hidden bg-muted/30">
                      <img
                        src={`/api/assets/${file.key}`}
                        alt={file.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col justify-end p-2 transition-opacity duration-200">
                        <span className="text-[10px] text-white font-semibold truncate leading-tight mb-1" title={file.name}>
                          {file.name}
                        </span>
                        <span className="text-[9px] text-muted-foreground font-mono">
                          {(file.size / (1024 * 1024)).toFixed(2)} MB
                        </span>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </TabsContent>

          {/* TAB 3: MASTER SOFTWARE */}
          <TabsContent value="software" className="space-y-6 pt-1 focus-visible:outline-none">
            <SoftwareManager
              softwareTools={softwareTools}
              softwareForm={softwareForm}
              setSoftwareForm={setSoftwareForm}
              useOriginalColor={useOriginalColor}
              setUseOriginalColor={setUseOriginalColor}
              editingSoftwareId={editingSoftwareId}
              setEditingSoftwareId={setEditingSoftwareId}
              softwareSvgFile={softwareSvgFile}
              setSoftwareSvgFile={setSoftwareSvgFile}
              softwareMsg={softwareMsg}
              setSoftwareMsg={setSoftwareMsg}
              handleSaveSoftware={handleSaveSoftware}
              handleDeleteSoftware={handleDeleteSoftware}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
