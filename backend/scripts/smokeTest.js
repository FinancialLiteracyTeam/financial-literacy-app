const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function runOfflineChecks() {
  console.log('1. Checking backend module imports...');
  const models = ['User', 'Lesson', 'Quiz', 'QuizAttempt', 'Progress'];
  for (const name of models) {
    const mod = require(path.join(ROOT, 'models', name));
    assert.ok(mod, `Model ${name} should export a Mongoose model`);
  }

  const routes = [
    'authRoutes',
    'lessonRoutes',
    'quizRoutes',
    'progressRoutes',
    'aiRoutes',
  ];
  for (const name of routes) {
    const router = require(path.join(ROOT, 'routes', name));
    assert.equal(typeof router, 'function', `Route ${name} should export Express router`);
  }

  console.log('2. Checking Gemini model configuration...');
  const aiRoutesSrc = fs.readFileSync(
    path.join(ROOT, 'routes', 'aiRoutes.js'),
    'utf8'
  );
  assert.ok(
    aiRoutesSrc.includes('gemini-3.5-flash-lite') &&
      aiRoutesSrc.includes(':generateContent'),
    'aiRoutes.js must target gemini-3.5-flash-lite:generateContent'
  );
  assert.ok(
    !aiRoutesSrc.includes('gemini-2.5-flash') &&
      !aiRoutesSrc.includes('gemini-3.8-flash'),
    'aiRoutes.js must not reference deprecated or invalid Gemini models'
  );

  console.log('3. Checking authMiddleware 401 guard...');
  const authMiddleware = require(path.join(ROOT, 'middleware', 'authMiddleware'));
  const makeMockRes = () => {
    const out = { statusCode: 200, body: null };
    return {
      out,
      status(code) {
        out.statusCode = code;
        return this;
      },
      json(payload) {
        out.body = payload;
        return this;
      },
    };
  };

  let nextCalled = false;
  const resMissing = makeMockRes();
  authMiddleware({ headers: {} }, resMissing, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(resMissing.out.statusCode, 401);
  assert.equal(resMissing.out.body.success, false);

  const resInvalid = makeMockRes();
  authMiddleware(
    { headers: { authorization: 'Bearer invalid.jwt.token' } },
    resInvalid,
    () => {
      nextCalled = true;
    }
  );
  assert.equal(nextCalled, false);
  assert.equal(resInvalid.out.statusCode, 401);

  console.log('4. Checking 3-module curriculum integrity...');
  const ensureSeededModules = require(path.join(ROOT, 'seedModules'));
  const curriculum = ensureSeededModules.CURRICULUM;
  assert.equal(curriculum.length, 4, 'Expected 4 core financial literacy lessons');
  for (const lesson of curriculum) {
    assert.equal(
      lesson.modules.length,
      3,
      `Lesson "${lesson.title}" should have 3 modules`
    );
    const levels = lesson.modules.map((m) => m.levelTag);
    assert.deepEqual(levels, ['Beginner', 'Intermediate', 'Advanced']);
    for (const mod of lesson.modules) {
      assert.ok(
        mod.questions.length >= 3,
        `Module "${mod.title}" should have at least 3 questions`
      );
      for (const q of mod.questions) {
        assert.equal(q.options.length, 4, `Question should have 4 options: ${q.question}`);
        assert.ok(
          q.correctAnswer >= 0 && q.correctAnswer < q.options.length,
          `Invalid correctAnswer index on: ${q.question}`
        );
        assert.ok(q.explanation && q.explanation.length > 10);
      }
    }
  }

  console.log('5. Checking seed-data JSON files...');
  const seedDir = path.join(ROOT, 'seed-data');
  const expectedSeeds = [
    'lesson.json',
    'create-saving.json',
    'create-credit.json',
    'create-investing.json',
    'update-budgeting.json',
  ];
  for (const file of expectedSeeds) {
    const raw = fs.readFileSync(path.join(seedDir, file), 'utf8');
    JSON.parse(raw);
  }

  console.log('✅ All offline backend smoke checks passed!');
}

async function runLiveChecks() {
  require('dotenv').config({ path: path.join(ROOT, '.env') });
  const port = process.env.PORT || 5000;
  const baseUrl = `http://localhost:${port}/api`;
  console.log(`\n6. Running live HTTP checks against ${baseUrl}...`);

  const healthRes = await fetch(`${baseUrl}/health`);
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.success, true);

  const lessonsRes = await fetch(`${baseUrl}/lessons`);
  assert.equal(lessonsRes.status, 200);
  const lessons = await lessonsRes.json();
  assert.equal(lessons.success, true);
  assert.ok(Array.isArray(lessons.lessons) && lessons.lessons.length >= 4);

  const lbRes = await fetch(`${baseUrl}/auth/leaderboard`);
  assert.equal(lbRes.status, 200);
  const lb = await lbRes.json();
  assert.equal(lb.success, true);

  const unauthProgress = await fetch(`${baseUrl}/progress`);
  assert.equal(unauthProgress.status, 401);

  console.log('✅ All live API smoke checks passed!');
}

(async () => {
  try {
    runOfflineChecks();
    if (process.argv.includes('--live')) {
      await runLiveChecks();
    }
  } catch (err) {
    console.error('❌ Smoke test failed:', err.message);
    process.exit(1);
  }
})();
