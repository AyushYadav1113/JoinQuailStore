import React, { useState } from 'react';
import { Layout } from '@/components/Layout';
import { useListStores, useCreateStore, type ListStoresSortBy, type ListStoresSortOrder } from '@workspace/api-client-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useDebounce } from 'use-debounce';
import { Search, Loader2, Plus, ArrowUpDown, Star, MapPin } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { StarRating } from '@/components/StarRating';

const createStoreSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Invalid email"),
  address: z.string().min(1, "Address is required").max(400),
});

type CreateStoreForm = z.infer<typeof createStoreSchema>;

export default function AdminStoresPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch] = useDebounce(searchTerm, 500);
  const [sortBy, setSortBy] = useState<ListStoresSortBy>('name');
  const [sortOrder, setSortOrder] = useState<ListStoresSortOrder>('asc');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const queryClient = useQueryClient();

  const { data: stores, isLoading } = useListStores({
    name: debouncedSearch,
    sortBy,
    sortOrder
  });

  const form = useForm<CreateStoreForm>({
    resolver: zodResolver(createStoreSchema),
    defaultValues: { name: '', email: '', address: '' },
  });

  const { mutate: createStore, isPending } = useCreateStore({
    mutation: {
      onSuccess: () => {
        toast.success('Store created successfully');
        setIsDialogOpen(false);
        form.reset();
        queryClient.invalidateQueries({ queryKey: ['/api/stores'] });
      },
      onError: (err) => toast.error(err.message || 'Failed to create store')
    }
  });

  const onSubmit = (data: CreateStoreForm) => {
    createStore({ data });
  };

  const toggleSort = (field: ListStoresSortBy) => {
    if (sortBy === field) setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    else { setSortBy(field); setSortOrder('desc'); } // Default to desc for rating
  };

  return (
    <Layout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-display font-bold text-foreground tracking-tight">Manage Stores</h1>
          <p className="text-muted-foreground mt-2">Add and oversee stores registered on the platform.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl h-12 px-6 shadow-md font-semibold bg-indigo-500 hover:bg-indigo-600 text-white">
              <Plus className="w-5 h-5 mr-2" /> Add New Store
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] rounded-3xl p-8">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-2xl font-display">Create Store</DialogTitle>
              <DialogDescription>Add a new store listing to the directory.</DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Store Name</FormLabel>
                    <FormControl><Input className="h-12 rounded-xl" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Email</FormLabel>
                    <FormControl><Input type="email" className="h-12 rounded-xl" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="address" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Physical Address</FormLabel>
                    <FormControl><Input className="h-12 rounded-xl" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="pt-4 flex justify-end">
                  <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)} className="mr-2 rounded-xl">Cancel</Button>
                  <Button type="submit" disabled={isPending} className="rounded-xl px-8 shadow-md bg-indigo-500 hover:bg-indigo-600 text-white">
                    {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Store'}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="p-4 mb-6 border-border/50 shadow-sm bg-card/50 rounded-2xl">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input 
            placeholder="Search stores by name..." 
            className="pl-12 h-14 rounded-xl text-base bg-background max-w-md"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </Card>

      <Card className="rounded-2xl border-border/50 shadow-sm overflow-hidden bg-card">
        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="border-border/50">
                  <TableHead>
                    <Button variant="ghost" onClick={() => toggleSort('name')} className="font-semibold px-0 hover:bg-transparent text-foreground">
                      Store Name <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="font-semibold">Location</TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => toggleSort('rating')} className="font-semibold px-0 hover:bg-transparent text-foreground">
                      Rating <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="text-right font-semibold">Reviews</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stores?.map((s) => (
                  <TableRow key={s.id} className="border-border/50 hover:bg-muted/50 transition-colors">
                    <TableCell className="font-medium">
                      <div className="flex items-center">
                        <div className="bg-indigo-50 dark:bg-indigo-950/30 p-2 rounded-lg mr-3">
                          <Store className="w-4 h-4 text-indigo-500" />
                        </div>
                        {s.name}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <div className="flex items-center text-sm">
                        <MapPin className="w-3 h-3 mr-1" />
                        <span className="truncate max-w-[200px]">{s.address}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <span className="font-bold mr-2 text-foreground w-6">{s.averageRating.toFixed(1)}</span>
                        <StarRating value={s.averageRating} readonly size="sm" />
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground font-medium">
                      {s.totalRatings}
                    </TableCell>
                  </TableRow>
                ))}
                {stores?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">No stores found.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </Layout>
  );
}
