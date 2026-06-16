import * as React from 'react';
import { Check, Edit2, Trash2, Save } from 'lucide-react';
import { Icon } from '@iconify/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../ui/card';
import type { SoftwareTool } from './types';

interface SoftwareManagerProps {
  softwareTools: SoftwareTool[];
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
  showForm?: boolean;
  showList?: boolean;
  listClassName?: string;
}

export function SoftwareManager({
  softwareTools,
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
  showForm = true,
  showList = true,
  listClassName = '',
}: SoftwareManagerProps) {
  return (
    <div className="space-y-6">
      {/* Form Tambah/Edit Software */}
      {showForm && (
        <Card className=" border-border shadow-xs">
        <CardHeader>
          <CardTitle className="text-sm font-bold text-foreground">
            {editingSoftwareId ? 'Edit Software Tool' : 'Tambah Software Tool'}
          </CardTitle>
          <CardDescription className="text-xs">
            Tambahkan detail program untuk ditampilkan di bawah judul album.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveSoftware} className="space-y-4">
            {softwareMsg && (
              <div className="p-3 text-xs bg-primary/10 border border-primary/20 rounded-xl text-primary font-medium flex items-center gap-2 animate-in fade-in-30">
                <Check className="h-4 w-4 shrink-0" />
                <span>{softwareMsg}</span>
              </div>
            )}

            <div className="grid gap-1">
              <label className="text-xs font-semibold">Nama Software</label>
              <input
                type="text"
                value={softwareForm.name}
                onChange={(e) => setSoftwareForm({ ...softwareForm, name: e.target.value })}
                className="h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary transition-colors"
                placeholder="Contoh: Blender"
                required
              />
            </div>

            <div className="grid gap-1">
              <label className="text-xs font-semibold">Slug (Unique ID)</label>
              <input
                type="text"
                value={softwareForm.slug}
                onChange={(e) => setSoftwareForm({ ...softwareForm, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                className="h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary transition-colors"
                placeholder="Contoh: blender"
                required
                disabled={editingSoftwareId !== null}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="useCustomColor"
                  checked={!useOriginalColor}
                  onChange={(e) => {
                    const check = e.target.checked;
                    setUseOriginalColor(!check);
                    setSoftwareForm({
                      ...softwareForm,
                      color: check ? '#ffffff' : ''
                    });
                  }}
                  className="rounded border-border text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                />
                <label htmlFor="useCustomColor" className="text-xs font-semibold cursor-pointer select-none">
                  Kustomisasi Warna Brand Ikon (Gunakan Masking)
                </label>
              </div>

              {!useOriginalColor && (
                <div className="grid gap-1.5 pl-6 animate-in fade-in-30">
                  <label className="text-[10px] font-semibold text-muted-foreground uppercase">Pilih Warna Brand</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={softwareForm.color || '#ffffff'}
                      onChange={(e) => setSoftwareForm({ ...softwareForm, color: e.target.value })}
                      className="h-9 w-12 rounded-lg border border-border cursor-pointer bg-background p-0.5"
                    />
                    <input
                      type="text"
                      value={softwareForm.color ?? ''}
                      onChange={(e) => setSoftwareForm({ ...softwareForm, color: e.target.value })}
                      className="h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary transition-colors"
                      placeholder="#ffffff"
                      maxLength={7}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="grid gap-1">
              <label className="text-xs font-semibold">Jenis Ikon</label>
              <select
                value={softwareForm.iconType}
                onChange={(e) => setSoftwareForm({ ...softwareForm, iconType: e.target.value as any, iconValue: '' })}
                className="h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary transition-colors"
              >
                <option value="iconify">Iconify (Simple Icons / Logos)</option>
                <option value="custom_r2">Upload SVG Kustom ke R2</option>
              </select>
            </div>

            {softwareForm.iconType === 'iconify' ? (
              <div className="grid gap-1">
                <label className="text-xs font-semibold">Iconify Icon Key</label>
                <input
                  type="text"
                  value={softwareForm.iconValue}
                  onChange={(e) => setSoftwareForm({ ...softwareForm, iconValue: e.target.value })}
                  className="h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary transition-colors"
                  placeholder="Contoh: simple-icons:blender"
                  required={softwareForm.iconType === 'iconify'}
                />
                <span className="text-[10px] text-muted-foreground">
                  Temukan ribuan key icon di website iconify.design (misal simple-icons:autodeskmaya)
                </span>
              </div>
            ) : (
              <div className="grid gap-1">
                <label className="text-xs font-semibold">Upload File SVG Ikon</label>
                <input
                  type="file"
                  accept=".svg"
                  onChange={(e) => setSoftwareSvgFile(e.target.files?.[0] || null)}
                  className="text-xs w-full file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-muted"
                  required={editingSoftwareId === null && softwareForm.iconType === 'custom_r2'}
                />
                {editingSoftwareId !== null && (
                  <span className="text-[10px] text-yellow-600">
                    Kosongkan jika tidak ingin mengganti file SVG kustom yang lama di R2.
                  </span>
                )}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="h-9 flex-1 rounded-lg bg-primary text-primary-foreground text-xs font-semibold shadow-xs hover:bg-primary/95 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{editingSoftwareId ? 'Perbarui Software' : 'Simpan Software'}</span>
              </button>
              {editingSoftwareId !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingSoftwareId(null);
                    setSoftwareForm({ name: '', slug: '', iconType: 'iconify', iconValue: '', color: '' });
                    setUseOriginalColor(true);
                  }}
                  className="h-9 px-3 rounded-lg border border-border bg-card text-foreground text-xs font-semibold hover:bg-muted cursor-pointer transition-colors"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
      )}

      {/* Daftar Software Terdaftar */}
      {showList && (
        <Card className={`border-border shadow-xs ${listClassName}`}>
          <CardHeader>
            <CardTitle className="text-sm font-bold text-foreground">
              Software Terdaftar
            </CardTitle>
          </CardHeader>
        <CardContent className="space-y-3 max-h-[300px] overflow-y-auto px-6 scrollbar-thin">
          {softwareTools.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">Belum ada software yang terdaftar di D1.</p>
          ) : (
            softwareTools.map((tool) => (
              <div key={tool.id} className="flex items-center justify-between p-2.5 rounded-xl bg-muted/30 border border-border text-xs">
                <div className="flex items-center gap-2">
                  {tool.iconType === 'iconify' ? (
                    <Icon icon={tool.iconValue} className="h-4 w-4" style={{ color: tool.color || undefined }} />
                  ) : tool.color ? (
                    <div
                      className="h-4 w-4"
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
                      className="h-4 w-4 object-contain"
                    />
                  )}
                  <span className="font-semibold">{tool.name}</span>
                  <span className="text-[10px] text-muted-foreground font-mono">({tool.slug})</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSoftwareId(tool.id || null);
                      setSoftwareForm(tool);
                      setUseOriginalColor(!tool.color);
                      setSoftwareMsg('');
                    }}
                    className="text-primary hover:text-primary/80 hover:bg-primary/10 p-1.5 rounded-lg transition-colors cursor-pointer"
                    title="Edit"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSoftware(tool.id!)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-500/10 p-1.5 rounded-lg transition-colors cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
      )}
    </div>
  );
}
