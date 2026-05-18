'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-6 py-12">
      <Card className="w-full max-w-[400px]">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-[#111827] mb-2">Welcome back</h1>
            <p className="text-[#6B7280]">Sign in to your account</p>
          </div>

          <form className="space-y-4">
            <Input
              type="email"
              label="Email"
              placeholder="you@example.com"
              required
            />
            <Input
              type="password"
              label="Password"
              placeholder="••••••••"
              required
            />
            <Button className="w-full">Login</Button>
          </form>

          <p className="text-center mt-6 text-[#6B7280]">
            Don't have an account?{' '}
            <Link href="/signup" className="text-[#16A34A] font-medium hover:underline">
              Sign up
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
