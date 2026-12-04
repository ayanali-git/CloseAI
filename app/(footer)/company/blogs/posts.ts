export const posts = [
  {
    slug: "introducing-closeai-the-nextgen-ai-assistant",
    title: "Introducing CloseAI: The NextGen AI assistant",
    category: "Product",
    date: "2026-08-20",
    intro: "Today we are releasing Frontier Chat, a new model trained to provide highly accurate, nuanced, and safe conversational interactions.",
    body: "Try giving Frontier Chat a task that takes a few turns. Ask it to outline a presentation, then tell it who will be in the audience and how much time you have. The second answer should reflect those details while keeping the purpose of the first draft intact.",
  },
  {
    slug: "advancements-in-multimodal-vision-models",
    title: "Advancements in Multimodal Vision Models",
    category: "Research",
    date: "2026-08-15",
    intro: "Our latest research explores how vision models can better understand spatial reasoning and context in complex images.",
    body: "A photo of a desk illustrates the challenge. Identifying a mug and a notebook is one task. Deciding whether the mug is on the notebook or just behind it requires interpreting overlap, scale, and perspective together. Asking a model to describe those cues makes its interpretation easier to check.",
  },
  {
    slug: "commitment-to-ai-safety-guidelines",
    title: "Commitment to AI Safety Guidelines",
    category: "Trust and Transparency",
    date: "2026-08-02",
    intro: "An update on our ongoing efforts to establish robust safety guidelines and benchmarks for future AI models.",
    body: "A helpful benchmark starts with a concrete expectation. For a question with missing context, the desired behavior might be a clarifying question. Comparing responses against that expectation helps reviewers distinguish a careful answer from a confident guess.",
  },
  {
    slug: "editing-a-draft-with-closeai",
    title: "Editing a draft with CloseAI",
    category: "Product",
    date: "2026-07-28",
    intro: "A good editing request gives the model a reader, a goal, and a boundary.",
    body: "Paste a paragraph and ask for two versions for a specific reader. Name the facts and wording that must stay. Comparing the two versions side by side makes it easier to pick a tone and spot details that disappeared in the edit.",
  },
  {
    slug: "what-a-chart-leaves-out",
    title: "What a chart leaves out",
    category: "Research",
    date: "2026-07-21",
    intro: "Reading the axis labels is only the first step in understanding a chart.",
    body: "When discussing a chart, ask for the unit, date range, and denominator before asking for a conclusion. A line can rise because more people joined a service even as usage per person falls. A follow-up question about the denominator changes what you can reasonably infer.",
  },
  {
    slug: "from-notes-to-a-project-brief",
    title: "From notes to a project brief",
    category: "Intelligence",
    date: "2026-07-14",
    intro: "Turn a loose collection of meeting notes into a brief your team can review.",
    body: "Ask CloseAI to separate decisions, open questions, and next steps. Have it quote the note behind each decision. If the notes omit an owner or a deadline, leave that field open for the team to fill in.",
  },
  {
    slug: "writing-feedback-someone-can-act-on",
    title: "Writing feedback someone can act on",
    category: "Company",
    date: "2026-07-07",
    intro: "One concrete example can explain a confusing interaction better than a long description.",
    body: "Include the task you were trying to finish, the step that surprised you, and what you expected to see. A short example with identifying details removed gives the reader enough context to retrace the interaction.",
  },
  {
    slug: "when-does-a-chat-response-feel-fast",
    title: "When does a chat response feel fast?",
    category: "Engineering",
    date: "2026-07-02",
    intro: "Two answers can take the same time to finish and still feel very different to read.",
    body: "Time a response from the moment you send a question. Mark when the first word appears and when the last sentence arrives. A long wait before the first word calls for a different investigation than a stream that starts immediately and pauses between sentences.",
  },
  {
    slug: "what-to-crop-before-sharing-a-screenshot",
    title: "What to crop before sharing a screenshot",
    category: "Terms and Policies",
    date: "2026-06-25",
    intro: "A screenshot of one error can capture an entire workspace.",
    body: "Start with the smallest rectangle that still shows the problem. Keep the error message and the control that triggered it in the frame. Before sending, open the cropped image and check the remaining tabs, account names, and notifications for details you meant to keep private.",
  },
  {
    slug: "turning-class-notes-into-practice-questions",
    title: "Turning class notes into practice questions",
    category: "Education",
    date: "2026-06-18",
    intro: "Use a short passage from your notes to practice recalling an idea before rereading it.",
    body: "Pick one concept and ask CloseAI for a question that requires an example. Answer from memory, then compare your explanation with the original passage. Use the part you missed to write tomorrow’s first practice question.",
  },
  {
    slug: "asking-a-better-follow-up-question",
    title: "Asking a better follow-up question",
    category: "Product",
    date: "2026-06-17",
    intro: "If an answer feels too broad, point to the sentence you want to explore.",
    body: "Take a response about planning a workshop. Select the sentence about choosing activities and ask for one example that works with six people in twenty minutes. Keeping that sentence in view gives the next turn a starting point and a clear constraint.",
  },
  {
    slug: "keeping-a-decision-log",
    title: "Keeping a decision log",
    category: "Intelligence",
    date: "2026-06-16",
    intro: "Meeting notes often record the outcome and lose the reason behind it.",
    body: "Give CloseAI a set of notes and ask it to extract the options considered, the final choice, and the reason someone gave. Check each reason against the original wording. Leave an empty entry where the notes are silent so the team knows what to revisit.",
  },
  {
    slug: "walking-through-a-page-with-a-keyboard",
    title: "Walking through a page with a keyboard",
    category: "Engineering",
    date: "2026-06-15",
    intro: "A short keyboard walkthrough can reveal where a familiar page becomes hard to use.",
    body: "Start at the address bar and press Tab until you reach the first action. Open it, make a choice, and close it. Watch the focus indicator throughout. If it disappears, record the last control that had focus and the key you pressed.",
  },
  {
    slug: "two-explanations-for-the-same-idea",
    title: "Two explanations for the same idea",
    category: "Education",
    date: "2026-06-14",
    intro: "An example can show whether two explanations really say the same thing.",
    body: "Choose a concept from a lesson and ask for an explanation for a beginner and one for a specialist. Give both readers the same concrete example. Check whether the beginner version still predicts the outcome the specialist version describes.",
  },
  {
    slug: "making-assumptions-visible-in-an-estimate",
    title: "Making assumptions visible in an estimate",
    category: "Research",
    date: "2026-06-13",
    intro: "A single estimate can hide several decisions about the inputs.",
    body: "Estimate the time needed to review a stack of documents. Write down the number of documents, the typical length, and the minutes per page. Change one input at a time. The input that moves the answer most is the one worth measuring more carefully.",
  },
  {
    slug: "building-an-example-without-personal-data",
    title: "Building an example without personal data",
    category: "Terms and Policies",
    date: "2026-06-12",
    intro: "A useful support example can fit in just a few invented rows.",
    body: "If a table sorts incorrectly, build a smaller table with made-up names and the same date formats. Try the sort again. Once it shows the same behavior, share the little table and the sort steps without including the original records.",
  },
  {
    slug: "reading-a-draft-in-your-own-voice",
    title: "Reading a draft in your own voice",
    category: "Product",
    date: "2026-06-11",
    intro: "A polished draft can still sound unlike its author.",
    body: "Read one paragraph aloud and mark any phrase you would never use in conversation. Give CloseAI a sentence you would say instead and ask it to revise that paragraph. Read it aloud again before applying the change across the draft.",
  },
  {
    slug: "choosing-examples-for-an-evaluation",
    title: "Choosing examples for an evaluation",
    category: "Trust and Transparency",
    date: "2026-06-10",
    intro: "The examples in an evaluation shape what a good score tells you.",
    body: "For a summarization task, include a note with two conflicting dates. Decide beforehand that a good summary should mention the conflict. Save that expectation alongside the note so reviewers can judge the answer against the same criterion.",
  },
  {
    slug: "what-belongs-in-a-handoff-note",
    title: "What belongs in a handoff note?",
    category: "Company",
    date: "2026-06-09",
    intro: "A teammate picking up unfinished work needs to know where to start.",
    body: "Write the last step that worked, the question still open, and the file or screen where the next step begins. Ask someone outside the project to read the note and describe their first action. Their answer tells you which detail to add.",
  },
  {
    slug: "comparing-options-with-one-set-of-criteria",
    title: "Comparing options with one set of criteria",
    category: "Intelligence",
    date: "2026-06-08",
    intro: "A side-by-side comparison works best when every option answers the same questions.",
    body: "Before sharing your shortlist, write three criteria that would change your choice. Ask CloseAI to compare the options using only the evidence you supply. Mark unanswered criteria as open questions and use those questions to guide your next conversation.",
  },
  {
    slug: "saving-space-for-images-before-they-arrive",
    title: "Saving space for images before they arrive",
    category: "Engineering",
    date: "2026-06-07",
    intro: "An image can move a whole page when the browser learns its dimensions late.",
    body: "Reserve the cover’s aspect ratio as soon as the card renders. Try the page with images delayed and scroll to the next heading. When the cover appears, the heading should stay where you left it.",
  },
  {
    slug: "building-a-second-practice-problem",
    title: "Building a second practice problem",
    category: "Education",
    date: "2026-06-06",
    intro: "Changing one detail can turn a familiar exercise into a fresh test.",
    body: "Solve a practice problem, then ask for a version with one assumption changed. Predict which part of your solution needs to change before you start calculating. Compare the two solutions and write down the point where their reasoning diverges.",
  },
  {
    slug: "finding-the-missing-detail-in-a-request",
    title: "Finding the missing detail in a request",
    category: "Product",
    date: "2026-06-05",
    intro: "One well-chosen question can save several rounds of rewriting.",
    body: "Try a request such as drafting an event invitation. Before drafting, ask CloseAI which missing detail would change the wording most. An invitation for returning members may need only a time and place, while newcomers may need an introduction.",
  },
  {
    slug: "who-is-represented-in-a-sample",
    title: "Who is represented in a sample?",
    category: "Research",
    date: "2026-06-04",
    intro: "A survey result is easier to interpret when you know how people entered the sample.",
    body: "Compare feedback collected after a completed signup with feedback from visitors on the first screen. People who left partway through are missing from the first group. Record that difference before comparing satisfaction scores.",
  },
  {
    slug: "checking-the-margins-of-a-shared-document",
    title: "Checking the margins of a shared document",
    category: "Terms and Policies",
    date: "2026-06-03",
    intro: "Information outside the main text is easy to overlook when preparing a document for sharing.",
    body: "Review the headers, footers, comments, and suggested edits in the version you plan to send. Open the exported copy and look through it from the recipient’s point of view. A clean main paragraph can still sit under a header with a private project name.",
  },
  {
    slug: "writing-down-the-case-that-broke-the-rule",
    title: "Writing down the case that broke the rule",
    category: "Engineering",
    date: "2026-06-02",
    intro: "An unusual input is easier to remember when it comes with an expected result.",
    body: "Suppose a list puts an untitled item first. Record the smallest list that shows the issue and decide where untitled items belong. Keep that example with the sorting rule so future changes can be checked against the same expectation.",
  },
  {
    slug: "checking-a-summary-against-the-source",
    title: "Checking a summary against the source",
    category: "Intelligence",
    date: "2026-06-01",
    intro: "The hardest details to spot in a short summary are often the qualifiers that disappeared.",
    body: "Choose a sentence with a deadline or a condition and find the matching passage in the source. Compare who must act, by when, and under which conditions. Restore any qualifier that would change the reader’s next action.",
  },
];

export const topics = Array.from(new Set(posts.map(post => post.category)));
export const years = Array.from(new Set(posts.map(post => post.date.slice(0, 4)))).sort().reverse();

export function toCategorySlug(category: string) {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function categoryFromSlug(slug: string) {
  return topics.find(topic => toCategorySlug(topic) === slug);
}

export function coverUrl(title: string) {
  return `https://api.dicebear.com/10.x/glass/svg?seed=${encodeURIComponent(title)}`;
}

export function displayDate(date: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(date));
}
