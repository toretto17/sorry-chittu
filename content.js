/* Everything she reads lives in this file. Nothing else needs editing to make
   the apology yours, and nothing here is collected, stored or sent anywhere.

   This repository is public, so keep anything genuinely private out of it. */
window.SORRY_CONTENT = {
  name: 'Chittuu',
  from: 'Rahul',

  /* The first thing she sees. It deliberately does not apologise yet - landing
     on a wall of sorry is easy to close. This only asks for a minute. */
  opening: {
    eyebrow: 'I know you are upset with me',
    heading: 'Hey, {name}.',
    body: 'I am not here to argue or explain myself. Give me two minutes and then you can go back to being angry with me, I promise.',
    button: 'Fine. Two minutes.',
    caption: '"He has been sitting here waiting to say sorry."',
    alt: 'A golden retriever puppy looking up with its ears down, waiting to be forgiven',
  },

  /* The header on the questions, and the labels on the buttons that move
     between them. */
  questionsIntro: {
    eyebrow: 'Before I say it properly',
    heading: 'Can I ask you two things?',
    body: 'No tricks. You can be as honest as you want.',
    nextLabel: 'Next one',
    lastLabel: 'Okay, I am listening',
    /* Shown only if the questions list below is emptied out. */
    emptyBody: 'No questions today. Straight to what he wanted to say.',
    emptyButton: 'Show me what he wrote',
  },

  /* Each question needs `text` and an `answers` array; each answer needs a
     `label` and a `reaction`.

     An answer with `stayOnQuestion: true` and a `reactions` array keeps her on
     the question and cycles a different line each time she picks it, so she can
     stay angry as long as she likes without hitting a dead end.

     A question with `playfulNo: true` gets a No button that moves away from the
     cursor, with `taunts` cycling underneath it. Only the Yes answer moves the
     page on. */
  questions: [
    {
      text: 'First, honestly — how angry are you right now?',
      subtext: 'There is no wrong answer here. I would like to know what I am working with.',
      stationaryChoices: true,
      answers: [
        {
          label: 'Very. Still angry. 😤',
          stayOnQuestion: true,
          reactions: [
            'That is fair. I am not going to tell you not to be.',
            'Okay. I am still here.',
            'Take your time. I am not going anywhere.',
            'You are allowed to stay angry and still hear me out.',
            'I know. I would be too.',
          ],
        },
        {
          label: 'A little. 🙃',
          reaction: 'A little is honest. Thank you for that.',
        },
        {
          label: 'I am more hurt than angry. 🥺',
          reaction: 'That one is harder to hear, and it is the one I needed to know.',
        },
      ],
    },
    {
      text: 'Will you let me say sorry properly?',
      playfulNo: true,
      answers: [
        {
          label: 'Go on then. ❤️',
          reaction: 'Thank you. Give me one more screen.',
        },
      ],
      noLabel: 'No. 😤',
      taunts: [
        'Okay, but the button is going to keep running.',
        'It has decided it is not taking no today.',
        'Still running. It is very committed.',
        'The puppy told it to do that. Not me.',
        'You can keep trying. It has nowhere to be.',
        'Arre, ek baar toh sun lo. 🥺',
        'It will stop the second you say yes.',
      ],
    },
  ],

  /* Optional. Drop photos into assets/gallery/ and list them here, and the
     photo chapter switches itself on. Leave `photos` empty and the page skips
     straight from the questions to the letter, with nothing broken in between. */
  gallery: {
    photos: [],
    audioSrc: null,
    youtube: null,
    songTitle: '',
    secondsPerPhoto: 4.5,
    teaser: 'There is one more thing.',
    invitation: 'Show me',
    memory: 'I kept these.',
    reveal: 'Us, before all this.',
    revealNote: 'I did not want you to forget this part.',
  },

  /* The letter. This is the part that actually matters - replace it with what
     you want to say to her, in your own words.

     A plain string is a paragraph. An object { text: '...', verse: true } is
     centred with its line breaks kept, for song lines or anything you want set
     apart. */
  finale: {
    prompt: 'Last screen, I promise.',
    button: 'Read what he wrote 💌',
    title: 'I am sorry, {name}.',
    message: [
      'I have been going over it all day, and I keep landing in the same place: I was wrong, and the way I said it made it worse.',
      'I am not going to list reasons. Reasons are just a nicer word for excuses when someone is already hurt.',
      'What I actually want you to know is that I heard you. Not the argument, you. The part underneath it that you were trying to tell me before I started defending myself.',
      'I would rather be the person who fixes this than the person who wins it.',
      'Take whatever time you need. I am not going anywhere, and I am not keeping score.',
    ],
    signature: 'With love, {from}',
    thanks: 'Okay.',
    welcome: 'Thank you for reading it. ❤️',
    closingHint: 'Reload this page to start again, or close it whenever you are ready.',
  },
};
