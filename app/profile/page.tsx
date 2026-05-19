'use client';

import Link from 'next/link';
import { LayoutDashboard, ArrowUpDown, BarChart3, User, LogOut } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-[#E5E7EB] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-[#111827]">FlowBudget</Link>
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2 text-[#6B7280] hover:text-[#111827]">
              <LayoutDashboard className="h-5 w-5" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <Link href="/transactions" className="flex items-center gap-2 text-[#6B7280] hover:text-[#111827]">
              <ArrowUpDown className="h-5 w-5" />
              <span className="hidden sm:inline">Transactions</span>
            </Link>
            <Link href="/analytics" className="flex items-center gap-2 text-[#6B7280] hover:text-[#111827]">
              <BarChart3 className="h-5 w-5" />
              <span className="hidden sm:inline">Analytics</span>
            </Link>
            <Link href="/profile" className="flex items-center gap-2 text-[#111827] font-medium">
              <User className="h-5 w-5" />
              <span className="hidden sm:inline">Profile</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-[#111827] mb-8">Profile</h1>

        <div className="max-w-2xl">
          <Card>
            <CardHeader>
              <h2 className="text-xl font-bold text-[#111827]">Account Settings</h2>
            </CardHeader>
            <CardContent>
              <form className="space-y-6">
                <Input
                  label="Name"
                  defaultValue="John Doe"
                  placeholder="John Doe"
                />
                <Input
                  label="Email"
                  type="email"
                  defaultValue="john@example.com"
                  placeholder="john@example.com"
                />
                <div className="flex gap-4">
                  <Button className="flex-1">Save Changes</Button>
                  <Link href="/">
                    <Button variant="secondary" className="flex items-center gap-2">
                      <LogOut className="h-5 w-5" />
                      Logout
                    </Button>
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
