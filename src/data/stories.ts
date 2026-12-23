/* Bedtime stories, written for Serene and set in places people here know. Nothing happens in them, on purpose:
   there is no plot to follow and nobody to worry about, only a calm place to picture until sleep comes. */
import type { Mode } from '../services/sound'

export type StoryId = 'train' | 'rain' | 'boat'
export type Line = [en: string, ur: string]
export type Story = { id: StoryId; t: string; place: string; sound: Mode; lines: Line[] }

export const STORIES: Story[] = [
  {
    id: 'train', t: 'The night train', place: 'Over the Indus at Sukkur', sound: 'brown',
    lines: [
      ['It is late, and the train has just left the city behind.', 'رات گہری ہے، اور ریل ابھی ابھی شہر کو پیچھے چھوڑ کر نکلی ہے۔'],
      ['You have the lower berth by the window, and a blanket that smells faintly of sunlight.', 'کھڑکی کے پاس نیچے والی برتھ آپ کی ہے، اور کمبل میں ہلکی سی دھوپ کی خوشبو ہے۔'],
      ['There is nowhere to be until morning. The driver knows the way.', 'صبح تک کہیں پہنچنا نہیں۔ ڈرائیور کو راستہ معلوم ہے۔'],
      ['The wheels say the same soft thing again and again. Ta-tak, ta-tak.', 'پہیے ایک ہی نرم بات بار بار کہہ رہے ہیں۔ ٹھک ٹھک، ٹھک ٹھک۔'],
      ['Outside, a field goes by, then a tubewell, then one yellow bulb over somebody’s door.', 'باہر ایک کھیت گزرتا ہے، پھر ایک ٹیوب ویل، پھر کسی کے دروازے پر جلتا ایک پیلا بلب۔'],
      ['A chai seller walks softly down the carriage and does not call out. Everyone is resting.', 'ایک چائے والا ڈبے میں دبے پاؤں گزرتا ہے اور آواز نہیں لگاتا۔ سب آرام کر رہے ہیں۔'],
      ['Now the sound changes. The train is on the long bridge, and the Indus is under you, wide and dark and slow.', 'اب آواز بدل گئی ہے۔ ریل لمبے پل پر ہے، اور نیچے دریائے سندھ ہے، چوڑا، گہرا اور آہستہ۔'],
      ['The moon has come down to the water. It travels beside your window for a while.', 'چاند پانی پر اتر آیا ہے۔ کچھ دیر وہ آپ کی کھڑکی کے ساتھ ساتھ چلتا ہے۔'],
      ['This river has carried boats and songs and whole summers. It can carry today as well.', 'اس دریا نے کشتیاں، گیت اور پورے پورے موسم اٹھائے ہیں۔ یہ آج کا دن بھی اٹھا لے گا۔'],
      ['The bridge ends. The wheels go back to their soft words.', 'پل ختم ہوتا ہے۔ پہیے پھر اپنی نرم بات پر لوٹ آتے ہیں۔'],
      ['Your shoulders are heavy in a good way. The blanket is warm. The berth rocks you a little.', 'کندھے ایک اچھے بوجھ سے بھاری ہیں۔ کمبل گرم ہے۔ برتھ آپ کو ہلکا ہلکا جھلا رہی ہے۔'],
      ['There are many small stations before morning. You do not need to see any of them.', 'صبح سے پہلے بہت سے چھوٹے اسٹیشن آئیں گے۔ آپ کو ان میں سے کوئی دیکھنے کی ضرورت نہیں۔'],
    ],
  },
  {
    id: 'rain', t: 'Rain on the roof', place: 'A rooftop in old Lahore', sound: 'rain',
    lines: [
      ['All evening the air has been still. Now, far away, the first thunder rolls over, soft as a cupboard being moved upstairs.', 'شام بھر ہوا بند رہی۔ اب کہیں دور پہلی گرج سنائی دیتی ہے، جیسے اوپر کوئی آہستہ سے الماری سرکا رہا ہو۔'],
      ['Somebody laughs and pulls the charpai in from the open roof to the covered side.', 'کوئی ہنستا ہے اور چارپائی کو کھلی چھت سے برآمدے میں کھینچ لاتا ہے۔'],
      ['By the time the rain arrives, your head is already on the pillow.', 'بارش پہنچتی ہے تو آپ کا سر تکیے پر ہے۔'],
      ['First a few drops on the water tank. Then the neem tree. Then everywhere at once.', 'پہلے پانی کی ٹنکی پر چند قطرے۔ پھر نیم کے پیڑ پر۔ پھر ہر طرف ایک ساتھ۔'],
      ['The smell of wet earth comes up from the lane. Breathe it in slowly, and let it out even more slowly.', 'گلی سے گیلی مٹی کی خوشبو اٹھتی ہے۔ آہستہ سے سانس اندر، اور اس سے بھی آہستہ باہر۔'],
      ['A gutter begins to sing in the corner. It only knows one song.', 'کونے میں پرنالہ گنگنانے لگتا ہے۔ اسے بس ایک ہی گیت آتا ہے۔'],
      ['Down in the kitchen, somebody covers the pot and turns off the last light.', 'نیچے باورچی خانے میں کوئی دیگچی ڈھانپتا ہے اور آخری بتی بجھا دیتا ہے۔'],
      ['A lantern by the stairs moves a little in the wind. Its circle of gold moves with it.', 'سیڑھیوں کے پاس ایک لالٹین ہوا میں ذرا سی ہلتی ہے، اور اس کا سنہری دائرہ بھی۔'],
      ['The rain has nothing to finish. It falls because falling is what rain does.', 'بارش کو کچھ پورا نہیں کرنا۔ وہ بس برستی ہے، کیونکہ بارش یہی کرتی ہے۔'],
      ['The cool reaches your feet, and the sheet comes up to your shoulders.', 'ٹھنڈک پیروں تک آتی ہے، اور چادر کندھوں تک اوپر آ جاتی ہے۔'],
      ['Far away, the thunder says goodnight and goes to some other town.', 'دور کہیں گرج شب بخیر کہہ کر کسی اور شہر چلی جاتی ہے۔'],
      ['The leaves go on dripping. One. And one. And one.', 'پتوں سے پانی ٹپکتا رہتا ہے۔ ایک۔ پھر ایک۔ پھر ایک۔'],
    ],
  },
  {
    id: 'boat', t: 'The slow boat', place: 'Keenjhar Lake, near Thatta', sound: 'waves',
    lines: [
      ['The lake is so flat tonight that the stars cannot tell which sky is theirs.', 'آج جھیل اتنی ساکن ہے کہ ستاروں کو معلوم نہیں کون سا آسمان ان کا ہے۔'],
      ['You are in a wide wooden boat with cushions along the bottom, and old Chacha Qadir has the long pole.', 'آپ لکڑی کی ایک چوڑی کشتی میں ہیں جس کے فرش پر گدے بچھے ہیں، اور لمبا بانس بوڑھے چاچا قادر کے ہاتھ میں ہے۔'],
      ['He has done this for fifty years. He does not need a light.', 'وہ پچاس برس سے یہی کام کر رہے ہیں۔ انہیں روشنی کی ضرورت نہیں۔'],
      ['The pole goes down, touches, and lifts. The boat slides forward as if it had thought of it by itself.', 'بانس نیچے جاتا ہے، تہہ کو چھوتا ہے، اور اٹھ آتا ہے۔ کشتی یوں آگے سرکتی ہے جیسے یہ خیال اسے خود آیا ہو۔'],
      ['Reeds brush along the side. Shhh, they say. Shhh.', 'سرکنڈے کشتی کو چھو کر گزرتے ہیں۔ شش، وہ کہتے ہیں۔ شش۔'],
      ['The air is cool and smells of water and woodsmoke.', 'ہوا ٹھنڈی ہے، اور اس میں پانی اور لکڑی کے دھوئیں کی خوشبو ہے۔'],
      ['The things you said today, and the things left unsaid, stay behind on the bank. They will keep until morning.', 'جو باتیں آج کہی گئیں، اور جو رہ گئیں، وہ کنارے پر ٹھہر گئی ہیں۔ صبح تک وہیں رہیں گی۔'],
      ['On the far shore someone has left a small fire to go to sleep on its own.', 'دور کنارے پر کسی نے چھوٹی سی آگ کو خود ہی سو جانے کے لیے چھوڑ دیا ہے۔'],
      ['Chacha Qadir hums a line of an old song, forgets the next one, and hums the first again.', 'چاچا قادر ایک پرانے گیت کا ایک مصرع گنگناتے ہیں، اگلا بھول جاتے ہیں، اور پہلا پھر گنگنانے لگتے ہیں۔'],
      ['In the middle of the lake he rests the pole across his knees and lets the boat be.', 'جھیل کے بیچ وہ بانس گھٹنوں پر رکھ لیتے ہیں اور کشتی کو اس کے حال پر چھوڑ دیتے ہیں۔'],
      ['There is nothing you have to hold up now. The boat is holding you.', 'اب آپ کو کچھ اٹھانا نہیں۔ کشتی نے آپ کو تھام رکھا ہے۔'],
      ['It turns slowly, once, the way you turn over in sleep.', 'وہ آہستہ سے ایک چکر لیتی ہے، جیسے کوئی نیند میں کروٹ لے۔'],
    ],
  },
]
