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
    <Card className={`lg:col-span-5 xl:col-span-4 flex flex-col h-full bg-card/40 border-border/60 overflow-hidden shadow-xs pt-4 sm:pt-0 ${isSelectedAny ? 'hidden lg:flex' : 'flex'}`}>
      <CardHeader className="px-4 sm:p-5 pb-3 border-b border-border/40 bg-muted/10 shrink-0 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-md font-bold text-foreground">
            Kelola Galeri 3D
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
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex bg-muted/85 p-1 rounded-lg border border-border/30">
          <button
            onClick={() => setActiveMode('albums')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${activeMode === 'albums'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
              }`}
          >
            <Folder className="size-3" />
            Album ({albums.length})
          </button>
          <button
            onClick={() => setActiveMode('software')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${activeMode === 'software'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
              }`}
          >
            <Icon icon="lucide:settings" className="size-3" />
            Software ({softwareTools.length})
          </button>
        </div>

        {activeMode === 'albums' && (
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground/60" />
              <input
                type="text"
                placeholder="Cari album berdasarkan nama/slug..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8.5 w-full pl-8 pr-7 py-2 bg-background border border-border outline-none rounded-lg text-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={() => setShowCreateAlbum(!showCreateAlbum)}
              className="h-8.5 rounded-lg bg-primary text-primary-foreground px-3 text-xs font-semibold hover:bg-primary/95 flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Baru</span>
            </button>
          </div>
        )}
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto p-4 sm:py-0 space-y-3 bg-card/10 scrollbar-thin">
        {activeMode === 'albums' && (
          <>
            {/* Form Tambah Album */}
            {showCreateAlbum && (
              <form onSubmit={handleCreateAlbum} className="p-4 border border-border/60 rounded-xl bg-muted/30 space-y-3 shrink-0 animate-in fade-in-30 mb-3">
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
              <div className="p-2.5 text-xs bg-primary/10 border border-primary/20 rounded-xl text-primary font-medium shrink-0 mb-3">
                {createAlbumMsg}
              </div>
            )}

            {/* Bulk Actions Toolbar */}
            {filteredAlbums.length > 0 && (
              <div className="flex items-center justify-between p-3 bg-muted/30 border border-border/40 rounded-xl shrink-0 mb-3">
                <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-muted-foreground select-none">
                  <Checkbox
                    checked={isAllSelected}
                    onCheckedChange={handleSelectAll}
                    className="rounded border-border"
                  />
                  <span>Pilih Semua Halaman Ini</span>
                </label>

                {selectedAlbumSlugs.length > 0 && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={triggerBulkDeleteAlbums}
                    className="h-8 gap-1.5 px-3 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center bg-red-600 hover:bg-red-500 text-white cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                    Hapus ({selectedAlbumSlugs.length})
                  </Button>
                )}
              </div>
            )}

            {/* Album list scroll area */}
            <div className="space-y-2 pr-1 scrollbar-none">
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

                  return (
                    <div
                      key={album.albumSlug}
                      className={`flex items-center gap-3 w-full p-3.5 rounded-xl border transition-all relative group/card ${isSelected
                        ? 'bg-primary/5 border-primary/40 text-foreground shadow-xs'
                        : 'bg-card hover:bg-muted/40 border-border/60'
                        }`}
                    >
                      {/* Checkbox (Stops propagation to avoid select card click) */}
                      <div
                        className="shrink-0 flex items-center justify-center z-10"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Checkbox
                          checked={isChecked}
                          onCheckedChange={(checked) => handleSelectRow(album.albumSlug, !!checked)}
                          className="rounded border-border"
                        />
                      </div>

                      {/* Clickable Area for Album Detail */}
                      <div
                        onClick={() => onSelectAlbum(album)}
                        className="flex-1 flex flex-col gap-1.5 cursor-pointer min-w-0"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <h4 className="font-semibold text-sm text-foreground flex items-center gap-2 truncate group-hover/card:text-primary transition-colors min-w-0">
                            <span className="truncate">{album.title}</span>
                            <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded font-mono text-muted-foreground font-normal shrink-0">
                              {album.albumSlug}
                            </span>
                          </h4>
                          <div className="flex items-center gap-1 shrink-0 z-10" onClick={(e) => e.stopPropagation()}>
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
                        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground flex-wrap">
                          <div className="flex items-center gap-2">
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

                          <div className="flex items-center gap-1 flex-wrap justify-end shrink-0">
                            {album.softwareList.slice(0, 3).map(sw => {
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
                            {album.softwareList.length > 3 && (
                              <span className="text-[8px] px-1 py-0.5 rounded-full border bg-muted text-muted-foreground font-semibold">
                                +{album.softwareList.length - 3}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {activeMode === 'software' && (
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
        )}
      </CardContent>
    </Card>
  );
}
