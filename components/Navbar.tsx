'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Menu, X } from 'lucide-react';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="bg-white border-b border-[#E5E7EB]">
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        {/* Left: Logo */}
        <div className="flex-1">
          <Link href="/" className="text-2xl font-bold text-[#111827]">FlowBudget</Link>
        </div>

        {/* Center: Desktop Links */}
        <div className="hidden md:flex items-center justify-center gap-8 flex-1">
          <Link href="/features" className="text-[#111827] hover:text-[#16A34A] transition-colors font-medium">
            Fonctionnalités
          </Link>
          <Link href="/pricing" className="text-[#111827] hover:text-[#16A34A] transition-colors font-medium">
            Tarifs
          </Link>
          <Link href="/faq" className="text-[#111827] hover:text-[#16A34A] transition-colors font-medium">
            FAQ
          </Link>
          <Link href="/contact" className="text-[#111827] hover:text-[#16A34A] transition-colors font-medium">
            Contact
          </Link>
        </div>

        {/* Right: Auth Buttons & Mobile Toggle */}
        <div className="flex flex-1 items-center justify-end gap-4">
          <div className="hidden md:flex items-center gap-4">
            <Link href="/login">
              <Button variant="outline" className="border-gray-300">Connexion</Button>
            </Link>
            <Link href="/signup">
              <Button className="bg-[#16A34A] hover:bg-[#15803d]">S'inscrire</Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-[#111827] focus:outline-none"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-7 w-7" />
            ) : (
              <Menu className="h-7 w-7" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden px-6 py-4 bg-gray-50 border-t border-gray-200">
          <div className="flex flex-col gap-4">
            <Link href="/features" className="text-[#111827] hover:text-[#16A34A] transition-colors font-medium py-2">
              Fonctionnalités
            </Link>
            <Link href="/pricing" className="text-[#111827] hover:text-[#16A34A] transition-colors font-medium py-2">
              Tarifs
            </Link>
            <Link href="/faq" className="text-[#111827] hover:text-[#16A34A] transition-colors font-medium py-2">
              FAQ
            </Link>
            <Link href="/contact" className="text-[#111827] hover:text-[#16A34A] transition-colors font-medium py-2">
              Contact
            </Link>
            <div className="pt-4 border-t border-gray-200 flex flex-col gap-3">
              <Link href="/login">
                <Button variant="outline" className="w-full border-gray-300">
                  Connexion
                </Button>
              </Link>
              <Link href="/signup">
                <Button className="w-full bg-[#16A34A] hover:bg-[#15803d]">S'inscrire</Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
