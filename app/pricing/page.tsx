import Link from 'next/link';
import { Check, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/Navbar';

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-6 py-20 text-center w-full">
        <h1 className="text-4xl md:text-5xl font-bold text-[#111827] mb-6">
          Un prix simple pour une <span className="text-[#16A34A]">tranquillité d'esprit</span>
        </h1>
        <p className="text-xl text-[#6B7280] max-w-2xl mx-auto mb-16">
          Prenez le contrôle de vos finances dès aujourd'hui avec un abonnement mensuel. Sans engagement, annulez quand vous voulez.
        </p>

        <div className="max-w-lg mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-[#E5E7EB]">
          <div className="p-10 relative">
            <div className="absolute top-0 right-0 bg-red-500 text-white px-4 py-1 rounded-bl-xl font-bold text-sm shadow-md">
              -25% de Réduction
            </div>
            <h2 className="text-2xl font-bold text-[#111827] mb-2">Accès Premium</h2>
            <p className="text-[#6B7280] mb-6">Tout ce dont vous avez besoin pour gérer votre argent efficacement.</p>
            
            <div className="flex items-end justify-center gap-2 mb-8">
              <span className="text-3xl text-gray-400 line-through font-medium">2000 XOF</span>
              <span className="text-6xl font-extrabold text-[#111827]">1500 <span className="text-3xl text-[#6B7280]">XOF <span className="text-xl font-normal">/ mois</span></span></span>
            </div>

            <ul className="space-y-4 mb-10 text-left">
              {[
                "Création de budgets illimitée",
                "Suivi des dépenses par priorité",
                "Graphiques d'analyse interactifs",
                "Analyse automatique par IA",
                "Synchronisation sécurisée (Supabase)",
                "Support client prioritaire"
              ].map((feature, i) => (
                <li key={i} className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#16A34A]/20 flex items-center justify-center">
                    <Check className="w-4 h-4 text-[#16A34A]" />
                  </div>
                  <span className="text-[#4B5563]">{feature}</span>
                </li>
              ))}
            </ul>

            <Link href="/signup">
              <Button className="w-full h-14 text-lg bg-[#16A34A] hover:bg-[#15803d] shadow-lg shadow-green-500/30">
                Commencer maintenant <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <p className="text-sm text-[#6B7280] mt-4">Abonnement mensuel. Sans engagement.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
