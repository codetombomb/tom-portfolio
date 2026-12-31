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

export const careerStories = [
  {
    x: 245, title: "Office hours", setting: "2020 · Flatiron School",
    pages: [
      "I took Phase 1 twice. When I came back to Flatiron as a technical coach, I knew how it felt to be stuck on a lab.",
      "One of my favorite places to start was a simple question. What did you expect this line to do?",
    ],
  },
  {
    x: 720, title: "The chalkboard", setting: "2020–2023 · Software engineering instructor",
    pages: [
      "As an instructor, I taught students how to build full-stack apps with JavaScript, React, Ruby on Rails and Python.",
      "You can follow a request all the way from a button in the browser to a row in a database. That’s a pretty fun trip to draw on a chalkboard.",
    ],
  },
  {
    x: 1270, title: "The headset", setting: "July 2024 · Finalsite",
    pages: [
      "I joined Finalsite on the CMS support team. When the Enrollment team needed help during their busy season, I cross-trained.",
      "I’ve spent most of my time there since, working with schools on everything from applications to enrollment contracts.",
    ],
  },
  {
    x: 1790, title: "First pull request", setting: "Finalsite · Enrollment",
    pages: [
      "I wanted to see how the software I supported worked under the hood. I got the development environment running in my spare time and picked up a ticket.",
      "My first contribution made signature fields read-only while impersonating a user.",
    ],
  },
];

export const officeProjects: Memory[] = [
  {
    title: "Grapefruit",
    setting: "Finalsite · Chrome extension",
    pages: [
      "A school would send us a link to a page. To find it in the CMS, we needed its page ID. The URL didn’t give us that.",
      "I built a Chrome extension that reads the ID from the live page and puts it right in front of the support agent.",
    ],
  },
  {
    title: "Agent Assist",
    setting: "Finalsite · Hackathon prototype",
    pages: [
      "What if you could find a help article using the words a parent or school actually used in a ticket?",
      "For a hackathon, I used OpenAI embeddings to turn Enrollment articles and questions into vectors. The prototype compared them and returned related articles.",
    ],
  },
  {
    title: "EMS signatures",
    setting: "Finalsite · Enrollment development",
    pages: [
      "Impersonation lets a support agent see a form the way a family sees it. A signature field needs different rules from the rest of the form.",
      "I made signature fields read-only during impersonation so the person troubleshooting the form couldn’t sign for someone else.",
    ],
  },
];

export const careerBonus: Memory = {
  title: "Under the hood",
  setting: "Bonus memory · All six collected",
  pages: [
    "In the shop, someone might tell me their bike made a funny noise. I’d ask when it happened. Cold start? Under load? Every time?",
    "Now someone tells me a form isn’t working. Which account? Which step? Can we make it happen again? Turns out I still ask a lot of the same questions.",
  ],
};
