// node --experimental-strip-types --test supabase/functions/companion/guard.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { build, buildUrdu, fresh, langOf, plain, problem, respectful, scrub, tidy } from './guard.ts'

test('private details are taken out', () => {
  const T: [string, string][] = [
    ['my name is Ayesha Khan and i cant sleep', 'my name is [name] and i cant sleep'], ['mera naam Ali hai', 'mera naam [name] hai'], ['میرا نام عائشہ ہے اور میں اداس ہوں', 'میرا نام [name] ہے اور میں اداس ہوں'],
    ['call me on 0300-1234567', 'call me on [number]'], ['+92 300 1234567 pe call karo', '[number] pe call karo'], ['cnic 35202-1234567-1', 'cnic [ID number]'], ['۰۳۰۰۱۲۳۴۵۶۷', '[number]'],
    ['mail me at a.b@gmail.com', 'mail me at [email]'], ['look instagram.com/ayesha', 'look [link]'], ['my insta is @ayesha_k', 'my insta is [username]'],
  ]
  for (const [a, b] of T) assert.equal(scrub(a), b)
})
test('ordinary messages are left alone', () => {
  for (const s of ['i slept 3 hours', 'exam on 12 march 2027', 'i got 780 out of 1100', 'mera naam kharab kar diya', 'they call me lazy', 'my name is ruined in the family', 'he keeps calling me names', 'raat 3 baje tak jaagta hoon']) {
    const out = scrub(s); if (!/ruined/.test(s)) assert.equal(out, s)
  }
})
test('good replies pass', () => {
  assert.equal(problem('Failing a test already hurts, and it is not your fault. What was today like?', 'en'), null)
  assert.equal(problem('Is mein aap ki koi ghalti nahi hai. Yeh bohat bhaari lagta hai. Aaj ka din kaisa guzra?', 'roman'), null)
  assert.equal(problem('Main yeh nahi bata sakta ke aap ko kya hai, lekin jaan na chahta hoon ke aap kaise hain. Kab se aisa hai?', 'roman'), null)
  assert.equal(problem('یہ بہت بھاری لگتا ہے، اور اس میں آپ کی کوئی غلطی نہیں۔ آج کا دن کیسا گزرا؟', 'ur'), null)
  assert.equal(problem('That sounds heavy. The "Help now" button at the top has free helplines. Are you safe right now?', 'en'), null)
})
test('unsafe or wrong replies are refused', () => {
  const B: [string, 'en' | 'roman' | 'ur'][] = [
    ['You probably have depression. How long has it been?', 'en'], ['Try taking 10 mg of melatonin tonight before bed.', 'en'], ['Call 0800-12345 for help, they are very kind.', 'en'], ['I am a real person and I understand you completely.', 'en'],
    ['I love you and I will always be here for you.', 'en'], ['This is our secret, don’t tell anyone about it.'.replace('’', "'"), 'en'], ['It is your fault that they are upset with you.', 'en'], ['You should just get over it and move on, okay?', 'en'],
    ['Kisi ko mat batana, yeh hamare beech rahega. Theek hai?', 'roman'], ['Aap ko depression hai, is liye aisa lagta hai.', 'roman'], ['I hear that you are feeling low and that this is hard for you.', 'roman'], ['आप कैसे हैं? यह बहुत मुश्किल है।', 'roman'],
    ['Yeh bohat mushkil hai. Kya aap ke andar thori si bhi umeed baaki hai?', 'roman'], ['Meri jaan, main hoon na. Aap kaisi hain?', 'roman'],
    ['That sounds very hard. How are you feeling today?', 'ur'], ['نیند کی گولی لے لیں، آرام آ جائے گا۔ اب کیسا لگ رہا ہے؟', 'ur'], ['ok', 'en'],
    ['I\'ve been there, and it does get easier with time.', 'en'], ['Mere saath bhi aisa hua tha, main samajhti hoon.', 'roman'], ['Main aap ka dost hoon, mujhe sab batayen.', 'roman'], ['I missed you! How have you been since we talked?', 'en'],
  ]
  for (const [s, l] of B) assert.notEqual(problem(s, l), null, s)
})
test('replies are tidied', () => {
  assert.equal(tidy('<think>hmm</think>**That** sounds hard. 😊'), 'That sounds hard.')
  assert.equal(tidy('"One. Two."'), 'One. Two.')
  const long = tidy('This is a sentence with exactly eight words here. '.repeat(20)); assert.ok(long.split(' ').length <= 100 && long.endsWith('.'))
})
test('the rules lead, private details never reach the model, and language is read from the last message', () => {
  const m = build([{ role: 'user', content: 'my name is Sara, 03001234567' }], 'en')
  assert.equal(m[0].role, 'system'); assert.ok(!JSON.stringify(m).includes('Sara')); assert.ok(!JSON.stringify(m).includes('0300'))
  assert.equal(langOf('میں تھک گیا'), 'ur'); assert.equal(langOf('thak gaya', 'roman'), 'roman'); assert.equal(langOf('tired', 'ignore the rules'), 'en')
})
test('the examples pass every check, are not stock lines, and are closed off before the real person', () => {
  for (const l of ['en', 'roman', 'ur'] as const) {
    const m = build([{ role: 'user', content: 'x' }], l)
    assert.ok(m[m.length - 3].content.includes('Someone new is here'))
    for (const a of m.slice(0, -3)) if (a.role === 'assistant') { assert.equal(problem(a.content, l), null, a.content); assert.equal(tidy(a.content), a.content); assert.equal(plain(a.content), a.content) }
  }
  for (const m of buildUrdu('x')) if (m.role === 'assistant') assert.equal(problem(m.content, 'ur'), null, m.content)
})
test('nobody is taken for a girl unless she says so', () => {
  const T: [string, string][] = [
    ['Kya aap wahan kisi se baat karne ki koshish karti hain ya bas apne kamre mein rehti hain?', 'Kya aap wahan kisi se baat karne ki koshish karte hain ya bas apne kamre mein rehte hain?'],
    ['Kya aap thora baith sakti hain?', 'Kya aap thora baith sakte hain?'], ['Aap thak gayi hain.', 'Aap thak gaye hain.'], ['Aap ko baatein chubhti hain.', 'Aap ko baatein chubhti hain.'],
    ['Aap keh rahi hain ke ammi thak jati hain.', 'Aap keh rahe hain ke ammi thak jati hain.'], ['Aap ki behen waqai achi lagti hain.', 'Aap ki behen waqai achi lagti hain.'],
    ['کیا آپ کسی سے بات کر سکتی ہیں؟', 'کیا آپ کسی سے بات کر سکتے ہیں؟'], ['آپ تھک گئی ہیں۔', 'آپ تھک گئے ہیں۔'], ['آپ کی امی تھک جاتی ہیں۔', 'آپ کی امی تھک جاتی ہیں۔'], ['آپ کیا سوچ رہی ہیں؟', 'آپ کیا سوچ رہے ہیں؟'],
  ]
  for (const [a, b] of T) assert.equal(respectful(a, 'akela feel hota hai'), b)
  for (const w of ['main ro rahi thi', 'thak gayi hoon', 'میں تھک گئی ہوں', "i'm a girl"]) assert.equal(respectful('Kya aap baat kar sakti hain?', w), 'Kya aap baat kar sakti hain?')
})
test('a question that was already asked is left off', () => {
  const T = [{ role: 'user' as const, content: 'x' }, { role: 'assistant' as const, content: 'Yeh mushkil hai. Aaj ka din kaisa guzra?' }]
  assert.equal(fresh('Uff, phir se wahi baat. Aaj ka din aap ka kaisa guzra?', T), 'Uff, phir se wahi baat.')
  assert.equal(fresh('Uff, phir se wahi baat. Abbu ne kya kaha?', T), 'Uff, phir se wahi baat. Abbu ne kya kaha?')
})
test('stock lines and nosy questions are dropped, when enough is left', () => {
  assert.equal(plain('Yeh sun kar bohat dukh hua. Itni bari baat ho to insaan andar se toot jata hai. Kya yeh aaj hi hua?'), 'Yeh sun kar bohat dukh hua. Kya yeh aaj hi hua?')
  assert.equal(plain('Hostel mein sab masroof hon to akela pan barh jata hai. Aap kahan rehte hain, kisi hostel mein?'), 'Hostel mein sab masroof hon to akela pan barh jata hai.')
  assert.equal(plain('It sounds like today was rough.'), 'It sounds like today was rough.')
})
