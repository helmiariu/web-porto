// src/components/components/ui/blog-dropdown.tsx
import React from "react";
import { 
  Layers, 
  ChevronDown, 
  Cpu, 
  BriefcaseBusiness, 
  BadgeDollarSign, 
  HeartPulse, 
  BookHeart, 
  Scale, 
  FlaskRound, 
  Bike, 
  Code, 
  Terminal, 
  Globe, 
  PenTool, 
  FileText,
  X 
} from "lucide-react";
import { Button } from "@components/components/ui/button";
import { Badge } from "@components/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@components/components/ui/dropdown-menu";

interface Category {
    name: string;
    totalPosts: number;
}

interface CategoryDropdownProps {
    categories: Category[];
    selectedCategory?: string | null;
}

// Pemetaan tag ke Icon Lucide
const iconMap: Record<string, React.ComponentType<any>> = {
    technology: Cpu,
    tech: Cpu,
    business: BriefcaseBusiness,
    finance: BadgeDollarSign,
    health: HeartPulse,
    lifestyle: BookHeart,
    politics: Scale,
    science: FlaskRound,
    sports: Bike,
    react: Code,
    typescript: Terminal,
    javascript: Terminal,
    astro: Globe,
    web: Globe,
    design: PenTool,
    uiux: PenTool,
    tutorial: FileText,
    guide: FileText,
};

const getCategoryIcon = (name: string) => {
    return iconMap[name.toLowerCase()] || Layers;
};

export const CategoryDropdown = ({ categories, selectedCategory }: CategoryDropdownProps) => {
    const activeLabel = selectedCategory 
        ? categories.find(c => c.name.toLowerCase() === selectedCategory.toLowerCase())?.name || selectedCategory
        : "Categories";

    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2 shadow-xs capitalize">
                    <Layers className="h-4 w-4 text-muted-foreground" />
                    <span>{activeLabel}</span>
                    <ChevronDown className="h-4 w-4 opacity-50" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                {/* Pilihan untuk menghapus filter jika sedang aktif */}
                {selectedCategory && (
                    <DropdownMenuItem asChild className="text-destructive focus:text-destructive py-2 cursor-pointer border-b border-border/40">
                        <a href="/blog" className="flex items-center gap-2 w-full">
                            <X className="h-4 w-4" />
                            <span className="font-semibold text-sm">Clear Filter</span>
                        </a>
                    </DropdownMenuItem>
                )}
                
                {categories.length === 0 ? (
                    <div className="py-3 text-center text-xs text-muted-foreground">
                        Belum ada kategori
                    </div>
                ) : (
                    categories.map((category) => {
                          const IconComponent = getCategoryIcon(category.name);
                          const isSelected = selectedCategory?.toLowerCase() === category.name.toLowerCase();
                          return (
                              <DropdownMenuItem 
                                  key={category.name} 
                                  asChild 
                                  className={`flex items-center justify-between gap-2 cursor-pointer py-2 ${isSelected ? 'bg-primary/5 font-semibold text-primary' : ''}`}
                              >
                                  <a href={isSelected ? "/blog" : `/blog?category=${encodeURIComponent(category.name.toLowerCase())}`} className="w-full flex items-center justify-between">
                                      <div className="flex items-center gap-2.5">
                                          <IconComponent className={`h-4 w-4 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
                                          <span className="text-sm capitalize">{category.name}</span>
                                      </div>
                                      <Badge className={`rounded-full px-1.5 py-0 text-[10px] h-5 flex items-center justify-center ${isSelected ? 'bg-primary/20 text-primary' : 'bg-foreground/7 text-foreground'}`}>
                                          {category.totalPosts}
                                      </Badge>
                                  </a>
                              </DropdownMenuItem>
                          );
                    })
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};