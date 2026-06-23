export interface Blog {
  id?: number;
  slug: string;
  title: string;
  subtitle?: string;
  description: string;
  summary?: string;
  publishedAt?: string;
  image?: string;
  content: string;
  tags: string; // JSON string array
  isFeatured: boolean;
  isHidden: boolean;
  createdAt?: string;
}
