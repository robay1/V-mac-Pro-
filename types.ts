
export interface Notice {
  id: string;
  text: string;
  createdAt: number;
}

export interface GalleryItem {
  id: string;
  imageUrl: string;
  caption: string;
  createdAt: number;
}

export interface CommitteeMember {
  id: string;
  name: string;
  title: string;
  photoUrl: string;
  position: number;
}

export interface Article {
  id: string;
  title: string;
  author: string;
  photoUrl: string;
  content: string;
  createdAt: number;
}

export interface AboutUs {
  imageUrl: string;
  text: string;
}

export type View = 'home' | 'gallery' | 'committee' | 'articles' | 'admin' | 'article-view';

export interface AppState {
  notices: Notice[];
  about: AboutUs;
  gallery: GalleryItem[];
  committee: CommitteeMember[];
  articles: Article[];
  password: string;
}
