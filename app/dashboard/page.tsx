"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Plus,
  Wallet,
  TrendingUp,
  AlertCircle,
  Clock,
  ArrowLeft,
  PiggyBank,
  Info,
  PieChart as PieChartIcon,
  LogOut
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { supabase } from "@/lib/supabase";

type Priority = "essentielle" | "secondaire" | "progressive";

interface Expense {
  id: string;
  title: string;
  amount: number;
  priority: Priority;
  date: string;
}

interface Budget {
  id: string;
  name: string;
  amount: number;
  expenses: Expense[];
}

export default function DashboardPage() {
  const router = useRouter();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [selectedBudgetId, setSelectedBudgetId] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    setIsMounted(true);
    fetchData();
  }, []);
  
  const fetchData = async () => {
    setLoadingData(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push('/login');
      return;
    }
    setUser(session.user);

    // Fetch budgets
    const { data: budgetsData, error: budgetsError } = await supabase
      .from('budgets')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false });

    if (budgetsData && budgetsData.length > 0) {
      // Fetch expenses for these budgets
      const { data: expensesData } = await supabase
        .from('expenses')
        .select('*')
        .in('budget_id', budgetsData.map(b => b.id))
        .order('created_at', { ascending: true });
        
      const formattedBudgets: Budget[] = budgetsData.map(b => ({
        id: b.id,
        name: b.name,
        amount: Number(b.amount),
        expenses: (expensesData || []).filter(e => e.budget_id === b.id).map(e => ({
          id: e.id,
          title: e.title,
          amount: Number(e.amount),
          priority: e.priority as Priority,
          date: e.date
        }))
      }));
      setBudgets(formattedBudgets);
    }
    setLoadingData(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  // States for new budget
  const [showAddBudget, setShowAddBudget] = useState(false);
  const [newBudget, setNewBudget] = useState({ name: "", amount: "" });
  const [loadingBudget, setLoadingBudget] = useState(false);

  // States for new expense
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [loadingExpense, setLoadingExpense] = useState(false);
  const [newExpense, setNewExpense] = useState({
    title: "",
    amount: "",
    priority: "essentielle" as Priority,
  });

  const handleCreateBudget = async () => {
    const amount = parseFloat(newBudget.amount);
    if (newBudget.name && amount > 0 && user) {
      setLoadingBudget(true);
      const { data, error } = await supabase
        .from('budgets')
        .insert({
          user_id: user.id,
          name: newBudget.name,
          amount: amount
        })
        .select()
        .single();

      if (data) {
        const budget: Budget = {
          id: data.id,
          name: data.name,
          amount: Number(data.amount),
          expenses: [],
        };
        setBudgets([budget, ...budgets]);
        setNewBudget({ name: "", amount: "" });
        setShowAddBudget(false);
      } else if (error) {
        console.error("Erreur création budget:", error);
      }
      setLoadingBudget(false);
    }
  };

  const handleAddExpense = async () => {
    if (newExpense.title && newExpense.amount && selectedBudgetId) {
      setLoadingExpense(true);
      const { data, error } = await supabase
        .from('expenses')
        .insert({
          budget_id: selectedBudgetId,
          title: newExpense.title,
          amount: parseFloat(newExpense.amount),
          priority: newExpense.priority,
          date: new Date().toISOString().split("T")[0]
        })
        .select()
        .single();

      if (data) {
        const expense: Expense = {
          id: data.id,
          title: data.title,
          amount: Number(data.amount),
          priority: data.priority as Priority,
          date: data.date,
        };
        
        setBudgets(budgets.map(b => {
          if (b.id === selectedBudgetId) {
            return { ...b, expenses: [...b.expenses, expense] };
          }
          return b;
        }));
        
        setNewExpense({ title: "", amount: "", priority: "essentielle" });
        setShowAddExpense(false);
      } else if (error) {
        console.error("Erreur création dépense:", error);
      }
      setLoadingExpense(false);
    }
  };

  if (loadingData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#16A34A]"></div>
      </div>
    );
  }

  const selectedBudget = budgets.find(b => b.id === selectedBudgetId);

  // Vue d'un budget spécifique
  if (selectedBudget) {
    const totalExpenses = selectedBudget.expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const remaining = selectedBudget.amount - totalExpenses;
    
    const essentialExpenses = selectedBudget.expenses.filter((e) => e.priority === "essentielle");
    const secondaryExpenses = selectedBudget.expenses.filter((e) => e.priority === "secondaire");
    const progressiveExpenses = selectedBudget.expenses.filter((e) => e.priority === "progressive");

    const percentUsed = (totalExpenses / selectedBudget.amount) * 100;
    
    let conclusion = { text: "", color: "", bg: "", icon: <Info className="h-5 w-5" /> };
    if (percentUsed === 0) {
      conclusion = { text: "C'est un excellent début ! Commencez à ajouter vos dépenses pour suivre votre budget.", color: "text-[#16A34A]", bg: "bg-[#16A34A]/10 border-[#16A34A]", icon: <TrendingUp className="h-5 w-5 text-[#16A34A]" /> };
    } else if (percentUsed <= 50) {
      conclusion = { text: "Excellent ! Vous gérez parfaitement votre budget. Vos dépenses sont sous contrôle.", color: "text-[#16A34A]", bg: "bg-[#16A34A]/10 border-[#16A34A]", icon: <TrendingUp className="h-5 w-5 text-[#16A34A]" /> };
    } else if (percentUsed <= 80) {
      conclusion = { text: "Attention, vous avez consommé plus de la moitié de votre budget. Restez vigilant sur les prochaines dépenses.", color: "text-yellow-600", bg: "bg-yellow-50 border-yellow-200", icon: <AlertCircle className="h-5 w-5 text-yellow-600" /> };
    } else if (percentUsed <= 100) {
      conclusion = { text: "Alerte ! Vous êtes très proche de votre limite. Évitez les dépenses non essentielles.", color: "text-orange-600", bg: "bg-orange-50 border-orange-200", icon: <AlertCircle className="h-5 w-5 text-orange-600" /> };
    } else {
      conclusion = { text: "Danger ! Vous avez dépassé votre budget initial. Il faut réajuster vos finances au plus vite.", color: "text-red-600", bg: "bg-red-50 border-red-200", icon: <AlertCircle className="h-5 w-5 text-red-600" /> };
    }

    const pieData = [
      { name: "Restant", value: Math.max(0, remaining), color: "#16A34A" },
      { name: "Essentielle", value: essentialExpenses.reduce((s, e) => s + e.amount, 0), color: "#EF4444" },
      { name: "Secondaire", value: secondaryExpenses.reduce((s, e) => s + e.amount, 0), color: "#F59E0B" },
      { name: "Progressive", value: progressiveExpenses.reduce((s, e) => s + e.amount, 0), color: "#3B82F6" },
    ].filter(d => d.value > 0);

    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white border-b border-[#E5E7EB] px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold text-[#111827]">FlowBudget</Link>
            <div className="flex items-center gap-6">
              <Link href="/profile" className="flex items-center gap-2 text-[#6B7280] hover:text-[#111827]">
                <User className="h-5 w-5" />
                <span className="hidden sm:inline">Profil</span>
              </Link>
              <button onClick={handleLogout} className="flex items-center gap-2 text-red-500 hover:text-red-600">
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-6 py-8">
          <button 
            onClick={() => {
              setSelectedBudgetId(null);
              setShowAddExpense(false);
            }}
            className="flex items-center text-[#6B7280] hover:text-[#111827] mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour à mes budgets
          </button>

          <div className="flex justify-between items-end mb-6">
            <div>
              <h1 className="text-3xl font-bold text-[#111827]">{selectedBudget.name}</h1>
              <p className="text-[#6B7280]">Détails et suivi des dépenses</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280] text-sm">Budget initial</span>
                  <Wallet className="h-5 w-5 text-[#16A34A]" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-[#111827]">{selectedBudget.amount} XOF</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280] text-sm">Dépenses totales</span>
                  <TrendingUp className="h-5 w-5 text-red-500" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-red-500">-{totalExpenses} XOF</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280] text-sm">Restant</span>
                  <Wallet className="h-5 w-5 text-[#16A34A]" />
                </div>
              </CardHeader>
              <CardContent>
                <p className={`text-3xl font-bold ${remaining >= 0 ? "text-[#16A34A]" : "text-red-500"}`}>
                  {remaining} XOF
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Section: Diagramme et Conclusion */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <Card>
              <CardHeader>
                <h2 className="text-xl font-bold text-[#111827]">Répartition du budget</h2>
              </CardHeader>
              <CardContent className="flex justify-center items-center h-[300px]">
                {isMounted && selectedBudget.expenses.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        animationBegin={0}
                        animationDuration={1500}
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `${value} XOF`} />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center text-[#6B7280] flex flex-col items-center">
                    <PieChartIcon className="h-16 w-16 mb-4 text-gray-200" />
                    <p>Ajoutez des dépenses pour voir l'évolution de votre budget.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="flex flex-col">
              <CardHeader>
                <h2 className="text-xl font-bold text-[#111827]">Analyse et Conclusion</h2>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-center">
                <div className={`p-6 rounded-2xl border ${conclusion.bg}`}>
                  <div className="flex items-center gap-3 mb-4">
                    {conclusion.icon}
                    <h3 className={`text-lg font-bold ${conclusion.color}`}>État du budget</h3>
                  </div>
                  <p className="text-lg text-[#111827] leading-relaxed">
                    {conclusion.text}
                  </p>
                  <div className="mt-6">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-[#6B7280] font-medium">Taux d'utilisation</span>
                      <span className="font-bold text-[#111827]">{percentUsed.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full transition-all duration-1000 ${percentUsed > 90 ? 'bg-red-500' : percentUsed > 75 ? 'bg-yellow-500' : 'bg-[#16A34A]'}`}
                        style={{ width: `${Math.min(100, percentUsed)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-[#111827]">Historique des dépenses</h2>
            {!showAddExpense && (
              <Button onClick={() => setShowAddExpense(true)} className="bg-[#16A34A] hover:bg-[#15803d]">
                <Plus className="h-4 w-4 mr-2" />
                Ajouter une dépense
              </Button>
            )}
          </div>

          <div className="mb-8">
            {showAddExpense && (
              <Card>
                <CardHeader>
                  <h2 className="text-xl font-bold text-[#111827]">Nouvelle dépense</h2>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-[#111827] mb-2">Titre</label>
                      <input
                        type="text"
                        value={newExpense.title}
                        onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
                        placeholder="Ex: Loyer, Courses..."
                        className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#111827] mb-2">Montant (XOF)</label>
                      <input
                        type="number"
                        value={newExpense.amount}
                        onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                        placeholder="Ex: 5000"
                        className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#111827] mb-2">Priorité</label>
                      <select
                        value={newExpense.priority}
                        onChange={(e) => setNewExpense({ ...newExpense, priority: e.target.value as Priority })}
                        className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
                      >
                        <option value="essentielle">Essentielle (Urgente) - Rouge</option>
                        <option value="secondaire">Secondaire (Importante) - Jaune</option>
                        <option value="progressive">Progressive (Moins urgente) - Bleu</option>
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={handleAddExpense} disabled={loadingExpense} className="bg-[#16A34A] hover:bg-[#15803d]">
                        {loadingExpense ? "Ajout..." : "Ajouter"}
                      </Button>
                      <Button onClick={() => setShowAddExpense(false)} variant="secondary" disabled={loadingExpense}>Annuler</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            {selectedBudget.expenses.length === 0 && !showAddExpense && (
              <div className="text-center py-12 bg-white rounded-xl border border-dashed border-[#E5E7EB]">
                <p className="text-[#6B7280]">Aucune dépense enregistrée pour ce budget.</p>
              </div>
            )}

            {essentialExpenses.length > 0 && (
              <Card className="border-l-4 border-l-red-500">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-red-500" />
                    <h2 className="text-xl font-bold text-[#111827]">Dépenses essentielles ({essentialExpenses.length})</h2>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {essentialExpenses.map((expense) => (
                      <div key={expense.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                        <div>
                          <p className="font-medium text-[#111827]">{expense.title}</p>
                          <p className="text-sm text-[#6B7280]">{expense.date}</p>
                        </div>
                        <p className="font-bold text-red-600">-{expense.amount} XOF</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {secondaryExpenses.length > 0 && (
              <Card className="border-l-4 border-l-yellow-500">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-yellow-500" />
                    <h2 className="text-xl font-bold text-[#111827]">Dépenses secondaires ({secondaryExpenses.length})</h2>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {secondaryExpenses.map((expense) => (
                      <div key={expense.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                        <div>
                          <p className="font-medium text-[#111827]">{expense.title}</p>
                          <p className="text-sm text-[#6B7280]">{expense.date}</p>
                        </div>
                        <p className="font-bold text-yellow-600">-{expense.amount} XOF</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {progressiveExpenses.length > 0 && (
              <Card className="border-l-4 border-l-blue-500">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-blue-500" />
                    <h2 className="text-xl font-bold text-[#111827]">Dépenses progressives ({progressiveExpenses.length})</h2>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {progressiveExpenses.map((expense) => (
                      <div key={expense.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                        <div>
                          <p className="font-medium text-[#111827]">{expense.title}</p>
                          <p className="text-sm text-[#6B7280]">{expense.date}</p>
                        </div>
                        <p className="font-bold text-blue-600">-{expense.amount} XOF</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    );
  }

  // Vue principale: Liste des budgets
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-[#E5E7EB] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-[#111827]">FlowBudget</Link>
          <div className="flex items-center gap-6">
            <Link href="/profile" className="flex items-center gap-2 text-[#6B7280] hover:text-[#111827]">
              <User className="h-5 w-5" />
              <span className="hidden sm:inline">{user?.user_metadata?.full_name || 'Profil'}</span>
            </Link>
            <button onClick={handleLogout} className="flex items-center gap-2 text-red-500 hover:text-red-600">
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-[#111827]">Mes Budgets</h1>
          {!showAddBudget && (
            <Button onClick={() => setShowAddBudget(true)} className="bg-[#16A34A] hover:bg-[#15803d]">
              <Plus className="h-4 w-4 mr-2" />
              Créer un budget
            </Button>
          )}
        </div>

        {showAddBudget && (
          <Card className="mb-8 border-2 border-[#16A34A]/20">
            <CardHeader>
              <h2 className="text-xl font-bold text-[#111827]">Nouveau budget</h2>
              <p className="text-[#6B7280] text-sm">Définissez une enveloppe pour un projet ou une période.</p>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-[#111827] mb-2">Nom du budget</label>
                  <input
                    type="text"
                    value={newBudget.name}
                    onChange={(e) => setNewBudget({ ...newBudget, name: e.target.value })}
                    placeholder="Ex: Vacances été, Mois de Mai..."
                    className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-[#111827] mb-2">Montant alloué (XOF)</label>
                  <input
                    type="number"
                    value={newBudget.amount}
                    onChange={(e) => setNewBudget({ ...newBudget, amount: e.target.value })}
                    placeholder="Ex: 150000"
                    className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
                  />
                </div>
              </div>
              <div className="flex gap-2 mt-6">
                <Button onClick={handleCreateBudget} disabled={loadingBudget} className="bg-[#16A34A] hover:bg-[#15803d]">
                  {loadingBudget ? 'Création...' : 'Créer'}
                </Button>
                <Button onClick={() => setShowAddBudget(false)} variant="secondary" disabled={loadingBudget}>
                  Annuler
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {budgets.length === 0 && !showAddBudget ? (
           <Card className="border-2 border-dashed border-[#E5E7EB] bg-transparent shadow-none">
             <CardContent className="p-12 text-center flex flex-col items-center">
               <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                 <PiggyBank className="h-8 w-8 text-[#6B7280]" />
               </div>
               <h2 className="text-xl font-bold text-[#111827] mb-2">Aucun budget pour le moment</h2>
               <p className="text-[#6B7280] mb-6 max-w-md">
                 Commencez par créer votre premier budget pour suivre vos dépenses de manière organisée.
               </p>
               <Button onClick={() => setShowAddBudget(true)} className="bg-[#16A34A] hover:bg-[#15803d]">
                 <Plus className="h-4 w-4 mr-2" />
                 Créer mon premier budget
               </Button>
             </CardContent>
           </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {budgets.map((budget) => {
              const totalExp = budget.expenses.reduce((sum, exp) => sum + exp.amount, 0);
              const rem = budget.amount - totalExp;
              const percentUsed = Math.min(100, (totalExp / budget.amount) * 100);

              return (
                <Card 
                  key={budget.id} 
                  className="hover:shadow-lg transition-all cursor-pointer border border-[#E5E7EB] hover:border-[#16A34A]/50 group"
                  onClick={() => setSelectedBudgetId(budget.id)}
                >
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-12 h-12 bg-[#16A34A]/10 rounded-xl flex items-center justify-center text-[#16A34A] group-hover:bg-[#16A34A] group-hover:text-white transition-colors">
                        <Wallet className="h-6 w-6" />
                      </div>
                      <span className="text-sm font-medium text-[#6B7280]">
                        {budget.expenses.length} dépense(s)
                      </span>
                    </div>
                    
                    <h3 className="text-xl font-bold text-[#111827] mb-1">{budget.name}</h3>
                    <p className="text-2xl font-bold text-[#16A34A] mb-6">{budget.amount} XOF</p>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-[#6B7280]">Consommé</span>
                        <span className="font-medium text-[#111827]">{totalExp} XOF</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${percentUsed > 90 ? 'bg-red-500' : percentUsed > 75 ? 'bg-yellow-500' : 'bg-[#16A34A]'}`}
                          style={{ width: `${percentUsed}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-[#6B7280]">Restant</span>
                        <span className={`font-medium ${rem < 0 ? 'text-red-500' : 'text-[#16A34A]'}`}>{rem} XOF</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

