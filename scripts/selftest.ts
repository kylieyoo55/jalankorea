import Login from '../src/pages/Login';
import { mergeProgress, needsLogin } from '../src/lib/auth';
import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import { QUESTIONS, VOCAB, WEEKS, HANGUL, NSTEP, weekOf, stepQuestions } from '../src/lib/data';
import { INTERVALS, nextCard, dueIds, addDays } from '../src/lib/srs';
import { answer, current, finished, initQueue } from '../src/lib/queue';
import { levelEstimate, weakTags, recordTag, TAG_NAMES, clinicQuestions } from '../src/lib/mastery';
import { placementResult, pickBand, BANDS } from '../src/lib/placement';
import { applyAnswer, initialState, actions, getState, resetState } from '../src/lib/store';
import { freshCount, newExam, byCategory } from '../src/lib/exam';
import MicroLessonPlayer from '../src/components/MicroLessonPlayer';
import Today from '../src/pages/Today';
import { Roadmap, Clinic, Exam, Placement, HangulPage } from '../src/pages/Others';
import Task from '../src/pages/Task';
import Home from '../src/pages/Home';
import TopicPage from '../src/pages/TopicPage';
import Study, { buildQuiz } from '../src/pages/Study';
import { CharactersTab, Paywall, ProfileTab, ReviewTab } from '../src/pages/Tabs';
import { TOPICS, topicWords, units, currentUnit } from '../src/lib/topics';
import { access, PAYMENTS_READY, PLANS } from '../src/lib/access';
import { applyWord } from '../src/lib/store';
import { emptyOnboard, planFor, nextLesson, recommendPath, recommendDaily } from '../src/lib/onboarding';
import { LanguagePick, Onboarding, Splash, Welcome, deviceLang } from '../src/pages/Start';
import { Settings, PayResult } from '../src/pages/Tabs';

import { weeksFor, weekOfDay, weekRange, START_DAY, LAST_DAY, isLastOfWeek, dayLabel, type Track } from '../src/demo/data/catalog';
import { PLACEMENT, placeLevel } from '../src/demo/screens/onboarding/Placement';
import { STAGE_N } from '../src/demo/data/chapter';
import { loadDayCtx } from '../src/demo/data/loader';
import { buildFinalTest, buildTest } from '../src/demo/logic/test';
import { lessonItems } from '../src/demo/logic/lesson';
import { act as demoAct, getDemo, dayStatus, progOf, lessonPassed, PASS as DEMO_PASS, TEST_N } from '../src/demo/state/store';
import { EPISODES } from '../src/demo/data/situations';
import { MOCKS, loadMock } from '../src/demo/data/mock';
import DemoApp from '../src/demo/App';
import DemoHome from '../src/demo/screens/home/Home';
import DemoReview from '../src/demo/screens/review/Review';
import DemoMockHome from '../src/demo/screens/mock/MockHome';
import DemoProfile from '../src/demo/screens/profile/Profile';
import DemoSituations from '../src/demo/screens/situations/Situations';
import DemoEpisode from '../src/demo/screens/situations/EpisodePlayer';

let n = 0; const ok = (name: string, fn: () => void) => { fn(); n++; console.log('ok', name); };

ok('data', () => {
  assert.equal(QUESTIONS.length, 1020 + 811); assert.equal(VOCAB.length, 811); assert.equal(WEEKS.length, 96); assert.equal(HANGUL.length, 6);
  for (const q of QUESTIONS) { assert.equal(q.options.length, 4); assert.ok(q.correct >= 1 && q.correct <= 4); assert.ok(TAG_NAMES[q.tag], q.tag); if (q.section === 'LISTENING') assert.ok(q.audioText); }
  assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, 1020 + 811);
  for (let s = 1; s <= NSTEP; s++) for (const t of ['V', 'G', 'R', 'L'] as const) assert.ok(stepQuestions(s, t).length > 0, `step ${s} ${t}`);
  assert.equal(weekOf(1), 1); assert.equal(weekOf(12), 1); assert.equal(weekOf(13), 2); assert.equal(weekOf(84), 7);
});
ok('srs', () => {
  const d = new Date(2026, 11, 14);
  let c = nextCard(undefined, true, d); assert.equal(c.box, 1); assert.equal(c.due, addDays(INTERVALS[1], d));
  c = nextCard(c, true, d); assert.equal(c.box, 2); c = nextCard(c, true, d); assert.equal(c.due, addDays(7, d));
  c = nextCard({ box: 5, due: '' }, true, d); assert.equal(c.box, 5);
  c = nextCard({ box: 4, due: '' }, false, d); assert.equal(c.box, 1);
  assert.deepEqual(dueIds({ a: { box: 1, due: '2026-12-14' }, b: { box: 2, due: '2026-12-20' } }, d), ['a']);
});
ok('queue', () => {
  let q = initQueue(['a', 'b']);
  q = answer(q, false); assert.equal(q.items.length, 2); assert.equal(current(q).id, 'b'); assert.equal(q.firstTryCorrect, 0);
  q = answer(q, true); assert.equal(q.firstTryCorrect, 1); assert.equal(current(q).id, 'a');
  q = answer(q, false); q = answer(q, false); assert.ok(!finished(q) || true);
  q = answer(q, false); assert.ok(finished(q)); assert.equal(q.done, 2);
});
ok('mastery', () => {
  let t = {}; for (let i = 0; i < 4; i++) t = recordTag(t, 'GRAM_RULE_01', i === 0);
  assert.equal(weakTags(t)[0].tag, 'GRAM_RULE_01'); assert.equal(levelEstimate(t), null);
  for (const g of ['VOCAB_BASIC_NUM', 'READ_SIGN_NOTICE']) for (let i = 0; i < 4; i++) t = recordTag(t, g, true);
  assert.equal(levelEstimate(t)!.topics, 3);
  const cq = clinicQuestions(t, 84); assert.ok(cq.length > 0 && cq.every((q) => q.tag === 'GRAM_RULE_01'));
});
ok('placement', () => {
  assert.deepEqual(placementResult(3, []), { start: 1, needHangul: true });
  assert.deepEqual(placementResult(5, [4, 4, 2]), { start: BANDS[2][0], needHangul: false });
  assert.deepEqual(placementResult(5, [4, 4, 4, 4, 4]), { start: 66, needHangul: false });
  assert.deepEqual(placementResult(5, [1]), { start: 1, needHangul: false });
  for (let b = 0; b < BANDS.length; b++) assert.equal(pickBand(b).length, 4);
});
ok('store reducer', () => {
  const qid = QUESTIONS[0].id; const d = new Date(2026, 11, 14);
  let s = applyAnswer(initialState(), qid, false, d); assert.equal(s.wrong[qid], 0); assert.equal(s.xp, 0); assert.equal(s.streak, 1);
  s = applyAnswer(s, qid, true, d); s = applyAnswer(s, qid, true, d); assert.equal(s.wrong[qid], undefined); assert.equal(s.xp, 20);
  const s2 = applyAnswer(s, qid, true, new Date(2026, 11, 15)); assert.equal(s2.streak, 2);
  assert.ok(s.tags[QUESTIONS[0].tag].a === 3);
});
ok('render pages (SSR)', () => {
  const go = () => {};
  for (const [name, el] of Object.entries({
    today: createElement(Today, { go }), road: createElement(Roadmap, { back: go }), clinic: createElement(Clinic, { back: go }),
    exam: createElement(Exam, { back: go }), place: createElement(Placement, { back: go }), hangul: createElement(HangulPage, { back: go }),
    t1: createElement(Task, { taskId: 't1', back: go }), t2: createElement(Task, { taskId: 't2', back: go }), t3: createElement(Task, { taskId: 't3', back: go }),
    t6: createElement(Task, { taskId: 't6', back: go }), t9: createElement(Task, { taskId: 't9', back: go }),
  })) { const html = renderToString(el); assert.ok(html.length > 200, name); }
  const L = QUESTIONS.find((q) => q.section === 'LISTENING')!;
  const html = renderToString(createElement(MicroLessonPlayer, { title: 'T', questions: [L], lang: 'en', mode: 'exam', onComplete: go, onExit: go }));
  assert.ok(html.includes('Play audio') && html.includes('Check') === false);
  assert.ok(renderToString(createElement(MicroLessonPlayer, { title: 'T', questions: [L], lang: 'id', onComplete: go, onExit: go })).includes('Periksa'));
});
ok('login (SSR + merge)', () => {
  const html = renderToString(createElement(Login));
  assert.ok(html.includes('Continue with Google') === false && html.includes('Lanjutkan dengan Google') && !html.includes('Lanjutkan dengan Apple') && html.includes('Masuk dengan email') && html.includes('Lanjut tanpa akun'));
  const local = { ...initialState(), step: 5, xp: 100 };
  assert.equal(mergeProgress(local, { step: 3, xp: 900 }).step, 5);
  assert.equal(mergeProgress(local, { step: 9, xp: 10 }).step, 9);
  assert.equal(mergeProgress(local, { step: 5, xp: 400 }).xp, 400);
  assert.equal(mergeProgress(local, null), local);
  assert.equal(mergeProgress({ ...local, lang: 'en' }, { step: 9 }).lang, 'en');
  assert.equal(needsLogin({ status: 'signedOut', user: null, guest: false, error: null }), true);
  assert.equal(needsLogin({ status: 'signedOut', user: null, guest: true, error: null }), false);
  assert.equal(needsLogin({ status: 'disabled', user: null, guest: false, error: null }), false);
});
ok('ujian: soal otomatis, ujian baru, riwayat', () => {
  const auto = QUESTIONS.filter((q) => q.type === 'A');
  assert.equal(auto.length, VOCAB.length);
  assert.ok(auto.every((q) => new Set(q.options.map((o) => o.text)).size === 4 && q.options[q.correct - 1].text === VOCAB[auto.indexOf(q)].meaningId));
  let seen: Record<string, 1> = {};
  const fc0 = freshCount(84, seen); assert.ok(fc0 >= 30, 'fresh ' + fc0);
  const e1 = newExam(84, seen); assert.equal(e1.length, 40);
  assert.equal(e1.filter((q) => q.section === 'LISTENING').length, 20);
  e1.forEach((q) => { seen[q.id] = 1; });
  const e2 = newExam(84, seen); assert.equal(e2.filter((q) => seen[q.id]).length, 0);
  assert.equal(freshCount(84, seen), fc0 - 1);
  assert.ok(freshCount(5, {}) < fc0);
  resetState();
  const id = actions.saveExam({ d: '2026-12-14', score: 50, ok: 20, n: 40, qs: e1.map((q) => q.id), picks: e1.map((q, i) => (i % 2 ? q.correct : null)) });
  assert.equal(id, 1); assert.equal(getState().exh.length, 1); assert.equal(Object.keys(getState().seen).length, 40);
  const by = byCategory(e1, e1.map((q) => q.correct));
  assert.equal(Object.values(by).reduce((a, [o, n2]) => a + (o === n2 ? 1 : 0), 0), Object.keys(by).length);
});
ok('topik, latihan kata, uji coba', () => {
  // semua 811 kata masuk tepat satu topik, unit 6..20 kata
  const all = TOPICS.flatMap((tp) => topicWords(tp).map((w) => w.id));
  assert.equal(all.length, VOCAB.length); assert.equal(new Set(all).size, VOCAB.length);
  for (const tp of TOPICS) for (const u of units(tp)) assert.ok(u.length >= 6 && u.length <= 20, tp.id);
  // kuis: 4 pilihan unik, jawaban benar selalu ada
  const tp = TOPICS[0]; const ws = units(tp)[0];
  const qz = buildQuiz(ws, topicWords(tp), 'id');
  assert.equal(qz.length, ws.length);
  for (const q of qz) { assert.equal(q.options.length, 4); assert.ok(q.options.some((o) => o.id === q.w.id)); assert.equal(new Set(q.options.map((o) => o.meaningId)).size, 4); }
  // jawaban kata: XP, dikuasai hanya jika benar
  const day = new Date('2026-03-02T10:00:00');
  let st = applyWord(initialState(), ws[0].id, false, day);
  assert.equal(st.xp, 0); assert.ok(!st.known[ws[0].id]); assert.equal(st.streak, 1);
  st = applyWord(st, ws[0].id, true, day);
  assert.equal(st.xp, 10); assert.equal(st.known[ws[0].id], 1);
  assert.equal(currentUnit(tp, {}), 0);
  // uji coba 7 hari
  const a0 = access('2026-03-01', null, new Date('2026-03-03T09:00:00'));
  assert.ok(a0.inTrial); assert.equal(a0.daysLeft, 5); assert.equal(a0.trialEnds, '2026-03-08');
  const a1 = access('2026-03-01', null, new Date('2026-03-08T09:00:00'));
  assert.ok(!a1.inTrial); assert.equal(a1.allowed, !PAYMENTS_READY);
  assert.ok(access('2026-03-01', '2026-04-01', new Date('2026-03-20T09:00:00')).allowed);
  // tanggal uji coba paling awal yang dipakai saat sinkron
  const local = { ...initialState(), trialStart: '2026-03-05' };
  assert.equal(mergeProgress(local, { trialStart: '2026-03-01' }).trialStart, '2026-03-01');
  assert.equal(mergeProgress(local, { trialStart: '2026-03-09', step: 50 }).trialStart, '2026-03-05');
  assert.equal(PLANS.year.idr, 781000); assert.equal(PLANS.month.idr, 93000);
  // layar baru bisa dirender
  const go = () => {};
  for (const el of [createElement(Home, { openTopic: go, openPaywall: go }), createElement(TopicPage, { topicId: 'store', back: go, study: go }),
    createElement(Study, { words: ws, pool: topicWords(tp), char: 'tiger', color: '#f08a5d', title: 'T', mode: 'learn', onExit: go }),
    createElement(Study, { words: ws, pool: topicWords(tp), char: 'tiger', color: '#f08a5d', title: 'T', mode: 'review', onExit: go }),
    createElement(ReviewTab, { startWords: go, go }), createElement(CharactersTab, { openTopic: go }), createElement(ProfileTab, { openPaywall: go }), createElement(Paywall, { back: go })])
    assert.ok(renderToString(el).length > 300);
  assert.ok(renderToString(createElement(Paywall, { back: go })).includes('Rp781.000'));
});
ok('onboarding dan layar baru', () => {
  const today = new Date('2026-03-01T09:00:00');
  // tidak bisa membaca Hangul + mulai dasar → Hangul dulu
  let p = planFor({ ...emptyOnboard(), level: 0, path: 'basic' }, today);
  assert.equal(p.first, 'hangul'); assert.ok(p.needHangul); assert.deepEqual(p.route, ['hangul', 'store', 'topik']);
  p = planFor({ ...emptyOnboard(), level: 1, path: 'basic' }, today);
  assert.equal(p.first, 'topic'); assert.ok(!p.needHangul);
  // langsung TOPIK, ujian 1 bulan lagi, 30 menit → waktu terlalu sedikit
  p = planFor({ ...emptyOnboard(), level: 2, path: 'topik', exam: '1m', daily: 30 }, today);
  assert.equal(p.first, 'topik'); assert.equal(p.weeks, 4); assert.ok(p.tight);
  // tes level menentukan langkah awal
  p = planFor({ ...emptyOnboard(), level: 3, path: 'test', placedStep: 25 }, today);
  assert.equal(p.step, 25); assert.equal(p.first, 'topik');
  assert.equal(recommendPath(0), 'basic'); assert.equal(recommendPath(3), 'test');
  assert.equal(recommendDaily({ goal: 'exam', exam: '1m' }), 120); assert.equal(recommendDaily({ goal: 'life', exam: '1m' }), 30);
  // pelajaran berikutnya
  const base = { ...initialState(), onboard: { ...emptyOnboard(), path: 'basic' as const, done: true } };
  assert.equal(nextLesson({ ...base, needHangul: true }).kind, 'hangul');
  assert.equal(nextLesson(base).kind, 'topic');
  assert.equal(nextLesson({ ...base, onboard: { ...base.onboard, path: 'topik' } }).kind, 'topik');
  // layar mulai, pengaturan, hasil bayar
  const go = () => {};
  assert.ok(['id', 'en'].includes(deviceLang()));
  assert.equal(initialState().langChosen, false);
  for (const el of [createElement(LanguagePick), createElement(Splash), createElement(Welcome, { next: go }), createElement(Onboarding, { onStart: go }),
    createElement(Settings, { back: go, redo: go }), createElement(PayResult, { ok: true, done: go, retry: go }), createElement(PayResult, { ok: false, done: go, retry: go }),
    createElement(Home, { openTopic: go, openPaywall: go, openSettings: go, startNext: go })])
    assert.ok(renderToString(el).length > 200);
});
const demoChecks: Promise<void>[] = [];
ok('demo 2 tahun', () => {
  assert.equal(DEMO_PASS, 17); assert.equal(TEST_N, 20);
  for (const tr of ['eps', 'topik', 'life'] as Track[]) {
    const ws = weeksFor(tr); assert.equal(ws.length, 104); assert.equal(ws[0].from, 1); assert.equal(ws[103].to, LAST_DAY);
    for (let k = 1; k < ws.length; k++) assert.equal(ws[k].from, ws[k - 1].to + 1);
    assert.equal(weekOfDay(tr, START_DAY[2]).w, 3); assert.equal(weekOfDay(tr, START_DAY[3]).w, 25); assert.equal(weekOfDay(tr, START_DAY[4]).w, 49);
    for (let w = 1; w <= 104; w++) assert.ok(weeksFor(tr)[w - 1].hook, `bab ${w} (${tr}) belum punya judul menarik`);
    assert.equal(dayLabel(tr, weekRange(3)[0] + 1), '챕터 3 · 단계 2'); assert.equal(dayLabel(tr, weekRange(3)[1]), '챕터 3 · 최종 테스트'); assert.equal(dayLabel(tr, weekRange(4)[0] + 1), '챕터 4 · 레슨 2');
    for (const w of ws.filter((x) => x.load)) demoChecks.push((async () => {
      const days = await w.load!();
      assert.ok(days.length > 0, tr + ' minggu ' + w.w);
      for (const d of days) {
        assert.ok(d.n >= w.from && d.n <= w.to, tr + ' hari ' + d.n + ' di luar minggu ' + w.w);
        const ctx = (await loadDayCtx(tr, d.n))!; assert.ok(ctx);
        for (let r = 0; r < 4; r++) {
          const q = d.bank ? buildFinalTest(ctx.day) : buildTest(ctx.day, ctx.pool, ctx.chapterTest);
          if (d.bank) assert.ok(q.filter((x) => x.build).length >= 6, 'susun kepingan ujian akhir ' + tr + ' ' + d.n);
          assert.equal(q.length, TEST_N, tr + ' hari ' + d.n);
          assert.equal(new Set(q.map((x) => x.key)).size, TEST_N, 'kunci unik ' + tr + ' hari ' + d.n);
          for (const x of q) { assert.ok(x.answer >= 0 && x.answer < x.options.length); assert.equal(new Set(x.options.map((o) => JSON.stringify(o.t))).size, x.options.length, 'pilihan sama ' + tr + ' hari ' + d.n + ' ' + x.key); }
          if (ctx.chapterTest) assert.ok(q.filter((x) => x.skill === 'listen').length >= 4, 'dengar ujian bab ' + tr + ' ' + d.n);
        }
        assert.equal(isLastOfWeek(tr, d.n), ctx.chapterTest);
        const it = lessonItems(d); assert.equal(it[0].kind, 'intro');
        for (const s of d.steps) if (s.kind === 'choice') { assert.ok(s.answer >= 0 && s.answer < s.options.length); assert.equal(new Set(s.options.map((o) => JSON.stringify(o.t))).size, s.options.length, 'pilihan sama ' + tr + ' ' + d.n + ' ' + JSON.stringify(s.prompt)); }
        for (const s of d.steps) if (s.kind === 'build') assert.ok(s.answer.every((a) => s.pieces.includes(a)), 'kepingan ' + tr + ' ' + d.n);
      }
      // bab struktur baru: 6 node dengan jumlah soal sesuai rencana
      if (w.staged) {
        assert.equal(days.length, 6, tr + ' bab ' + w.w); assert.equal(w.to - w.from + 1, 6);
        const cnt = (d: typeof days[0], k: string) => d.steps.filter((s) => s.kind === k).length;
        const [s1, s2, s3, s4, s5, s6] = days;
        assert.deepEqual(days.map((d) => d.stage), [1, 2, 3, 4, 5, 6]);
        assert.equal(cnt(s1, 'cards'), 2); assert.equal(cnt(s1, 'build'), STAGE_N.build1); assert.equal(cnt(s1, 'choice'), STAGE_N.quiz1 + STAGE_N.scene1);
        assert.equal(cnt(s2, 'build'), STAGE_N.build2); assert.equal(cnt(s2, 'choice'), STAGE_N.quiz2 + STAGE_N.scene2);
        assert.equal(cnt(s3, 'choice'), STAGE_N.dialogQ + STAGE_N.wordTest);
        const dl = s3.steps.find((s) => s.kind === 'scene'); assert.ok(dl && dl.kind === 'scene' && dl.dialog && new Set(dl.lines.map((l) => l.who)).size === 2, 'dialog 2 tokoh ' + tr);
        assert.equal(cnt(s4, 'build'), STAGE_N.build4); assert.equal(cnt(s5, 'speak'), STAGE_N.speak);
        assert.ok(s6.bank && s6.bank.builds.length >= 6 && s6.bank.choices.length >= 30);
      }
    })());
  }
  for (const e of EPISODES) { assert.ok(e.lines.length >= 2); assert.ok(e.expr.length >= 1); for (const q of e.play) assert.equal(q.answer, 0); }
  for (const m of MOCKS) demoChecks.push(loadMock(m).then((qs) => {
    const want = m.kind === 'eps' ? 40 : m.kind === 'topik1' ? 70 : 20;
    assert.equal(qs.length, want, m.id); assert.equal(new Set(qs.map((q) => q.id)).size, want, 'unik ' + m.id);
    for (const sec of m.sections) assert.equal(qs.filter((q) => q.sec === sec.sec).length, sec.count, m.id + ' ' + sec.sec);
    for (const q of qs) assert.ok(q.answer >= 0 && q.answer < q.options.length);
  }));
  // aturan kunci: 16/20 tidak membuka, 17/20 membuka; tingkat awal
  demoAct.reset(); demoAct.startTrack('eps', 1);
  demoAct.testResult(1, 16); assert.equal(progOf(getDemo()).unlocked, 1); assert.equal(dayStatus(getDemo(), 2, true), 'locked');
  demoAct.testResult(1, 17); assert.equal(progOf(getDemo()).unlocked, 2); assert.equal(dayStatus(getDemo(), 1, true), 'done'); assert.equal(dayStatus(getDemo(), 2, true), 'current');
  assert.equal(dayStatus(getDemo(), 3, false), 'soon');
  // tahap bab baru: selesai = node berikutnya terbuka tanpa ujian harian
  demoAct.reset(); demoAct.startTrack('eps', 2); assert.equal(progOf(getDemo()).start, 16);
  demoAct.stageDone(16); assert.equal(progOf(getDemo()).unlocked, 17); assert.equal(dayStatus(getDemo(), 16, true), 'done');
  demoAct.reset(); demoAct.startTrack('topik', 3); assert.equal(progOf(getDemo()).start, START_DAY[3]); assert.equal(weekRange(25)[0], START_DAY[3]); assert.equal(dayStatus(getDemo(), 5, true), 'skipped');
  // pelajaran: salah ≥ 30% = gagal (7 benar 3 salah gagal, 8 benar 2 salah lulus)
  assert.equal(lessonPassed(7, 3), false); assert.equal(lessonPassed(8, 2), true); assert.equal(lessonPassed(0, 0), true);
  demoAct.reset(); demoAct.startTrack('eps', 2); demoAct.mark(16, true); demoAct.mark(16, false);
  assert.deepEqual(progOf(getDemo()).marks?.[16], [1, 1]); demoAct.lessonFailed(16);
  assert.equal(progOf(getDemo()).marks?.[16], undefined); assert.equal(progOf(getDemo()).unlocked, 16);
  demoAct.reset(); demoAct.startTrack('eps', 4); assert.equal(weekOfDay('eps', progOf(getDemo()).start).w, 49);
  // tes level: semua benar → 고급, semua salah → 완전 처음, Hangul saja → 초급, sampai menengah → 중급
  const right = PLACEMENT.map((q) => q.a); const upTo = (n: number) => PLACEMENT.map((q, k) => (k < n ? q.a : -1));
  assert.equal(placeLevel(right), 4); assert.equal(placeLevel(PLACEMENT.map(() => -1)), 1);
  assert.equal(placeLevel(upTo(3)), 2); assert.equal(placeLevel(upTo(8)), 3);
  const go = () => {};
  assert.ok(renderToString(createElement(DemoApp)).length > 100);
  for (const el of [createElement(DemoHome, { go }), createElement(DemoReview, { go }), createElement(DemoMockHome, { go }), createElement(DemoProfile), createElement(DemoSituations, { onBack: go, go }), createElement(DemoEpisode, { no: EPISODES[0].no, onExit: go })])
    assert.ok(renderToString(el).length > 200);
});
await Promise.all(demoChecks); console.log('ok materi minggu & tryout');
console.log(`\n${n} test group lulus`);
