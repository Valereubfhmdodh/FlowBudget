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
  LogOut,
  Sparkles,
  Check,
  Brain,
  Zap,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  ArrowRight,
  Trash2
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

  // States for manual budget creation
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

  // AI Feature States
  const [creationMode, setCreationMode] = useState<"classic" | "ai">("classic");
  const [aiProfile, setAiProfile] = useState("standard");
  const [loadingAIPlan, setLoadingAIPlan] = useState(false);
  const [aiPlannedBudget, setAiPlannedBudget] = useState<any>(null);

  const [loadingAIAnalysis, setLoadingAIAnalysis] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<any>(null);
  const [showAIAnalysisModal, setShowAIAnalysisModal] = useState(false);
  const [loadingApplyAI, setLoadingApplyAI] = useState(false);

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
    } else {
      setBudgets([]);
    }
    setLoadingData(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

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

  const handleDeleteBudget = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Êtes-vous sûr de vouloir supprimer ce budget et toutes ses dépenses ?")) {
      const { error } = await supabase
        .from('budgets')
        .delete()
        .eq('id', id);

      if (!error) {
        setBudgets(budgets.filter((b) => b.id !== id));
        if (selectedBudgetId === id) {
          setSelectedBudgetId(null);
        }
      } else {
        console.error("Erreur suppression budget:", error);
        alert("Erreur lors de la suppression du budget.");
      }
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

  // AI Feature: Generate optimized budget structure
  const handleGenerateAIPlan = async () => {
    const amount = parseFloat(newBudget.amount);
    if (!newBudget.name || isNaN(amount) || amount <= 0) {
      alert("Veuillez saisir un nom et un montant de budget valide.");
      return;
    }

    setLoadingAIPlan(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "plan",
          budgetName: newBudget.name,
          budgetAmount: amount,
          profile: aiProfile
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAiPlannedBudget(data);
      } else {
        alert("La génération budgétaire par l'IA a échoué. Veuillez réessayer.");
      }
    } catch (err) {
      console.error("Error generating AI plan:", err);
      alert("Erreur de connexion lors de la génération.");
    } finally {
      setLoadingAIPlan(false);
    }
  };

  // AI Feature: Save planned budget and expenses
  const handleSaveAIPlannedBudget = async () => {
    if (!aiPlannedBudget || !user) return;
    setLoadingBudget(true);
    try {
      // 1. Insert Budget
      const { data: budgetData, error: budgetError } = await supabase
        .from('budgets')
        .insert({
          user_id: user.id,
          name: aiPlannedBudget.budgetName,
          amount: Number(aiPlannedBudget.budgetAmount)
        })
        .select()
        .single();

      if (budgetError) throw budgetError;

      // 2. Insert Expenses
      if (aiPlannedBudget.expenses && aiPlannedBudget.expenses.length > 0) {
        const expensesToInsert = aiPlannedBudget.expenses.map((exp: any) => ({
          budget_id: budgetData.id,
          title: exp.title,
          amount: Number(exp.amount),
          priority: exp.priority,
          date: new Date().toISOString().split("T")[0]
        }));

        const { error: expensesError } = await supabase
          .from('expenses')
          .insert(expensesToInsert);

        if (expensesError) throw expensesError;
      }

      // Success Reset
      setNewBudget({ name: "", amount: "" });
      setShowAddBudget(false);
      setAiPlannedBudget(null);
      await fetchData();
    } catch (err: any) {
      console.error("Erreur lors de la sauvegarde du budget IA:", err);
      alert("Erreur lors de l'enregistrement du budget.");
    } finally {
      setLoadingBudget(false);
    }
  };

  // AI Feature: Analyze an existing budget
  const handleAnalyzeWithAI = async () => {
    const currentBudget = budgets.find(b => b.id === selectedBudgetId);
    if (!currentBudget) return;

    setLoadingAIAnalysis(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "analyze",
          budgetAmount: currentBudget.amount,
          expenses: currentBudget.expenses
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAiAnalysisResult(data);
        setShowAIAnalysisModal(true);
      } else {
        alert("L'analyse IA a échoué. Veuillez réessayer.");
      }
    } catch (err) {
      console.error("Error analyzing budget:", err);
      alert("Une erreur de réseau est survenue lors de l'analyse.");
    } finally {
      setLoadingAIAnalysis(false);
    }
  };

  // AI Feature: Apply recommended modifications
  const handleApplyAIAdjustments = async () => {
    const currentBudget = budgets.find(b => b.id === selectedBudgetId);
    if (!aiAnalysisResult || !currentBudget) return;

    setLoadingApplyAI(true);
    try {
      const updates = aiAnalysisResult.recommendations.map(async (rec: any) => {
        if (rec.status === "removed") {
          return supabase
            .from('expenses')
            .delete()
            .eq('id', rec.expenseId);
        } else if (rec.status === "reduced") {
          return supabase
            .from('expenses')
            .update({ amount: Number(rec.recommendedAmount) })
            .eq('id', rec.expenseId);
        }
        return Promise.resolve();
      });

      await Promise.all(updates);
      
      // Update local state directly
      const updatedExpenses = currentBudget.expenses
        .map((exp) => {
          const rec = aiAnalysisResult.recommendations.find((r: any) => r.expenseId === exp.id);
          if (rec) {
            if (rec.status === "removed") return null;
            return { ...exp, amount: Number(rec.recommendedAmount) };
          }
          return exp;
        })
        .filter(Boolean) as Expense[];

      setBudgets(budgets.map(b => {
        if (b.id === currentBudget.id) {
          return { ...b, expenses: updatedExpenses };
        }
        return b;
      }));

      // Reload fresh state from DB
      await fetchData();

      setShowAIAnalysisModal(false);
      setAiAnalysisResult(null);
    } catch (err) {
      console.error("Error applying AI adjustments:", err);
      alert("Erreur lors de la mise à jour des dépenses en base.");
    } finally {
      setLoadingApplyAI(false);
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

    const percentUsed = selectedBudget.amount > 0 ? (totalExpenses / selectedBudget.amount) * 100 : 0;
    const savingsPercent = selectedBudget.amount > 0 ? (remaining / selectedBudget.amount) * 100 : 0;
    
    let conclusion = { text: "", color: "", bg: "", icon: <Info className="h-5 w-5" /> };
    if (percentUsed === 0) {
      conclusion = { text: "C'est un excellent début ! Commencez à ajouter vos dépenses pour suivre votre budget.", color: "text-[#16A34A]", bg: "bg-[#16A34A]/10 border-[#16A34A]/20", icon: <TrendingUp className="h-5 w-5 text-[#16A34A]" /> };
    } else if (savingsPercent >= 15) {
      conclusion = { text: `Félicitations ! Vous respectez l'objectif d'épargne avec ${savingsPercent.toFixed(1)}% d'économies restantes (seuil cible: 15%). Votre gestion est saine et efficace.`, color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" /> };
    } else if (percentUsed <= 50) {
      conclusion = { text: "Excellent ! Vous gérez parfaitement votre budget. Vos dépenses sont sous contrôle.", color: "text-[#16A34A]", bg: "bg-[#16A34A]/10 border-[#16A34A]/20", icon: <TrendingUp className="h-5 w-5 text-[#16A34A]" /> };
    } else if (percentUsed <= 80) {
      conclusion = { text: "Attention, vous avez consommé plus de la moitié de votre budget. Épargne actuelle sous la barre des 15%. Restez vigilant sur les prochaines dépenses.", color: "text-yellow-600", bg: "bg-yellow-50 border-yellow-200", icon: <AlertCircle className="h-5 w-5 text-yellow-600" /> };
    } else if (percentUsed <= 100) {
      conclusion = { text: "Alerte ! Vous êtes très proche de votre limite. Vos économies sont presque nulles. Pensez à utiliser l'analyseur IA.", color: "text-orange-600", bg: "bg-orange-50 border-orange-200", icon: <AlertCircle className="h-5 w-5 text-orange-600" /> };
    } else {
      conclusion = { text: "Danger ! Vous avez dépassé votre budget initial. Utilisez d'urgence l'analyseur IA pour rééquilibrer vos comptes.", color: "text-red-600", bg: "bg-red-50 border-red-200", icon: <AlertCircle className="h-5 w-5 text-red-600" /> };
    }

    const pieData = [
      { name: "Restant", value: Math.max(0, remaining), color: "#10B981" },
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
              setAiAnalysisResult(null);
            }}
            className="flex items-center text-[#6B7280] hover:text-[#111827] mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour à mes budgets
          </button>

          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-[#111827]">{selectedBudget.name}</h1>
              <p className="text-[#6B7280]">Détails et suivi des dépenses</p>
            </div>
            
            {/* AI Analysis Trigger Button */}
            <div className="flex items-center gap-2">
              <Button
                onClick={(e) => handleDeleteBudget(selectedBudget.id, e)}
                className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 gap-2 font-semibold shadow-sm transition-all duration-300"
              >
                <Trash2 className="h-4 w-4" />
                <span className="hidden sm:inline">Supprimer</span>
              </Button>
              <Button 
                onClick={handleAnalyzeWithAI} 
                disabled={loadingAIAnalysis}
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold shadow-md gap-2 border-0 transition-all duration-300 transform hover:scale-[1.02]"
              >
                <Sparkles className="h-4 w-4 text-emerald-100" />
                {loadingAIAnalysis ? "Analyse IA..." : "Analyser par l'IA ✨"}
              </Button>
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
                  <span className="text-[#6B7280] text-sm">Économies (Restant)</span>
                  <PiggyBank className={`h-5 w-5 ${remaining >= selectedBudget.amount * 0.15 ? "text-emerald-500" : "text-amber-500"}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-baseline">
                  <p className={`text-3xl font-bold ${remaining >= 0 ? "text-emerald-600" : "text-red-500"}`}>
                    {remaining} XOF
                  </p>
                  <span className={`text-sm font-semibold px-2 py-0.5 rounded-full ${savingsPercent >= 15 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                    {savingsPercent.toFixed(0)}%
                  </span>
                </div>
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
                        animationDuration={1000}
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
                        className={`h-3 rounded-full transition-all duration-1000 ${percentUsed > 90 ? 'bg-red-500' : percentUsed > 75 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                        style={{ width: `${Math.min(100, percentUsed)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Comparative Modal Dialog */}
          {showAIAnalysisModal && aiAnalysisResult && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col border border-emerald-500/20">
                {/* Header */}
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-900 text-white rounded-t-2xl">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-800/50 rounded-xl border border-emerald-500/30">
                      <Sparkles className="h-6 w-6 text-emerald-300 animate-pulse" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">Analyse & Optimisation par l'IA</h2>
                      <p className="text-emerald-200 text-xs mt-0.5">FlowBudget AI Engine • Objectif 15% d'Épargne Requis</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowAIAnalysisModal(false)}
                    className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg text-sm transition-colors"
                  >
                    Fermer
                  </button>
                </div>

                {/* Body Content */}
                <div className="p-6 space-y-6 flex-1">
                  {/* Indicator notice for local/Gemini */}
                  {aiAnalysisResult.isLocalFallback ? (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-800 text-xs flex items-center gap-2">
                      <Info className="h-4 w-4" />
                      <span><strong>Mode local actif :</strong> Calculs et optimisations financières basés sur des règles intelligentes. Ajoutez votre clé <code>GEMINI_API_KEY</code> dans <code>.env.local</code> pour une analyse sémantique avancée par grand modèle linguistique.</span>
                    </div>
                  ) : (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span><strong>IA Gemini active :</strong> Votre budget a été analysé en profondeur par l'intelligence artificielle Google Gemini.</span>
                    </div>
                  )}

                  {/* Comparative Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Before Card */}
                    <div className="p-5 rounded-2xl border border-red-100 bg-red-50/30">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm font-bold text-red-800 uppercase tracking-wider">État Actuel</span>
                        <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded-full font-bold">Optimisable</span>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-gray-500">Dépenses totales</p>
                          <p className="text-2xl font-bold text-gray-800">{aiAnalysisResult.totalExpensesBefore} XOF</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Épargne sécurisée</p>
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-gray-800">{aiAnalysisResult.savingsAmountBefore} XOF</span>
                            <span className="text-xs text-red-600 font-bold bg-red-100/60 px-1.5 py-0.2 rounded">
                              ({aiAnalysisResult.savingsRateBefore}%)
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* After Card */}
                    <div className="p-5 rounded-2xl border border-emerald-200 bg-emerald-50/50">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm font-bold text-emerald-800 uppercase tracking-wider">Plan Optimisé IA</span>
                        <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                          <Check className="h-3 w-3" /> Épargne &gt;= 15%
                        </span>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-gray-500">Nouvelles dépenses</p>
                          <p className="text-2xl font-bold text-emerald-700">{aiAnalysisResult.totalExpensesAfter} XOF</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Nouvelle épargne</p>
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-emerald-700">{aiAnalysisResult.savingsAmountAfter} XOF</span>
                            <span className="text-xs text-emerald-700 font-bold bg-emerald-100 px-1.5 py-0.2 rounded">
                              ({aiAnalysisResult.savingsRateAfter}%)
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* AI Global Commentary */}
                  <div className="p-5 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-2xl">
                    <div className="flex items-center gap-2 mb-2">
                      <Brain className="h-5 w-5 text-emerald-700" />
                      <h4 className="font-bold text-emerald-950 text-sm">Conseil du Coach IA</h4>
                    </div>
                    <p className="text-[#111827] text-sm leading-relaxed italic">
                      "{aiAnalysisResult.globalComment}"
                    </p>
                  </div>

                  {/* Recommendations Detail Table */}
                  <div>
                    <h4 className="font-bold text-gray-900 mb-3 text-sm flex items-center gap-2">
                      <Zap className="h-4 w-4 text-emerald-600" />
                      Ajustement détaillé par dépense
                    </h4>
                    <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-gray-50 text-gray-600 text-xs font-bold uppercase border-b border-gray-100">
                            <th className="p-4">Dépense</th>
                            <th className="p-4">Montant Actuel</th>
                            <th className="p-4">Proposition IA</th>
                            <th className="p-4">Action</th>
                            <th className="p-4">Explication</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                          {aiAnalysisResult.recommendations.map((rec: any, idx: number) => (
                            <tr key={rec.expenseId || idx} className="hover:bg-gray-50/50">
                              <td className="p-4 font-semibold text-gray-900">{rec.title}</td>
                              <td className="p-4 text-gray-500">{rec.originalAmount} XOF</td>
                              <td className={`p-4 font-bold ${rec.status === 'reduced' ? 'text-amber-600' : rec.status === 'removed' ? 'text-red-500' : 'text-gray-900'}`}>
                                {rec.recommendedAmount} XOF
                              </td>
                              <td className="p-4">
                                {rec.status === "reduced" && (
                                  <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-0.5 rounded">Réduire</span>
                                )}
                                {rec.status === "removed" && (
                                  <span className="bg-red-100 text-red-800 text-xs font-bold px-2 py-0.5 rounded">Supprimer</span>
                                )}
                                {rec.status === "maintained" && (
                                  <span className="bg-gray-100 text-gray-800 text-xs font-bold px-2 py-0.5 rounded">Conserver</span>
                                )}
                              </td>
                              <td className="p-4 text-xs text-gray-600 italic max-w-xs">{rec.comment}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="p-6 border-t border-gray-100 bg-gray-50 flex flex-col sm:flex-row justify-between items-center gap-4 rounded-b-2xl">
                  <p className="text-xs text-gray-500 max-w-md text-center sm:text-left">
                    En appliquant ces ajustements, les dépenses concernées seront automatiquement éditées/supprimées dans FlowBudget pour refléter les recommandations.
                  </p>
                  <div className="flex gap-3">
                    <Button 
                      variant="secondary"
                      onClick={() => {
                        setShowAIAnalysisModal(false);
                        setAiAnalysisResult(null);
                      }}
                      disabled={loadingApplyAI}
                    >
                      Annuler
                    </Button>
                    <Button 
                      onClick={handleApplyAIAdjustments} 
                      disabled={loadingApplyAI}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 gap-2"
                    >
                      {loadingApplyAI ? "Application..." : "Appliquer les ajustements de l'IA ✔"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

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
          <Card className="mb-8 border-2 border-emerald-500/20 overflow-hidden shadow-lg transition-all duration-300">
            {/* Header toggle for Mode selection */}
            <div className="flex border-b border-gray-100 bg-gray-50">
              <button 
                onClick={() => setCreationMode("classic")}
                className={`flex-1 py-4 font-bold text-sm text-center transition-all ${creationMode === "classic" ? "bg-white border-t-4 border-t-[#16A34A] text-gray-900" : "text-gray-500 hover:text-gray-800"}`}
              >
                Création manuelle classique
              </button>
              <button 
                onClick={() => setCreationMode("ai")}
                className={`flex-1 py-4 font-bold text-sm text-center transition-all flex items-center justify-center gap-2 ${creationMode === "ai" ? "bg-white border-t-4 border-t-emerald-600 text-emerald-700" : "text-gray-500 hover:text-emerald-600"}`}
              >
                <Sparkles className="h-4 w-4 text-emerald-500 animate-pulse" />
                Planificateur intelligent IA ✨
              </button>
            </div>

            <CardContent className="p-6">
              {creationMode === "classic" ? (
                // Classic manually input view
                <div>
                  <h3 className="text-lg font-bold text-[#111827] mb-2">Nouveau budget manuel</h3>
                  <p className="text-[#6B7280] text-sm mb-6">Définissez une enveloppe globale et ajoutez vos dépenses ensuite.</p>
                  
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
                </div>
              ) : (
                // AI Planner Assistant view
                <div>
                  <h3 className="text-lg font-bold text-emerald-800 flex items-center gap-2 mb-2">
                    <Brain className="h-5 w-5 text-emerald-600" />
                    Assistant Budgétaire IA
                  </h3>
                  <p className="text-[#6B7280] text-sm mb-6">
                    Entrez votre enveloppe budgétaire et choisissez votre profil. L'IA générera instantanément un budget structuré avec <strong>au moins 15% d'épargne</strong>.
                  </p>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-[#111827] mb-2">Nom du budget</label>
                        <input
                          type="text"
                          value={newBudget.name}
                          onChange={(e) => setNewBudget({ ...newBudget, name: e.target.value })}
                          placeholder="Ex: Mois de Juin, Budget Vacances..."
                          className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#111827] mb-2">Montant global (XOF)</label>
                        <input
                          type="number"
                          value={newBudget.amount}
                          onChange={(e) => setNewBudget({ ...newBudget, amount: e.target.value })}
                          placeholder="Ex: 200000"
                          className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#111827] mb-2">Profil de vie</label>
                        <select
                          value={aiProfile}
                          onChange={(e) => setAiProfile(e.target.value)}
                          className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                        >
                          <option value="standard">Standard / Équilibré</option>
                          <option value="étudiant">Étudiant (Petit budget / Transit)</option>
                          <option value="famille">Foyer & Famille (Logement, Courses, Enfants)</option>
                        </select>
                      </div>
                    </div>

                    {/* AI Generate Action Trigger */}
                    {!aiPlannedBudget && (
                      <div className="flex gap-2 pt-2">
                        <Button 
                          onClick={handleGenerateAIPlan} 
                          disabled={loadingAIPlan}
                          className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold gap-2"
                        >
                          <Sparkles className="h-4 w-4 animate-spin" />
                          {loadingAIPlan ? "Génération par l'IA..." : "Générer la répartition par l'IA ✨"}
                        </Button>
                        <Button onClick={() => setShowAddBudget(false)} variant="secondary" disabled={loadingAIPlan}>
                          Annuler
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* AI Generated Result Preview Dashboard */}
                  {aiPlannedBudget && (
                    <div className="mt-8 p-6 bg-gradient-to-r from-emerald-50/50 to-teal-50/50 border border-emerald-200 rounded-2xl space-y-6">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <h4 className="text-xl font-bold text-emerald-950">Plan Budgétaire Généré : {aiPlannedBudget.budgetName}</h4>
                          <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
                            <CheckCircle2 className="h-3 w-3" /> Taux d'épargne garanti : {aiPlannedBudget.savingsRate}%
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">Économies sanctuarisées</p>
                          <p className="text-xl font-extrabold text-emerald-700">{aiPlannedBudget.savingsAmount} XOF</p>
                        </div>
                      </div>

                      {/* Global coach comment */}
                      <div className="p-4 bg-white/70 border border-emerald-100 rounded-xl text-sm italic text-[#111827] leading-relaxed">
                        "{aiPlannedBudget.globalComment}"
                      </div>

                      {/* Budget distribution list */}
                      <div>
                        <p className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                          <Lightbulb className="h-4 w-4 text-emerald-600" />
                          Dépenses pré-catégorisées proposées
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {aiPlannedBudget.expenses.map((exp: any, i: number) => (
                            <div key={i} className="bg-white p-4 rounded-xl border border-gray-100 flex flex-col justify-between shadow-sm">
                              <div className="flex justify-between items-start">
                                <div>
                                  <h5 className="font-bold text-[#111827] text-sm">{exp.title}</h5>
                                  <span className={`text-[10px] uppercase font-extrabold px-1.5 py-0.2 rounded-md ${exp.priority === 'essentielle' ? 'bg-red-100 text-red-800' : exp.priority === 'secondaire' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}>
                                    {exp.priority}
                                  </span>
                                </div>
                                <p className="font-bold text-[#111827] text-base">{exp.amount} XOF</p>
                              </div>
                              <p className="text-xs text-gray-500 italic mt-3 border-t border-gray-50 pt-2">{exp.comment}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col sm:flex-row gap-3 justify-end pt-4 border-t border-emerald-100">
                        <Button 
                          variant="secondary" 
                          onClick={() => setAiPlannedBudget(null)}
                          disabled={loadingBudget}
                        >
                          Recommencer / Modifier
                        </Button>
                        <Button 
                          onClick={handleSaveAIPlannedBudget}
                          disabled={loadingBudget}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2"
                        >
                          <Check className="h-4 w-4" />
                          {loadingBudget ? "Création en cours..." : "Enregistrer ce budget sur FlowBudget 💾"}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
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
                 Commencez par créer votre premier budget manuellement ou utilisez notre créateur intelligent par IA.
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
              const percentUsed = Math.min(100, budget.amount > 0 ? (totalExp / budget.amount) * 100 : 0);
              const savingsPercent = budget.amount > 0 ? (rem / budget.amount) * 100 : 0;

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
                      
                      <div className="text-right flex flex-col items-end gap-2">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          {savingsPercent.toFixed(0)}% épargne
                        </span>
                        <button
                          onClick={(e) => handleDeleteBudget(budget.id, e)}
                          className="text-gray-400 hover:text-red-500 transition-colors p-1"
                          title="Supprimer ce budget"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    
                    <h3 className="text-xl font-bold text-[#111827] mb-1">{budget.name}</h3>
                    <p className="text-2xl font-bold text-[#16A34A] mb-6">{budget.amount} XOF</p>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-[#6B7280]">Consommé ({budget.expenses.length} dép.)</span>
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
