import React from 'react';
import { Layout } from '@/components/Layout';
import { useGetAdminStats } from '@workspace/api-client-react';
import { Card } from '@/components/ui/card';
import { Loader2, Users, Store, Star, ArrowRight } from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useGetAdminStats();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-32">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: Users,
      color: 'bg-blue-500',
      lightColor: 'bg-blue-50 dark:bg-blue-950/30',
      textColor: 'text-blue-600 dark:text-blue-400',
      link: '/admin/users'
    },
    {
      title: 'Total Stores',
      value: stats?.totalStores || 0,
      icon: Store,
      color: 'bg-indigo-500',
      lightColor: 'bg-indigo-50 dark:bg-indigo-950/30',
      textColor: 'text-indigo-600 dark:text-indigo-400',
      link: '/admin/stores'
    },
    {
      title: 'Total Ratings',
      value: stats?.totalRatings || 0,
      icon: Star,
      color: 'bg-amber-500',
      lightColor: 'bg-amber-50 dark:bg-amber-950/30',
      textColor: 'text-amber-600 dark:text-amber-400',
      link: null
    }
  ];

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-foreground tracking-tight">Admin Overview</h1>
        <p className="text-muted-foreground mt-2 text-lg">System-wide statistics and management controls.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {statCards.map((stat, index) => (
          <Card key={index} className={`p-6 rounded-3xl border-none shadow-lg ${stat.lightColor} relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}>
            <div className={`absolute -right-6 -top-6 w-32 h-32 rounded-full opacity-10 ${stat.color}`}></div>
            <div className="relative z-10">
              <div className={`w-14 h-14 rounded-2xl ${stat.color} text-white flex items-center justify-center mb-6 shadow-md`}>
                <stat.icon className="w-7 h-7" />
              </div>
              <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1">{stat.title}</p>
              <h3 className={`text-5xl font-display font-bold ${stat.textColor}`}>{stat.value}</h3>
              
              {stat.link && (
                <div className="mt-6 pt-4 border-t border-black/5 dark:border-white/5">
                  <Link href={stat.link}>
                    <Button variant="ghost" className={`w-full justify-between hover:bg-transparent px-0 font-semibold ${stat.textColor}`}>
                      Manage {stat.title.split(' ')[1]}
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-8 rounded-2xl border-border/50 shadow-sm bg-card flex flex-col items-center justify-center text-center min-h-[300px]">
          <div className="bg-primary/10 p-4 rounded-full mb-4">
            <Users className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">User Management</h3>
          <p className="text-muted-foreground mb-6 max-w-sm">Create admins, store owners, and normal users. View detailed user activity.</p>
          <Link href="/admin/users">
            <Button className="rounded-xl px-8 shadow-md">Go to Users</Button>
          </Link>
        </Card>

        <Card className="p-8 rounded-2xl border-border/50 shadow-sm bg-card flex flex-col items-center justify-center text-center min-h-[300px]">
          <div className="bg-indigo-500/10 p-4 rounded-full mb-4">
            <Store className="w-8 h-8 text-indigo-500" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">Store Directory</h3>
          <p className="text-muted-foreground mb-6 max-w-sm">Register new stores and assign them to specific store owners on the platform.</p>
          <Link href="/admin/stores">
            <Button className="rounded-xl px-8 shadow-md bg-indigo-500 hover:bg-indigo-600 text-white">Go to Stores</Button>
          </Link>
        </Card>
      </div>
    </Layout>
  );
}
