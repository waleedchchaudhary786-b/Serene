import json, glob, re
K=json.load(open('tools/i18n/keep.json'))
UR={}
for f in sorted(glob.glob('tools/i18n/tr/*.txt')):
    for line in open(f, encoding='utf8'):
        line=line.rstrip('\n')
        if not line.strip(): continue
        n,_,u=line.partition('\t')
        if not n.strip().isdigit(): continue
        en=K[int(n)][0]
        if u.strip(): UR[en]=u.strip()
# whole sentences for animated headings: ‹ › marks the accented words
EXTRA = {
 'How was ‹today?›': 'آج کا دن ‹کیسا رہا؟›',
 'One slow breath can ‹change the room.›': 'ایک آہستہ سانس ‹ماحول بدل سکتی ہے۔›',
 'Why the loop is ‹so hard to leave.›': 'یہ چکر ‹توڑنا اتنا مشکل کیوں ہے؟›',
 'What’s going on ‹right now?›': '‹اس وقت› کیا چل رہا ہے؟',
 'Five rooms, ‹open any time.›': 'پانچ کمرے، ‹ہر وقت کھلے۔›',
 'You don’t have to carry this': 'آپ کو یہ بوجھ',
 '‹alone.›': '‹اکیلے نہیں اٹھانا۔›',
 'If today is ‹heavy,› call.': 'اگر آج کا دن ‹بھاری ہے،› تو کال کریں۔',
 'unclenched.': 'ڈھیلے ہیں۔', 'Dec': 'دسمبر', 'Nov': 'نومبر',
 'Talking with family': 'گھر والوں سے بات', 'Mood and worry check': 'مزاج اور فکر کی جانچ',
 'Private two-minute check-in · PHQ-9 and GAD-7': 'دو منٹ کا نجی چیک اِن · PHQ-9 اور GAD-7',
 'Words for Ammi and Abbu, myths and what is true': 'امی ابو سے بات کے الفاظ، غلط فہمیاں اور سچ',
 'Breathe out': 'سانس باہر نکالیں', 'Breathe in': 'سانس اندر لیں',
}
PATTERNS = [
 ('{0}: {1}. Tap to turn.', '{0}: {1}۔ پلٹنے کے لیے چھوئیں۔'),
 ('WhatsApp {0}', '{0} کو واٹس ایپ'), ('Remove {0}', '{0} کو ہٹائیں'), ('Forum space · {0}', 'فورم کی جگہ · {0}'),
 ('We\'ll nudge you daily at {0}. The message just says "A minute for yourself?"', 'ہم آپ کو روز {0} پر یاد دلائیں گے۔ پیغام میں بس لکھا ہو گا ”اپنے لیے ایک منٹ؟“'),
 ('Hi, I’m {0}. I’m here to listen, or you can pick a common question below. I’m automated, not a person.', 'سلام، میں {0} ہوں۔ میں سننے کے لیے یہاں ہوں، یا آپ نیچے سے کوئی عام سوال چن سکتے ہیں۔ میں خودکار ہوں، انسان نہیں۔'),
 ('Chat with {0}, the Serene companion', '{0} سے بات کریں، Serene کا ساتھی'), ('{0}, the Serene companion', '{0}، Serene کا ساتھی'),
 ('{0} means {1}', '{0} کا مطلب ہے {1}'), ('last review · {0}', 'آخری جائزہ · {0}'),
 ('{0} here. Pick one, there are no wrong answers.', '{0} یہاں ہے۔ کوئی ایک چنیں، کوئی جواب غلط نہیں۔'),
 ('· {0} hidden', '· {0} چھپی ہوئی'), ('Right now it feels about {0} out of 10{1}.', 'اس وقت یہ تقریباً 10 میں سے {0} لگ رہا ہے{1}۔'),
 (', mostly about {0}', '، زیادہ تر {0} کے بارے میں'), ('{0} small things done today', 'آج {0} چھوٹے کام کیے'),
 ('Sleep and stress across the week, {0}', 'ہفتے بھر کی نیند اور دباؤ، {0}'), ('{0}, tap to choose again', '{0}، دوبارہ چننے کے لیے چھوئیں'),
 ("Today's weather: {0}", 'آج کا موسم: {0}'), ('My staying-well plan {0}', 'ٹھیک رہنے کا میرا منصوبہ {0}'),
 ('We’ll nudge you at {0}.', 'ہم آپ کو {0} پر یاد دلائیں گے۔'), ('We’ll nudge you at {0} each day.', 'ہم آپ کو روز {0} پر یاد دلائیں گے۔'),
 ('{0} parked', '{0} رکھی گئیں'), ('{0} replies', '{0} جوابات'), ('Reply as {0}…', '{0} کے نام سے جواب دیں…'),
 ('My safety plan {0}', 'میرا حفاظتی منصوبہ {0}'), ('Open now · until {0}', 'ابھی کھلی · {0} تک'), ('Closed · opens {0} {1}', 'بند · کھلے گی {0} {1}'),
 ('Hi, I’m {0}. {1} This is a quiet space to say what’s on your mind. There are no wrong words, and you can stop any time. How are you feeling right now?', 'سلام، میں {0} ہوں۔ {1} یہ دل کی بات کہنے کی ایک خاموش جگہ ہے۔ کوئی لفظ غلط نہیں، اور آپ جب چاہیں رک سکتے ہیں۔ اس وقت آپ کیسا محسوس کر رہے ہیں؟'),
 ('about {0}', '{0} کے بارے میں'), ('{0} says', '{0} کا مشورہ'), ('{0} is here with you.', '{0} آپ کے ساتھ ہے۔'),
 ('Thank you for telling me. {0} out of 10 is a lot to carry{1}. I’m here, and if it gets to feel unsafe, a person on a helpline can help more than I can. What is weighing on you most right now?', 'بتانے کا شکریہ۔ 10 میں سے {0} اٹھانے کو بہت ہے{1}۔ میں یہاں ہوں، اور اگر غیر محفوظ لگنے لگے تو ہیلپ لائن پر کوئی انسان مجھ سے زیادہ مدد کر سکتا ہے۔ اس وقت سب سے زیادہ کیا بوجھ ہے؟'),
 ('Thanks for checking in. Somewhere in the middle{0} can still be tiring. What’s been on your mind?', 'حال بتانے کا شکریہ۔ بیچ کی حالت{0} بھی تھکا سکتی ہے۔ ذہن میں کیا چل رہا ہے؟'),
 ('I’m glad it feels fairly settled right now. Is there anything{0} you’d like to talk through, even something small?', 'اچھا ہے کہ اس وقت کافی ٹھہراؤ ہے۔ کیا{0} کچھ ہے جس پر بات کرنا چاہیں، چاہے چھوٹی سی بات؟'),
 ('From {0} to {1}.', '{0} سے {1}۔'),
 ('{0}h ago', '{0} گھنٹے پہلے'), ('{0}d ago', '{0} دن پہلے'), ('{0}m ago', '{0} منٹ پہلے'), ('Call {0}', '{0} پر کال کریں'),
 ('woke up {0} time{1} in the night', 'رات میں {0} بار آنکھ کھلی'),
 ('{0} ({1}) on {2}: {3} out of {4}, {5}.{6} I would like to talk about this.', '{0} ({1})، {2}: {4} میں سے {3}، {5}۔{6} میں اس بارے میں بات کرنا چاہوں گا۔'),
]
UR.update(EXTRA)
# patterns added per feature, as [["English with {0}", "Urdu with {0}"], ...]
for pat_path in sorted(glob.glob('tools/i18n/patterns-*.json')):
    PATTERNS += [tuple(x) for x in json.load(open(pat_path))]
# extra.json plus any extra-<feature>.json, so features built side by side never edit the same file
for extra_path in sorted(glob.glob('tools/i18n/extra*.json')):
    UR.update(json.load(open(extra_path)))
# labels used to open or end with a symbol; the page now draws an icon there, so the words stand alone
SYM = '[✦◌§♡↻☾◎☼●○→]'
for en in [k for k in UR if re.match(SYM + ' ', k) or re.search(' [✦◌]$', k)]:
    strip = lambda x: re.sub(' [✦◌]$', '', re.sub('^' + SYM + ' ', '', x))
    if strip(en) not in UR: UR[strip(en)] = strip(UR[en])
out = '/* Urdu for Serene, written by hand for this site (not machine translated). Keys are the English as it appears on the page.\n   ‹ › marks the accented words of animated headings. Patterns use {0}, {1} for the parts that change. Generated by tools/i18n; edit the source lists, not this file. */\n'
out += 'export const UR: Record<string, string> = ' + json.dumps(UR, ensure_ascii=False, indent=0) + '\n'
out += 'export const PATTERNS: [string, string][] = ' + json.dumps(PATTERNS, ensure_ascii=False, indent=0) + '\n'
open('src/i18n/ur.ts','w').write(out)
print('entries', len(UR), 'patterns', len(PATTERNS))
