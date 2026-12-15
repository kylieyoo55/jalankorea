// Membuat supabase/seed.sql dari data soal: npm run seed:sql
import { writeFileSync } from 'node:fs';
import { QUESTIONS } from '../src/lib/data';
import { TAG_NAMES } from '../src/lib/mastery';

const esc = (s: string | null | undefined) => (s == null ? 'null' : `'${s.replace(/'/g, "''")}'`);
const cat = (c: string) => c.split('_')[0] === 'VOCAB' ? 'VOCAB' : c.split('_')[0] === 'GRAM' ? 'GRAMMAR' : c.split('_')[0] === 'LIST' ? 'LISTENING' : 'READING';
let sql = '-- dibuat oleh scripts/seed-sql.ts\nbegin;\n';
for (const [code, n] of Object.entries(TAG_NAMES)) sql += `insert into knowledge_tags (code, category, name_id, name_en) values (${esc(code)}, ${esc(cat(code))}, ${esc(n.id)}, ${esc(n.en)}) on conflict (code) do nothing;\n`;
for (const q of QUESTIONS) {
  sql += `insert into questions (question_code, section, category, question_type, target_level, step, tag_code, grammar_pattern, prompt_text, passage_text, audio_text, options, correct_option, explanations) values (${esc(q.id)}, ${esc(q.section)}, ${esc(q.category)}, ${esc(q.type)}, ${q.targetLevel}, ${q.step}, ${esc(q.tag)}, ${esc(q.pattern)}, ${esc(q.prompt)}, ${esc(q.passage)}, ${esc(q.audioText)}, ${esc(JSON.stringify(q.options))}::jsonb, ${q.correct}, ${esc(JSON.stringify(q.explanation))}::jsonb) on conflict (question_code) do nothing;\n`;
}
sql += 'commit;\n';
writeFileSync('supabase/seed.sql', sql);
console.log('supabase/seed.sql:', QUESTIONS.length, 'soal');
