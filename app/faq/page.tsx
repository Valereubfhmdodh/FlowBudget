import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Navbar } from '@/components/Navbar';

const faqs = [
  {
    question: "Comment puis-je créer un budget ?",
    answer: "Après avoir créé un compte et vous être connecté, rendez-vous sur votre tableau de bord. Cliquez sur le bouton 'Créer un budget', donnez-lui un nom et définissez le montant total alloué."
  },
  {
    question: "Est-ce que mes données sont sécurisées ?",
    answer: "Oui, la sécurité de vos données est notre priorité. Nous utilisons Supabase avec des règles de sécurité (RLS) strictes garantissant que vous seul avez accès à vos informations financières."
  },
  {
    question: "Comment fonctionnent les priorités de dépenses ?",
    answer: "Vous pouvez classer vos dépenses en 3 catégories : Essentielle (les besoins urgents), Secondaire (les envies importantes), et Progressive (les dépenses qui peuvent attendre). Cela vous aide à mieux analyser où va votre argent."
  },
  {
    question: "Puis-je utiliser FlowBudget sur mon téléphone ?",
    answer: "Absolument ! FlowBudget a été conçu pour s'adapter parfaitement aux écrans d'ordinateurs, de tablettes et de smartphones pour gérer votre budget en déplacement."
  },
  {
    question: "Le paiement est-il un abonnement mensuel ?",
    answer: "Oui, FlowBudget fonctionne par abonnement mensuel. C'est sans engagement : vous pouvez l'annuler à tout moment, en un seul clic."
  }
];

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto px-6 py-16 w-full">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-[#111827] mb-4">Foire Aux Questions</h1>
          <p className="text-xl text-[#6B7280]">
            Trouvez rapidement les réponses à vos questions.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-[#E5E7EB] p-6 md:p-8">
          <div className="space-y-6">
            {faqs.map((faq, index) => (
              <div key={index} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                <h3 className="text-lg font-bold text-[#111827] mb-2">{faq.question}</h3>
                <p className="text-[#6B7280]">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 text-center bg-green-50 rounded-2xl p-8 border border-green-100">
          <h2 className="text-2xl font-bold text-[#111827] mb-2">Vous avez encore des questions ?</h2>
          <p className="text-[#6B7280] mb-6">Notre équipe est là pour vous aider.</p>
          <Link href="/contact">
            <Button className="bg-[#16A34A] hover:bg-[#15803d]">Contactez le support</Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
