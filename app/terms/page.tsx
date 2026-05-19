import Link from 'next/link';
import { Navbar } from '@/components/Navbar';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-6 py-16 w-full bg-white my-8 rounded-2xl shadow-sm border border-[#E5E7EB]">
        <h1 className="text-3xl font-bold text-[#111827] mb-8">Conditions d'Utilisation</h1>
        
        <div className="prose prose-green max-w-none text-[#4B5563]">
          <p className="mb-6">Dernière mise à jour : {new Date().toLocaleDateString('fr-FR')}</p>

          <h2 className="text-xl font-bold text-[#111827] mt-8 mb-4">1. Acceptation des conditions</h2>
          <p className="mb-4">
            En accédant et en utilisant l'application FlowBudget, vous acceptez de vous conformer à ces conditions d'utilisation. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser notre service.
          </p>

          <h2 className="text-xl font-bold text-[#111827] mt-8 mb-4">2. Description du service</h2>
          <p className="mb-4">
            FlowBudget est un outil de gestion financière personnelle permettant aux utilisateurs de créer des budgets, suivre leurs dépenses et obtenir des analyses sur leur santé financière.
          </p>

          <h2 className="text-xl font-bold text-[#111827] mt-8 mb-4">3. Compte utilisateur</h2>
          <p className="mb-4">
            Pour utiliser FlowBudget, vous devez créer un compte. Vous êtes responsable du maintien de la confidentialité de votre compte et de votre mot de passe, ainsi que de toutes les activités qui se produisent sous votre compte.
          </p>

          <h2 className="text-xl font-bold text-[#111827] mt-8 mb-4">4. Tarification et Paiements</h2>
          <p className="mb-4">
            L'accès à FlowBudget est conditionné à un abonnement mensuel (dont le tarif en vigueur est affiché sur la page Tarifs). Cet abonnement vous donne un accès complet tant qu'il est actif. Il est sans engagement et peut être annulé à tout moment. Aucun remboursement n'est possible pour un mois déjà entamé.
          </p>

          <h2 className="text-xl font-bold text-[#111827] mt-8 mb-4">5. Responsabilité</h2>
          <p className="mb-4">
            FlowBudget est fourni "tel quel". Nous ne garantissons pas que le service sera ininterrompu ou sans erreur. FlowBudget ne peut être tenu responsable des décisions financières prises par l'utilisateur sur la base des analyses fournies par l'application.
          </p>

          <h2 className="text-xl font-bold text-[#111827] mt-8 mb-4">6. Modifications des conditions</h2>
          <p className="mb-4">
            Nous nous réservons le droit de modifier ces conditions à tout moment. Les modifications entreront en vigueur dès leur publication sur cette page.
          </p>
        </div>
      </main>
    </div>
  );
}
