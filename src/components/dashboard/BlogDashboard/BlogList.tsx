import * as React from 'react';
import { Search, Plus, Trash2, BookOpen, Star, Eye, EyeOff } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Checkbox } from '../../ui/checkbox';
import type { Blog } from './types';

interface BlogListProps {
  blogs: Blog[];
  selectedBlog: Blog | null;
  onSelectBlog: (blog: Blog) => void;
  onAddNewBlog: () => void;
  selectedBlogIds: number[];
  setSelectedBlogIds: React.Dispatch<React.SetStateAction<number[]>>;
  triggerBulkDelete: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeMode: 'empty' | 'blogs';
  setActiveMode: (mode: 'empty' | 'blogs') => void;
  onToggleFeatured: (id: number, currentVal: boolean) => void;
  onToggleHidden: (id: number, currentVal: boolean) => void;
}

export function BlogList({
  blogs,
  selectedBlog,
  onSelectBlog,
  onAddNewBlog,
  selectedBlogIds,
  setSelectedBlogIds,
  triggerBulkDelete,
  searchQuery,
  setSearchQuery,
  activeMode,
  setActiveMode,
  onToggleFeatured,
  onToggleHidden,
}: BlogListProps) {
  const filteredBlogs = React.useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return blogs;
    return blogs.filter(
      (b) =>
        b.title.toLowerCase().includes(query) ||
        b.description.toLowerCase().includes(query) ||
        b.slug.toLowerCase().includes(query)
    );
  }, [blogs, searchQuery]);

  const isAllSelected =
    filteredBlogs.length > 0 &&
    filteredBlogs.every((b) => selectedBlogIds.includes(b.id!));

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = filteredBlogs.map((b) => b.id!);
      setSelectedBlogIds((prev) => {
        const union = new Set([...prev, ...allIds]);
        return Array.from(union);
      });
    } else {
      const filteredIds = filteredBlogs.map((b) => b.id!);
      setSelectedBlogIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    }
  };

  const handleSelectRow = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedBlogIds((prev) => [...prev, id]);
    } else {
      setSelectedBlogIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const isEditing = activeMode === 'blogs';
  const isSelectedAny = selectedBlog !== null;

  return (
    <Card className={`lg:col-span-5 xl:col-span-4 flex flex-col h-full bg-transparent sm:bg-card/40 border-0 sm:border border-border/60 rounded-none sm:rounded-2xl overflow-hidden shadow-none sm:shadow-xs pt-0 sm:pt-0 ${isEditing ? 'hidden' : (isSelectedAny ? 'hidden lg:flex' : 'flex')}`}>
      <CardHeader className="px-0.5 sm:p-5 sm:mt-0 pb-0 sm:pb-0 bg-muted/5 sm:bg-muted/10 shrink-0 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-md font-bold text-foreground">
            Daftar Artikel Blog
          </CardTitle>
          <button
            onClick={onAddNewBlog}
            className="h-8 px-2.5 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Baru</span>
          </button>
        </div>

        {/* Search & Actions Bar */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Cari artikel..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8.5 w-full rounded-lg border border-border bg-background pl-8 pr-3 text-xs shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
            />
          </div>
          {selectedBlogIds.length > 0 && (
            <button
              onClick={triggerBulkDelete}
              className="h-8.5 px-3 rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 animate-in fade-in-30 slide-in-from-right-2"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Hapus ({selectedBlogIds.length})</span>
            </button>
          )}
        </div>

        {/* Checkbox select all */}
        {filteredBlogs.length > 0 && selectedBlogIds.length > 0 && (
          <div className="flex items-center gap-2 px-2 py-1 bg-muted/20 border border-border/40 rounded-lg text-xs animate-in fade-in slide-in-from-top-1 duration-200">
            <Checkbox
              id="select-all-blogs"
              checked={isAllSelected}
              onCheckedChange={(checked) => handleSelectAll(!!checked)}
              className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5 cursor-pointer"
            />
            <label htmlFor="select-all-blogs" className="font-semibold text-muted-foreground cursor-pointer select-none">
              Pilih Semua Halaman Ini
            </label>
          </div>
        )}
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto px-0 sm:px-5 space-y-3 scrollbar-thin bg-transparent sm:bg-card/10 mt-3">
        {filteredBlogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
            <p className="text-xs">Tidak ada artikel blog ditemukan.</p>
          </div>
        ) : (
          filteredBlogs.map((blog) => {
            const isSelected = selectedBlog?.id === blog.id;
            let blogTags: string[] = [];
            try {
              blogTags = JSON.parse(blog.tags || '[]');
            } catch (e) { }

            return (
              <div
                key={blog.id}
                onClick={() => onSelectBlog(blog)}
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
                    checked={selectedBlogIds.includes(blog.id!)}
                    onCheckedChange={(checked) => handleSelectRow(blog.id!, !!checked)}
                    className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5 cursor-pointer"
                  />
                </div>

                {/* Hero Thumbnail */}
                <div className="size-11 sm:size-14 rounded-lg overflow-hidden border border-border bg-muted shrink-0 relative">
                  <img
                    src={blog.image || "/placeholder.jpg"}
                    alt={blog.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                    loading="lazy"
                  />
                </div>

                {/* Title & Info */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 justify-between">
                    <h5 className="font-bold text-xs sm:text-sm text-foreground truncate group-hover:text-primary transition-colors">
                      {blog.title}
                    </h5>
                    <div className="flex items-center gap-1 shrink-0">
                      {/* Featured button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFeatured(blog.id!, blog.isFeatured);
                        }}
                        className={`p-1 rounded hover:bg-muted shrink-0 transition-colors ${blog.isFeatured ? 'text-amber-400' : 'text-muted-foreground/40 hover:text-muted-foreground'}`}
                        title={blog.isFeatured ? "Featured" : "Jadikan Featured"}
                      >
                        <Star className={`h-3 w-3 ${blog.isFeatured ? 'fill-amber-400' : ''}`} />
                      </button>

                      {/* Hidden status toggle */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleHidden(blog.id!, blog.isHidden);
                        }}
                        className={`p-1 rounded hover:bg-muted shrink-0 transition-colors ${blog.isHidden ? 'text-destructive' : 'text-muted-foreground/60'}`}
                        title={blog.isHidden ? "Disembunyikan dari Publik" : "Aktif Publik"}
                      >
                        {blog.isHidden ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      </button>
                    </div>
                  </div>

                  <p className="text-[10px] sm:text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {blog.description}
                  </p>

                  {/* Tags list */}
                  {blogTags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {blogTags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[9px] px-1.5 py-0.5 rounded bg-muted/60 text-muted-foreground font-semibold border border-border/20 uppercase"
                        >
                          {tag}
                        </span>
                      ))}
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
