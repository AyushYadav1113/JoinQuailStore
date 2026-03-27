import React from 'react';
import { Layout } from '@/components/Layout';
import { useGetUserById } from '@workspace/api-client-react';
import { useRoute, Link } from 'wouter';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, Mail, MapPin, Calendar, Shield, User as UserIcon, Store, Star } from 'lucide-react';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { StarRating } from '@/components/StarRating';

export default function AdminUserDetailPage() {
  const [, params] = useRoute('/admin/users/:id');
  const userId = params?.id ? parseInt(params.id) : 0;

  const { data: user, isLoading, isError } = useGetUserById(userId);

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center py-32"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>
      </Layout>
    );
  }

  if (isError || !user) {
    return (
      <Layout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold text-foreground">User not found</h2>
          <Link href="/admin/users">
            <Button className="mt-4 rounded-xl"><ArrowLeft className="w-4 h-4 mr-2" /> Back to Users</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const getRoleIcon = () => {
    switch(user.role) {
      case 'admin': return <Shield className="w-16 h-16 text-red-500" />;
      case 'store_owner': return <Store className="w-16 h-16 text-amber-500" />;
      default: return <UserIcon className="w-16 h-16 text-slate-500" />;
    }
  };

  const getRoleBg = () => {
    switch(user.role) {
      case 'admin': return 'bg-red-50 dark:bg-red-950/20';
      case 'store_owner': return 'bg-amber-50 dark:bg-amber-950/20';
      default: return 'bg-slate-50 dark:bg-slate-900';
    }
  };

  return (
    <Layout>
      <div className="mb-8">
        <Link href="/admin/users">
          <Button variant="ghost" className="pl-0 hover:bg-transparent text-muted-foreground hover:text-primary mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Directory
          </Button>
        </Link>
        <h1 className="text-4xl font-display font-bold text-foreground tracking-tight">User Profile</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className={`col-span-1 lg:col-span-2 p-8 md:p-10 rounded-3xl border-none shadow-lg ${getRoleBg()}`}>
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="bg-white/60 dark:bg-black/20 p-6 rounded-3xl shadow-sm backdrop-blur-md">
              {getRoleIcon()}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h2 className="text-3xl font-bold text-foreground">{user.name}</h2>
                <Badge className="uppercase tracking-wider px-3 py-1 rounded-lg bg-white/80 dark:bg-black/40 text-foreground border-none shadow-sm backdrop-blur-sm">
                  {user.role.replace('_', ' ')}
                </Badge>
              </div>
              
              <div className="space-y-4 mt-8">
                <div className="flex items-center text-muted-foreground bg-white/40 dark:bg-black/20 p-4 rounded-2xl">
                  <div className="bg-background p-2 rounded-xl mr-4 shadow-sm"><Mail className="w-5 h-5 text-primary" /></div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-1">Email Address</p>
                    <p className="font-medium text-foreground text-lg">{user.email}</p>
                  </div>
                </div>
                
                <div className="flex items-center text-muted-foreground bg-white/40 dark:bg-black/20 p-4 rounded-2xl">
                  <div className="bg-background p-2 rounded-xl mr-4 shadow-sm"><MapPin className="w-5 h-5 text-primary" /></div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-1">Physical Address</p>
                    <p className="font-medium text-foreground text-lg">{user.address}</p>
                  </div>
                </div>

                <div className="flex items-center text-muted-foreground bg-white/40 dark:bg-black/20 p-4 rounded-2xl">
                  <div className="bg-background p-2 rounded-xl mr-4 shadow-sm"><Calendar className="w-5 h-5 text-primary" /></div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-1">Member Since</p>
                    <p className="font-medium text-foreground text-lg">{format(new Date(user.createdAt), 'MMMM do, yyyy')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {user.role === 'store_owner' && user.storeRating !== undefined && (
          <Card className="col-span-1 p-8 rounded-3xl border-none shadow-lg bg-gradient-to-br from-amber-50 to-white dark:from-amber-950/20 dark:to-slate-950 flex flex-col items-center justify-center text-center">
            <div className="bg-amber-100 dark:bg-amber-900/50 p-4 rounded-2xl mb-6 text-amber-600 dark:text-amber-400">
              <Star className="w-10 h-10 fill-current" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">Store Performance</h3>
            <p className="text-muted-foreground mb-6">Average rating for the store managed by this owner.</p>
            
            <div className="bg-white dark:bg-black/40 px-8 py-6 rounded-3xl shadow-sm w-full">
              <span className="text-5xl font-display font-bold text-foreground block mb-4">
                {user.storeRating ? user.storeRating.toFixed(1) : 'N/A'}
              </span>
              <div className="flex justify-center">
                <StarRating value={user.storeRating || 0} readonly size="lg" />
              </div>
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
}
