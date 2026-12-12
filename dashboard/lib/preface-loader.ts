export interface PrefaceData {
  title: string;
  text: string;
  /** The series of the text. A book prints this preface only when its own series matches (D-S6-2). */
  series: string;
}

const PREFACE_DATA: Record<string, PrefaceData> = {
  A1: {
    title: "Origins — Your Journey Starts Here",
    series: 'Origins',
    text: `Every hero's story begins somewhere. Welcome to Origins, the first stage of your Reading Advantage journey.

This workbook is designed for learners who are just beginning to read in English. Each article is approximately 250 words—short enough to feel achievable, long enough to build real reading skill. Reading Advantage is built on the principle of extensive reading: learning English naturally by reading a lot at the right level. You do not need to understand every word. Focus on meaning, enjoy the content, and trust that your ability will grow with each page you read.

How the Workbook and App Work Together

Your teacher will display the Reading Advantage app on the classroom screen and guide you through each lesson step-by-step. You will follow along in your workbook, listening to audio, marking the article, and completing activities. Think of the app as your guide and the workbook as your practice space where you write, collect vocabulary, and build skills.

Understanding the Lesson Flow

Each lesson follows 13 steps organized into 4 color-coded phases:

Phase 1 - Activate (Steps 1-4): Rate your interest in the topic, preview key vocabulary, listen to the article with audio, and collect new words you discover.

Phase 2 - Engage (Steps 5-7): Read more carefully, write the main idea of each paragraph, collect useful sentences, and ask language questions.

Phase 3 - Assess (Steps 8-9): Answer multiple choice comprehension questions and write a short answer to show your understanding.

Phase 4 - Practice (Steps 10-13): Practice vocabulary through matching and fill-in-the-blank exercises, work with sentences, write a longer response, and reflect on what you learned.`
  },
  A2: {
    title: "Quest — Your Quest Awaits",
    series: 'Quest',
    text: `You have taken your first steps. Now it is time to set out on your quest.

This workbook is designed for learners who are ready to move beyond the basics and explore a wider range of topics. At the Quest level, you will read longer texts (around 350-400 words) that challenge you while remaining understandable. Extensive reading remains at the heart of your learning. When you read texts at the right level, your brain naturally absorbs new vocabulary and grammar patterns. The goal is steady progress, not perfection.

How the Workbook and App Work Together

Your teacher will guide the class through the Reading Advantage app displayed at the front of the room. You will follow along in your workbook, participating in discussions, marking the article, and completing written activities. The workbook provides space for note-taking, practice exercises, and writing that complement the digital experience your teacher leads.

Understanding the Lesson Flow

Each lesson follows 13 steps organized into 4 color-coded phases:

Phase 1 - Activate (Steps 1-4): Activate prior knowledge, preview vocabulary before reading, listen to the article with audio support, and collect new words you encounter.

Phase 2 - Engage (Steps 5-7): Analyze each paragraph's main idea, identify useful sentences for practice, and ask questions about language patterns.

Phase 3 - Assess (Steps 8-9): Demonstrate comprehension through multiple choice questions and develop a short written response with sentence starters provided.

Phase 4 - Practice (Steps 10-13): Reinforce vocabulary through matching and context exercises, practice sentence structures, complete an extended writing task, and reflect on your learning.`
  },
  B1: {
    title: "Adventure — Your Adventure's in Sight",
    series: 'Adventure',
    text: `You are no longer just learning to read—you are reading to discover.

The Adventure level is designed for learners who are becoming independent readers. Texts in this workbook range from 500-600 words and explore topics that ask you to think beyond the surface. At this stage, extensive reading becomes especially powerful. As you read more, you begin to acquire vocabulary and grammar naturally through repeated exposure. Each article is chosen to stretch your ability while keeping reading enjoyable.

How the Workbook and App Work Together

Your teacher uses the Reading Advantage app to lead each lesson on the classroom screen, orchestrating activities that blend whole-class discussion, individual work, and collaborative learning. Your workbook serves as your personal thinking and practice space—a place to annotate articles, develop responses, and build language skills that transfer beyond the classroom.

Understanding the Lesson Flow

Each lesson follows 13 steps organized into 4 color-coded phases:

Phase 1 - Activate (Steps 1-4): Activate background knowledge and interest, preview and predict with key vocabulary, experience the article through audio-supported reading, and identify unfamiliar vocabulary for further study.

Phase 2 - Engage (Steps 5-7): Engage in close reading to extract main ideas from each paragraph, curate useful sentences that demonstrate valuable language patterns, and formulate questions about grammar or vocabulary.

Phase 3 - Assess (Steps 8-9): Demonstrate comprehension through multiple choice questions that test inference and detail, then construct a thoughtful short answer that synthesizes information from the text.

Phase 4 - Practice (Steps 10-13): Consolidate vocabulary through contextualized exercises, manipulate sentence structures to internalize patterns, produce extended writing that applies lesson vocabulary and concepts, and reflect on learning outcomes.`
  },
  B2: {
    title: "Hero — You're the Hero in the Story",
    series: 'Hero',
    text: `At this level, you step into a leadership role in your own learning.

Hero is designed for upper-intermediate readers who are ready to engage with complex ideas and authentic-style texts. Articles range from 650-1000 words and address topics that require critical thinking and nuanced understanding. Extensive reading at this level accelerates growth. When you read widely and consistently, your vocabulary expands rapidly and your understanding of structure, style, and rhetorical strategies deepens.

How the Workbook and App Work Together

Your teacher orchestrates lessons using the Reading Advantage app, but at this level, you are expected to take greater initiative—asking probing questions, making connections across texts, and pushing your thinking beyond surface comprehension. The workbook is your intellectual workspace where you analyze arguments, evaluate evidence, develop sophisticated responses, and refine your academic writing skills.

Understanding the Lesson Flow

Each lesson follows 13 steps organized into 4 color-coded phases:

Phase 1 - Activate (Steps 1-4): Activate relevant schema and evaluate initial interest, engage with sophisticated vocabulary in context, process complex text through audio-supported reading, and strategically select vocabulary that advances your academic or professional goals.

Phase 2 - Engage (Steps 5-7): Analyze paragraph-level argumentation and information structure, identify sentences that exemplify advanced grammar or rhetorical techniques, and generate language questions that explore subtle distinctions in meaning or usage.

Phase 3 - Assess (Steps 8-9): Demonstrate comprehension of both explicit content and implicit meaning through multiple choice questions, then produce a well-reasoned short answer that synthesizes information and presents a defensible position.

Phase 4 - Practice (Steps 10-13): Master academic and sophisticated vocabulary through challenging contextualized exercises, analyze and manipulate complex sentence structures, develop extended analytical or persuasive writing, and evaluate personal learning growth.`
  },
  C1: {
    title: "Legend — Join the Legion of Learners",
    series: 'Legend',
    text: `Few reach this stage. Welcome to Legend.

This workbook is designed for advanced readers ready to engage with demanding texts similar to those written for educated native speakers. Articles range from 800-1200 words and explore abstract, academic, and specialized topics. At this level, extensive reading refines intuition. You are not just learning new words—you are developing sensitivity to tone, register, style, implication, and the subtle architecture of sophisticated discourse.

How the Workbook and App Work Together

Your teacher facilitates lessons using the Reading Advantage app, but you are expected to function as an autonomous learner—generating insights, challenging assumptions, synthesizing across disciplines, and contributing meaningfully to intellectual discourse. The workbook is your analytical laboratory where you deconstruct arguments, evaluate rhetorical choices, craft nuanced responses, and hone precision in academic and professional writing.

Understanding the Lesson Flow

Each lesson follows 13 steps organized into 4 color-coded phases:

Phase 1 - Activate (Steps 1-4): Activate disciplinary knowledge and critical stance, engage with sophisticated and low-frequency vocabulary in specialized contexts, process dense text through audio support, and curate vocabulary strategically based on academic, professional, or intellectual priorities.

Phase 2 - Engage (Steps 5-7): Analyze how arguments are constructed, evidence is deployed, and rhetorical moves are executed at the paragraph level; identify sentences that demonstrate masterful control of grammar, effective use of hedging or emphasis, or elegant expression; and formulate questions that explore register, collocation, connotation, pragmatic function, or discourse-level phenomena.

Phase 3 - Assess (Steps 8-9): Demonstrate sophisticated comprehension of both propositional content and pragmatic meaning through multiple choice questions, then construct an analytical or evaluative short answer that demonstrates critical thinking and precise expression.

Phase 4 - Practice (Steps 10-13): Command nuanced vocabulary distinctions and specialized terminology through demanding exercises, analyze and produce sophisticated sentence structures with attention to rhetorical effect, develop extended academic or professional writing, and synthesize learning into transferable insights.`
  }
};

export function getPrefaceByCefrLevel(cefrLevel: string | null | undefined): PrefaceData | null {
  if (!cefrLevel) {
    return null;
  }

  const normalizedLevel = cefrLevel.toUpperCase().trim();
  
  if (PREFACE_DATA[normalizedLevel]) {
    return PREFACE_DATA[normalizedLevel];
  }

  if (normalizedLevel === 'PRE-A1') {
    return PREFACE_DATA['A1'];
  }

  return null;
}

/**
 * The preface of a book, chosen only when the series of the book matches the series of the text
 * (decision D-S6-2, track primary_v2_look_20261020). The A1 text belongs to Origins, so a Quest
 * book at A1 gets no preface page. The old selection stays for its other callers (row R27).
 * @param seriesName The series of the book, from project.json. The compile route falls back to 'Reading Advantage'.
 * @param cefrLevel The CEFR level of the book.
 * @returns The preface when the level and the series both match, else null.
 */
export function getPrefaceBySeries(
  seriesName: string | null | undefined,
  cefrLevel: string | null | undefined
): PrefaceData | null {
  const preface = getPrefaceByCefrLevel(cefrLevel);
  if (!preface || !seriesName) {
    return null;
  }

  return preface.series.toLowerCase() === seriesName.trim().toLowerCase() ? preface : null;
}
