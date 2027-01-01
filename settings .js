/* =========================================================
   SETTINGS - change anything you want in this file only.
   Everything here is text, pictures, date or colors.
   After you save the file, refresh the page. That's it.
   ========================================================= */

window.GIFT_SETTINGS = {

  /* The greeting at the top of the main page */
  greeting: {
    title: "Happy New Year, Sara",                                                   // big title
    subtitle: "A little gift is waiting for you. Open the surprises one by one."     // small line under the title
  },

  /* The countdown to midnight */
  countdown: {
    target: "2027-01-01T00:00:00",              // date and time in her own clock. Change the year for next New Year.
    labels: { days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds" },
    zeroText: "Happy New Year!"                 // shown when the countdown reaches zero
  },

  /* The opening screen: picture, text and buttons */
  opening: {
    step1: { image: "opening-1-cat-envelope.jpg.jpg",  text: "Do you want to open the gift?" },
    step2: { image: "opening-2-suuuure-cat.jpg.jpg",   text: "are you suuuuure ?" },
    step3: { image: "opening-3-glasses-cat.jpg.jpg",   text: "be a good kitty and press yes" },
    step4: { image: "opening-4-heart-cat.jpg.jpg",     text: "good kitty", continueText: "Continue" },
    yesText: "Yes",
    noText: "No"
  },

  /* Text on the closed surprise cards before she opens them */
  surpriseCover: {
    text: "Tap to open",
    count: "Surprise {n} of {total}"            // {n} = card number, {total} = how many surprise cards
  },

  /* The surprise cards, opened one by one. Add or remove cards freely. */
  surprises: [
    { image: "surprise-1-first-meeting.jpg.jpg",       text: "remember our first meeting ?" },
    { image: "surprise-2-told-me-about-you.jpg.jpg",   text: "and when you told me everything about yourself ?" },
    { image: "surprise-3-playing-and-chatting.jpg.jpg", text: "and when I was playing and chatting with you 😂" },
    { image: "surprise-4-trying-to.jpg.jpg",           text: "or when you were trying to 😉🌚" }
  ],

  /* The last surprise card, shown after all surprise cards are open */
  lastSurprise: {
    image: "surprise-5-wish-rose-kitten.jpg.jpg",
    text: "would you like to spend another 365 days with me Sara ?",
    yesText: "Yes",
    hint: "Tap the gift"                        // small hint above the pink gift card envelope
  },

  /* The personal wish, shown inside the pink gift card envelope */
  wish: {
    text: "I wish us a lovely year forever and ever , only us without caring about others opinions or anything , happy new year Sara I love you 🤍"
  },

  /* Falling snow */
  snow: {
    count: 70,                                  // how many snowflakes. More = fuller screen.
    speed: 1                                    // 1 = normal. 2 = faster. 0.5 = slower.
  },

  /* Colors. Any color here changes the whole app. */
  colors: {
    bgTop: "#fff4e6",          // top of the background (cream)
    bgBottom: "#ffd8c0",       // bottom of the background (peach)
    text: "#5a2a1c",           // main text
    muted: "#8a5a48",          // small text
    heading: "#b8472a",        // big greeting title
    accent: "#ef7d4e",         // orange accent
    accentDark: "#c9542b",     // darker orange, used for the countdown numbers
    accentSoft: "#ffc59e",     // soft peach
    yes: "#3aa856",            // green "Yes" button
    no: "#e04b41",             // red "No" button
    card: "#fffaf3",           // surprise card background
    cardInner: "#fff4f8",      // wish card background
    envelope: "#ff9fc1",       // pink envelope
    envelopeDark: "#f0739f",   // darker pink
    flap: "#ff86b3"            // envelope flap
  }
};
