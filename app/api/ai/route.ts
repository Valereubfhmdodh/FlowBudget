import { NextResponse } from "next/server";

// Type definitions
type Priority = "essentielle" | "secondaire" | "progressive";

interface ExpenseInput {
  id: string;
  title: string;
  amount: number;
  priority: Priority;
}

// System instructions for Gemini in French to ensure perfect formatting and financial advice
const GEMINI_ANALYZE_PROMPT = (budgetAmount: number, expenses: ExpenseInput[]) => `
Tu es un conseiller financier expert spécialisé dans l'optimisation budgétaire personnelle.
Ta mission est d'analyser le budget actuel et les dépenses d'un utilisateur et de lui proposer une répartition hautement efficace qui lui assure **au moins 15% d'économie (épargne) restante**.

Voici les données de l'utilisateur :
- Budget total alloué : ${budgetAmount} XOF
- Dépenses courantes :
${expenses.map(e => `- ID: "${e.id}", Titre: "${e.title}", Montant: ${e.amount} XOF, Priorité: "${e.priority}"`).join("\n")}

Directives d'optimisation :
1. Tu dois ajuster les montants des dépenses pour que la somme totale des dépenses recommandées soit d'au plus 85% du budget total (soit au moins 15% d'épargne).
2. Priorité de réduction :
   - Les dépenses "progressive" (moins urgentes) doivent être réduites en premier (jusqu'à 70% ou 100% de réduction).
   - Les dépenses "secondaire" (importantes mais non vitales) en deuxième (jusqu'à 50% de réduction).
   - Les dépenses "essentielle" (urgentes/vitales) doivent être préservées au maximum. Ne les réduis que si c'est absolument inévitable pour atteindre les 15% d'épargne, et de maximum 10% (ex: optimisation d'énergie, de loyer).
3. Si le total des dépenses essentielles dépasse déjà 85% du budget, réduis les autres au maximum, et explique clairement dans "globalComment" que les dépenses de survie/fixes sont trop élevées par rapport aux revenus.
4. Reste extrêmement réaliste dans les montants.
5. Tu dois impérativement répondre **uniquement** avec un objet JSON valide, sans balise de code Markdown ni texte autour.

Format de réponse JSON attendu :
{
  "savingsRateBefore": <nombre, pourcentage d'épargne actuel (budget - totalDepensesCourantes)/budget * 100>,
  "savingsRateAfter": <nombre, nouveau pourcentage d'épargne obtenu (au moins 15%)>,
  "totalExpensesBefore": <nombre, total des dépenses avant>,
  "totalExpensesAfter": <nombre, total des dépenses après optimisation>,
  "savingsAmountBefore": <nombre, montant épargné avant>,
  "savingsAmountAfter": <nombre, montant épargné après>,
  "recommendations": [
    {
      "expenseId": "<id de la dépense d'origine>",
      "title": "<titre>",
      "originalAmount": <montant initial>,
      "recommendedAmount": <montant recommandé après réduction/ajustement>,
      "status": "reduced" | "maintained" | "removed",
      "comment": "<commentaire d'explication court et encourageant en français pour cette dépense spécifique>"
    }
  ],
  "globalComment": "<analyse globale en français avec des conseils pratiques et un ton bienveillant et professionnel>"
}
`;

const GEMINI_PLAN_PROMPT = (budgetAmount: number, budgetName: string, profile: string) => `
Tu es un planificateur budgétaire intelligent par IA.
L'utilisateur souhaite créer un nouveau budget nommé "${budgetName}" pour un montant total de ${budgetAmount} XOF.
Son profil/besoin est : "${profile || 'Standard / Équilibré'}".

Ta mission est de concevoir un plan de dépenses complet et optimisé de A à Z :
1. Réserve automatiquement **au moins 15%** (voire 20% si possible) du budget total pour l'Épargne/Économies.
2. Répartis le reste (maximum 85%) dans des catégories de dépenses réalistes adaptées à la vie quotidienne d'un utilisateur en Afrique de l'Ouest (XOF).
3. Utilise des catégories claires (ex: "Alimentation", "Logement & Factures", "Transport", "Loisirs & Sorties", "Santé & Hygiène", "Imprévus").
4. Pour chaque dépense proposée, définis :
   - Un titre clair.
   - Un montant en XOF.
   - Un niveau de priorité ("essentielle", "secondaire" ou "progressive").
   - Un petit commentaire justifiant cette enveloppe.
5. Répond **uniquement** en JSON valide, sans balises Markdown ni texte additionnel.

Format JSON attendu :
{
  "budgetName": "${budgetName}",
  "budgetAmount": ${budgetAmount},
  "savingsRate": <pourcentage d'épargne réservé, minimum 15>,
  "savingsAmount": <montant d'épargne en XOF>,
  "expenses": [
    {
      "title": "<nom de la catégorie de dépense>",
      "amount": <montant suggéré en XOF>,
      "priority": "essentielle" | "secondaire" | "progressive",
      "comment": "<explication de cette enveloppe budgétaire en français>"
    }
  ],
  "globalComment": "<explication globale du plan budgétaire en français, mettant en valeur les 15%+ d'épargne sécurisés>"
}
`;

// Helper: Smart Local Optimization Algorithm for fallback mode
function localOptimizeBudget(budgetAmount: number, expenses: ExpenseInput[]) {
  const totalExpensesBefore = expenses.reduce((sum, e) => sum + e.amount, 0);
  const savingsBefore = budgetAmount - totalExpensesBefore;
  const savingsRateBefore = Math.round((savingsBefore / budgetAmount) * 100);

  const targetSavingsRate = 15;
  const targetExpensesMax = budgetAmount * 0.85;

  let totalExpensesAfter = totalExpensesBefore;
  const recommendations = expenses.map(e => ({
    expenseId: e.id,
    title: e.title,
    originalAmount: e.amount,
    recommendedAmount: e.amount,
    status: "maintained" as "reduced" | "maintained" | "removed",
    comment: "Montant conservé pour maintenir vos habitudes de base.",
    priority: e.priority
  }));

  // If we need to reduce expenses to hit 15% savings
  if (totalExpensesBefore > targetExpensesMax) {
    let excess = totalExpensesBefore - targetExpensesMax;

    // 1. Reduce progressive expenses (up to 80% reduction)
    for (const rec of recommendations) {
      if (rec.priority === "progressive" && excess > 0) {
        const maxReduction = Math.floor(rec.originalAmount * 0.8);
        const reduction = Math.min(excess, maxReduction);
        rec.recommendedAmount = rec.originalAmount - reduction;
        rec.status = rec.recommendedAmount === 0 ? "removed" : "reduced";
        rec.comment = `Réduit de ${Math.round((reduction / rec.originalAmount) * 100)}% car c'est une dépense non prioritaire.`;
        excess -= reduction;
        totalExpensesAfter -= reduction;
      }
    }

    // 2. Reduce secondary expenses (up to 50% reduction)
    if (excess > 0) {
      for (const rec of recommendations) {
        if (rec.priority === "secondaire" && excess > 0) {
          const maxReduction = Math.floor(rec.originalAmount * 0.5);
          const reduction = Math.min(excess, maxReduction);
          rec.recommendedAmount = rec.originalAmount - reduction;
          rec.status = "reduced";
          rec.comment = `Optimisé de ${Math.round((reduction / rec.originalAmount) * 100)}% pour sécuriser l'objectif d'épargne.`;
          excess -= reduction;
          totalExpensesAfter -= reduction;
        }
      }
    }

    // 3. Reduce essential expenses (up to 15% reduction maximum)
    if (excess > 0) {
      for (const rec of recommendations) {
        if (rec.priority === "essentielle" && excess > 0) {
          const maxReduction = Math.floor(rec.originalAmount * 0.15);
          const reduction = Math.min(excess, maxReduction);
          rec.recommendedAmount = rec.originalAmount - reduction;
          rec.status = "reduced";
          rec.comment = `Ajustement minimal de ${Math.round((reduction / rec.originalAmount) * 100)}% sur l'essentiel (recherche d'alternatives moins chères).`;
          excess -= reduction;
          totalExpensesAfter -= reduction;
        }
      }
    }
  } else {
    // If savings are already >= 15%
    for (const rec of recommendations) {
      if (rec.priority === "progressive") {
        rec.comment = "Dépense sous contrôle. Recommandée pour de petites réductions si vous souhaitez épargner encore plus !";
      } else if (rec.priority === "secondaire") {
        rec.comment = "Dépense très bien gérée pour cette catégorie.";
      } else {
        rec.comment = "Dépense essentielle parfaitement budgétisée.";
      }
    }
  }

  const savingsAfter = budgetAmount - totalExpensesAfter;
  const savingsRateAfter = Math.round((savingsAfter / budgetAmount) * 100);

  let globalComment = "";
  if (savingsRateAfter >= 15) {
    if (savingsRateBefore < 15) {
      globalComment = `Optimisation réussie ! En ajustant principalement les charges secondaires et progressives, nous avons fait passer votre taux d'épargne de ${savingsRateBefore}% à ${savingsRateAfter}%. Cela vous permet de mettre de côté ${savingsAfter} XOF de manière totalement sécurisée pour vos projets d'avenir !`;
    } else {
      globalComment = `Félicitations ! Votre budget actuel était déjà excellent avec ${savingsRateBefore}% d'épargne. L'analyse confirme la viabilité de votre gestion financière avec ${savingsAfter} XOF d'économies générées.`;
    }
  } else {
    globalComment = `Attention : Vos dépenses fixes et essentielles sont extrêmement élevées (${Math.round((expenses.filter(e => e.priority === "essentielle").reduce((s, e) => s + e.amount, 0) / budgetAmount) * 100)}% du budget total). Même après optimisation des loisirs, votre taux d'épargne n'atteint que ${savingsRateAfter}%. Nous vous suggérons de renégocier vos contrats fixes ou de chercher des sources de revenus complémentaires.`;
  }

  return {
    savingsRateBefore: Math.max(0, savingsRateBefore),
    savingsRateAfter: Math.max(0, savingsRateAfter),
    totalExpensesBefore,
    totalExpensesAfter,
    savingsAmountBefore: Math.max(0, savingsBefore),
    savingsAmountAfter: Math.max(0, savingsAfter),
    recommendations: recommendations.map(({ priority, ...rest }) => rest),
    globalComment,
    isLocalFallback: true
  };
}

// Helper: Smart Local Budget Planner
function localPlanBudget(budgetAmount: number, budgetName: string, profile: string) {
  const savingsRate = 18; // 18% savings (more than 15%)
  const savingsAmount = Math.round(budgetAmount * (savingsRate / 100));
  const availableAmount = budgetAmount - savingsAmount;

  // Let's create realistic standard distributions based on typical profiles
  let expenses: Array<{ title: string; amount: number; priority: Priority; comment: string }> = [];

  if (profile.toLowerCase().includes("étudiant") || profile.toLowerCase().includes("etudiant")) {
    expenses = [
      {
        title: "Logement étudiant & Coloc",
        amount: Math.round(availableAmount * 0.40),
        priority: "essentielle",
        comment: "Loyer et charges indispensables pour vos études."
      },
      {
        title: "Alimentation (Courses)",
        amount: Math.round(availableAmount * 0.30),
        priority: "essentielle",
        comment: "Budget repas pour cuisiner sainement et éviter la restauration rapide."
      },
      {
        title: "Transports & Carte bus",
        amount: Math.round(availableAmount * 0.12),
        priority: "essentielle",
        comment: "Déplacements domicile-campus obligatoires."
      },
      {
        title: "Fournitures & Livres",
        amount: Math.round(availableAmount * 0.08),
        priority: "secondaire",
        comment: "Livres, papeterie et outils de travail essentiels."
      },
      {
        title: "Loisirs & Sorties étudiantes",
        amount: Math.round(availableAmount * 0.10),
        priority: "progressive",
        comment: "Divertissement modéré pour garder un équilibre social."
      }
    ];
  } else if (profile.toLowerCase().includes("famille")) {
    expenses = [
      {
        title: "Loyer / Crédit & Factures",
        amount: Math.round(availableAmount * 0.45),
        priority: "essentielle",
        comment: "Logement familial, électricité, eau et internet."
      },
      {
        title: "Courses Familiales & Marché",
        amount: Math.round(availableAmount * 0.28),
        priority: "essentielle",
        comment: "Alimentation équilibrée pour tout le foyer."
      },
      {
        title: "Santé, Hygiène & Soins",
        amount: Math.round(availableAmount * 0.12),
        priority: "essentielle",
        comment: "Assurance, pharmacie et produits d'entretien."
      },
      {
        title: "Éducation & Activités enfants",
        amount: Math.round(availableAmount * 0.10),
        priority: "secondaire",
        comment: "Frais scolaires, fournitures et petits loisirs familiaux."
      },
      {
        title: "Imprévus & Divers",
        amount: Math.round(availableAmount * 0.05),
        priority: "progressive",
        comment: "Petite caisse de secours familiale pour réparations mineures."
      }
    ];
  } else {
    // Default balanced standard profile
    expenses = [
      {
        title: "Logement, Électricité & Eau",
        amount: Math.round(availableAmount * 0.40),
        priority: "essentielle",
        comment: "Garantit votre foyer et l'accès aux factures indispensables."
      },
      {
        title: "Alimentation & Courses",
        amount: Math.round(availableAmount * 0.25),
        priority: "essentielle",
        comment: "Alimentation mensuelle équilibrée achetée au marché et supermarché."
      },
      {
        title: "Transport & Carburant",
        amount: Math.round(availableAmount * 0.15),
        priority: "essentielle",
        comment: "Frais de carburant ou transports en commun pour vos trajets travail."
      },
      {
        title: "Loisirs, Cafés & Cadeaux",
        amount: Math.round(availableAmount * 0.12),
        priority: "secondaire",
        comment: "Activités de loisir pour préserver votre bien-être et vos relations sociales."
      },
      {
        title: "Abonnements & Shopping",
        amount: Math.round(availableAmount * 0.08),
        priority: "progressive",
        comment: "Petites dépenses plaisir ajustables en fonction des mois."
      }
    ];
  }

  // Adjust total to match availableAmount exactly
  const calculatedSum = expenses.reduce((sum, e) => sum + e.amount, 0);
  if (calculatedSum !== availableAmount) {
    const diff = availableAmount - calculatedSum;
    expenses[0].amount += diff; // Adjust first item slightly
  }

  return {
    budgetName,
    budgetAmount,
    savingsRate,
    savingsAmount,
    expenses,
    globalComment: `Planificateur Intelligent : Le budget "${budgetName}" a été structuré avec succès. Un taux d'épargne de ${savingsRate}% (${savingsAmount} XOF) a été immédiatement sanctuarisé. Le reste (${availableAmount} XOF) est alloué avec soin selon votre profil pour allier confort de vie et rigueur financière.`,
    isLocalFallback: true
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    const apiKey = process.env.GEMINI_API_KEY;

    if (action === "analyze") {
      const { budgetAmount, expenses } = body;
      if (!budgetAmount || !expenses) {
        return NextResponse.json({ error: "Paramètres manquants : budgetAmount et expenses sont requis." }, { status: 400 });
      }

      // If API Key is configured, use Gemini API
      if (apiKey) {
        try {
          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ parts: [{ text: GEMINI_ANALYZE_PROMPT(Number(budgetAmount), expenses) }] }],
                generationConfig: { responseMimeType: "application/json" }
              })
            }
          );

          if (response.ok) {
            const data = await response.json();
            const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (textResponse) {
              const parsed = JSON.parse(textResponse);
              return NextResponse.json({ ...parsed, isLocalFallback: false });
            }
          }
          console.warn("L'appel API Gemini a échoué. Utilisation du planificateur local.");
        } catch (apiError) {
          console.error("Erreur lors de l'appel Gemini:", apiError);
        }
      }

      // Local optimization fallback
      const result = localOptimizeBudget(Number(budgetAmount), expenses);
      return NextResponse.json(result);

    } else if (action === "plan") {
      const { budgetAmount, budgetName, profile } = body;
      if (!budgetAmount || !budgetName) {
        return NextResponse.json({ error: "Paramètres manquants : budgetAmount et budgetName sont requis." }, { status: 400 });
      }

      // If API Key is configured, use Gemini API
      if (apiKey) {
        try {
          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ parts: [{ text: GEMINI_PLAN_PROMPT(Number(budgetAmount), budgetName, profile) }] }],
                generationConfig: { responseMimeType: "application/json" }
              })
            }
          );

          if (response.ok) {
            const data = await response.json();
            const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (textResponse) {
              const parsed = JSON.parse(textResponse);
              return NextResponse.json({ ...parsed, isLocalFallback: false });
            }
          }
          console.warn("L'appel API Gemini a échoué. Utilisation du planificateur local.");
        } catch (apiError) {
          console.error("Erreur lors de l'appel Gemini:", apiError);
        }
      }

      // Local planner fallback
      const result = localPlanBudget(Number(budgetAmount), budgetName, profile);
      return NextResponse.json(result);

    } else {
      return NextResponse.json({ error: "Action inconnue ou non supportée." }, { status: 400 });
    }

  } catch (error: any) {
    console.error("Erreur générale API Route:", error);
    return NextResponse.json({ error: "Une erreur interne est survenue." }, { status: 500 });
  }
}
