import * as React from 'react';
import { AlertTriangle, Folder, X, Eye, EyeOff } from 'lucide-react';
import { Toaster } from '../../ui/sonner';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogCancel,
  AlertDialogAction,
} from '../../ui/alert-dialog';

import { ProjectList } from './ProjectList';
import { ProjectDetail } from './ProjectDetail';
import { SoftwareManager } from '../GalleryDashboard/SoftwareManager';
import type { Project, SoftwareTool } from './types';

export function ProjectDashboard() {
  // Main States
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [softwareTools, setSoftwareTools] = React.useState<SoftwareTool[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedProject, setSelectedProject] = React.useState<Project | null>(null);

  // Search query
  const [searchQuery, setSearchQuery] = React.useState<string>('');

  // Selection / Checkboxes
  const [selectedProjectIds, setSelectedProjectIds] = React.useState<number[]>([]);

  // Alert Dialog (Delete)
  const [openDeleteAlert, setOpenDeleteAlert] = React.useState<boolean>(false);
  const [isDeleting, setIsDeleting] = React.useState<boolean>(false);

  // Active Mode ('empty' | 'projects' | 'software')
  const [activeMode, setActiveMode] = React.useState<'empty' | 'projects' | 'software'>('empty');

  // Software Manager form states (mimics softwaremanager.tsx)
  const [softwareForm, setSoftwareForm] = React.useState<SoftwareTool>({
    name: '',
    slug: '',
    iconType: 'iconify',
    iconValue: '',
    color: ''
  });
  const [useOriginalColor, setUseOriginalColor] = React.useState(true);
  const [editingSoftwareId, setEditingSoftwareId] = React.useState<number | null>(null);
  const [softwareSvgFile, setSoftwareSvgFile] = React.useState<File | null>(null);
  const [softwareMsg, setSoftwareMsg] = React.useState('');

  // Helper untuk update state dashboard dan sessionStorage sekaligus
  const updateDashboardState = (mode: 'empty' | 'projects' | 'software', proj: Project | null) => {
    setActiveMode(mode);
    setSelectedProject(proj);
    sessionStorage.setItem('admin_project_dashboard_state', JSON.stringify({ mode, selectedProj: proj }));
  };

  // Muat status dashboard dari sessionStorage saat pertama kali di-mount
  React.useEffect(() => {
    const savedState = sessionStorage.getItem('admin_project_dashboard_state');
    if (savedState) {
      try {
        const { mode, selectedProj } = JSON.parse(savedState);
        if (mode) setActiveMode(mode);
        if (selectedProj) setSelectedProject(selectedProj);
      } catch (e) {
        console.error("Gagal membaca dashboard state dari sessionStorage:", e);
      }
    }
  }, []);

  // Saving project state
  const [savingProject, setSavingProject] = React.useState(false);

  // Fetch all projects and software tools
  const fetchData = async () => {
    try {
      setLoading(true);

      // 1. Fetch projects
      const projRes = await fetch('/api/admin/projects');
      let fetchedProjects: Project[] = [];
      if (projRes.ok) {
        fetchedProjects = await projRes.json();
      }

      // 2. Fetch software tools
      const softRes = await fetch('/api/admin/software');
      let fetchedTools: SoftwareTool[] = [];
      if (softRes.ok) {
        fetchedTools = await softRes.json();
      }

      setProjects(fetchedProjects);
      setSoftwareTools(fetchedTools);
    } catch (e) {
      console.error("Gagal mengambil data proyek / software:", e);
      toast.error("Gagal menyinkronkan data dengan server.");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  // Sinkronkan data selectedProject dari list segar yang diambil dari DB
  React.useEffect(() => {
    if (projects.length > 0 && selectedProject) {
      const fresh = projects.find(p => p.id === selectedProject.id);
      if (fresh) {
        setSelectedProject(fresh);
      }
    }
  }, [projects]);

  // Set project for editing
  const handleSelectProject = (project: Project) => {
    updateDashboardState('projects', project);
  };

  // Switch to new project form
  const handleAddNewProject = () => {
    updateDashboardState('projects', null);
  };

  // Toggle Featured Project directly from List row
  const handleToggleFeatured = async (id: number, currentVal: boolean) => {
    const proj = projects.find(p => p.id === id);
    if (!proj) return;

    try {
      const formData = new FormData();
      formData.append('title', proj.title);
      formData.append('slug', proj.slug);
      formData.append('description', proj.description);
      formData.append('content', proj.content);
      formData.append('techStack', proj.techStack);
      formData.append('isFeatured', (!currentVal) ? 'true' : 'false');
      formData.append('heroImage', proj.heroImage);

      const res = await fetch(`/api/admin/projects/${id}`, {
        method: 'PUT',
        body: formData
      });

      if (res.ok) {
        toast.success(`Status unggulan proyek "${proj.title}" berhasil diperbarui.`);
        setProjects(prev => prev.map(p => p.id === id ? { ...p, isFeatured: !currentVal } : p));
        if (selectedProject?.id === id) {
          const updated = { ...selectedProject, isFeatured: !currentVal };
          setSelectedProject(updated);
          sessionStorage.setItem('admin_project_dashboard_state', JSON.stringify({ mode: activeMode, selectedProj: updated }));
        }
      } else {
        const err = await res.json();
        toast.error(err.error || "Gagal mengubah status unggulan.");
      }
    } catch (err) {
      toast.error("Koneksi gagal.");
    }
  };

  // Toggle Hidden Project directly from List row
  const handleToggleHidden = async (id: number, currentVal: boolean) => {
    const proj = projects.find(p => p.id === id);
    if (!proj) return;

    try {
      const formData = new FormData();
      formData.append('title', proj.title);
      formData.append('slug', proj.slug);
      formData.append('description', proj.description);
      formData.append('content', proj.content);
      formData.append('techStack', proj.techStack);
      formData.append('isFeatured', proj.isFeatured ? 'true' : 'false');
      formData.append('isHidden', (!currentVal) ? 'true' : 'false');
      formData.append('heroImage', proj.heroImage);

      const res = await fetch(`/api/admin/projects/${id}`, {
        method: 'PUT',
        body: formData
      });

      if (res.ok) {
        toast.success(`Status visibilitas proyek "${proj.title}" berhasil diperbarui.`);
        setProjects(prev => prev.map(p => p.id === id ? { ...p, isHidden: !currentVal } : p));
        if (selectedProject?.id === id) {
          const updated = { ...selectedProject, isHidden: !currentVal };
          setSelectedProject(updated);
          sessionStorage.setItem('admin_project_dashboard_state', JSON.stringify({ mode: activeMode, selectedProj: updated }));
        }
      } else {
        const err = await res.json();
        toast.error(err.error || "Gagal mengubah status visibilitas.");
      }
    } catch (err) {
      toast.error("Koneksi gagal.");
    }
  };

  // Save project form (Create or Update)
  const handleSaveProject = async (formData: FormData) => {
    setSavingProject(true);
    const id = formData.get('id');
    const isEdit = id !== null;

    try {
      const url = isEdit ? `/api/admin/projects/${id}` : '/api/admin/projects';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        body: formData
      });

      if (res.ok) {
        toast.success(isEdit ? 'Proyek berhasil diperbarui.' : 'Proyek baru berhasil dibuat.');
        await fetchData(); // Refresh data

        // If creating new, select the newly created slug (or reset)
        if (!isEdit) {
          updateDashboardState('empty', null);
          sessionStorage.removeItem('admin_project_draft');
        } else {
          // Keep editing updated version
          const updated = projects.find(p => p.id === parseInt(id as string));
          if (updated) {
            setSelectedProject(updated);
            sessionStorage.setItem('admin_project_dashboard_state', JSON.stringify({ mode: activeMode, selectedProj: updated }));
          }
        }
      } else {
        const err = await res.json();
        throw new Error(err.error || 'Terjadi kesalahan sistem.');
      }
    } catch (err: any) {
      toast.error(err.message || 'Gagal menyimpan proyek.');
      throw err;
    } finally {
      setSavingProject(false);
    }
  };

  // Trigger Bulk Delete Alert Dialog
  const triggerBulkDelete = () => {
    if (selectedProjectIds.length === 0) return;
    setOpenDeleteAlert(true);
  };

  // Perform Bulk Delete in D1 & R2
  const handleDeleteProjectsConfirm = async () => {
    if (selectedProjectIds.length === 0) return;
    setIsDeleting(true);

    try {
      // Collect selected project slugs for R2 deletions
      const slugsToDelete = projects
        .filter(p => selectedProjectIds.includes(p.id!))
        .map(p => p.slug);

      const res = await fetch('/api/admin/projects/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedProjectIds, slugs: slugsToDelete })
      });

      if (res.ok) {
        toast.success(`${selectedProjectIds.length} proyek berhasil dihapus secara permanen.`);
        setProjects(prev => prev.filter(p => !selectedProjectIds.includes(p.id!)));

        // Deselect if editing one of the deleted items
        if (selectedProject && selectedProjectIds.includes(selectedProject.id!)) {
          updateDashboardState('empty', null);
          sessionStorage.removeItem('admin_project_draft');
        }
        setSelectedProjectIds([]);
      } else {
        const err = await res.json();
        throw new Error(err.error || 'Gagal menghapus proyek.');
      }
    } catch (err: any) {
      toast.error(err.message || 'Terjadi kesalahan saat menghapus proyek.');
    } finally {
      setIsDeleting(false);
      setOpenDeleteAlert(false);
    }
  };

  // --- SoftwareManager integration logic (identical to gallery dashboard) ---
  const handleSaveSoftware = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!softwareForm.name || !softwareForm.slug) return;

    try {
      const isEdit = editingSoftwareId !== null;
      let res;

      if (isEdit) {
        res = await fetch(`/api/admin/software/${editingSoftwareId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(softwareForm)
        });
      } else {
        if (softwareForm.iconType === 'custom_r2' && softwareSvgFile) {
          const formData = new FormData();
          formData.append('name', softwareForm.name);
          formData.append('slug', softwareForm.slug);
          formData.append('iconType', 'custom_r2');
          formData.append('color', softwareForm.color || '');
          formData.append('file', softwareSvgFile);

          res = await fetch('/api/admin/software', {
            method: 'POST',
            body: formData
          });
        } else {
          res = await fetch('/api/admin/software', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
              name: softwareForm.name,
              slug: softwareForm.slug,
              iconType: softwareForm.iconType,
              iconValue: softwareForm.iconValue,
              color: softwareForm.color || ''
            })
          });
        }
      }

      if (res.ok) {
        setSoftwareMsg(isEdit ? 'Software berhasil diperbarui!' : 'Software berhasil ditambahkan!');
        setSoftwareForm({ name: '', slug: '', iconType: 'iconify', iconValue: '', color: '' });
        setUseOriginalColor(true);
        setEditingSoftwareId(null);
        setSoftwareSvgFile(null);
        await fetchData(); // Reload
        setTimeout(() => setSoftwareMsg(''), 3000);
      } else {
        setSoftwareMsg('Gagal memproses request.');
      }
    } catch (err) {
      setSoftwareMsg('Gagal koneksi.');
    }
  };

  const handleDeleteSoftware = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus software ini?')) return;

    try {
      const res = await fetch(`/api/admin/software/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setSoftwareMsg('Software berhasil dihapus!');
        await fetchData();
        setTimeout(() => setSoftwareMsg(''), 3000);
      } else {
        setSoftwareMsg('Gagal menghapus software.');
      }
    } catch (err) {
      setSoftwareMsg('Gagal koneksi.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 border border-dashed rounded-2xl">
        <div className="flex flex-col items-center gap-2">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Memuat data proyek & Cloudflare R2/D1...</p>
        </div>
      </div>
    );
  }

  const isShowRightPanel = selectedProject !== null || activeMode === 'software' || projects.length === 0;

  return (
    <>
      <Toaster />

      {/* CONFIRMATION BULK DELETE PROJECTS DIALOG */}
      <AlertDialog open={openDeleteAlert} onOpenChange={setOpenDeleteAlert}>
        <AlertDialogContent className="max-w-110 rounded-2xl border bg-background p-6 shadow-xl animate-in fade-in-50">
          <AlertDialogHeader className="flex flex-col gap-2">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive sm:mx-0">
              <AlertTriangle className="size-6" />
            </div>
            <AlertDialogTitle className="text-lg font-bold text-foreground mt-2">
              Hapus Proyek Terpilih?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground">
              Apakah Anda yakin ingin menghapus secara permanen {selectedProjectIds.length} proyek terpilih beserta seluruh berkas gambar hero-nya dari Cloudflare R2 dan database D1? Tindakan ini tidak dapat diurungkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex gap-3 mt-4">
            <AlertDialogCancel disabled={isDeleting} className="w-full sm:w-auto rounded-xl">
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDeleteProjectsConfirm();
              }}
              disabled={isDeleting}
              className="w-full sm:w-auto bg-destructive hover:bg-destructive/90 text-white rounded-xl"
            >
              {isDeleting ? "Menghapus..." : "Ya, Hapus Permanen"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-7rem)] min-h-150 text-foreground">

        {/* Left Panel: Project List */}
        <ProjectList
          projects={projects}
          softwareTools={softwareTools}
          selectedProject={selectedProject}
          onSelectProject={handleSelectProject}
          onAddNewProject={handleAddNewProject}
          selectedProjectIds={selectedProjectIds}
          setSelectedProjectIds={setSelectedProjectIds}
          triggerBulkDelete={triggerBulkDelete}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activeMode={activeMode}
          setActiveMode={(mode) => updateDashboardState(mode, null)}
          onToggleFeatured={handleToggleFeatured}
          onToggleHidden={handleToggleHidden}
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

        {/* Right Panel: Project Editor Form OR Master Software Manager */}
        <div className={
          activeMode === 'projects'
            ? "fixed inset-0 z-50 bg-background flex flex-col w-full h-full p-0 m-0 rounded-none border-none animate-in fade-in duration-200 lg:relative lg:inset-auto lg:z-0 lg:col-span-12 lg:bg-card/40 lg:rounded-2xl lg:border lg:border-border/60 lg:shadow-xs lg:flex overflow-hidden"
            : activeMode === 'empty'
              ? "hidden lg:col-span-7 xl:col-span-8 lg:flex flex-col h-full bg-card/40 rounded-2xl border border-border/60 overflow-hidden shadow-xs"
              : "fixed inset-0 z-50 bg-background flex flex-col w-full h-full p-0 m-0 rounded-none border-none animate-in fade-in duration-200 lg:relative lg:inset-auto lg:z-0 lg:col-span-7 xl:col-span-8 lg:bg-card/40 lg:rounded-2xl lg:border lg:border-border/60 lg:shadow-xs lg:flex overflow-hidden"
        }>
          {activeMode === 'empty' ? (
            <div className="flex-grow flex flex-col items-center justify-center h-full p-8 text-center bg-card/10">
              <div className="size-16 rounded-2xl bg-muted/20 border border-border/30 flex items-center justify-center text-muted-foreground/60 mb-4 animate-in fade-in zoom-in duration-300">
                <Folder className="h-8 w-8" />
              </div>
              <h3 className="font-bold text-sm text-foreground mb-1">Belum Ada Proyek Terpilih</h3>
              <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
                Silakan pilih salah satu proyek dari daftar di sebelah kiri untuk mengedit, atau klik tombol <strong className="text-primary font-semibold">Baru</strong> untuk membuat proyek baru.
              </p>
            </div>
          ) : activeMode === 'software' ? (
            <div className="flex-grow flex flex-col h-full overflow-hidden">
              <div className="px-6 py-4 border-b border-border/60 bg-muted/20 flex items-center justify-between gap-4 shrink-0">
                <div>
                  <h4 className="font-bold text-sm text-foreground">
                    Kelola Master Teknologi
                  </h4>
                  <p className="text-[10px] text-muted-foreground">
                    Kelola ikon dan warna brand teknologi untuk badge stack proyek.
                  </p>
                </div>
                <button
                  onClick={() => updateDashboardState('empty', null)}
                  className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted cursor-pointer transition-colors"
                  title="Tutup & Kembali"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5 bg-muted/5 scrollbar-thin min-h-0">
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
                  showForm={true}
                  showList={true}
                  listClassName="lg:hidden"
                />
              </div>
            </div>
          ) : (
            <ProjectDetail
              selectedProject={selectedProject}
              softwareTools={softwareTools}
              onClose={() => updateDashboardState('empty', null)}
              onSave={handleSaveProject}
              saving={savingProject}
            />
          )}
        </div>

      </div>
    </>
  );
}
