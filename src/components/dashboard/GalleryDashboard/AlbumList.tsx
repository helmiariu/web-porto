import * as React from 'react';
import { Folder, Plus, FileCode, ImageIcon, Search, X, Trash2, Star, Eye, EyeOff } from 'lucide-react';
import { Icon } from '@iconify/react';
import { Checkbox } from '../../ui/checkbox';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import type { Album, SoftwareTool } from './types';
import { SoftwareManager } from './SoftwareManager';

interface AlbumListProps {
  albums: Album[];
  softwareTools: SoftwareTool[];
  selectedAlbum: Album | null;
  onSelectAlbum: (album: Album) => void;
  bucketName: string;
  showCreateAlbum: boolean;
  setShowCreateAlbum: (show: boolean) => void;
  newAlbumSlug: string;
  setNewAlbumSlug: (slug: string) => void;
  newAlbumTitle: string;
  setNewAlbumTitle: (title: string) => void;
  createAlbumMsg: string;
  creatingAlbum: boolean;
  handleCreateAlbum: (e: React.FormEvent) => void;
  selectedAlbumSlugs: string[];
  setSelectedAlbumSlugs: React.Dispatch<React.SetStateAction<string[]>>;
  triggerBulkDeleteAlbums: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeMode: 'empty' | 'albums' | 'software';
  setActiveMode: (mode: 'empty' | 'albums' | 'software') => void;
  onToggleFeatured: (albumSlug: string, currentVal: boolean) => void;
  onToggleHidden: (albumSlug: string, currentVal: boolean) => void;

  // Props for SoftwareManager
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

function getBrightness(hexColor: string | undefined | null): number {
  if (!hexColor) return 128;
  const cleanHex = hexColor.replace("#", "");
  if (cleanHex.length !== 6) return 128;
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000;
}

function getBadgeClass(color: string | undefined | null): string {
  const brightness = getBrightness(color);
  if (color && brightness < 80) {
    return "text-[9px] px-1.5 py-0.5 rounded-full border bg-muted/60 text-foreground border-border/50 dark:bg-white/95 dark:text-zinc-950 dark:border-zinc-200 font-semibold flex items-center gap-1 transition-colors";
  }
  if (color && brightness > 200) {
    return "text-[9px] px-1.5 py-0.5 rounded-full border bg-zinc-950 text-white border-zinc-800 dark:bg-muted/60 dark:text-foreground dark:border-border/50 font-semibold flex items-center gap-1 transition-colors";
  }
  return "text-[9px] px-1.5 py-0.5 rounded-full border bg-muted/60 text-foreground border-border/50 font-semibold flex items-center gap-1 transition-colors";
}

export function AlbumList({
  albums,
  softwareTools,
  selectedAlbum,
  onSelectAlbum,
  bucketName,
  showCreateAlbum,
  setShowCreateAlbum,
  newAlbumSlug,
  setNewAlbumSlug,
  newAlbumTitle,
  setNewAlbumTitle,
  createAlbumMsg,
  creatingAlbum,
  handleCreateAlbum,
  selectedAlbumSlugs,
  setSelectedAlbumSlugs,
  triggerBulkDeleteAlbums,
  searchQuery,
  setSearchQuery,
  activeMode,
  setActiveMode,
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
  onToggleFeatured,
  onToggleHidden,
}: AlbumListProps) {

  // Filter albums berdasarkan pencarian (judul / slug)
  const filteredAlbums = albums.filter(album => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      album.title.toLowerCase().includes(query) ||
      album.albumSlug.toLowerCase().includes(query)
    );
  });

  const isAllSelected = filteredAlbums.length > 0 && selectedAlbumSlugs.length === filteredAlbums.length;

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedAlbumSlugs(filteredAlbums.map(a => a.albumSlug));
    } else {
      setSelectedAlbumSlugs([]);
    }
  };

  const handleSelectRow = (slug: string, checked: boolean) => {
    if (checked) {
      setSelectedAlbumSlugs(prev => [...prev, slug]);
    } else {
      setSelectedAlbumSlugs(prev => prev.filter(s => s !== slug));
    }
  };

  const isSelectedAny = selectedAlbum !== null || activeMode === 'software';

  return (
    <Card className={`lg:col-span-5 xl:col-span-4 flex flex-col h-full bg-transparent sm:bg-card/40 border-0 sm:border border-border/60 rounded-none sm:rounded-2xl overflow-hidden shadow-none sm:shadow-xs pt-0 sm:pt-0 ${isSelectedAny ? 'hidden lg:flex' : 'flex'}`}>
      <CardHeader className="px-0.5 sm:p-5 sm:mt-0 pb-0 sm:pb-0 bg-muted/5 sm:bg-muted/10 shrink-0 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-md font-bold text-foreground">
            Daftar Album
          </CardTitle>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveMode(activeMode === 'software' ? 'empty' : 'software')}
              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${activeMode === 'software'
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background text-foreground border-border hover:bg-muted'
                }`}
            >
              Master Software
            </button>
            {activeMode !== 'software' && (
              <button
                onClick={() => setShowCreateAlbum(!showCreateAlbum)}
                className="h-8 px-2.5 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Baru</span>
              </button>
            )}
          </div>
        </div>

        {activeMode !== 'software' && (
          <>
            {/* Search & Actions Bar */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Cari album berdasarkan nama/slug..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8.5 w-full rounded-lg border border-border bg-background pl-8 pr-7 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              {selectedAlbumSlugs.length > 0 && (
                <button
                  onClick={triggerBulkDeleteAlbums}
                  className="h-8.5 px-3 rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 animate-in fade-in-30 slide-in-from-right-2"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus ({selectedAlbumSlugs.length})</span>
                </button>
              )}
            </div>

            {/* Checkbox select all */}
            {filteredAlbums.length > 0 && selectedAlbumSlugs.length > 0 && (
              <div className="flex items-center gap-2 px-2 py-1 bg-muted/20 border border-border/40 rounded-lg text-xs animate-in fade-in slide-in-from-top-1 duration-200">
                <Checkbox
                  id="select-all"
                  checked={isAllSelected}
                  onCheckedChange={(checked) => handleSelectAll(!!checked)}
                  className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5 cursor-pointer"
                />
                <label htmlFor="select-all" className="font-semibold text-muted-foreground cursor-pointer select-none">
                  Pilih Semua Halaman Ini
                </label>
              </div>
            )}
          </>
        )}
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto px-0 sm:px-5 space-y-3 scrollbar-thin bg-transparent sm:bg-card/10">
        {activeMode === 'software' ? (
          <div className="flex-1 overflow-y-auto pr-1 scrollbar-none">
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
              showForm={false}
              showList={true}
            />
          </div>
        ) : (
          <>
            {/* Form Tambah Album */}
            {showCreateAlbum && (
              <form onSubmit={handleCreateAlbum} className="p-4 border border-border/60 rounded-xl bg-muted/30 space-y-3 shrink-0 animate-in fade-in-30 mb-3 mx-4 sm:mx-0">
                <h4 className="text-xs font-bold text-foreground">Buat Album Baru</h4>
                <div className="grid grid-cols-1 gap-2.5">
                  <div className="grid gap-1">
                    <label className="text-[9px] font-bold text-muted-foreground uppercase">Folder Slug (Contoh: helmet)</label>
                    <input
                      type="text"
                      value={newAlbumSlug}
                      onChange={(e) => setNewAlbumSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                      className="h-8 w-full rounded-lg border border-border bg-background px-3 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                      placeholder="slug-album"
                      required
                    />
                  </div>
                  <div className="grid gap-1">
                    <label className="text-[9px] font-bold text-muted-foreground uppercase">Judul Album</label>
                    <input
                      type="text"
                      value={newAlbumTitle}
                      onChange={(e) => setNewAlbumTitle(e.target.value)}
                      className="h-8 w-full rounded-lg border border-border bg-background px-3 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                      placeholder="Judul Album"
                      required
                    />
                  </div>
                </div>
                <div className="flex gap-2 justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => setShowCreateAlbum(false)}
                    className="h-7 px-2.5 rounded-md border border-border text-[11px] bg-card hover:bg-muted font-medium cursor-pointer transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={creatingAlbum}
                    className="h-7 px-2.5 rounded-md bg-primary text-primary-foreground text-[11px] font-semibold hover:bg-primary/95 flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    {creatingAlbum ? 'Membuat...' : 'Buat Album'}
                  </button>
                </div>
              </form>
            )}

            {createAlbumMsg && (
              <div className="p-2.5 text-xs bg-primary/10 border border-primary/20 rounded-xl text-primary font-medium shrink-0 mb-3 mx-4 sm:mx-0">
                {createAlbumMsg}
              </div>
            )}

            {/* Album list scroll area */}
            <div className="space-y-3 scrollbar-none px-0 sm:px-0 pb-4 sm:pb-0">
              {filteredAlbums.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground bg-muted/10 rounded-2xl border border-dashed border-border/60">
                  <Folder className="size-10 mb-3 opacity-40 text-muted-foreground" />
                  <h5 className="font-semibold text-sm text-foreground">Tidak Ada Hasil</h5>
                  <p className="text-xs max-w-50 mt-1">
                    {searchQuery ? "Ubah kata kunci pencarian Anda." : "Belum ada album di R2 bucket."}
                  </p>
                </div>
              ) : (
                filteredAlbums.map((album) => {
                  const isSelected = selectedAlbum?.albumSlug === album.albumSlug;
                  const isChecked = selectedAlbumSlugs.includes(album.albumSlug);

                  // Find first render image file for thumbnail footage
                  const imageFile = album.files.find(f => /\.(jpg|jpeg|png|webp|avif|gif|svg)$/i.test(f.name));
                  const imageUrl = imageFile ? `/api/assets/${imageFile.key}` : '';

                  return (
                    <div
                      key={album.albumSlug}
                      onClick={() => onSelectAlbum(album)}
                      className={`group flex items-start gap-3 w-full p-3 rounded-xl border transition-all relative cursor-pointer ${isSelected
                        ? 'bg-primary/5 border-primary shadow-xs'
                        : 'bg-muted/50 sm:bg-muted/10 border-border/40 hover:bg-muted/30 hover:border-border/80'
                        }`}
                    >
                      {/* Checkbox (Stops propagation to avoid select card click) */}
                      <div
                        className="mt-0.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Checkbox
                          checked={isChecked}
                          onCheckedChange={(checked) => handleSelectRow(album.albumSlug, !!checked)}
                          className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5 cursor-pointer"
                        />
                      </div>

                      {/* Hero Thumbnail (Footage gambar) */}
                      <div className="size-11 sm:size-14 rounded-lg overflow-hidden border border-border bg-muted shrink-0 relative flex items-center justify-center">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={album.title}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                            loading="lazy"
                          />
                        ) : (
                          <Folder className="h-6 w-6 text-muted-foreground/45" />
                        )}
                      </div>

                      {/* Info & Content Area */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <h4 className="font-bold text-xs sm:text-sm text-foreground flex items-center gap-2 truncate group-hover:text-primary transition-colors min-w-0">
                            <span className="truncate">{album.title}</span>
                            <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded font-mono text-muted-foreground font-normal shrink-0">
                              {album.albumSlug}
                            </span>
                          </h4>
                          <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                            {/* Star featured button */}
                            <button
                              type="button"
                              onClick={() => onToggleFeatured(album.albumSlug, !!album.isFeatured)}
                              className="p-1 rounded-md hover:bg-muted cursor-pointer transition-colors"
                              title={album.isFeatured ? 'Matikan Featured' : 'Aktifkan Featured'}
                            >
                              <Star
                                className={`h-3.5 w-3.5 ${album.isFeatured
                                  ? 'fill-amber-400 text-amber-400 animate-pulse'
                                  : 'text-muted-foreground/40'
                                  }`}
                              />
                            </button>
                            {/* Eye hide button */}
                            <button
                              type="button"
                              onClick={() => onToggleHidden(album.albumSlug, !!album.isHidden)}
                              className="p-1 rounded-md hover:bg-muted cursor-pointer transition-colors"
                              title={album.isHidden ? 'Tampilkan Album' : 'Sembunyikan Album'}
                            >
                              {album.isHidden ? (
                                <EyeOff className="h-3.5 w-3.5 text-destructive" />
                              ) : (
                                <Eye className="h-3.5 w-3.5 text-muted-foreground/40 hover:text-muted-foreground" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Spacing / Info Row */}
                        <div className="flex items-center gap-2 text-xs text-muted-foreground pt-0.5">
                          <span className="flex items-center gap-1 font-mono text-[11px]">
                            <FileCode className="h-3 w-3 shrink-0" />
                            {album.files.filter(f => f.name.endsWith('.glb')).length} 3D
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1 font-mono text-[11px]">
                            <ImageIcon className="h-3 w-3 shrink-0" />
                            {album.files.filter(f => /\.(jpg|jpeg|png|webp|avif|gif|svg)$/i.test(f.name)).length} Render
                          </span>
                        </div>

                        {/* Repositioned software badges row underneath */}
                        {album.softwareList.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1.5 items-center">
                            {album.softwareList.slice(0, 5).map(sw => {
                              const tool = softwareTools.find(t => t.slug === sw);
                              return tool ? (
                                <span
                                  key={sw}
                                  className={getBadgeClass(tool.color)}
                                  style={{ borderColor: tool.color && !(getBrightness(tool.color) < 80 || getBrightness(tool.color) > 200) ? `${tool.color}30` : undefined }}
                                  title={tool.name}
                                >
                                  {tool.iconType === 'iconify' ? (
                                    <Icon icon={tool.iconValue} style={{ color: tool.color || undefined }} className="h-2.5 w-2.5 shrink-0" />
                                  ) : tool.color ? (
                                    <div
                                      className="h-2.5 w-2.5 shrink-0"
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
                                      className="h-2.5 w-2.5 shrink-0 object-contain"
                                    />
                                  )}
                                </span>
                              ) : null;
                            })}
                            {album.softwareList.length > 5 && (
                              <span className="text-[8px] px-1 py-0.5 rounded-full border bg-muted text-muted-foreground font-semibold">
                                +{album.softwareList.length - 5}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
