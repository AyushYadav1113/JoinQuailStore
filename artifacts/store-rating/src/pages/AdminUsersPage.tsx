import React, { useState } from 'react';
import { Layout } from '@/components/Layout';
import { useListUsers, useCreateUser, type ListUsersSortBy, type ListUsersSortOrder, CreateUserRequestRole } from '@workspace/api-client-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { useDebounce } from 'use-debounce';
import { Search, Loader2, Plus, ArrowUpDown, Shield, User as UserIcon, Store } from 'lucide-react';
import { Link } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';

const createUserSchema = z.object({
  name: z.string().min(20, "Min 20 chars").max(60, "Max 60 chars"),
  email: z.string().email("Invalid email"),
  address: z.string().max(400, "Address too long").min(5, "Required"),
  password: z.string().min(8).max(16).regex(/[A-Z]/, "Needs uppercase").regex(/[^A-Za-z0-9]/, "Needs special char"),
  role: z.enum(['admin', 'user', 'store_owner']),
});

type CreateUserForm = z.infer<typeof createUserSchema>;

export default function AdminUsersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch] = useDebounce(searchTerm, 500);
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<ListUsersSortBy>('name');
  const [sortOrder, setSortOrder] = useState<ListUsersSortOrder>('asc');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const queryClient = useQueryClient();

  const { data: users, isLoading } = useListUsers({
    name: debouncedSearch,
    role: roleFilter !== 'all' ? roleFilter as any : undefined,
    sortBy,
    sortOrder
  });

  const form = useForm<CreateUserForm>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { name: '', email: '', address: '', password: '', role: 'user' },
  });

  const { mutate: createUser, isPending } = useCreateUser({
    mutation: {
      onSuccess: () => {
        toast.success('User created successfully');
        setIsDialogOpen(false);
        form.reset();
        queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      },
      onError: (err) => toast.error(err.message || 'Failed to create user')
    }
  });

  const onSubmit = (data: CreateUserForm) => {
    createUser({ data: data as any });
  };

  const toggleSort = (field: ListUsersSortBy) => {
    if (sortBy === field) setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    else { setSortBy(field); setSortOrder('asc'); }
  };

  const getRoleBadge = (role: string) => {
    switch(role) {
      case 'admin': return <Badge className="bg-red-100 text-red-700 hover:bg-red-200 border-none px-3 py-1"><Shield className="w-3 h-3 mr-1" /> Admin</Badge>;
      case 'store_owner': return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-200 border-none px-3 py-1"><Store className="w-3 h-3 mr-1" /> Owner</Badge>;
      default: return <Badge className="bg-slate-100 text-slate-700 hover:bg-slate-200 border-none px-3 py-1"><UserIcon className="w-3 h-3 mr-1" /> User</Badge>;
    }
  };

  return (
    <Layout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-display font-bold text-foreground tracking-tight">Manage Users</h1>
          <p className="text-muted-foreground mt-2">View and manage all users across the platform.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl h-12 px-6 shadow-md font-semibold">
              <Plus className="w-5 h-5 mr-2" /> Add New User
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] rounded-3xl p-8">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-2xl font-display">Create User</DialogTitle>
              <DialogDescription>Add a new user with specific role permissions.</DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl><Input className="h-12 rounded-xl" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl><Input type="email" className="h-12 rounded-xl" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="address" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl><Input className="h-12 rounded-xl" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl><Input type="password" placeholder="8-16 chars, 1 uppercase, 1 special" className="h-12 rounded-xl" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="role" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select role" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="user">Normal User</SelectItem>
                        <SelectItem value="store_owner">Store Owner</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="pt-4 flex justify-end">
                  <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)} className="mr-2 rounded-xl">Cancel</Button>
                  <Button type="submit" disabled={isPending} className="rounded-xl px-8 shadow-md">
                    {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create User'}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="p-4 mb-6 border-border/50 shadow-sm bg-card/50 rounded-2xl">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input 
              placeholder="Search by name..." 
              className="pl-12 h-14 rounded-xl text-base bg-background"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-[180px] h-14 rounded-xl bg-background">
              <SelectValue placeholder="Filter by Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="admin">Admins</SelectItem>
              <SelectItem value="store_owner">Store Owners</SelectItem>
              <SelectItem value="user">Users</SelectItem>
            </SelectContent>
          </Select>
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
                      Name <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => toggleSort('email')} className="font-semibold px-0 hover:bg-transparent text-foreground">
                      Email <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => toggleSort('role')} className="font-semibold px-0 hover:bg-transparent text-foreground">
                      Role <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="text-right font-semibold">Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users?.map((u) => (
                  <TableRow key={u.id} className="border-border/50 hover:bg-muted/50 cursor-pointer group transition-colors">
                    <TableCell className="font-medium">
                      <Link href={`/admin/users/${u.id}`} className="block w-full text-foreground group-hover:text-primary transition-colors">
                        {u.name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell>{getRoleBadge(u.role)}</TableCell>
                    <TableCell className="text-right text-muted-foreground text-sm">
                      {format(new Date(u.createdAt), 'MMM d, yyyy')}
                    </TableCell>
                  </TableRow>
                ))}
                {users?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">No users found.</TableCell>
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
