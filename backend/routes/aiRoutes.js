const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Smart term-aware fallback dictionary so Decode NEVER gives a generic mismatched answer
function getSmartJargonFallback(query = '', lessonTitle = '') {
  const q = query.toLowerCase().trim();

  if (q.includes('sweep')) {
    return {
      headline: '🏦 Auto-Sweep FD (Sweep-in Facility) Decoded',
      explanation:
        'An Auto-Sweep facility automatically transfers surplus money in your Savings Account above a threshold (e.g., ₹25,000) into a Fixed Deposit earning ~6.5%–7% p.a. Whenever you swipe your Debit Card or use UPI, the required amount breaks instantly in milliseconds without any penalty!',
      actionableRule:
        'Golden Rule: Activate Auto-Sweep on your emergency savings account to earn FD returns with 100% UPI liquidity.',
    };
  }

  if (q.includes('utilization') || q.includes('cur')) {
    return {
      headline: '📊 Credit Utilization Ratio (CUR) Decoded',
      explanation:
        'CUR is the percentage of your total credit card limit you use in a billing cycle (Spend ÷ Total Limit × 100). If your limit is ₹1,00,000 and your statement bill is ₹60,000, your CUR is 60%—which signals high credit dependency to CIBIL and drops your credit score.',
      actionableRule:
        'Golden Rule: Always keep your monthly credit card statement below 30% of your total credit limit.',
    };
  }

  if (q.includes('expense ratio') || q.includes('direct')) {
    return {
      headline: '📉 Mutual Fund Expense Ratio Decoded',
      explanation:
        'The Expense Ratio is the annual fee (0.1% to 2%) deducted daily from your Mutual Fund NAV to pay for fund management and distributor commissions. "Regular Plans" charge ~1% extra every year to pay middleman broker commissions, whereas "Direct Plans" have zero commission.',
      actionableRule:
        'Golden Rule: Always invest in "Direct - Growth" mutual fund plans to save lakhs in compounded commissions over 15+ years.',
    };
  }

  if (q.includes('minimum due') || q.includes('minimum amount')) {
    return {
      headline: '⚠️ The "5% Minimum Due" Credit Trap',
      explanation:
        'Paying only the 5% Minimum Amount Due on your credit card bill only prevents the late payment fee—it does NOT stop interest! You immediately lose your 45-day interest-free grace period, and the bank charges ~3.5% per month (42% per year) on the remaining 95% balance plus every new swipe.',
      actionableRule:
        'Golden Rule: Always pay 100% of the "Total Amount Due" before the due date—never revolve a balance.',
    };
  }

  if (q.includes('cash advance') || q.includes('atm')) {
    return {
      headline: '🏧 Credit Card ATM Cash Advance Penalty',
      explanation:
        'Withdrawing cash from an ATM using a Credit Card triggers an immediate 2.5%–3% cash advance fee (min ₹500) PLUS 36%–42% annualized interest starting from the exact second the cash leaves the machine—with zero interest-free grace period.',
      actionableRule:
        'Golden Rule: Never use a Credit Card at an ATM; always use a Debit Card or UPI for cash needs.',
    };
  }

  if (q.includes('no-cost emi') || q.includes('no cost emi') || q.includes('emi')) {
    return {
      headline: '🔍 "No-Cost EMI" Hidden GST & Fee Breakdown',
      explanation:
        'Under RBI rules, banks cannot offer true 0% interest loans. In a No-Cost EMI, the merchant gives an upfront discount equal to the interest, BUT you still pay a one-time Processing Fee (₹199–₹299) PLUS 18% GST on the interest component of every single monthly EMI!',
      actionableRule:
        'Golden Rule: Check the total processing fee + 18% GST on interest before clicking "No-Cost EMI".',
    };
  }

  if (q.includes('nav') || q.includes('sip') || q.includes('rupee cost')) {
    return {
      headline: '📈 SIP & Net Asset Value (NAV) Decoded',
      explanation:
        'NAV is the per-unit price of a Mutual Fund. When you invest a fixed amount monthly via SIP, your money automatically buys fewer units when the market is expensive (high NAV) and MORE units when the market crashes (low NAV)—lowering your average cost per unit.',
      actionableRule:
        'Golden Rule: Never pause your SIP during a market dip; low NAV months are when you accumulate the most units cheaply.',
    };
  }

  if (q.includes('cibil') || q.includes('credit score')) {
    return {
      headline: '🛡️ CIBIL Credit Score (300–900) Decoded',
      explanation:
        'Your CIBIL score is a 3-digit reputation score (300 to 900) calculated from your loan and credit card repayment history. A score of 750+ unlocks the lowest interest rates on education, car, and home loans, while a single missed payment can drop it by 50–80 points.',
      actionableRule:
        'Golden Rule: Pay 100% of credit bills on time and avoid applying for multiple loans/cards in a short period.',
    };
  }

  if (q.includes('repo') || q.includes('inflation')) {
    return {
      headline: '🏛️ Inflation & RBI Repo Rate Impact',
      explanation:
        'Inflation is the annual rise in prices (~5–6% in India) that erodes purchasing power. When inflation spikes, the RBI raises the Repo Rate, making both bank Fixed Deposit yields and home/car loan EMI interest rates go up.',
      actionableRule:
        'Golden Rule: Ensure your long-term portfolio earns a return higher than the 6% inflation rate so your real wealth grows.',
    };
  }

  // Dynamic fallback incorporating whatever custom term the user typed
  const termName = query.trim() || lessonTitle || 'Financial Term';
  return {
    headline: `🔍 Decoded: "${termName}"`,
    explanation: `In personal finance, "${termName}" directly impacts your net cashflow, compounding returns, or borrowing cost. Banks and financial products often highlight headline benefits while burying processing fees, 18% GST, lock-in periods, or inflation erosion in the fine print.`,
    actionableRule: `Golden Rule for ${termName}: Always calculate the post-tax, post-fee, and post-inflation net return before committing your money.`,
  };
}

// Helper to call Gemini REST API natively and safely parse JSON
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();

async function callGeminiJSON(prompt, fallbackData) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    console.log('ℹ️ GEMINI_API_KEY not found in backend/.env — using smart local engine.');
    return fallbackData;
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey.trim()}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      console.warn(
        `⚠️ Gemini API HTTP ${response.status} — using fallback:`,
        data?.error?.message || JSON.stringify(data)
      );
      return fallbackData;
    }

    let rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      console.log('⚠️ Gemini empty response:', JSON.stringify(data));
      return fallbackData;
    }

    // Strip markdown code fences if Gemini includes them
    rawText = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    return JSON.parse(rawText);
  } catch (err) {
    console.error('Gemini API Fallback triggered:', err.message);
    return fallbackData;
  }
}

// 1. AI Lesson Simplifier & Fine-Print / Jargon Decoder
router.post('/lesson-helper', authMiddleware, async (req, res) => {
  try {
    const { title, content, mode, customQuery } = req.body;

    const fallback =
      mode === 'jargon'
        ? getSmartJargonFallback(customQuery, title)
        : {
            headline: `🇮🇳 Real-Life ₹100 & UPI Analogy: ${title}`,
            explanation: `Imagine you receive ₹10,000 pocket money via UPI on the 1st of the month. Applying "${title}" means automatically moving ₹2,000 into a safe savings/SIP bucket on Day 1 BEFORE spending on Zomato or movies—so your money works for you instead of vanishing into micro-spends.`,
            actionableRule:
              'Formula to follow: Income - Planned Savings = Allowable Spending (Pay Yourself First).',
          };

    const prompt =
      mode === 'jargon'
        ? `You are an Indian Financial Consumer Protection AI. Decode this exact banking/financial term or question for a beginner: "${customQuery || title}". Lesson Context: ${content}.
Return ONLY valid JSON:
{
  "headline": "Short punchy title with emoji specifically naming ${customQuery || title}",
  "explanation": "Clear explanation of ${customQuery || title} exposing how it works in India, any hidden fees, GST, CIBIL impact, or compounding effects (3-4 sentences).",
  "actionableRule": "1 golden rule for the user regarding ${customQuery || title}."
}`
        : `You are a relatable Indian Finance Mentor. Explain this module ("${title}": ${content}) using a super relatable college student / first-salary Indian example (using ₹, UPI, Swiggy/Zomato, SIP, CIBIL, or FD).
Return ONLY valid JSON:
{
  "headline": "Short punchy title with emoji",
  "explanation": "Relatable story/analogy in 3-4 sentences with exact ₹ numbers.",
  "actionableRule": "1 actionable takeaway they can apply today."
}`;

    const aiData = await callGeminiJSON(prompt, fallback);
    res.json({ success: true, data: aiData });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// 2. AI Real-Life Financial Sandbox Simulator
router.post('/simulator/next', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const scenarios = [
      {
        scenarioTitle: '💻 Laptop Crashed Before Placements!',
        situation:
          'Your laptop motherboard died 3 weeks before campus placements & coding interviews. A reliable new laptop costs ₹48,000. How do you finance this purchase?',
        options: [
          {
            label: 'Pay ₹48,000 upfront using Debit Card / Emergency Savings',
            tag: 'Cash / Debit',
          },
          {
            label: 'Buy on Credit Card & pay only 5% Minimum Due (₹2,400/mo)',
            tag: 'Credit Revolver Trap',
          },
          {
            label: 'Take a 6-month Credit Card EMI (₹8,300/mo) & keep ₹40,000 earning in FD',
            tag: 'Structured EMI',
          },
        ],
      },
      {
        scenarioTitle: '🎉 First Internship Stipend: ₹25,000 Credited!',
        situation:
          'You just received your first ₹25,000 internship stipend! Your friends are planning a ₹15,000 weekend trip, and you also wanted to start building wealth. What is your move?',
        options: [
          {
            label: 'Follow 50/30/20: ₹5,000 into Nifty 50 SIP, ₹7,500 budget trip, ₹12,500 essentials',
            tag: 'Balanced 50/30/20',
          },
          {
            label: 'Spend ₹18,000 on the trip + shopping using Buy-Now-Pay-Later (BNPL)',
            tag: 'BNPL Impulse',
          },
          {
            label: 'Lock 100% (₹25,000) in a 5-year lock-in instrument with ₹0 liquid cash left',
            tag: 'Illiquid Lock-in',
          },
        ],
      },
      {
        scenarioTitle: '📉 Market Drops 12% After RBI Rate News!',
        situation:
          'You have ₹20,000 invested in an Index Mutual Fund SIP. Headlines say the market fell 12% this month due to global inflation fears. What do you do?',
        options: [
          {
            label: 'Panic sell everything at a loss and move to cash',
            tag: 'Panic Sell',
          },
          {
            label: 'Continue your monthly SIP to buy more units at a discounted NAV (Rupee Cost Averaging)',
            tag: 'Stay Disciplined',
          },
          {
            label: 'Take a personal loan at 16% interest to gamble on F&O options',
            tag: 'High-Risk Leverage',
          },
        ],
      },
    ];

    const randomFallback = scenarios[Math.floor(Math.random() * scenarios.length)];

    const prompt = `Generate a realistic, engaging financial dilemma for a young adult in India (Current Virtual Savings: ₹${user?.virtualBalance || 50000}, CIBIL Score: ${user?.virtualCreditScore || 750}).
Topics can include Credit Card Minimum Due vs Full Payment, Emergency Funds, UPI overspending, BNPL traps, SIP compounding, or Health Insurance.
Return ONLY valid JSON:
{
  "scenarioTitle": "Emoji + Dramatic Title",
  "situation": "2-3 sentences describing the exact ₹ numbers and dilemma.",
  "options": [
    { "label": "Smart financial action with numbers", "tag": "Smart Strategy" },
    { "label": "Tempting debt/impulse trap with numbers", "tag": "High Interest Trap" },
    { "label": "Moderate/conservative compromise", "tag": "Balanced Approach" }
  ]
}`;

    const aiData = await callGeminiJSON(prompt, randomFallback);
    res.json({ success: true, scenario: aiData });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Evaluate user's choice in the AI Simulator & update MongoDB stats
router.post('/simulator/evaluate', authMiddleware, async (req, res) => {
  try {
    const { scenarioTitle, situation, chosenOption } = req.body;
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const isRisky =
      /minimum due|bnpl|panic|loan|impulse|revolver|trap/i.test(
        (chosenOption?.label || '') + ' ' + (chosenOption?.tag || '')
      );

    const fallbackOutcome = isRisky
      ? {
          verdict: '⚠️ Costly Financial Trap!',
          sixMonthImpact:
            'Over 6 months, compounding interest (36% p.a.) and late/processing charges drained your cash flow and increased your credit utilization ratio.',
          balanceDelta: -6500,
          creditScoreDelta: -25,
          xpAwarded: 10,
          proTip:
            'Never revolve credit card balances or use BNPL for lifestyle wants. If you cannot pay the full statement balance on the due date, you cannot afford the item yet.',
        }
      : {
          verdict: '🏆 Smart Wealth-Building Decision!',
          sixMonthImpact:
            'Over 6 months, you avoided high-interest debt, protected your liquidity, and allowed compounding and timely payments to boost your credit profile.',
          balanceDelta: 4500,
          creditScoreDelta: 15,
          xpAwarded: 25,
          proTip:
            'Automating savings/SIPs and keeping credit utilization below 30% builds both net worth and a 780+ CIBIL score effortlessly.',
        };

    const prompt = `You are an Indian Financial Simulator Engine.
Scenario: "${scenarioTitle}" - ${situation}
User chose: "${chosenOption?.label}" (${chosenOption?.tag})
Evaluate the 6-month mathematical and credit score consequence of this decision in India.
Return ONLY valid JSON:
{
  "verdict": "Emoji + Short Verdict Title",
  "sixMonthImpact": "2-3 sentences explaining the exact 6-month math (interest paid/saved, CIBIL effect, or compounding gain).",
  "balanceDelta": number between -15000 and 12000,
  "creditScoreDelta": number between -40 and 25,
  "xpAwarded": number between 10 and 30,
  "proTip": "1 golden financial principle illustrated by this choice."
}`;

    const outcome = await callGeminiJSON(prompt, fallbackOutcome);

    const balanceDelta = Number(outcome.balanceDelta) || 0;
    const creditDelta = Number(outcome.creditScoreDelta) || 0;
    const xpAwarded = Number(outcome.xpAwarded) || 15;

    user.virtualBalance = Math.max(0, (user.virtualBalance ?? 50000) + balanceDelta);
    user.virtualCreditScore = Math.min(
      900,
      Math.max(300, (user.virtualCreditScore ?? 750) + creditDelta)
    );
    user.xp += xpAwarded;
    user.level = Math.floor(user.xp / 100) + 1;

    await user.save();

    res.json({
      success: true,
      outcome,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        xp: user.xp,
        level: user.level,
        streak: user.streak,
        virtualBalance: user.virtualBalance,
        virtualCreditScore: user.virtualCreditScore,
      },
    });
  } catch (error) {
    console.error('Simulator evaluate error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;