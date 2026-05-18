"use client";

import Link from "next/link";
import {
  ArrowRight,
  TrendingUp,
  Wallet,
  PieChart,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <div className="text-2xl font-bold text-[#111827]">FlowBudget</div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            href="/pricing"
            className="text-[#111827] hover:text-[#16A34A] transition-colors"
          >
            Tarifs
          </Link>
          <Link
            href="/contact"
            className="text-[#111827] hover:text-[#16A34A] transition-colors"
          >
            Contact
          </Link>
          <div className="flex gap-4">
            <Link href="/login">
              <Button variant="secondary">Connexion</Button>
            </Link>
            <Link href="/signup">
              <Button>Commencer</Button>
            </Link>
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden px-6 py-4 bg-white border-t border-gray-200">
          <div className="flex flex-col gap-4">
            <Link
              href="/pricing"
              className="text-[#111827] hover:text-[#16A34A] transition-colors"
            >
              Tarifs
            </Link>
            <Link
              href="/contact"
              className="text-[#111827] hover:text-[#16A34A] transition-colors"
            >
              Contact
            </Link>
            <Link href="/login">
              <Button variant="secondary" className="w-full">
                Connexion
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="w-full">Commencer</Button>
            </Link>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="px-6 py-20 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl md:text-6xl font-bold text-[#111827] mb-6 leading-tight">
              Reprenez le contrôle de votre argent.
            </h1>
            <p className="text-xl text-[#6B7280] mb-8">
              Simple. Rapide. Clair.
            </p>
            <div className="flex gap-4">
              <Link href="/signup">
                <Button className="text-lg px-12 py-4">
                  Commencer <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&h=400&fit=crop"
              alt="Gestion de budget"
              className="rounded-2xl shadow-2xl w-full"
            />
            <div className="absolute -bottom-4 -right-4 bg-white p-4 rounded-xl shadow-lg">
              <p className="text-sm font-semibold text-[#111827]">
                Économisez jusqu'à 30% de vos dépenses
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-20 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-[#111827] mb-4">
            Nos fonctionnalités
          </h2>
          <p className="text-xl text-[#6B7280] max-w-2xl mx-auto">
            Tout ce dont vous avez besoin pour gérer vos finances efficacement
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="p-6 md:p-8 text-center hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-2 border-transparent hover:border-[#16A34A]/20">
            <CardContent className="pt-6">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-[#16A34A] to-[#22c55e] rounded-2xl flex items-center justify-center mx-auto mb-4 md:mb-6 shadow-lg">
                <TrendingUp className="h-8 w-8 md:h-10 md:w-10 text-white" />
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-[#111827] mb-2 md:mb-3">
                Suivez vos dépenses
              </h3>
              <p className="text-[#6B7280] text-sm md:text-base">
                Surveillez chaque transaction en temps réel avec des
                notifications instantanées
              </p>
            </CardContent>
          </Card>

          <Card className="p-6 md:p-8 text-center hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-2 border-transparent hover:border-[#16A34A]/20">
            <CardContent className="pt-6">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-[#16A34A] to-[#22c55e] rounded-2xl flex items-center justify-center mx-auto mb-4 md:mb-6 shadow-lg">
                <Wallet className="h-8 w-8 md:h-10 md:w-10 text-white" />
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-[#111827] mb-2 md:mb-3">
                Voyez votre solde restant
              </h3>
              <p className="text-[#6B7280] text-sm md:text-base">
                Sachez toujours combien il vous reste avec un tableau de bord
                clair
              </p>
            </CardContent>
          </Card>

          <Card className="p-6 md:p-8 text-center hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-2 border-transparent hover:border-[#16A34A]/20">
            <CardContent className="pt-6">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-[#16A34A] to-[#22c55e] rounded-2xl flex items-center justify-center mx-auto mb-4 md:mb-6 shadow-lg">
                <PieChart className="h-8 w-8 md:h-10 md:w-10 text-white" />
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-[#111827] mb-2 md:mb-3">
                Comprenez vos habitudes
              </h3>
              <p className="text-[#6B7280] text-sm md:text-base">
                Aperçus visuels de l'endroit où va votre argent chaque mois
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Objectif Section */}
      <section className="px-6 py-16 md:py-24 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#111827] mb-4 md:mb-6">
                Notre mission
              </h2>
              <p className="text-lg md:text-xl text-[#6B7280] mb-6">
                FlowBudget simplifie la gestion financière personnelle pour vous
                aider à atteindre vos objectifs d'épargne sans stress.
              </p>
              <p className="text-base md:text-lg text-[#6B7280]">
                Notre plateforme intuitive vous permet de visualiser, analyser
                et optimiser vos dépenses en temps réel, vous donnant le
                contrôle total sur vos finances.
              </p>
            </div>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=600&h=400&fit=crop"
                alt="Gestion financière"
                className="rounded-2xl shadow-2xl w-full"
              />
              <div className="absolute -top-4 -left-4 bg-[#16A34A] p-4 rounded-xl shadow-lg">
                <p className="text-white font-bold text-lg">+30%</p>
                <p className="text-white text-sm">d'économies</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section - Horizontal Scroll */}
      <section className="px-6 py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10 md:mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-[#111827] mb-4">
              Ce que nos clients disent
            </h2>
            <p className="text-lg text-[#6B7280] max-w-2xl mx-auto">
              Découvrez les témoignages de nos utilisateurs satisfaits
            </p>
          </div>
          <div className="overflow-hidden pb-4">
            <div className="flex gap-6 animate-scroll">
              {/* Premier set de cartes */}
              <Card className="w-80 md:w-96 p-6 flex-shrink-0 hover:shadow-xl transition-shadow">
                <CardContent className="pt-0">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-[#16A34A] rounded-full flex items-center justify-center text-white font-bold text-lg">
                      M
                    </div>
                    <div className="ml-3">
                      <p className="font-semibold text-[#111827]">
                        Marie Dupont
                      </p>
                      <p className="text-sm text-[#6B7280]">Entrepreneur</p>
                    </div>
                  </div>
                  <p className="text-[#6B7280]">
                    "FlowBudget m'a permis d'économiser 300 000 XOF par mois.
                    L'interface est intuitive et les graphiques sont très
                    clairs."
                  </p>
                  <div className="flex mt-4 text-yellow-400">★★★★★</div>
                </CardContent>
              </Card>

              <Card className="w-80 md:w-96 p-6 flex-shrink-0 hover:shadow-xl transition-shadow">
                <CardContent className="pt-0">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-[#16A34A] rounded-full flex items-center justify-center text-white font-bold text-lg">
                      P
                    </div>
                    <div className="ml-3">
                      <p className="font-semibold text-[#111827]">
                        Pierre Martin
                      </p>
                      <p className="text-sm text-[#6B7280]">Freelance</p>
                    </div>
                  </div>
                  <p className="text-[#6B7280]">
                    "Enfin une application simple qui me permet de suivre mes
                    finances sans stress. Je recommande vivement !"
                  </p>
                  <div className="flex mt-4 text-yellow-400">★★★★★</div>
                </CardContent>
              </Card>

              <Card className="w-80 md:w-96 p-6 flex-shrink-0 hover:shadow-xl transition-shadow">
                <CardContent className="pt-0">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-[#16A34A] rounded-full flex items-center justify-center text-white font-bold text-lg">
                      S
                    </div>
                    <div className="ml-3">
                      <p className="font-semibold text-[#111827]">
                        Sophie Bernard
                      </p>
                      <p className="text-sm text-[#6B7280]">Étudiante</p>
                    </div>
                  </div>
                  <p className="text-[#6B7280]">
                    "Parfait pour gérer mon budget étudiant. J'ai pu réduire mes
                    dépenses inutiles de 40% en 3 mois."
                  </p>
                  <div className="flex mt-4 text-yellow-400">★★★★★</div>
                </CardContent>
              </Card>

              <Card className="w-80 md:w-96 p-6 flex-shrink-0 hover:shadow-xl transition-shadow">
                <CardContent className="pt-0">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-[#16A34A] rounded-full flex items-center justify-center text-white font-bold text-lg">
                      J
                    </div>
                    <div className="ml-3">
                      <p className="font-semibold text-[#111827]">Jean Petit</p>
                      <p className="text-sm text-[#6B7280]">Salarié</p>
                    </div>
                  </div>
                  <p className="text-[#6B7280]">
                    "L'application m'a aidé à préparer mes vacances sans stress.
                    Je connais exactement combien je peux dépenser."
                  </p>
                  <div className="flex mt-4 text-yellow-400">★★★★★</div>
                </CardContent>
              </Card>

              <Card className="w-80 md:w-96 p-6 flex-shrink-0 hover:shadow-xl transition-shadow">
                <CardContent className="pt-0">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-[#16A34A] rounded-full flex items-center justify-center text-white font-bold text-lg">
                      L
                    </div>
                    <div className="ml-3">
                      <p className="font-semibold text-[#111827]">
                        Laura Dubois
                      </p>
                      <p className="text-sm text-[#6B7280]">Mère au foyer</p>
                    </div>
                  </div>
                  <p className="text-[#6B7280]">
                    "Simple et efficace. Je peux maintenant gérer le budget
                    familial sans complications. Mes enfants adorent aussi !"
                  </p>
                  <div className="flex mt-4 text-yellow-400">★★★★★</div>
                </CardContent>
              </Card>

              {/* Duplication pour défilement continu */}
              <Card className="w-80 md:w-96 p-6 flex-shrink-0 hover:shadow-xl transition-shadow">
                <CardContent className="pt-0">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-[#16A34A] rounded-full flex items-center justify-center text-white font-bold text-lg">
                      M
                    </div>
                    <div className="ml-3">
                      <p className="font-semibold text-[#111827]">
                        Marie Dupont
                      </p>
                      <p className="text-sm text-[#6B7280]">Entrepreneur</p>
                    </div>
                  </div>
                  <p className="text-[#6B7280]">
                    "FlowBudget m'a permis d'économiser 300 000 XOF par mois.
                    L'interface est intuitive et les graphiques sont très
                    clairs."
                  </p>
                  <div className="flex mt-4 text-yellow-400">★★★★★</div>
                </CardContent>
              </Card>

              <Card className="w-80 md:w-96 p-6 flex-shrink-0 hover:shadow-xl transition-shadow">
                <CardContent className="pt-0">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-[#16A34A] rounded-full flex items-center justify-center text-white font-bold text-lg">
                      P
                    </div>
                    <div className="ml-3">
                      <p className="font-semibold text-[#111827]">
                        Pierre Martin
                      </p>
                      <p className="text-sm text-[#6B7280]">Freelance</p>
                    </div>
                  </div>
                  <p className="text-[#6B7280]">
                    "Enfin une application simple qui me permet de suivre mes
                    finances sans stress. Je recommande vivement !"
                  </p>
                  <div className="flex mt-4 text-yellow-400">★★★★★</div>
                </CardContent>
              </Card>

              <Card className="w-80 md:w-96 p-6 flex-shrink-0 hover:shadow-xl transition-shadow">
                <CardContent className="pt-0">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-[#16A34A] rounded-full flex items-center justify-center text-white font-bold text-lg">
                      S
                    </div>
                    <div className="ml-3">
                      <p className="font-semibold text-[#111827]">
                        Sophie Bernard
                      </p>
                      <p className="text-sm text-[#6B7280]">Étudiante</p>
                    </div>
                  </div>
                  <p className="text-[#6B7280]">
                    "Parfait pour gérer mon budget étudiant. J'ai pu réduire mes
                    dépenses inutiles de 40% en 3 mois."
                  </p>
                  <div className="flex mt-4 text-yellow-400">★★★★★</div>
                </CardContent>
              </Card>

              <Card className="w-80 md:w-96 p-6 flex-shrink-0 hover:shadow-xl transition-shadow">
                <CardContent className="pt-0">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-[#16A34A] rounded-full flex items-center justify-center text-white font-bold text-lg">
                      J
                    </div>
                    <div className="ml-3">
                      <p className="font-semibold text-[#111827]">Jean Petit</p>
                      <p className="text-sm text-[#6B7280]">Salarié</p>
                    </div>
                  </div>
                  <p className="text-[#6B7280]">
                    "L'application m'a aidé à préparer mes vacances sans stress.
                    Je connais exactement combien je peux dépenser."
                  </p>
                  <div className="flex mt-4 text-yellow-400">★★★★★</div>
                </CardContent>
              </Card>

              <Card className="w-80 md:w-96 p-6 flex-shrink-0 hover:shadow-xl transition-shadow">
                <CardContent className="pt-0">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-[#16A34A] rounded-full flex items-center justify-center text-white font-bold text-lg">
                      L
                    </div>
                    <div className="ml-3">
                      <p className="font-semibold text-[#111827]">
                        Laura Dubois
                      </p>
                      <p className="text-sm text-[#6B7280]">Mère au foyer</p>
                    </div>
                  </div>
                  <p className="text-[#6B7280]">
                    "Simple et efficace. Je peux maintenant gérer le budget
                    familial sans complications. Mes enfants adorent aussi !"
                  </p>
                  <div className="flex mt-4 text-yellow-400">★★★★★</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black w-full px-6 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="text-xl font-bold text-white mb-4">
                FlowBudget
              </div>
              <p className="text-gray-400 text-sm">
                La solution simple pour gérer vos finances personnelles.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Produit</h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Accueil
                  </Link>
                </li>
                <li>
                  <Link
                    href="/features"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Fonctionnalités
                  </Link>
                </li>
                <li>
                  <Link
                    href="/pricing"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Tarifs
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Support</h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/help"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Aide
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Contact
                  </Link>
                </li>
                <li>
                  <Link
                    href="/faq"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Légal</h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/privacy"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Confidentialité
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Conditions
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center">
            <p className="text-gray-400">
              © 2024 FlowBudget. Tous droits réservés.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
