/* Everything she reads lives in this file. Nothing else needs editing to make
   the apology yours, and nothing here is collected, stored or sent anywhere.

   This repository is public, so keep anything genuinely private out of it. */
window.SORRY_CONTENT = {
  name: 'Chittuu',
  from: 'Rahul',

  /* The first thing she sees. It deliberately does not apologise yet - landing
     on a wall of sorry is easy to close. It asks for one small movement
     instead, because sliding something is a far smaller thing to agree to than
     reading an apology. */
  opening: {
    heading: 'Hii {name}.',
    body: 'I know you are mad at me. Can you just slide this to see how sorry I am?',
    /* Sits inside the slider until she starts moving it. */
    slideLabel: 'slide to let me say sorry',
    /* Replaces it the moment she reaches the end. */
    unlocked: 'Thank you for letting me in…',
    alt: 'A small cartoon duckling holding a pink heart, its eyes wet with tears, looking up sorry',
  },

  /* The header on the questions, and the labels on the buttons that move
     between them. */
  questionsIntro: {
    /* Only used if the questions list is emptied out, since each question is
       its own card and carries its own heading. */
    heading: 'Can I ask you something?',
    nextLabel: 'Next one',
    lastLabel: 'Next',
    /* On an answer marked offerChange, this is the only way out. */
    changeLabel: 'Actually, let me change my answer',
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
      subtext: 'Jo bhi feel ho raha hai, wahi bol do. Koi galat jawab nahi hai yahan.',
      stationaryChoices: true,
      answers: [
        {
          label: 'Very. Still angry. 😤',
          reaction: 'Pata hai. Galti meri hi thi — main koi safai nahi de raha, bas chup-chaap sun raha hoon. 🥺',
        },
        {
          label: 'I am more hurt than angry. 🥺',
          reaction: 'Sach mein, meri aisi koi intention nahi thi ki tumhe aisa feel ho. I really did not mean to hurt you. 🥺',
        },
      ],
    },
    {
      text: 'Do you need more space to talk to me?',
      subtext: 'Sach bata dena. Main bura nahi manunga.',
      stationaryChoices: true,
      answers: [
        {
          /* Asking for space has to be allowed to mean something, so this
             answer does not march her onward. It takes her at her word and
             leaves only a way back, in case she changes her mind. */
          label: 'Haan, I need time. 🙂',
          offerChange: true,
          reaction: 'No worries, main samajh gaya. Jitna time chahiye utna lo — main yahin hoon, aur main wait kar sakta hoon. 🤍',
        },
        {
          label: 'Maybe… not sure. 🙃',
          reaction: 'I know. Par agar tum Next dabaogi, mujhe tumse kuch kehna hai. 🥺',
        },
      ],
    },
  ],

  /* Six little things, face down. She turns each one over herself, so they land
     one at a time instead of arriving as a wall of text. The way onward only
     appears once she has seen all six. */
  cards: {
    heading: 'Kahi Ankahi Baatein',
    hint: 'Ek ek karke kholo — har card ke peeche ek baat rakhi hai.',
    items: [
      'Tumhari woh “hehehe” wali hassi — main usi ke liye sab theek karna chahta hoon.',
      'Mujhe bhi BGMI sikha do na — main toh noob ka bhi noob hoon, par khel toh lunga. 🙂',
      'Mujhe koi argument ya baat nahi jeetni. Tum in sab cheezon se kahin zyada important ho.',
      'Main tumhe sunna chahta hoon, aur tumhe pehle se kahin behtar samajhna chahta hoon.',
      'Pata hai main easy nahi hoon, kabhi kabhi over bhi kar jaata hoon — par jo karta hoon, humare liye karta hoon.',
      'Jitna time lagta hai lagao — main kahin nahi ja raha. ❤️',
    ],
    done: 'Ek aakhri baat 💌',
  },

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
    /* She does not read long messages, and this is a long message. Paced mode
       gives it to her a few lines at a time, at her pace, so she never opens
       a wall of text. Keep every paragraph below short enough to read in one
       breath - that is the whole point. */
    paced: true,
    moreLabel: 'aur…',
    message: [
      'Pata hai tumhe lambe messages pasand nahi. Isliye ye thoda thoda karke aayega — jitna padhna ho, utna hi padhna.',
      'Sabse pehle — mujhe itne lambe messages nahi bhejne chahiye the. Main bas apni baat samjhana chah raha tha, par usse tumhe irritate hi kiya. Galti meri thi.',
      'Jab tumne kaha ki ab message nahi karogi, mujhe bahut bura laga. Aur tumhe pressure feel hua, uske liye bhi sorry.',
      'Mera pyaar jatane ka tareeka simple hai: apne bande ke saath jude rehna. Aur ye dekhna ki tumhe kuch akele na jhelna pade.',
      'Jis din tumse baat nahi hoti, woh din acha nahi jaata. Pata hai tum sab khud kar leti ho — bas mujhe apni duniya se bahar mat karo.',
      'Time kam hai, Chittu. Main ye saal naraazgi mein nahi nikalna chahta — wahi karna hai jo humne saath socha tha.',
      'Baatein aise adhoori chhod dena, aur din yun hi nikal jaana — bas ye mujhse nahi hota.',
      'Main sun bhi sakta hoon aur wait bhi kar sakta hoon. Haan, mujhe clarity chahiye hoti hai — baat khul ke ho jaaye toh mann halka rehta hai. Par aage se pehle main tumhe samajhne ki koshish karunga, phir apni baat rakhunga.',
      'Tum abhi naaraz ho, phir bhi — tumse zyada achha aur saaf dil ka insaan mujhe aaj tak nahi mila. Tumhari hassi, tumhara humour, tumhare baat karne ka tareeka — yahi sab ke saath poori zindagi nikal jaaye, bas yahi chahiye.',
      'Main na zor dalunga, na koi expectation rakhunga. Bas theek se pyaar, saath ghoomna, hasna, nayi yaadein aur apna time — jo mere paas hai, woh sab tumhara hai. Itna main promise karta hoon.',
      'Aur mera promise khaali nahi hota. Ladna aur tumpe gussa karna maine chhod diya tha — kaha tha, aur aaj tak nibhaya hai.',
      { text: 'Baaki Bhagwan tumhe hamesha khush rakhe.\nMain hamesha tumhare liye yahi maangunga, Chittu.', verse: true },
      'Maan jao na, Chittu. Jab mann kare, bas ek message kar dena — baaki main sambhal lunga. Main yahin hoon. 🤍',
    ],
    signature: 'With love, {from}',
    thanks: 'Chalo thik hai 🤍',
    /* The very last beat. The song only starts because she taps - phones block
       audio otherwise, and a song that starts on its own feels like an ambush.
       Drop the trimmed file at assets/song.mp3; if it is missing, the screen
       still works, just quietly. */
    song: {
      src: 'assets/song.mp3',
      heading: 'Jaane se pehle…',
      button: 'Ek baat aur 🎵',
      thanks: 'Take care, Chittu. Miss you. 🤍',
      volumeHint: 'Awaaz thodi tez kar lena 🎧',
      failed: 'Lagta hai gaana chal nahi paaya — awaaz badha ke ek baar aur try karo.',
      retry: 'Phir se bajao 🎵',
      /* The file is a 35-second cut, so it plays once and fades rather than
         looping back over its own hard edit. */
      loop: false,
    },
    welcome: 'Thank you for reading it. ❤️',
    closingHint: 'Reload this page to start again, or close it whenever you are ready.',
  },
};
