import React, { useState } from 'react';
import { Layout } from '@/components/Layout';
import { useGetOwnerDashboard, type GetStoreRatingsSortBy, type GetStoreRatingsSortOrder } from '@workspace/api-client-react';
import { StarRating } from '@/components/StarRating';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, Star, TrendingUp, Users, MapPin, Calendar, ArrowUpDown } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';

export default function OwnerDashboardPage() {
  const { data, isLoading } = useGetOwnerDashboard();
  
  const [sortBy, setSortBy] = useState<GetStoreRatingsSortBy>('createdAt' as any); // Using createdAt as default if allowed, else fallback
  const [sortOrder, setSortOrder] = useState<GetStoreRatingsSortOrder>('desc');

  // Client side sorting for dashboard since API doesn't take params on the dashboard endpoint itself
  // If we needed API sorting we would use useGetStoreRatings instead, but dashboard provides everything.
  const sortedRatings = React.useMemo(() => {
    if (!data?.ratings) return [];
    return [...data.ratings].sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'userName') comparison = a.userName.localeCompare(b.userName);
      if (sortBy === 'email') comparison = a.userEmail.localeCompare(b.userEmail);
      if (sortBy === 'rating') comparison = a.rating - b.rating;
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [data?.ratings, sortBy, sortOrder]);

  const toggleSort = (field: GetStoreRatingsSortBy) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-32">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!data?.store) {
    return (
      <Layout>
        <Card className="p-12 text-center border-dashed border-2 bg-muted/20">
          <h2 className="text-2xl font-bold text-foreground mb-2">No Store Assigned</h2>
          <p className="text-muted-foreground">Please contact an administrator to assign a store to your account.</p>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-display font-bold text-foreground tracking-tight">{data.store.name}</h1>
          <div className="flex items-center text-muted-foreground mt-2">
            <MapPin className="w-4 h-4 mr-1" />
            <span>{data.store.address}</span>
          </div>
        </div>
        <div className="bg-primary text-primary-foreground px-4 py-2 rounded-xl shadow-lg shadow-primary/20 flex items-center space-x-2">
          <Calendar className="w-4 h-4 opacity-80" />
          <span className="text-sm font-medium">Joined {format(new Date(data.store.createdAt), 'MMM yyyy')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="p-8 rounded-3xl border-none shadow-lg bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Star className="w-32 h-32" />
          </div>
          <div className="relative z-10">
            <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Average Rating</p>
            <div className="flex items-baseline space-x-4">
              <span className="text-6xl font-display font-bold text-foreground">{data.store.averageRating.toFixed(1)}</span>
              <span className="text-2xl text-muted-foreground">/ 5.0</span>
            </div>
            <div className="mt-6">
              <StarRating value={data.store.averageRating} readonly size="lg" />
            </div>
          </div>
        </Card>

        <Card className="p-8 rounded-3xl border-none shadow-lg bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/20 dark:to-slate-950 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Users className="w-32 h-32" />
          </div>
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div>
              <p className="text-sm font-semibold text-blue-600/80 dark:text-blue-400 uppercase tracking-wider mb-2">Total Reviews</p>
              <span className="text-6xl font-display font-bold text-blue-700 dark:text-blue-500">{data.store.totalRatings}</span>
            </div>
            <div className="flex items-center text-sm font-medium text-blue-600 dark:text-blue-400 mt-4 bg-blue-100 dark:bg-blue-900/30 w-max px-3 py-1.5 rounded-lg">
              <TrendingUp className="w-4 h-4 mr-2" />
              Keep up the great work!
            </div>
          </div>
        </Card>
      </div>

      <Card className="rounded-2xl border-border/50 shadow-sm overflow-hidden bg-card">
        <div className="p-6 border-b border-border/50 bg-muted/20">
          <h2 className="text-xl font-bold text-foreground">Recent Ratings</h2>
          <p className="text-sm text-muted-foreground mt-1">Detailed breakdown of customer feedback</p>
        </div>
        
        {sortedRatings.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <Star className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No ratings received yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-border/50">
                  <TableHead>
                    <Button variant="ghost" onClick={() => toggleSort('userName')} className="font-semibold px-0 hover:bg-transparent text-foreground">
                      Customer <ArrowUpDown className="ml-2 h-4 w-4 text-muted-foreground" />
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => toggleSort('email')} className="font-semibold px-0 hover:bg-transparent text-foreground">
                      Email <ArrowUpDown className="ml-2 h-4 w-4 text-muted-foreground" />
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => toggleSort('rating')} className="font-semibold px-0 hover:bg-transparent text-foreground">
                      Rating <ArrowUpDown className="ml-2 h-4 w-4 text-muted-foreground" />
                    </Button>
                  </TableHead>
                  <TableHead className="text-right font-semibold">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedRatings.map((rating) => (
                  <TableRow key={rating.id} className="border-border/50 hover:bg-muted/50 transition-colors">
                    <TableCell className="font-medium">{rating.userName}</TableCell>
                    <TableCell className="text-muted-foreground">{rating.userEmail}</TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <span className="font-bold mr-2 text-foreground">{rating.rating}</span>
                        <StarRating value={rating.rating} readonly size="sm" />
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground text-sm">
                      {format(new Date(rating.createdAt), 'MMM d, yyyy')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </Layout>
  );
}
