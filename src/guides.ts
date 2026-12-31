// The words on the breathing and yoga pages. Cautions marked in the Common Yoga Protocol
// (Ministry of Ayush) are kept in full. Other lines follow NCCIH, MedlinePlus and NHS advice, or are
// ordinary care, and always point to a doctor or a trained teacher.

export interface Safety { avoid: string; bp: string; pregnant: string; baby: string }
export interface Phase { say: string; seconds: number; way: 'in' | 'out'; side?: 'left' | 'right' }
export interface Practice {
  id: string; name: string; also: string; about: string; figure: 'seat' | 'nostril';
  safety: Safety; steps: string[]; rounds: number[]; paces: { label: string; phases: Phase[] }[]; note?: string;
}
export interface Pose { id: string; name: string; also: string; about: string; alt: string; safety: Safety; steps: string[]; easier: string }

const both = (seconds: [number, number], out = 'Breathe out through your nose'): Phase[] => [
  { say: 'Breathe in through your nose', seconds: seconds[0], way: 'in' }, { say: out, seconds: seconds[1], way: 'out' }];
const nostrils = (i: number, o: number): Phase[] => [
  { say: 'Breathe in, left nostril', seconds: i, way: 'in', side: 'left' }, { say: 'Breathe out, right nostril', seconds: o, way: 'out', side: 'right' },
  { say: 'Breathe in, right nostril', seconds: i, way: 'in', side: 'right' }, { say: 'Breathe out, left nostril', seconds: o, way: 'out', side: 'left' }];

const ASK = 'Ask your doctor or a prenatal yoga teacher first.';

export const PRACTICES: Practice[] = [
  {
    id: 'equal-breathing', name: 'Equal breathing', also: 'Sama Vritti', figure: 'seat',
    about: 'The in-breath and the out-breath take the same time. This is the easiest one to begin with. The traditional form also holds the breath. This beginner version does not.',
    safety: {
      avoid: 'Leave it for another day if you are ill, dizzy or short of breath. If you have a lung or heart condition, ask your doctor first.',
      bp: 'Do not hold your breath. Keep every breath soft.',
      pregnant: `${ASK} Never hold your breath.`,
      baby: 'Keep it gentle, and stop if you feel light-headed.',
    },
    steps: ['Sit comfortably with your back and head straight. A chair is fine.', 'Close your eyes and relax your shoulders.', 'Breathe in slowly through your nose for a count of 4.', 'Breathe out slowly through your nose for a count of 4. That is one round.'],
    rounds: [5, 10, 15], paces: [{ label: '4 in, 4 out', phases: both([4, 4]) }],
  },
  {
    id: 'anulom-vilom', name: 'Alternate nostril breathing', also: 'Anulom Vilom, or Nadi Shodhana', figure: 'nostril',
    about: 'You breathe through one nostril at a time and change sides after each in-breath.',
    safety: {
      avoid: 'Wait until you are well if your nose is blocked or you have a cold. If you have a lung or heart condition, ask your doctor first.',
      bp: 'Do not hold your breath between sides. Stay with 4 in, 4 out.',
      pregnant: `${ASK} Never hold your breath.`,
      baby: 'Keep it gentle, and stop if you feel light-headed.',
    },
    steps: ['Sit comfortably with your back and head straight. Rest your left hand on your left knee.', 'Fold the index and middle fingers of your right hand. Your thumb closes the right nostril. Your ring and little fingers close the left.', 'Close the right nostril. Breathe in through the left.', 'Close the left nostril and open the right. Breathe out through the right.', 'Breathe in through the right.', 'Close the right nostril and open the left. Breathe out through the left. That is one round.'],
    rounds: [5, 10, 15],
    paces: [{ label: '4 in, 4 out', phases: nostrils(4, 4) }, { label: '4 in, 8 out', phases: nostrils(4, 8) }],
    note: 'Beginners should keep both breaths equal. Move to 4 in, 8 out only after regular practice, when it feels easy.',
  },
  {
    id: 'bhramari', name: 'Humming bee breath', also: 'Bhramari', figure: 'seat',
    about: 'You hum softly as you breathe out, like a bee. Many people find it settling before sleep or after a busy day.',
    safety: {
      avoid: 'Do not do this if you have a nose or ear infection.',
      bp: 'Hum softly and do not stretch the out-breath until you strain.',
      pregnant: ASK,
      baby: 'Keep it gentle, and stop if you feel light-headed.',
    },
    steps: ['Sit comfortably with your eyes closed and your mouth gently closed.', 'Breathe in deeply through your nose.', 'Breathe out slowly while you make a deep, steady humming sound. That is one round.'],
    rounds: [3, 5], paces: [{ label: '4 in, 6 out', phases: both([4, 6], 'Hum as you breathe out') }],
    note: 'Five rounds is the usual amount, so this counter stops there.',
  },
  {
    id: 'sheetali', name: 'Cooling breath', also: 'Sheetali', figure: 'seat',
    about: 'You breathe in through a rolled tongue, which feels cool, and out through your nose.',
    safety: {
      avoid: 'Do not do this if you have a severe cold, a cough or tonsillitis. If you have asthma, ask your doctor first, and skip it in cold or dusty air.',
      bp: 'If your blood pressure is often low, ask your doctor first. Do not hold your breath.',
      pregnant: ASK,
      baby: 'Keep it gentle, and stop if you feel light-headed.',
    },
    steps: ['Sit comfortably with your hands on your knees.', 'Put your tongue out a little and roll the sides up to make a tube.', 'Breathe in slowly through the tube.', 'Take your tongue in and close your mouth. Breathe out slowly through both nostrils. That is one round.'],
    rounds: [5, 10], paces: [{ label: '4 in, 4 out', phases: [{ say: 'Breathe in through your rolled tongue', seconds: 4, way: 'in' }, { say: 'Close your mouth. Out through your nose', seconds: 4, way: 'out' }] }],
    note: 'Not everyone can roll their tongue. If you can’t, choose equal breathing instead.',
  },
];

export const POSES: Pose[] = [
  {
    id: 'tadasana', name: 'Palm tree pose', also: 'Tadasana', alt: 'A person standing with arms stretched overhead and heels raised, seen from the side',
    about: 'A full stretch from your toes to your fingers. It is the base for the other standing poses.',
    safety: {
      avoid: 'Keep your heels on the floor if you have arthritis, varicose veins or vertigo.',
      bp: 'Ask your doctor first if it is high or not controlled. Lower your arms if you feel dizzy.',
      pregnant: `${ASK} Keep your heels down and stand near a wall.`,
      baby: 'Start when you feel ready. Keep your heels down until your balance is back.',
    },
    steps: ['Stand with your feet 2 inches apart.', 'Breathe in and lift your arms in front to shoulder level. Interlock your fingers and turn your palms outwards.', 'Still breathing in, raise your arms above your head and lift your heels.', 'Stay for 10 to 30 seconds.', 'Bring your heels down. Breathe out, release your fingers and lower your arms.'],
    easier: 'Keep your heels on the floor.',
  },
  {
    id: 'vrikshasana', name: 'Tree pose', also: 'Vrikshasana', alt: 'A person balancing on one leg with the other foot on the inner thigh and palms joined overhead',
    about: 'A balancing pose that asks for steady attention.',
    safety: {
      avoid: 'Do not do this if you have arthritis or vertigo, or if you fall easily.',
      bp: 'Ask your doctor first if it is high. Join your palms at your chest instead of overhead.',
      pregnant: `${ASK} Only with a wall or a helper beside you, because a fall could hurt you both.`,
      baby: 'Your balance may take time to return. Use a wall.',
    },
    steps: ['Stand with your feet 2 inches apart. Look at one point in front of you.', 'Breathe out, bend your right leg and place the foot high on your inner left thigh.', 'Breathe in, raise your arms and join your palms.', 'Stay for 10 to 30 seconds and breathe normally.', 'Breathe out and lower your arms, then your foot. Repeat on the other side.'],
    easier: 'Rest your foot below the knee, on the inner calf, and hold a wall. Do not press your foot against the knee.',
  },
  {
    id: 'marjari', name: 'Cat and cow', also: 'Marjaryasana and Bitilasana', alt: 'A person on hands and knees, moving between a rounded back and a gently lowered belly',
    about: 'A slow movement for a stiff back, guided by your breath.',
    safety: {
      avoid: 'Ask a doctor first if you have a recent injury to your back, neck, knees, wrists or shoulders. Never throw your head back.',
      bp: 'Move slowly and keep breathing. Come up gradually.',
      pregnant: `${ASK} Keep the movement small and do not let your belly sink low.`,
      baby: 'After a caesarean, ask your doctor or midwife first.',
    },
    steps: ['Come onto your hands and knees. Hands under your shoulders, knees under your hips.', 'Breathe in. Let your belly lower a little and lift your chest and head.', 'Breathe out. Round your back and bring your chin towards your chest.', 'Repeat slowly 5 to 10 times.'],
    easier: 'Put a folded blanket under your knees. If your wrists hurt, rest on your fists.',
  },
  {
    id: 'vajrasana', name: 'Thunderbolt pose', also: 'Vajrasana', alt: 'A person kneeling and sitting back on the heels with an upright back and hands on the knees',
    about: 'A steady seat for quiet breathing or meditation.',
    safety: {
      avoid: 'Do not do this if you have piles, knee pain, knee arthritis or an ankle injury.',
      bp: 'No special caution in our source. Breathe normally.',
      pregnant: `${ASK} Stop if your knees or ankles ache or swell.`,
      baby: 'Wait until sitting is comfortable, especially if you had stitches.',
    },
    steps: ['Sit with your legs stretched out in front.', 'Fold your right leg and place the foot under your right hip. Do the same on the left.', 'Let your big toes touch and sit between your heels.', 'Rest your hands on your knees. Keep your back upright.', 'To finish, lean a little to the right and take out your left leg, then your right.'],
    easier: 'Place a cushion between your hips and heels.',
  },
  {
    id: 'shashankasana', name: 'Hare pose', also: 'Shashankasana', alt: 'A person sitting on the heels and folded forward with the chin near the floor and arms stretched ahead',
    about: 'A quiet forward fold from the kneeling seat.',
    safety: {
      avoid: 'Do not do this if you have sudden back pain or arthritis in your knees. Ask your doctor first if you have glaucoma or vertigo, because your head goes low.',
      bp: 'Do not do this if it is high and not controlled. Your head goes low. Otherwise, ask first and come up slowly.',
      pregnant: 'Not this one. It presses on the belly.',
      baby: 'Wait for your doctor or midwife to say it is fine, especially after a caesarean. It can also press on full breasts.',
    },
    steps: ['Sit in thunderbolt pose. Move your knees wide apart and keep your big toes touching.', 'Breathe in and place your palms on the floor between your knees.', 'Breathe out and fold forward with your arms stretched ahead. Rest your chin on the floor.', 'Stay as long as it is comfortable, and breathe normally.', 'Breathe in and come up slowly.'],
    easier: 'Rest your forehead on a cushion and go only as low as you like.',
  },
  {
    id: 'bhujangasana', name: 'Easy cobra pose', also: 'Sarala Bhujangasana', alt: 'A person lying on the front with forearms on the floor and the head and chest lifted',
    about: 'A gentle back bend with your forearms on the floor. This is the beginner form of cobra.',
    safety: {
      avoid: 'Do not do this if you have a hernia or ulcers, or for 2 to 3 months after surgery on your abdomen.',
      bp: 'Ask your doctor first if it is high. Do not stay up long or hold your breath.',
      pregnant: 'Not this one. You lie on your belly.',
      baby: 'After a caesarean, wait at least 2 to 3 months and ask your doctor. If you are breastfeeding, try it after a feed, and stop if lying on your front hurts.',
    },
    steps: ['Lie on your stomach with your legs together and your forehead on the floor.', 'Place your palms and elbows on the floor beside you.', 'Breathe in and slowly lift your head and chest, up to the navel. Your hands do not move.', 'Stay comfortably and breathe normally. Keep your legs firm.', 'Breathe out and lower your forehead to the floor. Rest.'],
    easier: 'Lift only your head and upper chest.',
  },
  {
    id: 'setubandhasana', name: 'Bridge pose', also: 'Setu Bandhasana', alt: 'A person lying on the back with feet flat and hips raised, shoulders and head on the floor',
    about: 'You lie on your back and lift your hips to make a bridge.',
    safety: {
      avoid: 'Do not do this if you have an ulcer or a hernia. Ask your doctor first if you have a neck injury.',
      bp: 'Do not do this if it is high and not controlled. Your heart is higher than your head. Otherwise, ask first.',
      pregnant: 'Not this one without a prenatal teacher. You lie flat on your back.',
      baby: 'Ask at your 6-week check. After a caesarean, wait until your doctor agrees.',
    },
    steps: ['Lie on your back. Bend your knees and bring your heels near your hips.', 'Hold your ankles. Keep your knees and feet in line.', 'Breathe in and slowly raise your hips and back.', 'Stay for 10 to 30 seconds and breathe normally. Your shoulders, neck and head stay on the floor.', 'Breathe out and slowly come down.'],
    easier: 'If you can’t reach your ankles, rest your arms on the floor beside you. Do not turn your head while your hips are up.',
  },
  {
    id: 'shavasana', name: 'Resting pose', also: 'Shavasana', alt: 'A person lying flat on the back with arms and legs apart and palms up, seen from above',
    about: 'Finish here every time. There is nothing to do but rest.',
    safety: {
      avoid: 'If lying flat hurts your back or makes breathing hard, bend your knees or lie on your side.',
      bp: 'Suitable for most people. Get up slowly, by rolling to your side first.',
      pregnant: 'In later pregnancy, do not lie flat on your back. Rest on your side with pillows.',
      baby: 'Suitable when lying down is comfortable.',
    },
    steps: ['Lie on your back with your arms and legs comfortably apart.', 'Turn your palms up and close your eyes.', 'Relax your whole body, one part at a time.', 'Notice your breath and let it slow down by itself.', 'Stay until you feel rested.'],
    easier: 'Put a pillow under your knees and a thin one under your head.',
  },
];

export const SOURCES: [string, string][] = [
  ['Common Yoga Protocol, Ministry of Ayush, Government of India', 'https://www.mea.gov.in/images/pdf/common-yoga-protocol-english.pdf'],
  ['Yoga: Effectiveness and Safety, NCCIH, US National Institutes of Health', 'https://www.nccih.nih.gov/health/yoga-effectiveness-and-safety'],
  ['Yoga for health, MedlinePlus', 'https://medlineplus.gov/ency/patientinstructions/000876.htm'],
  ['Exercise in pregnancy, NHS', 'https://www.nhs.uk/pregnancy/keeping-well/exercise/'],
  ['Keeping fit and healthy with a baby, NHS', 'https://www.nhs.uk/conditions/baby/support-and-services/keeping-fit-and-healthy-with-a-baby/'],
  ['Cat-cow stretch, Cleveland Clinic', 'https://health.clevelandclinic.org/cat-cow-stretch'],
];
