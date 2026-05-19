import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Wallet, PieChart, TrendingUp, Shield, Smartphone, Zap } from 'lucide-react';
import { Navbar } from '@/components/Navbar';

const features = [
  {
    icon: <Wallet className="w-8 h-8 text-[#16A34A]" />,
    title: "Multi-Budgets",
    description: "Créez et gérez plusieurs enveloppes budgétaires pour différents projets : vacances, mariage, épargne, etc."
  },
  {
    icon: <PieChart className="w-8 h-8 text-[#16A34A]" />,
    title: "Catégorisation Intelligente",
    description: "Classez vos dépenses par ordre de priorité : essentielle, secondaire, ou progressive pour mieux comprendre vos flux."
  },
  {
    icon: <TrendingUp className="w-8 h-8 text-[#16A34A]" />,
    title: "Analyses Visuelles",
    description: "Des graphiques circulaires interactifs qui vous montrent exactement où va votre argent, en temps réel."
  },
  {
    icon: <Zap className="w-8 h-8 text-[#16A34A]" />,
    title: "Conclusion par IA",
    description: "Un retour automatique sur la santé de votre budget avec des codes couleurs clairs pour vous alerter en cas de dépassement."
  },
  {
    icon: <Shield className="w-8 h-8 text-[#16A34A]" />,
    title: "Sécurité Maximale",
    description: "Vos données sont chiffrées et sauvegardées sur des serveurs sécurisés. Vous seul y avez accès."
  },
  {
    icon: <Smartphone className="w-8 h-8 text-[#16A34A]" />,
    title: "100% Mobile Friendly",
    description: "Une interface fluide, dynamique et pensée pour être utilisée sur votre téléphone où que vous soyez."
  }
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-6 py-16 w-full">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-[#111827] mb-6">
            Des fonctionnalités pensées pour <span className="text-[#16A34A]">vous</span>
          </h1>
          <p className="text-xl text-[#6B7280] max-w-3xl mx-auto">
            Découvrez comment FlowBudget transforme la gestion de votre argent en une expérience simple et agréable.
          </p>
        </div>

        {/* Image de mise en valeur */}
        <div className="w-full max-w-4xl mx-auto mb-20 rounded-3xl overflow-hidden shadow-2xl relative">
          <img 
            src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop" 
            alt="Tableau de bord financier" 
            className="w-full h-[400px] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent flex items-end">
            <div className="p-8">
              <h2 className="text-3xl font-bold text-white mb-2">Un tableau de bord intuitif</h2>
              <p className="text-gray-200 text-lg">Toutes vos finances regroupées au même endroit.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-white rounded-2xl p-8 shadow-sm border border-[#E5E7EB] hover:shadow-md transition-shadow">
              <div className="w-16 h-16 rounded-xl bg-green-50 flex items-center justify-center mb-6">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-[#111827] mb-3">{feature.title}</h3>
              <p className="text-[#6B7280] leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-20 text-center">
          <Link href="/signup">
            <Button className="px-10 py-6 text-lg bg-[#111827] hover:bg-gray-800 text-white rounded-full">
              Tester ces fonctionnalités gratuitement
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
