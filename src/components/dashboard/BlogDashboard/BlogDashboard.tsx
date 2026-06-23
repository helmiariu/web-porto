import * as React from 'react';
import { AlertTriangle, Folder, X, Star, Eye } from 'lucide-react';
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

import { BlogList } from './BlogList';
import { BlogDetail } from './BlogDetail';
import type { Blog } from './types';

export function BlogDashboard() {
  // Main States
  const [blogs, setBlogs] = React.useState<Blog[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedBlog, setSelectedBlog] = React.useState<Blog | null>(null);

  // Search query
  const [searchQuery, setSearchQuery] = React.useState<string>('');

  // Selection / Checkboxes
  const [selectedBlogIds, setSelectedBlogIds] = React.useState<number[]>([]);

  // Alert Dialog (Delete)
  const [openDeleteAlert, setOpenDeleteAlert] = React.useState<boolean>(false);
  const [isDeleting, setIsDeleting] = React.useState<boolean>(false);

  // Active Mode ('empty' | 'blogs')
  const [activeMode, setActiveMode] = React.useState<'empty' | 'blogs'>('empty');

  // Saving state
  const [savingBlog, setSavingBlog] = React.useState(false);

  // Helper untuk update state dashboard dan sessionStorage sekaligus
  const updateDashboardState = (mode: 'empty' | 'blogs', blogItem: Blog | null) => {
    setActiveMode(mode);
    setSelectedBlog(blogItem);
    sessionStorage.setItem('admin_blog_dashboard_state', JSON.stringify({ mode, selectedBlog: blogItem }));
  };

  // Muat status dashboard dari sessionStorage saat pertama kali di-mount
  React.useEffect(() => {
    const savedState = sessionStorage.getItem('admin_blog_dashboard_state');
    if (savedState) {
      try {
        const { mode, selectedBlog: savedBlog } = JSON.parse(savedState);
        if (mode) setActiveMode(mode);
        if (savedBlog) setSelectedBlog(savedBlog);
      } catch (e) {
        console.error("Gagal membaca dashboard state dari sessionStorage:", e);
      }
    }
  }, []);

  // Fetch all blogs
  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/blogs');
      let fetchedBlogs: Blog[] = [];
      if (res.ok) {
        fetchedBlogs = await res.json();
      }
      setBlogs(fetchedBlogs);
    } catch (e) {
      console.error("Gagal mengambil data blog:", e);
      toast.error("Gagal menyinkronkan data blog dengan server.");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchBlogs();
  }, []);

  // Sinkronkan data selectedBlog dari list segar yang diambil dari DB
  React.useEffect(() => {
    if (blogs.length > 0 && selectedBlog) {
      const fresh = blogs.find(b => b.id === selectedBlog.id);
      if (fresh) {
        setSelectedBlog(fresh);
      }
    }
  }, [blogs]);

  // Set blog for editing
  const handleSelectBlog = (blogItem: Blog) => {
    updateDashboardState('blogs', blogItem);
  };

  // Switch to new blog form
  const handleAddNewBlog = () => {
    updateDashboardState('blogs', null);
  };

  // Toggle Featured Blog directly from List row
  const handleToggleFeatured = async (id: number, currentVal: boolean) => {
    const blogItem = blogs.find(b => b.id === id);
    if (!blogItem) return;

    try {
      const formData = new FormData();
      formData.append('title', blogItem.title);
      formData.append('slug', blogItem.slug);
      formData.append('subtitle', blogItem.subtitle || '');
      formData.append('description', blogItem.description);
      formData.append('summary', blogItem.summary || '');
      formData.append('content', blogItem.content);
      formData.append('tags', blogItem.tags);
      formData.append('isFeatured', (!currentVal) ? 'true' : 'false');
      formData.append('isHidden', blogItem.isHidden ? 'true' : 'false');
      formData.append('image', blogItem.image || '');

      const res = await fetch(`/api/admin/blogs/${id}`, {
        method: 'PUT',
        body: formData
      });

      if (res.ok) {
        toast.success(currentVal ? "Featured dinonaktifkan." : "Artikel dijadikan Featured!");
        await fetchBlogs();
      } else {
        toast.error("Gagal merubah status featured.");
      }
    } catch (e) {
      toast.error("Gagal koneksi ke server.");
    }
  };

  // Toggle Hidden Blog directly from List row
  const handleToggleHidden = async (id: number, currentVal: boolean) => {
    const blogItem = blogs.find(b => b.id === id);
    if (!blogItem) return;

    try {
      const formData = new FormData();
      formData.append('title', blogItem.title);
      formData.append('slug', blogItem.slug);
      formData.append('subtitle', blogItem.subtitle || '');
      formData.append('description', blogItem.description);
      formData.append('summary', blogItem.summary || '');
      formData.append('content', blogItem.content);
      formData.append('tags', blogItem.tags);
      formData.append('isFeatured', blogItem.isFeatured ? 'true' : 'false');
      formData.append('isHidden', (!currentVal) ? 'true' : 'false');
      formData.append('image', blogItem.image || '');

      const res = await fetch(`/api/admin/blogs/${id}`, {
        method: 'PUT',
        body: formData
      });

      if (res.ok) {
        toast.success(currentVal ? "Artikel dipublikasikan!" : "Artikel disimpan sebagai draft.");
        await fetchBlogs();
      } else {
        toast.error("Gagal merubah status visibilitas.");
      }
    } catch (e) {
      toast.error("Gagal koneksi ke server.");
    }
  };

  // Open confirmation for bulk deletion
  const triggerBulkDelete = () => {
    if (selectedBlogIds.length === 0) return;
    setOpenDeleteAlert(true);
  };

  // Bulk Delete Confirm Handler
  const handleDeleteBlogsConfirm = async () => {
    setIsDeleting(true);
    try {
      const slugsToDelete = blogs
        .filter(b => selectedBlogIds.includes(b.id!))
        .map(b => b.slug);

      const res = await fetch('/api/admin/blogs/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedBlogIds, slugs: slugsToDelete })
      });

      if (res.ok) {
        toast.success(`Berhasil menghapus ${selectedBlogIds.length} artikel.`);
        setSelectedBlogIds([]);
        // Jika detail yang terbuka ikut terhapus, tutup editor
        if (selectedBlog && selectedBlogIds.includes(selectedBlog.id!)) {
          updateDashboardState('empty', null);
        }
        await fetchBlogs();
      } else {
        toast.error("Gagal menghapus beberapa artikel.");
      }
    } catch (err) {
      toast.error("Gagal memproses penghapusan.");
    } finally {
      setIsDeleting(false);
      setOpenDeleteAlert(false);
    }
  };

  // Save Blog handler (insert or update)
  const handleSaveBlog = async (formData: FormData) => {
    setSavingBlog(true);
    try {
      const id = formData.get('id');
      const method = id ? 'PUT' : 'POST';
      const url = id ? `/api/admin/blogs/${id}` : '/api/admin/blogs';

      const res = await fetch(url, {
        method: method,
        body: formData
      });

      if (res.ok) {
        toast.success(id ? "Artikel berhasil diperbarui!" : "Artikel baru berhasil ditambahkan!");
        await fetchBlogs();

        // Cari data artikel yang baru disimpan untuk tetap membukanya di editor
        const resList = await fetch('/api/admin/blogs');
        if (resList.ok) {
          const freshList: Blog[] = await resList.json();
          const slug = formData.get('slug') as string;
          const freshSaved = freshList.find(b => b.slug === slug);
          if (freshSaved) {
            updateDashboardState('blogs', freshSaved);
          }
        }
      } else {
        const errorData = await res.json();
        throw new Error(errorData.error || "Gagal menyimpan artikel.");
      }
    } catch (err: any) {
      toast.error(err.message || "Gagal menyimpan artikel.");
      throw err;
    } finally {
      setSavingBlog(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 border border-dashed rounded-2xl">
        <div className="flex flex-col items-center gap-2">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Memuat data blog & Cloudflare R2/D1...</p>
        </div>
      </div>
    );
  }

  const isEditing = activeMode === 'blogs';

  return (
    <>
      <Toaster />

      {/* CONFIRMATION BULK DELETE BLOGS DIALOG */}
      <AlertDialog open={openDeleteAlert} onOpenChange={setOpenDeleteAlert}>
        <AlertDialogContent className="max-w-110 rounded-2xl border bg-background p-6 shadow-xl animate-in fade-in-50">
          <AlertDialogHeader className="flex flex-col gap-2">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive sm:mx-0">
              <AlertTriangle className="size-6" />
            </div>
            <AlertDialogTitle className="text-lg font-bold text-foreground mt-2">
              Hapus Artikel Terpilih?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground">
              Apakah Anda yakin ingin menghapus secara permanen {selectedBlogIds.length} artikel terpilih beserta seluruh gambar bannernya dari Cloudflare R2 dan database D1? Tindakan ini tidak dapat diurungkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex gap-3 mt-4">
            <AlertDialogCancel disabled={isDeleting} className="w-full sm:w-auto rounded-xl">
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDeleteBlogsConfirm();
              }}
              disabled={isDeleting}
              className="w-full sm:w-auto bg-destructive hover:bg-destructive/90 text-white rounded-xl"
            >
              {isDeleting ? "Menghapus..." : "Ya, Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-7rem)] min-h-150 text-foreground">

        {/* Left Panel: Blog List */}
        <BlogList
          blogs={blogs}
          selectedBlog={selectedBlog}
          onSelectBlog={handleSelectBlog}
          onAddNewBlog={handleAddNewBlog}
          selectedBlogIds={selectedBlogIds}
          setSelectedBlogIds={setSelectedBlogIds}
          triggerBulkDelete={triggerBulkDelete}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activeMode={activeMode}
          setActiveMode={(mode) => updateDashboardState(mode, null)}
          onToggleFeatured={handleToggleFeatured}
          onToggleHidden={handleToggleHidden}
        />

        {/* Right Panel: Blog Editor Form */}
        <div className={
          isEditing
            ? "col-span-12 flex flex-col h-full bg-card/40 rounded-2xl border border-border/60 overflow-hidden shadow-xs"
            : activeMode === 'empty'
              ? "hidden lg:col-span-7 xl:col-span-8 lg:flex flex-col h-full bg-card/40 rounded-2xl border border-border/60 overflow-hidden shadow-xs"
              : "fixed inset-0 z-50 bg-background flex flex-col w-full h-full p-0 m-0 rounded-none border-none animate-in fade-in duration-200 lg:relative lg:inset-auto lg:z-0 lg:col-span-7 xl:col-span-8 lg:bg-card/40 lg:rounded-2xl lg:border lg:border-border/60 lg:shadow-xs lg:flex overflow-hidden"
        }>
          {activeMode === 'empty' ? (
            <div className="flex-grow flex flex-col items-center justify-center h-full p-8 text-center bg-card/10">
              <div className="size-16 rounded-2xl bg-muted/20 border border-border/30 flex items-center justify-center text-muted-foreground/60 mb-4 animate-in fade-in zoom-in duration-300">
                <Folder className="h-8 w-8" />
              </div>
              <h3 className="font-bold text-sm text-foreground mb-1">Belum Ada Artikel Terpilih</h3>
              <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
                Silakan pilih salah satu artikel dari daftar di sebelah kiri untuk mengedit, atau klik tombol <strong className="text-primary font-semibold">Baru</strong> untuk menulis artikel baru.
              </p>
            </div>
          ) : (
            <BlogDetail
              selectedBlog={selectedBlog}
              onClose={() => updateDashboardState('empty', null)}
              onSave={handleSaveBlog}
              saving={savingBlog}
            />
          )}
        </div>

      </div>
    </>
  );
}
