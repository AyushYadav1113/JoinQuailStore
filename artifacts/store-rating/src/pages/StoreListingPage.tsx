import React, { useState } from 'react';
import { Layout } from '@/components/Layout';
import { useListStores, useSubmitRating, type ListStoresSortBy, type ListStoresSortOrder } from '@workspace/api-client-react';
import { StarRating } from '@/components/StarRating';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { useDebounce } from 'use-debounce';
import { Search, MapPin, Loader2, Star, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

export default function StoreListingPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch] = useDebounce(searchTerm, 500);
  const [sortBy, setSortBy] = useState<ListStoresSortBy>('name');
  const [sortOrder, setSortOrder] = useState<ListStoresSortOrder>('asc');
  
  const queryClient = useQueryClient();

  const { data: stores, isLoading } = useListStores({
    name: debouncedSearch,
    sortBy,
    sortOrder
  });

  const { mutate: submitRating } = useSubmitRating({
    mutation: {
      onSuccess: () => {
        toast.success('Rating submitted successfully!');
        queryClient.invalidateQueries({ queryKey: ['/api/stores'] });
      },
      onError: (err) => {
        toast.error(err.message || 'Failed to submit rating');
      }
    }
  });

  const handleRatingChange = (storeId: number, rating: number) => {
    submitRating({ data: { storeId, rating } });
  };

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-foreground tracking-tight">Discover Stores</h1>
        <p className="text-muted-foreground mt-2 text-lg">Find and rate your favorite places around the world.</p>
      </div>

      <Card className="p-4 mb-8 border-border/50 shadow-sm bg-card/50 backdrop-blur-sm rounded-2xl">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input 
              placeholder="Search by store name or address..." 
              className="pl-12 h-14 rounded-xl text-base bg-background"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-4">
            <Select value={sortBy} onValueChange={(val: ListStoresSortBy) => setSortBy(val)}>
              <SelectTrigger className="w-[160px] h-14 rounded-xl bg-background">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="rating">Rating</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortOrder} onValueChange={(val: ListStoresSortOrder) => setSortOrder(val)}>
              <SelectTrigger className="w-[160px] h-14 rounded-xl bg-background">
                <SelectValue placeholder="Order" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="asc">Ascending</SelectItem>
                <SelectItem value="desc">Descending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
          <p>Loading amazing stores...</p>
        </div>
      ) : stores?.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-3xl border border-dashed border-border/50 shadow-sm">
          <Store className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-foreground">No stores found</h3>
          <p className="text-muted-foreground mt-2">Try adjusting your search filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {stores?.map((store) => (
            <Card key={store.id} className="group overflow-hidden rounded-2xl border-border/50 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 flex flex-col">
              <div className="p-6 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-foreground line-clamp-1" title={store.name}>{store.name}</h3>
                    <div className="flex items-center text-muted-foreground mt-1 text-sm">
                      <MapPin className="w-4 h-4 mr-1 shrink-0" />
                      <span className="line-clamp-1">{store.address}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-primary/5 rounded-xl p-4 mb-6 border border-primary/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground/80">Average Rating</span>
                    <div className="flex items-center bg-white px-2 py-1 rounded-md shadow-sm border border-border/50">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 mr-1" />
                      <span className="font-bold text-foreground">{store.averageRating.toFixed(1)}</span>
                      <span className="text-muted-foreground text-xs ml-1">({store.totalRatings})</span>
                    </div>
                  </div>
                  <StarRating value={store.averageRating} readonly size="sm" />
                </div>
              </div>

              <div className="px-6 py-5 bg-muted/30 border-t border-border/50">
                <div className="flex flex-col space-y-2">
                  <span className="text-sm font-medium text-foreground">Your Rating</span>
                  <div className="flex items-center justify-between">
                    <StarRating 
                      value={store.userRating || 0} 
                      onChange={(val) => handleRatingChange(store.id, val)}
                      size="lg"
                    />
                    {store.userRating && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-md font-medium">Rated</span>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Layout>
  );
}
