
export interface PricingItem {
  category: string;
  regulation: string;
  product_name: string;
  price_vnd: number;
  price_usd: number;
  execution_time: string;
  sample_required: string;
  notes: string;
}

export interface SearchState {
  isSearching: boolean;
  query: string;
  results: PricingItem[];
  error: string | null;
}
