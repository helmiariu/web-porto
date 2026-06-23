import * as React from 'react';
import { Search, Plus, Trash2, Pin, Star, Eye, EyeOff } from 'lucide-react';
import { Icon } from '@iconify/react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Checkbox } from '../../ui/checkbox';
import type { Project, SoftwareTool } from './types';
import { SoftwareManager } from '../GalleryDashboard/SoftwareManager';

interface ProjectListProps {
  projects: Project[];
  softwareTools: SoftwareTool[];
  selectedProject: Project | null;
  onSelectProject: (project: Project) => void;
  onAddNewProject: () => void;
  selectedProjectIds: number[];
  setSelectedProjectIds: React.Dispatch<React.SetStateAction<number[]>>;
  triggerBulkDelete: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeMode: 'empty' | 'projects' | 'software';
  setActiveMode: (mode: 'empty' | 'projects' | 'software') => void;
  onToggleFeatured: (id: number, currentVal: boolean) => void;
  onToggleHidden: (id: number, currentVal: boolean) => void;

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

export function ProjectList({
  projects,
  softwareTools,
  selectedProject,
  onSelectProject,
  onAddNewProject,
  selectedProjectIds,
  setSelectedProjectIds,
  triggerBulkDelete,
  searchQuery,
  setSearchQuery,
  activeMode,
  setActiveMode,
  onToggleFeatured,
  onToggleHidden,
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
}: ProjectListProps) {
  const softwareMap = React.useMemo(() => {
    return new Map(softwareTools.map((t) => [t.slug, t]));
  }, [softwareTools]);

  const filteredProjects = React.useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.slug.toLowerCase().includes(query)
    );
  }, [projects, searchQuery]);

  const isAllSelected =
    filteredProjects.length > 0 &&
    filteredProjects.every((p) => selectedProjectIds.includes(p.id!));

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = filteredProjects.map((p) => p.id!);
      setSelectedProjectIds((prev) => {
        const union = new Set([...prev, ...allIds]);
        return Array.from(union);
      });
    } else {
      const filteredIds = filteredProjects.map((p) => p.id!);
      setSelectedProjectIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    }
  };

  const handleSelectRow = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedProjectIds((prev) => [...prev, id]);
    } else {
      setSelectedProjectIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const isEditing = activeMode === 'projects';
  const isSelectedAny = selectedProject !== null || activeMode === 'software';

  return (
    <Card className={`lg:col-span-5 xl:col-span-4 flex flex-col h-full bg-transparent sm:bg-card/40 border-0 sm:border border-border/60 rounded-none sm:rounded-2xl overflow-hidden shadow-none sm:shadow-xs pt-0 sm:pt-0 ${isEditing ? 'hidden' : (isSelectedAny ? 'hidden lg:flex' : 'flex')}`}>
      <CardHeader className="px-0.5 sm:p-5 sm:mt-0 pb-0 sm:pb-0 bg-muted/5 sm:bg-muted/10 shrink-0 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-md font-bold text-foreground">
            Daftar Proyek
          </CardTitle>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveMode(activeMode === 'software' ? 'empty' : 'software')}
              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${activeMode === 'software'
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background text-foreground border-border hover:bg-muted'
                }`}
            >
              Master Teknologi
            </button>
            {activeMode !== 'software' && (
              <button
                onClick={onAddNewProject}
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
                  placeholder="Cari proyek..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8.5 w-full rounded-lg border border-border bg-background pl-8 pr-3 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                />
              </div>
              {selectedProjectIds.length > 0 && (
                <button
                  onClick={triggerBulkDelete}
                  className="h-8.5 px-3 rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 animate-in fade-in-30 slide-in-from-right-2"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus ({selectedProjectIds.length})</span>
                </button>
              )}
            </div>

            {/* Checkbox select all */}
            {filteredProjects.length > 0 && selectedProjectIds.length > 0 && (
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
        ) : filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
            <p className="text-xs">Tidak ada proyek ditemukan.</p>
          </div>
        ) : (
          filteredProjects.map((project) => {
            const isSelected = selectedProject?.id === project.id;
            let projectTechs: string[] = [];
            try {
              projectTechs = JSON.parse(project.techStack || '[]');
            } catch (e) { }

            return (
              <div
                key={project.id}
                onClick={() => onSelectProject(project)}
                className={`group flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${isSelected
                  ? 'bg-primary/5 border-primary shadow-xs'
                  : 'bg-muted/50 sm:bg-muted/10 border-border/40 hover:bg-muted/30 hover:border-border/80'
                  }`}
              >
                {/* Checkbox */}
                <div
                  className="mt-0.5"
                  onClick={(e) => {
                    e.stopPropagation(); // prevent selecting card
                  }}
                >
                  <Checkbox
                    checked={selectedProjectIds.includes(project.id!)}
                    onCheckedChange={(checked) => handleSelectRow(project.id!, !!checked)}
                    className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5 cursor-pointer"
                  />
                </div>

                {/* Hero Thumbnail */}
                <div className="size-11 sm:size-14 rounded-lg overflow-hidden border border-border bg-muted shrink-0 relative">
                  <img
                    src={project.heroImage}
                    alt={project.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                    loading="lazy"
                  />
                </div>

                {/* Title & Info */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 justify-between">
                    <h4 className="font-bold text-xs sm:text-sm text-foreground truncate group-hover:text-primary transition-colors">
                      {project.title}
                    </h4>
                    <div className="flex items-center gap-1 shrink-0">
                      {/* Featured toggle badge/star */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFeatured(project.id!, project.isFeatured);
                        }}
                        className="p-1 rounded-md hover:bg-muted cursor-pointer transition-colors"
                        title={project.isFeatured ? 'Matikan Featured' : 'Aktifkan Featured'}
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${project.isFeatured
                            ? 'fill-amber-400 text-amber-400 animate-pulse'
                            : 'text-muted-foreground/40'
                            }`}
                        />
                      </button>

                      {/* Visibility toggle button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleHidden(project.id!, !!project.isHidden);
                        }}
                        className="p-1 rounded-md hover:bg-muted cursor-pointer transition-colors"
                        title={project.isHidden ? 'Tampilkan Proyek' : 'Sembunyikan Proyek'}
                      >
                        {project.isHidden ? (
                          <EyeOff className="h-3.5 w-3.5 text-destructive" />
                        ) : (
                          <Eye className="h-3.5 w-3.5 text-muted-foreground/40 hover:text-muted-foreground" />
                        )}
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
                    {project.description}
                  </p>

                  {/* Render tech stack badges */}
                  {projectTechs.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1.5 items-center">
                      {projectTechs.slice(0, 5).map((techSlug) => {
                        const tool = softwareMap.get(techSlug);
                        if (!tool) {
                          // Simple layout for plain string stack items
                          const name = techSlug.split(':').pop() || '';
                          return (
                            <span
                              key={techSlug}
                              className="text-[9px] px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground border font-mono capitalize"
                            >
                              {name}
                            </span>
                          );
                        }

                        return (
                          <div
                            key={tool.slug}
                            title={tool.name}
                            className="flex items-center p-0.5"
                          >
                            {tool.iconType === 'iconify' ? (
                              <Icon
                                icon={tool.iconValue}
                                style={{ color: tool.color || undefined }}
                                className="h-3.5 w-3.5"
                              />
                            ) : tool.color ? (
                              <div
                                className="h-3.5 w-3.5"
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
                                className="h-3 w-3 object-contain"
                              />
                            )}
                          </div>
                        );
                      })}
                      {projectTechs.length > 5 && (
                        <span className="text-[9px] text-muted-foreground font-mono">
                          +{projectTechs.length - 5}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
