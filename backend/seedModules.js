const Lesson = require('./models/Lesson');
const Quiz = require('./models/Quiz');

const CURRICULUM = [
  {
    title: 'Budgeting & Cashflow Mastery',
    description: 'Learn how to plan income, control UPI impulse spending, and apply the 50/30/20 rule.',
    icon: '💰',
    category: 'Budgeting',
    order: 1,
    content: 'Budgeting is the foundation of personal finance. Master cashflow through 3 progressive modules below.',
    modules: [
      {
        moduleNumber: 1,
        levelTag: 'Beginner',
        title: 'Module 1: Income vs. Fixed & Variable Expenses',
        content:
          'A budget is simply a plan for every rupee you earn before the month begins.\n\n1. Fixed Expenses: Costs that stay the same every month (Hostel/PG rent, college fees, mobile recharge).\n2. Variable Expenses: Costs that change based on habits (Swiggy/Zomato orders, movies, shopping).\n\nGolden Rule: Track every UPI transaction for 30 days so invisible micro-spending does not drain your bank account.',
        questions: [
          {
            question: 'Which of the following is a Fixed Expense for a student or young professional?',
            options: [
              'Monthly PG / Hostel Rent',
              'Weekend movie tickets at PVR',
              'Late-night food delivery orders',
              'Impulse festival shopping',
            ],
            correctAnswer: 0,
            explanation: 'Rent is a predictable, fixed recurring obligation every month, whereas movies and food orders vary.',
          },
          {
            question: 'Why do small daily UPI payments (like ₹40–₹100) often hurt beginners budgets?',
            options: [
              'UPI charges a 10% tax on every payment',
              'Frequent micro-spends feel painless in the moment but silently add up to thousands per month',
              'Banks block accounts that use UPI daily',
              'Small payments reduce your salary',
            ],
            correctAnswer: 1,
            explanation: 'Because digital payments lack the physical pain of handing over cash, ₹100/day easily becomes ₹3,000/month without noticing.',
          },
          {
            question: 'If your monthly pocket money/income is ₹20,000 and your total expenses are ₹16,500, what is your net monthly surplus?',
            options: ['₹2,500', '₹3,500', '₹4,500', '₹16,500'],
            correctAnswer: 1,
            explanation: 'Surplus = Income (₹20,000) - Expenses (₹16,500) = ₹3,500 available for savings or investing.',
          },
        ],
      },
      {
        moduleNumber: 2,
        levelTag: 'Intermediate',
        title: 'Module 2: The 50/30/20 Allocation Framework',
        content:
          'Once you know your cashflow, structure it using the 50/30/20 Rule:\n\n• 50% Needs: Rent, groceries, utilities, transport, basic bills.\n• 30% Wants: Dining out, subscriptions, hobbies, travel.\n• 20% Savings & Investments: Emergency fund and SIPs.\n\nKey Upgrade: Instead of saving whatever is left at the end of the month, move your 20% savings on Day 1 ("Pay Yourself First").',
        questions: [
          {
            question: 'On a ₹40,000 monthly salary, how much should go toward Savings/Investments under the 50/30/20 rule?',
            options: ['₹4,000 (10%)', '₹8,000 (20%)', '₹12,000 (30%)', '₹20,000 (50%)'],
            correctAnswer: 1,
            explanation: '20% of ₹40,000 = ₹8,000 dedicated to future goals and investments right when salary arrives.',
          },
          {
            question: 'What does the "Pay Yourself First" method mean?',
            options: [
              'Buying luxury items on the 1st of the month',
              'Automating your savings/SIP transfer on Day 1 before spending on wants',
              'Saving only if money happens to remain on the 30th',
              'Borrowing money from friends first',
            ],
            correctAnswer: 1,
            explanation: 'Paying yourself first treats savings like a mandatory bill on Day 1 so lifestyle inflation never eats your future wealth.',
          },
          {
            question: 'Under the 50/30/20 rule, where does an OTT subscription or weekend cafe visit belong?',
            options: ['50% Needs bucket', '30% Wants bucket', '20% Savings bucket', 'Tax exemption bucket'],
            correctAnswer: 1,
            explanation: 'Entertainment and dining out are non-essential lifestyle choices, placing them in the 30% Wants category.',
          },
        ],
      },
      {
        moduleNumber: 3,
        levelTag: 'Advanced',
        title: 'Module 3: Zero-Based Budgeting & Sinking Funds',
        content:
          'Intermediate budgeters still get derailed by irregular annual costs (like festival gifts, laptop repairs, or insurance premiums).\n\n• Sinking Fund: Saving a small amount monthly for a known future expense (e.g., saving ₹2,000/month for 6 months to buy a ₹12,000 phone in cash instead of taking an EMI).\n• Zero-Based Budgeting: Every single rupee of income is assigned a specific job (Needs, Wants, Sinking Fund, or SIP) until Income minus Allocations = ₹0.',
        questions: [
          {
            question: 'What is a "Sinking Fund" in personal finance?',
            options: [
              'A mutual fund that is losing money in the stock market',
              'Money set aside monthly in advance for a planned upcoming big expense',
              'A high-interest personal loan',
              'Money lost to inflation',
            ],
            correctAnswer: 1,
            explanation: 'A sinking fund lets you save gradually for planned future purchases so you never have to touch your emergency fund or take debt.',
          },
          {
            question: 'In Zero-Based Budgeting, what does "Income - Outflow = ₹0" mean?',
            options: [
              'You must spend all your money on shopping until your bank balance is zero',
              'Every rupee of income is intentionally assigned to expenses, sinking funds, or investments with zero unallocated cash left idle',
              'You have zero income for the month',
              'You pay zero tax',
            ],
            correctAnswer: 1,
            explanation: 'Zero-based budgeting gives every rupee a clear purpose (including savings and investing) so unallocated money is not wasted impulsively.',
          },
          {
            question: 'You need ₹18,000 for annual course fees due in 6 months. How does a Sinking Fund solve this?',
            options: [
              'Take a credit card cash advance in Month 6',
              'Set aside ₹3,000 per month for 6 months in a separate liquid account',
              'Skip paying the fee',
              'Put ₹18,000 into high-risk crypto the week before',
            ],
            correctAnswer: 1,
            explanation: 'Breaking ₹18,000 into six ₹3,000 monthly contributions makes a large expense stress-free and interest-free.',
          },
        ],
      },
    ],
  },
  {
    title: 'Credit Cards, Debit Cards & CIBIL Score',
    description: 'Understand Debit vs. Credit, the Minimum Due trap, Credit Utilization, and building a 780+ CIBIL score.',
    icon: '💳',
    category: 'Credit & Debit',
    order: 2,
    content: 'Learn the exact mechanics of Debit vs. Credit cards and how to avoid 36–42% interest traps.',
    modules: [
      {
        moduleNumber: 1,
        levelTag: 'Beginner',
        title: 'Module 1: Debit Card vs. Credit Card Mechanics',
        content:
          '• Debit Card: Spends your OWN money directly from your Savings Bank Account. Zero interest, zero debt risk, but it does NOT build your CIBIL credit score.\n\n• Credit Card: Spends the BANK’S money for up to ~45 days (interest-free grace period). If you pay 100% of the Total Bill by the Due Date, you pay ₹0 interest and build a strong CIBIL score!',
        questions: [
          {
            question: 'What is the core difference between a Debit Card and a Credit Card?',
            options: [
              'Debit cards deduct money instantly from your own bank account; Credit cards borrow money from the bank to be repaid later',
              'Debit cards charge 40% interest; Credit cards are free money',
              'Debit cards increase your CIBIL score; Credit cards do not',
              'There is no difference between the two',
            ],
            correctAnswer: 0,
            explanation: 'A debit card uses your existing bank balance, while a credit card is a short-term credit line issued by the bank.',
          },
          {
            question: 'Does regular spending on a normal Debit Card improve your CIBIL score?',
            options: [
              'Yes, every UPI/Debit transaction adds 10 CIBIL points',
              'No, CIBIL scores only track credit/loan repayment behavior, not debit card spending',
              'Yes, if you spend over ₹50,000',
              'Only on weekends',
            ],
            correctAnswer: 1,
            explanation: 'Credit bureaus (like CIBIL) only record borrowing and repayment instruments (credit cards and loans), not savings account debit transactions.',
          },
          {
            question: 'How much interest do you pay on a Credit Card purchase if you pay the 100% Total Amount Due before the due date?',
            options: ['18% interest', '36% interest', '₹0 (Zero interest)', '5% processing fee'],
            correctAnswer: 2,
            explanation: 'Paying the full statement balance on time lets you enjoy the 30–45 day interest-free grace period at zero cost.',
          },
        ],
      },
      {
        moduleNumber: 2,
        levelTag: 'Intermediate',
        title: 'Module 2: The "Minimum Due" Trap & 42% APR Math',
        content:
          'When your Credit Card bill of ₹20,000 arrives, the bank highlights "Minimum Amount Due: ₹1,000 (5%)".\n\nTHE TRAP:\n1. Paying ₹1,000 only saves you from the Late Payment Penalty.\n2. You immediately lose your interest-free grace period!\n3. The bank charges 3% to 3.5% PER MONTH (36% to 42% per year!) on the remaining ₹19,000 PLUS interest on every new purchase from Day 1.',
        questions: [
          {
            question: 'Your Credit Card bill is ₹10,000 and the Minimum Due is ₹500. What happens if you pay only ₹500?',
            options: [
              'The bank forgives the remaining ₹9,500',
              'No interest is charged because you paid the minimum due',
              'You avoid the late fee, but heavy interest (~3.5%/month or ~42%/year) is charged on the unpaid ₹9,500',
              'Your credit limit doubles immediately',
            ],
            correctAnswer: 2,
            explanation: 'Minimum Due only prevents a default tag; the unpaid 95% accrues massive compounding interest around 36–42% annually.',
          },
          {
            question: 'What happens to your interest-free grace period for new purchases when you carry an unpaid credit card balance?',
            options: [
              'It increases to 90 days',
              'It is revoked—new purchases start accruing interest from the very day you swipe',
              'Nothing changes',
              'You get double reward points',
            ],
            correctAnswer: 1,
            explanation: 'Once you revolve a balance, the interest-free period disappears and every new rupee spent is charged interest from Day 1.',
          },
          {
            question: 'Why should you NEVER withdraw cash from an ATM using a Credit Card?',
            options: [
              'ATMs do not accept credit cards',
              'Cash advances attract an immediate 2.5%–3% withdrawal fee PLUS ~40% annual interest from the exact second of withdrawal with zero grace period',
              'It gives too many cashback points',
              'It converts your credit card into a debit card',
            ],
            correctAnswer: 1,
            explanation: 'Credit card ATM withdrawals have zero interest-free period and incur both flat cash-advance fees and daily compounding interest.',
          },
        ],
      },
      {
        moduleNumber: 3,
        levelTag: 'Advanced',
        title: 'Module 3: CIBIL Score Engineering & Credit Utilization (CUR)',
        content:
          'In India, your CIBIL Score ranges from 300 to 900 (750+ unlocks the cheapest home/education loan interest rates).\n\nKey Formula — Credit Utilization Ratio (CUR):\nCUR = (Total Credit Card Spend ÷ Total Credit Limit) × 100.\n\nRule: Keep your CUR below 30%! If your card limit is ₹50,000, never let your statement bill cross ₹15,000—otherwise CIBIL views you as "credit hungry" and drops your score.',
        questions: [
          {
            question: 'Your Credit Card limit is ₹1,00,000. To maintain an ideal Credit Utilization Ratio (CUR) under 30%, what is the maximum bill you should allow on your statement?',
            options: ['₹30,000', '₹75,000', '₹95,000', '₹1,00,000'],
            correctAnswer: 0,
            explanation: '30% of ₹1,00,000 is ₹30,000. Keeping utilization under 30% signals low credit risk and boosts your CIBIL score.',
          },
          {
            question: 'What CIBIL score range is generally considered excellent by Indian banks for fast loan approval?',
            options: ['300 – 450', '500 – 600', '750 – 900', '100 – 250'],
            correctAnswer: 2,
            explanation: 'A CIBIL score of 750+ (out of 900) demonstrates strong creditworthiness and unlocks lower interest rates.',
          },
          {
            question: 'Even on a "No-Cost EMI", what hidden charges do banks in India still levy?',
            options: [
              'Zero charges at all',
              'Processing fee + 18% GST on the interest component of every EMI installment',
              '50% wealth tax',
              'ATM withdrawal fee',
            ],
            correctAnswer: 1,
            explanation: 'While the merchant discounts the base interest, Indian tax rules charge 18% GST on the loan interest component plus a one-time processing fee.',
          },
        ],
      },
    ],
  },
  {
    title: 'Smart Saving & Emergency Funds',
    description: 'Protect yourself against inflation, build a 6-month safety net, and use high-yield liquidity tools.',
    icon: '🏦',
    category: 'Saving',
    order: 3,
    content: 'Saving protects your present; investing grows your future. Complete all 3 saving modules below.',
    modules: [
      {
        moduleNumber: 1,
        levelTag: 'Beginner',
        title: 'Module 1: Why We Save & The 6-Month Emergency Fund',
        content:
          'Before investing a single rupee in stocks, you need an Emergency Fund.\n\n• How much? 3 to 6 months of your essential living expenses.\n• If your essential monthly expenses are ₹15,000, your target Emergency Fund is ₹45,000 to ₹90,000.\n• Purpose: Medical emergencies, sudden job loss, or urgent family needs—never for buying gadgets or vacations!',
        questions: [
          {
            question: 'If your mandatory monthly living costs are ₹12,000, how much should a 6-month Emergency Fund hold?',
            options: ['₹12,000', '₹36,000', '₹72,000', '₹1,44,000'],
            correctAnswer: 2,
            explanation: '6 months × ₹12,000/month = ₹72,000 in safe, accessible reserves.',
          },
          {
            question: 'Which situation is a valid reason to use your Emergency Fund?',
            options: [
              'A flash sale on a gaming console',
              'An unexpected hospital bill or sudden laptop breakdown before exams',
              'Buying concert tickets with friends',
              'Investing in a trending meme coin',
            ],
            correctAnswer: 1,
            explanation: 'Emergency funds exist strictly for unplanned, urgent necessities that would otherwise force you into high-interest debt.',
          },
          {
            question: 'What is the biggest danger of having ₹0 in an Emergency Fund?',
            options: [
              'Any sudden crisis forces you to take high-interest personal loans or credit card debt',
              'Banks close your account',
              'You get higher interest rates',
              'Your tax rate drops',
            ],
            correctAnswer: 0,
            explanation: 'Without cash reserves, a single unexpected event turns into high-interest debt that takes years to repay.',
          },
        ],
      },
      {
        moduleNumber: 2,
        levelTag: 'Intermediate',
        title: 'Module 2: Inflation vs. Savings Account Interest (Real Return)',
        content:
          'Keeping all your money in a regular savings account forever silently reduces your purchasing power!\n\n• Suppose your Savings Account pays 3% interest per year.\n• Suppose Inflation (rise in prices of food, fuel, education) is 6% per year.\n• Real Rate of Return ≈ Interest Rate (3%) - Inflation (6%) = -3% per year!\n\nYour ₹1,00,000 becomes ₹1,03,000 in the bank, but the goods that cost ₹1,00,000 last year now cost ₹1,06,000.',
        questions: [
          {
            question: 'If your bank savings account gives 3.5% interest per year and inflation in India is 6%, what happens to your purchasing power?',
            options: [
              'It grows by 9.5% per year',
              'It shrinks by ~2.5% per year because prices rise faster than your bank interest',
              'Inflation does not affect bank money',
              'Your money doubles in 3 years',
            ],
            correctAnswer: 1,
            explanation: 'When inflation (6%) exceeds your interest rate (3.5%), your real purchasing power erodes by roughly 2.5% every year.',
          },
          {
            question: 'Why should you still keep 3–6 months of expenses in safe savings/liquid instruments despite inflation?',
            options: [
              'Because emergency money prioritizes 100% safety and instant liquidity over high returns',
              'Because savings accounts beat the stock market',
              'Because FDs have zero tax',
              'To avoid using UPI',
            ],
            correctAnswer: 0,
            explanation: 'An emergency fund is insurance, not a wealth-maximizer—it must never fall 20% right when you need cash urgently.',
          },
          {
            question: 'What does "Liquidity" mean in finance?',
            options: [
              'Investing in water companies',
              'How quickly and easily an asset can be converted into spendable cash without losing value',
              'Locking money for 15 years',
              'Paying off a loan',
            ],
            correctAnswer: 1,
            explanation: 'High liquidity means you can withdraw your money instantly at full value whenever an emergency strikes.',
          },
        ],
      },
      {
        moduleNumber: 3,
        levelTag: 'Advanced',
        title: 'Module 3: Auto-Sweep FDs & Liquid Mutual Funds',
        content:
          'How do smart savers earn 6.5%–7% on their Emergency Fund while keeping instant Debit Card/UPI access?\n\n1. Auto-Sweep Account (Sweep-in FD): Your bank automatically converts idle balance above ₹25,000 into a 7% Fixed Deposit. If you swipe your Debit Card or use UPI, the exact amount needed breaks seamlessly in milliseconds!\n2. Liquid Mutual Funds: Invest in safe 91-day government treasury bills, offering ~6.8% returns with T+1 (or instant up to ₹50,000) withdrawal.',
        questions: [
          {
            question: 'How does an "Auto-Sweep / Sweep-in FD" bank feature help savers?',
            options: [
              'It locks your money for 10 years with no withdrawal allowed',
              'It earns higher FD interest (~6.5–7%) on surplus cash while allowing instant UPI/ATM withdrawals whenever needed',
              'It invests your money in high-risk stocks automatically',
              'It cancels your debit card',
            ],
            correctAnswer: 1,
            explanation: 'Auto-sweep gives you the best of both worlds: Fixed Deposit interest rates with Savings Account liquidity.',
          },
          {
            question: 'Where should you NEVER park your Emergency Fund?',
            options: [
              'High-volatility Small-Cap Stocks or Crypto that could be down 30% during a crisis',
              'A high-liquidity savings account',
              'A sweep-in Fixed Deposit',
              'An overnight/liquid mutual fund',
            ],
            correctAnswer: 0,
            explanation: 'If a market crash and job loss happen together, an emergency fund parked in volatile stocks forces you to sell at a heavy loss.',
          },
          {
            question: 'What is DICGC Deposit Insurance in Indian banks?',
            options: [
              'Free health insurance for all students',
              'RBI-backed insurance protecting up to ₹5 Lakh of your bank deposits (Savings + FD) per bank if a bank fails',
              'Guaranteed 20% stock market return',
              'Credit card fee waiver',
            ],
            correctAnswer: 1,
            explanation: 'DICGC (a subsidiary of RBI) insures each depositor up to ₹5,00,000 per scheduled bank across savings and fixed deposits.',
          },
        ],
      },
    ],
  },
  {
    title: 'Investing, SIPs & Compounding',
    description: 'Master compound interest, Nifty 50 Index Funds, Rupee Cost Averaging, and risk diversification.',
    icon: '📈',
    category: 'Investing',
    order: 4,
    content: 'Turn small monthly savings into long-term wealth through compounding and disciplined investing.',
    modules: [
      {
        moduleNumber: 1,
        levelTag: 'Beginner',
        title: 'Module 1: Simple vs. Compound Interest & The Rule of 72',
        content:
          '• Simple Interest: You earn interest ONLY on your starting principal.\n• Compound Interest: Your interest earns its own interest! Over 10–20 years, this creates an exponential hockey-stick curve.\n\nMental Math Shortcut — The Rule of 72:\nDivide 72 by your annual return (%) to see how many years it takes to DOUBLE your money!\n• At 6% FD: 72 ÷ 6 = 12 years to double.\n• At 12% Equity Index SIP: 72 ÷ 12 = 6 years to double!',
        questions: [
          {
            question: 'Using the Rule of 72, approximately how many years will it take to double ₹1,00,000 at an annual compounded return of 12%?',
            options: ['3 years', '6 years', '12 years', '24 years'],
            correctAnswer: 1,
            explanation: 'Rule of 72: 72 ÷ 12% = 6 years for your investment to double to ₹2,00,000.',
          },
          {
            question: 'What makes Compound Interest grow exponentially compared to Simple Interest?',
            options: [
              'Reinvested returns start earning their own returns in every subsequent period',
              'Banks add bonus lottery money',
              'It only works for billionaires',
              'It has zero market risk',
            ],
            correctAnswer: 0,
            explanation: 'In compounding, each year’s return is added to the base principal, so your base grows larger every single year.',
          },
          {
            question: 'Which factor has the biggest mathematical impact on compounding wealth?',
            options: [
              'Starting early so your money gets more years (time horizon) to compound',
              'Checking stock prices every 5 minutes',
              'Waiting until age 45 to start investing',
              'Trading daily on tips',
            ],
            correctAnswer: 0,
            explanation: 'Because time is the exponent in the compounding formula A = P(1+r)^t, starting 5–10 years earlier makes a massive difference.',
          },
        ],
      },
      {
        moduleNumber: 2,
        levelTag: 'Intermediate',
        title: 'Module 2: Stocks, Nifty 50 Index Funds & Diversification',
        content:
          '• Stock (Equity): Buying a tiny slice of ownership in a company (like TCS, HDFC Bank, or Reliance).\n• Risk of Single Stocks: If you put 100% of your money into 1 company and it fails, you lose everything.\n• Nifty 50 Index Mutual Fund: With just ₹500, you automatically own India’s top 50 largest companies across IT, Banking, Auto, and FMCG! If one company underperforms, the other 49 cushion your portfolio (Diversification).',
        questions: [
          {
            question: 'What does buying a share of stock represent?',
            options: [
              'Giving a fixed-interest personal loan to the government',
              'Fractional ownership in a company and a share in its long-term profits/growth',
              'Opening a savings account',
              'Buying life insurance',
            ],
            correctAnswer: 1,
            explanation: 'Equity shares make you a part-owner (shareholder) of the underlying business.',
          },
          {
            question: 'How does a Nifty 50 Index Fund provide instant diversification for a beginner?',
            options: [
              'It puts all your money into a single penny stock',
              'It spreads your investment across India’s top 50 large-cap companies across multiple sectors',
              'It guarantees 50% profit every month',
              'It locks your money until age 60',
            ],
            correctAnswer: 1,
            explanation: 'Owning a basket of the 50 largest Indian companies eliminates single-company bankruptcy risk at a tiny expense ratio.',
          },
          {
            question: 'What is the fundamental relationship between Risk and Return in investing?',
            options: [
              'Higher potential returns always come with zero risk',
              'Assets offering higher long-term return potential carry higher short-term volatility/risk',
              'Fixed deposits have higher risk than small-cap stocks',
              'Risk and return are unrelated',
            ],
            correctAnswer: 1,
            explanation: 'To earn equity returns (12%+) above safe government rates (7%), investors must accept short-term market ups and downs.',
          },
        ],
      },
      {
        moduleNumber: 3,
        levelTag: 'Advanced',
        title: 'Module 3: SIPs & Rupee Cost Averaging During Market Crashes',
        content:
          'Beginners fear market crashes, but disciplined SIP (Systematic Investment Plan) investors benefit from them through Rupee Cost Averaging!\n\nExample (₹2,000 Monthly SIP):\n• Month 1 (Market High): NAV is ₹100 ➔ Your ₹2,000 buys 20 units.\n• Month 2 (Market Crash!): NAV drops to ₹50 ➔ Your ₹2,000 automatically buys 40 units!\n• Month 3 (Recovery): NAV returns to ₹100 ➔ Your 60 total units are now worth ₹6,000 (on ₹4,000 invested)!\n\nNever stop your SIP when the market falls—that is when you accumulate the most units cheaply.',
        questions: [
          {
            question: 'You invest ₹3,000 every month via SIP. In Month 1 the fund NAV is ₹100; in Month 2 the market dips and NAV is ₹60. How many units do you get in Month 2?',
            options: ['15 units', '30 units', '50 units', '60 units'],
            correctAnswer: 2,
            explanation: '₹3,000 ÷ ₹60 NAV = 50 units (compared to only 30 units when NAV was ₹100). This is Rupee Cost Averaging in action!',
          },
          {
            question: 'What is the worst mistake a long-term SIP investor can make during a temporary stock market correction?',
            options: [
              'Continuing their monthly SIP calmly',
              'Panic-stopping their SIP and selling all units at the bottom',
              'Reviewing asset allocation once a year',
              'Keeping their emergency fund separate',
            ],
            correctAnswer: 1,
            explanation: 'Stopping a SIP during a market dip locks in losses and prevents you from buying discounted units before the recovery.',
          },
          {
            question: 'Why is an Expense Ratio important when choosing a Mutual Fund (Direct vs. Regular Plan)?',
            options: [
              'Higher expense ratios guarantee higher returns',
              'Direct Plans have lower annual Expense Ratios (no middleman commission), letting you keep significantly more compounded wealth over 15+ years',
              'Expense ratio is only paid once in a lifetime',
              'Regular plans have zero fees',
            ],
            correctAnswer: 1,
            explanation: 'Saving even 1% per year in commissions by choosing a Direct Mutual Fund plan can save lakhs of rupees over a 15–20 year compounding period.',
          },
        ],
      },
    ],
  },
];

async function ensureSeededModules() {
  try {
    for (const item of CURRICULUM) {
      let lesson = await Lesson.findOne({ category: item.category });
      if (!lesson) {
        lesson = await Lesson.create(item);
        console.log('🌱 Created Lesson with 3 Modules:', item.title);
      } else {
        lesson.title = item.title;
        lesson.description = item.description;
        lesson.icon = item.icon;
        lesson.order = item.order;
        lesson.modules = item.modules;
        await lesson.save();
        console.log('🔄 Upgraded Lesson with 3 Progressive Modules:', item.title);
      }

      // Also ensure the combined Quiz document exists for compatibility
      const allQuestions = item.modules.flatMap((m) => m.questions);
      const existingQuiz = await Quiz.findOne({ lesson: lesson._id });
      if (!existingQuiz) {
        await Quiz.create({
          lesson: lesson._id,
          title: `${item.title} Quiz`,
          questions: allQuestions,
          xpReward: 50,
        });
      } else {
        existingQuiz.questions = allQuestions;
        await existingQuiz.save();
      }
    }
    console.log('✅ All 4 Lessons x 3 Progressive Modules (Beginner -> Intermediate -> Advanced) are live in MongoDB!');
  } catch (err) {
    console.error('Seed error:', err.message);
  }
}

ensureSeededModules.CURRICULUM = CURRICULUM;
module.exports = ensureSeededModules;
