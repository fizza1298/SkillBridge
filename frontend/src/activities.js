export const activities = [
  {
    id: "roster", path: "roster", title: "Read a roster", icon: "calendar", tone: "purple",
    scene: "A roster tells you when you work. Find your name and check your times.",
    table: [
      ["Name", "Start", "Finish", "Break"],
      ["Mia", "8 am", "12 pm", "10 am"],
      ["Alex", "10 am", "4 pm", "1 pm"],
      ["Jordan", "12 pm", "6 pm", "3 pm"],
    ],
    questions: [
      { context: "You are Alex. Look at your row.", prompt: "When do you start?", options: ["8 am", "10 am", "12 pm"], answer: 1, why: "Alex starts at 10 am." },
      { context: "You are Alex. Look at your row.", prompt: "When is your break?", options: ["10 am", "3 pm", "1 pm"], answer: 2, why: "Alex has a break at 1 pm." },
      { context: "You can’t work on Wednesday.", prompt: "What do you do?", options: ["Tell your boss as soon as you can.", "Wait until Wednesday.", "Change the roster yourself."], answer: 0, why: "Tell your boss early so they can plan." },
    ],
  },
  {
    id: "email", path: "email", title: "Write an email", icon: "mail", tone: "peach",
    scene: "You need to change your Friday shift. Let’s write an email to Sam, your boss.",
    questions: [
      { context: "You want to change your Friday shift.", prompt: "Pick a subject for your email.", options: ["Important", "Friday shift change", "Hi"], answer: 1, why: "This tells Sam what your email is about." },
      { context: "You start at 9 am. You need to start at 11 am.", prompt: "What do you ask Sam?", options: ["Can you fix my roster?", "I’ll come in later.", "Can I start at 11 am instead of 9 am?"], answer: 2, why: "Sam needs to know both times." },
      { context: "Sam hasn’t said yes yet.", prompt: "How do you end the email?", options: ["Can you let me know? Thanks, Alex", "See you at 11.", "Never mind."], answer: 0, why: "Ask Sam to let you know if the change is okay." },
    ],
    example: "Subject: Friday shift change\n\nHi Sam,\nCan I start at 11 am on Friday instead of 9 am?\nCan you let me know?\nThanks,\nAlex",
    draft: true,
  },
  {
    id: "help", path: "ask-for-help", title: "Ask for help", icon: "chat", tone: "mint",
    scene: "Sam, your boss, asks you to close the café. You need help with the till.",
    questions: [
      { message: "Can you close the café tonight?", prompt: "What do you say to Sam?", options: ["Can you show me how to close the till?", "I’ll press a few buttons.", "I’ll leave it open."], answer: 0, why: "Tell Sam which task you need help with." },
      { message: "First, open the report.", context: "You can’t find the report.", prompt: "What do you ask?", options: ["Is it done?", "Can you show me where it is?", "Can I go home?"], answer: 1, why: "Ask Sam to show you where to look." },
      { message: "Open the report. Then count the cash.", prompt: "How can you check you got it right?", options: ["Walk away.", "Say nothing.", "Report first, then cash. Is that right?"], answer: 2, why: "Say the steps back so Sam can check them." },
    ],
  },
];
