import * as React from 'react';
import { AlertTriangle, Folder, X, Star, Eye, EyeOff } from 'lucide-react';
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

import { AlbumList } from './AlbumList';
import { AlbumDetail } from './AlbumDetail';
import { SoftwareManager } from './SoftwareManager';
import type { Album, SoftwareTool, UploadStatus } from './types';

export function GalleryDashboard() {
  // States untuk 3D Gallery
  const [albums, setAlbums] = React.useState<Album[]>([]);
  const [softwareTools, setSoftwareTools] = React.useState<SoftwareTool[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedAlbum, setSelectedAlbum] = React.useState<Album | null>(null);
  const [bucketName, setBucketName] = React.useState('dev-web-porto-r2');

  // States untuk membuat album baru
  const [showCreateAlbum, setShowCreateAlbum] = React.useState(false);
  const [newAlbumSlug, setNewAlbumSlug] = React.useState('');
  const [newAlbumTitle, setNewAlbumTitle] = React.useState('');
  const [createAlbumMsg, setCreateAlbumMsg] = React.useState('');
  const [creatingAlbum, setCreatingAlbum] = React.useState(false);

  // States untuk form Software Tool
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

  // States untuk edit Album Metadata
  const [albumTitle, setAlbumTitle] = React.useState('');
  const [albumSoftware, setAlbumSoftware] = React.useState<string[]>([]);
  const [albumFeatured, setAlbumFeatured] = React.useState(false);
  const [albumHidden, setAlbumHidden] = React.useState(false);
  const [albumMsg, setAlbumMsg] = React.useState('');
  const [showSwDropdown, setShowSwDropdown] = React.useState(false);

  // States untuk rename file
  const [renamingKey, setRenamingKey] = React.useState<string | null>(null);
  const [renamingName, setRenamingName] = React.useState('');
  const [renamingLoading, setRenamingLoading] = React.useState(false);

  // States untuk multi-upload berkas ke Album
  const [uploadFiles, setUploadFiles] = React.useState<File[]>([]);
  const [uploadStatuses, setUploadStatuses] = React.useState<Record<string, UploadStatus>>({});
  const [uploading, setUploading] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Pencarian Album
  const [searchQuery, setSearchQuery] = React.useState<string>('');

  // Checkbox Seleksi Album
  const [selectedAlbumSlugs, setSelectedAlbumSlugs] = React.useState<string[]>([]);
  const [openDeleteAlert, setOpenDeleteAlert] = React.useState<boolean>(false);
  const [isDeletingAlbums, setIsDeletingAlbums] = React.useState<boolean>(false);

  // Mode Aktif (empty | albums | software)
  const [activeMode, setActiveMode] = React.useState<'empty' | 'albums' | 'software'>('empty');

  // Helper untuk update state dashboard dan sessionStorage sekaligus
  const updateDashboardState = (mode: 'empty' | 'albums' | 'software', album: Album | null) => {
    setActiveMode(mode);
    setSelectedAlbum(album);
    if (album) {
      setAlbumTitle(album.title);
      setAlbumSoftware(album.softwareList || []);
      setAlbumFeatured(!!album.isFeatured);
      setAlbumHidden(!!album.isHidden);
    } else {
      setAlbumTitle('');
      setAlbumSoftware([]);
      setAlbumFeatured(false);
      setAlbumHidden(false);
    }
    setAlbumMsg('');
    sessionStorage.setItem('admin_gallery_dashboard_state', JSON.stringify({ mode, selectedAlbum: album }));
  };

  // Muat status dashboard dari sessionStorage saat pertama kali di-mount
  React.useEffect(() => {
    const savedState = sessionStorage.getItem('admin_gallery_dashboard_state');
    if (savedState) {
      try {
        const { mode, selectedAlbum: savedAlbum } = JSON.parse(savedState);
        if (mode) setActiveMode(mode);
        if (savedAlbum) {
          setSelectedAlbum(savedAlbum);
          setAlbumTitle(savedAlbum.title);
          setAlbumSoftware(savedAlbum.softwareList || []);
          setAlbumFeatured(!!savedAlbum.isFeatured);
          setAlbumHidden(!!savedAlbum.isHidden);
        }
      } catch (e) {
        console.error("Gagal membaca status gallery dari sessionStorage:", e);
      }
    }
  }, []);

  // Fetch data
  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/albums');
      if (res.ok) {
        const data = await res.json();
        setAlbums(data.albums || []);
        setSoftwareTools(data.softwareTools || []);
        if (data.bucketName) {
          setBucketName(data.bucketName);
        }
      }
    } catch (e) {
      console.error("Gagal memuat data admin gallery:", e);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  // Sinkronkan data selectedAlbum dari list segar yang diambil dari DB
  React.useEffect(() => {
    if (albums.length > 0 && selectedAlbum) {
      const fresh = albums.find(a => a.albumSlug === selectedAlbum.albumSlug);
      if (fresh) {
        setSelectedAlbum(fresh);
      }
    }
  }, [albums]);

  // Set form album saat diklik
  const handleSelectAlbum = (album: Album) => {
    updateDashboardState('albums', album);
  };

  // Submit Album Metadata (D1)
  const handleSaveAlbumMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAlbum) return;

    try {
      const res = await fetch('/api/admin/albums/metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          albumSlug: selectedAlbum.albumSlug,
          title: albumTitle,
          softwareList: albumSoftware,
          isFeatured: albumFeatured,
          isHidden: albumHidden
        })
      });

      if (res.ok) {
        setAlbumMsg('Metadata album berhasil disimpan!');
        // Refresh local data
        setAlbums(albums.map(a =>
          a.albumSlug === selectedAlbum.albumSlug
            ? { ...a, title: albumTitle, softwareList: albumSoftware, isFeatured: albumFeatured, isHidden: albumHidden }
            : a
        ));
        // Update selected state
        const updated = {
          ...selectedAlbum,
          title: albumTitle,
          softwareList: albumSoftware,
          isFeatured: albumFeatured,
          isHidden: albumHidden
        };
        setSelectedAlbum(updated);
        sessionStorage.setItem('admin_gallery_dashboard_state', JSON.stringify({ mode: activeMode, selectedAlbum: updated }));
        setTimeout(() => setAlbumMsg(''), 3000);
      } else {
        setAlbumMsg('Gagal menyimpan metadata.');
      }
    } catch (err) {
      setAlbumMsg('Terjadi kesalahan jaringan.');
    }
  };

  // Toggle Featured Album secara langsung dari list row
  const handleToggleFeatured = async (albumSlug: string, currentVal: boolean) => {
    const album = albums.find(a => a.albumSlug === albumSlug);
    if (!album) return;

    try {
      const res = await fetch('/api/admin/albums/metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          albumSlug: album.albumSlug,
          title: album.title,
          softwareList: album.softwareList,
          isFeatured: !currentVal,
          isHidden: album.isHidden
        })
      });

      if (res.ok) {
        toast.success(`Status unggulan album "${album.title}" berhasil diperbarui.`);
        setAlbums(prev => prev.map(a => a.albumSlug === albumSlug ? { ...a, isFeatured: !currentVal } : a));
        if (selectedAlbum?.albumSlug === albumSlug) {
          const updated = { ...selectedAlbum, isFeatured: !currentVal };
          setSelectedAlbum(updated);
          sessionStorage.setItem('admin_gallery_dashboard_state', JSON.stringify({ mode: activeMode, selectedAlbum: updated }));
        }
      } else {
        toast.error("Gagal mengubah status unggulan.");
      }
    } catch (err) {
      toast.error("Koneksi gagal.");
    }
  };

  // Toggle Hidden Album secara langsung dari list row
  const handleToggleHidden = async (albumSlug: string, currentVal: boolean) => {
    const album = albums.find(a => a.albumSlug === albumSlug);
    if (!album) return;

    try {
      const res = await fetch('/api/admin/albums/metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          albumSlug: album.albumSlug,
          title: album.title,
          softwareList: album.softwareList,
          isFeatured: album.isFeatured,
          isHidden: !currentVal
        })
      });

      if (res.ok) {
        toast.success(`Status visibilitas album "${album.title}" berhasil diperbarui.`);
        setAlbums(prev => prev.map(a => a.albumSlug === albumSlug ? { ...a, isHidden: !currentVal } : a));
        if (selectedAlbum?.albumSlug === albumSlug) {
          const updated = { ...selectedAlbum, isHidden: !currentVal };
          setSelectedAlbum(updated);
          sessionStorage.setItem('admin_gallery_dashboard_state', JSON.stringify({ mode: activeMode, selectedAlbum: updated }));
        }
      } else {
        toast.error("Gagal mengubah status visibilitas.");
      }
    } catch (err) {
      toast.error("Koneksi gagal.");
    }
  };

  // Toggle software selection for album
  const handleToggleSoftwareForAlbum = (slug: string) => {
    if (albumSoftware.includes(slug)) {
      setAlbumSoftware(albumSoftware.filter(s => s !== slug));
    } else {
      setAlbumSoftware([...albumSoftware, slug]);
    }
  };

  // Ganti nama file R2
  const handleRenameFile = async (fileKey: string) => {
    if (!selectedAlbum || !renamingName) return;

    try {
      setRenamingLoading(true);
      const res = await fetch('/api/admin/albums/rename-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          albumSlug: selectedAlbum.albumSlug,
          oldKey: fileKey,
          newFileName: renamingName
        })
      });

      if (res.ok) {
        const data = await res.json();
        const updatedFiles = selectedAlbum.files.map(f =>
          f.key === fileKey ? { ...f, key: data.newKey, name: renamingName } : f
        );

        setAlbums(albums.map(a =>
          a.albumSlug === selectedAlbum.albumSlug ? { ...a, files: updatedFiles } : a
        ));

        setSelectedAlbum({
          ...selectedAlbum,
          files: updatedFiles
        });

        setRenamingKey(null);
        setRenamingName('');
        setAlbumMsg('Nama berkas berhasil diubah!');
        setTimeout(() => setAlbumMsg(''), 3000);
      } else {
        const err = await res.json();
        setAlbumMsg(err.error || 'Gagal mengubah nama berkas.');
      }
    } catch (err) {
      setAlbumMsg('Terjadi kesalahan jaringan.');
    } finally {
      setRenamingLoading(false);
    }
  };

  // Logika unggah berkas tunggal (PUT biasa jika < 5MB, Multipart jika >= 5MB)
  const uploadSingleFile = async (file: File): Promise<{ key: string; name: string; size: number } | null> => {
    const updateProgress = (progress: number, status: UploadStatus['status'], error?: string) => {
      setUploadStatuses(prev => ({
        ...prev,
        [file.name]: {
          fileName: file.name,
          progress,
          status,
          error
        }
      }));
    };

    const CHUNK_SIZE = 5 * 1024 * 1024; // 5MB chunk size

    try {
      if (file.size < CHUNK_SIZE) {
        // --- UPLOAD PUT TUNGGAL (< 5MB) ---
        const formData = new FormData();
        formData.append('albumSlug', selectedAlbum!.albumSlug);
        formData.append('file', file);

        updateProgress(40, 'uploading');
        const res = await fetch('/api/admin/albums/upload', {
          method: 'POST',
          body: formData
        });

        if (res.ok) {
          const result = await res.json();
          updateProgress(100, 'completed');
          return { key: result.key, name: file.name, size: file.size };
        } else {
          const err = await res.json();
          updateProgress(0, 'failed', err.error || 'Unggah gagal');
          return null;
        }
      } else {
        // --- UPLOAD MULTIPART (>= 5MB) ---
        updateProgress(5, 'uploading');
        const startRes = await fetch('/api/admin/albums/upload/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            albumSlug: selectedAlbum!.albumSlug,
            fileName: file.name,
            fileType: file.type
          })
        });

        if (!startRes.ok) {
          const err = await startRes.json();
          updateProgress(0, 'failed', err.error || 'Gagal memulai multipart upload');
          return null;
        }

        const { uploadId, key } = await startRes.json();
        const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
        const uploadedParts: Array<{ partNumber: number; etag: string }> = [];

        for (let i = 0; i < totalChunks; i++) {
          const start = i * CHUNK_SIZE;
          const end = Math.min(start + CHUNK_SIZE, file.size);
          const chunk = file.slice(start, end);

          const formData = new FormData();
          formData.append('key', key);
          formData.append('uploadId', uploadId);
          formData.append('partNumber', (i + 1).toString());
          formData.append('file', chunk);

          const partRes = await fetch('/api/admin/albums/upload/part', {
            method: 'POST',
            body: formData
          });

          if (!partRes.ok) {
            updateProgress(0, 'failed', `Gagal mengunggah bagian ${i + 1}`);
            return null;
          }

          const partInfo = await partRes.json();
          uploadedParts.push(partInfo);

          const currentProgress = Math.round(10 + ((i + 1) / totalChunks) * 80);
          updateProgress(currentProgress, 'uploading');
        }

        updateProgress(95, 'uploading');
        const completeRes = await fetch('/api/admin/albums/upload/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            key,
            uploadId,
            parts: uploadedParts,
            fileName: file.name,
            albumSlug: selectedAlbum!.albumSlug
          })
        });

        if (completeRes.ok) {
          updateProgress(100, 'completed');
          return { key, name: file.name, size: file.size };
        } else {
          const err = await completeRes.json();
          updateProgress(0, 'failed', err.error || 'Gagal menggabungkan berkas');
          return null;
        }
      }
    } catch (err: any) {
      updateProgress(0, 'failed', err.message || 'Kesalahan jaringan');
      return null;
    }
  };

  // Form submit handler untuk banyak file sekaligus
  const handleMultiUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAlbum || uploadFiles.length === 0) return;

    try {
      setUploading(true);

      const initialStatuses: Record<string, UploadStatus> = {};
      uploadFiles.forEach(f => {
        initialStatuses[f.name] = {
          fileName: f.name,
          progress: 0,
          status: 'uploading'
        };
      });
      setUploadStatuses(initialStatuses);

      const uploadPromises = uploadFiles.map(file => uploadSingleFile(file));
      const results = await Promise.all(uploadPromises);
      const successfulUploads = results.filter((r): r is { key: string; name: string; size: number } => r !== null);

      if (successfulUploads.length > 0) {
        const newFileKeys = new Set(successfulUploads.map(f => f.key));
        const remainingExisting = selectedAlbum.files.filter(f => !newFileKeys.has(f.key));
        const finalFiles = [...remainingExisting, ...successfulUploads];

        setAlbums(prevAlbums => prevAlbums.map(a =>
          a.albumSlug === selectedAlbum.albumSlug ? { ...a, files: finalFiles } : a
        ));

        setSelectedAlbum(prevSelected => prevSelected ? {
          ...prevSelected,
          files: finalFiles
        } : null);

        setAlbumMsg(`Berhasil mengunggah ${successfulUploads.length} berkas!`);
        setTimeout(() => setAlbumMsg(''), 5000);
      }

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setAlbumMsg('Kesalahan mengunggah file.');
    } finally {
      setUploading(false);
      fetchData();
    }
  };

  const handleClearQueue = () => {
    setUploadFiles([]);
    setUploadStatuses({});
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Delete file dari R2
  const handleDeleteFileFromAlbum = async (fileKey: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus file ini dari R2?')) return;

    try {
      const res = await fetch('/api/admin/albums/delete-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: fileKey })
      });

      if (res.ok) {
        const newFiles = selectedAlbum!.files.filter(f => f.key !== fileKey);
        setAlbums(albums.map(a =>
          a.albumSlug === selectedAlbum!.albumSlug ? { ...a, files: newFiles } : a
        ));
        setSelectedAlbum({
          ...selectedAlbum!,
          files: newFiles
        });
        setAlbumMsg('File berhasil dihapus dari R2!');
        setTimeout(() => setAlbumMsg(''), 3000);
      } else {
        setAlbumMsg('Gagal menghapus file.');
      }
    } catch (err) {
      setAlbumMsg('Gagal koneksi ke server.');
    }
  };

  // Buat Album Baru
  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlbumSlug || !newAlbumTitle) return;

    try {
      setCreatingAlbum(true);
      const res = await fetch('/api/admin/albums/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: newAlbumSlug, title: newAlbumTitle })
      });

      if (res.ok) {
        setCreateAlbumMsg('Album berhasil dibuat!');
        setNewAlbumSlug('');
        setNewAlbumTitle('');
        setShowCreateAlbum(false);
        fetchData(); // Reload list
        setTimeout(() => setCreateAlbumMsg(''), 3000);
      } else {
        const err = await res.json();
        setCreateAlbumMsg(err.error || 'Gagal membuat album.');
      }
    } catch (err) {
      setCreateAlbumMsg('Terjadi kesalahan jaringan.');
    } finally {
      setCreatingAlbum(false);
    }
  };

  // Submit Software Tool (Create / Update)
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
        fetchData(); // Reload list
        setTimeout(() => setSoftwareMsg(''), 3000);
      } else {
        setSoftwareMsg('Gagal memproses request.');
      }
    } catch (err) {
      setSoftwareMsg('Gagal koneksi.');
    }
  };

  // Delete Software Tool
  const handleDeleteSoftware = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus software ini?')) return;

    try {
      const res = await fetch(`/api/admin/software/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setSoftwareMsg('Software berhasil dihapus!');
        fetchData();
        setTimeout(() => setSoftwareMsg(''), 3000);
      } else {
        setSoftwareMsg('Gagal menghapus software.');
      }
    } catch (err) {
      setSoftwareMsg('Gagal koneksi.');
    }
  };

  // Trigger bulk delete
  const triggerBulkDeleteAlbums = () => {
    if (selectedAlbumSlugs.length === 0) return;
    setOpenDeleteAlert(true);
  };

  // Confirm bulk delete
  const handleDeleteAlbumsConfirm = async () => {
    if (selectedAlbumSlugs.length === 0) return;
    setIsDeletingAlbums(true);
    try {
      const res = await fetch('/api/admin/albums/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ albumSlugs: selectedAlbumSlugs })
      });

      if (res.ok) {
        toast.success(`${selectedAlbumSlugs.length} album berhasil dihapus secara permanen.`);
        setAlbums(prev => prev.filter(a => !selectedAlbumSlugs.includes(a.albumSlug)));
        if (selectedAlbum && selectedAlbumSlugs.includes(selectedAlbum.albumSlug)) {
          updateDashboardState('empty', null);
        }
        setSelectedAlbumSlugs([]);
      } else {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Gagal menghapus album.');
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Terjadi kesalahan saat menghapus album.');
    } finally {
      setIsDeletingAlbums(false);
      setOpenDeleteAlert(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 border border-dashed rounded-2xl">
        <div className="flex flex-col items-center gap-2">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Memuat data galeri & Cloudflare R2/D1...</p>
        </div>
      </div>
    );
  }

  const isShowRightPanel = selectedAlbum !== null || activeMode === 'software';

  return (
    <>
      <Toaster />

      {/* CONFIRMATION BULK DELETE ALBUMS DIALOG */}
      <AlertDialog open={openDeleteAlert} onOpenChange={setOpenDeleteAlert}>
        <AlertDialogContent className="max-w-110 rounded-2xl border bg-background p-6 shadow-xl animate-in fade-in-50">
          <AlertDialogHeader className="flex flex-col gap-2">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive sm:mx-0">
              <AlertTriangle className="size-6" />
            </div>
            <AlertDialogTitle className="text-lg font-bold text-foreground mt-2">
              Hapus Album Terpilih?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground">
              Apakah Anda yakin ingin menghapus secara permanen {selectedAlbumSlugs.length} album terpilih beserta seluruh berkasnya (3D Model & Renders) dari Cloudflare R2 dan database D1? Tindakan ini tidak dapat diurungkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex gap-3 mt-4">
            <AlertDialogCancel disabled={isDeletingAlbums} className="w-full sm:w-auto rounded-xl">
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDeleteAlbumsConfirm();
              }}
              disabled={isDeletingAlbums}
              className="w-full sm:w-auto bg-destructive hover:bg-destructive/90 text-white rounded-xl"
            >
              {isDeletingAlbums ? "Menghapus..." : "Ya, Hapus Permanen"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-7rem)] min-h-150 text-foreground">

        {/* Left Sidebar: Album list */}
        <AlbumList
          albums={albums}
          softwareTools={softwareTools}
          selectedAlbum={selectedAlbum}
          onSelectAlbum={handleSelectAlbum}
          bucketName={bucketName}
          showCreateAlbum={showCreateAlbum}
          setShowCreateAlbum={setShowCreateAlbum}
          newAlbumSlug={newAlbumSlug}
          setNewAlbumSlug={setNewAlbumSlug}
          newAlbumTitle={newAlbumTitle}
          setNewAlbumTitle={setNewAlbumTitle}
          createAlbumMsg={createAlbumMsg}
          creatingAlbum={creatingAlbum}
          handleCreateAlbum={handleCreateAlbum}
          selectedAlbumSlugs={selectedAlbumSlugs}
          setSelectedAlbumSlugs={setSelectedAlbumSlugs}
          triggerBulkDeleteAlbums={triggerBulkDeleteAlbums}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activeMode={activeMode}
          setActiveMode={(mode) => updateDashboardState(mode, null)}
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
          onToggleFeatured={handleToggleFeatured}
          onToggleHidden={handleToggleHidden}
        />

        {/* Right Panel: Detail & Tools */}
        <div className={
          activeMode === 'empty'
            ? "hidden lg:col-span-7 xl:col-span-8 lg:flex flex-col h-full bg-card/40 rounded-2xl border border-border/60 overflow-hidden shadow-xs"
            : "fixed inset-0 z-50 bg-background flex flex-col w-full h-full p-0 m-0 rounded-none border-none animate-in fade-in duration-200 lg:relative lg:inset-auto lg:z-0 lg:col-span-7 xl:col-span-8 lg:bg-card/40 lg:rounded-2xl lg:border lg:border-border/60 lg:shadow-xs lg:flex"
        }>
          {selectedAlbum ? (
            <AlbumDetail
              selectedAlbum={selectedAlbum}
              onClose={() => updateDashboardState('empty', null)}
              softwareTools={softwareTools}
              albumTitle={albumTitle}
              setAlbumTitle={setAlbumTitle}
              albumSoftware={albumSoftware}
              setAlbumSoftware={setAlbumSoftware}
              albumFeatured={albumFeatured}
              setAlbumFeatured={setAlbumFeatured}
              albumHidden={albumHidden}
              setAlbumHidden={setAlbumHidden}
              albumMsg={albumMsg}
              setAlbumMsg={setAlbumMsg}
              handleSaveAlbumMetadata={handleSaveAlbumMetadata}
              handleToggleSoftwareForAlbum={handleToggleSoftwareForAlbum}
              showSwDropdown={showSwDropdown}
              setShowSwDropdown={setShowSwDropdown}
              renamingKey={renamingKey}
              setRenamingKey={setRenamingKey}
              renamingName={renamingName}
              setRenamingName={setRenamingName}
              renamingLoading={renamingLoading}
              handleRenameFile={handleRenameFile}
              handleDeleteFileFromAlbum={handleDeleteFileFromAlbum}
              handleMultiUpload={handleMultiUpload}
              fileInputRef={fileInputRef}
              uploadFiles={uploadFiles}
              setUploadFiles={setUploadFiles}
              uploadStatuses={uploadStatuses}
              setUploadStatuses={setUploadStatuses}
              uploading={uploading}
              handleClearQueue={handleClearQueue}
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
          ) : activeMode === 'software' ? (
            <div className="flex-grow flex flex-col h-full overflow-hidden">
              <div className="px-6 py-4 sm:py-4 border-b border-border/60 bg-muted/20 flex items-center justify-between gap-4 shrink-0">
                <div>
                  <h4 className="font-bold text-sm text-foreground">
                    Kelola Software Master
                  </h4>
                </div>
                <button
                  onClick={() => updateDashboardState('empty', null)}
                  className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted cursor-pointer transition-colors"
                  title="Tutup & Kembali"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-2 py-4 sm:px-6 sm:py-5 bg-muted/5 scrollbar-thin min-h-0">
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
            <div className="flex-grow flex flex-col items-center justify-center h-full p-8 text-center bg-card/10 animate-in fade-in duration-300">
              <div className="size-16 rounded-2xl bg-muted/20 border border-border/30 flex items-center justify-center text-muted-foreground/60 mb-4 animate-in fade-in zoom-in duration-300">
                <Folder className="h-8 w-8" />
              </div>
              <h3 className="font-bold text-sm text-foreground mb-1">Belum Ada Album Terpilih</h3>
              <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
                Silakan pilih salah satu album dari daftar di sebelah kiri untuk melihat detail file, melakukan unggahan file, atau mengelola metadata album.
              </p>
            </div>
          )}
        </div>

      </div>
    </>
  );
}
