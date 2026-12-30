export type Memory = {
  title: string;
  setting: string;
  pages: string[];
};

export const garageStories = [
  {
    x: 180,
    object: "Textbook",
    title: "First tools",
    setting: "2007–2009 · Motorcycle Mechanics Institute",
    pages: [
      "Before I wrote code, I studied motorcycles. At Motorcycle Mechanics Institute, I focused on Honda and BMW.",
      "Learning how the parts fit together was one thing. Figuring out which one was causing a problem was the fun part.",
    ],
  },
  {
    x: 615,
    object: "Toolbox",
    title: "On the shop floor",
    setting: "2009 · Motorcycle shop",
    pages: [
      "In 2009, I started working on motorcycles professionally. I’d spend the next decade in the industry.",
      "A bike won’t start. Is it getting fuel? Is there a spark? Years later, I’d recognize that same process when I started debugging code.",
    ],
  },
  {
    x: 1210,
    object: "Service counter",
    title: "What does it sound like?",
    setting: "2009–2019 · Service desk",
    pages: [
      "I also worked as a service advisor. When someone told me their bike was making a weird noise, I had to find out when it happened.",
      "Only on a cold start? Every time you brake? Getting someone to walk me through a problem is still a big part of my work in software support.",
    ],
  },
  {
    x: 1900,
    object: "Drawing",
    title: "My daughter’s question",
    setting: "2019 · At home",
    pages: [
      "My daughter asked me how Nintendo games were made. I wanted to know the answer, too.",
      "That question got me interested in learning to program. And now you’re playing a game I helped build about how it all started.",
    ],
  },
  {
    x: 2360,
    object: "Laptop",
    title: "From wrenches to websites",
    setting: "December 2019 · Last days in the shop",
    pages: [
      "In December 2019, I left the motorcycle industry to pursue software engineering.",
      "My next stop was Flatiron School. I was about to find out what it felt like to be a beginner again.",
    ],
  },
];

export const bonusMemory: Memory = {
  title: "Starting over",
  setting: "Behind the scenes · Flatiron School",
  pages: [
    "I had to take the first phase of bootcamp twice.",
    "A little later, I was back at Flatiron helping students through the same material. I started as a technical coach and became a software engineering instructor.",
  ],
};
