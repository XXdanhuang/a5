export interface Trip {
  id: string;
  title: string;
  destination: string;
  country: string;
  startDate: string;
  endDate: string;
  notes: string;
  photos: string[];
  rating: number;
  favorite: boolean;
  createdAt: string;
}

export interface WishlistItem {
  id: string;
  destination: string;
  country: string;
  notes: string;
  visited: boolean;
  createdAt: string;
}
