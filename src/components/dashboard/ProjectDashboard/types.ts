import type { SoftwareTool } from '../GalleryDashboard/types';

export interface Project {
  id?: number;
  slug: string;
  title: string;
  description: string;
  heroImage: string;
  content: string;
  techStack: string; // JSON string of slugs: string[]
  isFeatured: boolean;
  isHidden: boolean;
  createdAt?: string;
}

export type { SoftwareTool };
