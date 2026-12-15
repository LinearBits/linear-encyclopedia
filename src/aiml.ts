import type { TechSkillDef } from './types.js';

export const AIML_SKILLS: readonly TechSkillDef[] = [
  {
    id: 'machine-learning',
    name: 'Machine Learning',
    lexiconName: 'Machine Learning',
    kind: 'concept',
    categoryIds: ['ai-ml', 'data'],
    aliases: ['ml'],
    summary: 'Building models that learn patterns from data to make predictions.',
    description:
      'Machine learning fits models to data so systems can classify, regress, rank, or cluster without hand-coded rules for every case. Production ML also includes data quality, evaluation, monitoring, and feedback loops — not just training a model once.',
    whenToUse: [
      'Problems with labeled (or structured) data where patterns beat brittle rule engines.',
      'Personalization, forecasting, anomaly detection, and ranking at scale.',
    ],
    whenNot: [
      'Simple deterministic business rules — a spreadsheet or if/else is clearer and cheaper.',
    ],
    pitfalls: [
      {
        title: 'Data leakage',
        detail: 'Training features that encode the label (or future info) produce fake metrics.',
      },
      {
        title: 'Optimizing the wrong metric',
        detail:
          'Accuracy on imbalanced data can hide failure; pick metrics that match the product cost.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Train/validation/test — why split, and what is leakage?',
        notes: 'Held-out data estimates generalization; never peek test during tuning.',
      },
      {
        prompt: 'Bias–variance tradeoff in plain language?',
        notes: 'Underfit vs overfit; regularization and model capacity manage the tradeoff.',
      },
    ],
    cheatSheet: [
      { term: 'Supervised learning', meaning: 'Learn a mapping from features to labeled targets.' },
      { term: 'Overfitting', meaning: 'Memorizes train data; generalizes poorly.' },
      { term: 'Feature', meaning: 'Input signal used by the model to make a prediction.' },
    ],
    docsUrl: 'https://scikit-learn.org/stable/getting_started.html',
    reviewPoints: [
      {
        point: 'Train/test split',
        detail: 'Evaluate on held-out data; never leak test data into training.',
      },
      {
        point: 'Overfitting',
        detail:
          'A model that memorizes training data generalizes poorly; use regularization/validation.',
      },
      {
        point: 'Bias–variance',
        detail: 'Underfitting (high bias) vs overfitting (high variance) tradeoff.',
      },
    ],
    related: [
      { toId: 'python', kind: 'pairs_with' },
      { toId: 'pytorch', kind: 'related' },
      { toId: 'tensorflow', kind: 'related' },
      { toId: 'llms', kind: 'related' },
    ],
    icon: 'BrainCircuit',
  },
  {
    id: 'llms',
    name: 'LLMs',
    lexiconName: 'LLMs',
    kind: 'concept',
    categoryIds: ['ai-ml'],
    aliases: ['large language models', 'llm'],
    summary: 'Large language models — building with or fine-tuning models like GPT and Claude.',
    description:
      'Large language models are neural networks trained on vast text corpora to predict tokens, enabling chat, coding help, extraction, and agents. Shipping LLM products means prompt design, retrieval, evaluation, cost/latency control, and safety — not just calling an API.',
    whenToUse: [
      'Language tasks: summarization, extraction, coding assistants, chat, and tool-using agents.',
      'When retrieval + generation (RAG) can ground answers in your own documents.',
    ],
    whenNot: [
      'Strictly deterministic calculations or compliance-critical logic that must never hallucinate without verification.',
    ],
    pitfalls: [
      {
        title: 'Hallucinations as facts',
        detail: 'Fluent answers can be wrong; verify with retrieval, tools, or human review.',
      },
      {
        title: 'Unbounded context and cost',
        detail: 'Stuffing huge prompts burns tokens; chunk, retrieve, and cache deliberately.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'When do you use prompting/RAG vs fine-tuning?',
        notes: 'Prompt/RAG for knowledge; fine-tune for style/format/behavior on a domain.',
      },
      {
        prompt: 'How would you evaluate an LLM feature in production?',
        notes: 'Offline golden sets, online metrics, human review, latency/cost budgets.',
      },
    ],
    cheatSheet: [
      { term: 'Token', meaning: 'Subword unit the model reads/writes; billing often per token.' },
      { term: 'Context window', meaning: 'Max tokens of prompt + completion the model can use.' },
      { term: 'RAG', meaning: 'Retrieve relevant docs, then generate conditioned on them.' },
    ],
    docsUrl: 'https://platform.openai.com/docs/guides/text',
    reviewPoints: [
      {
        point: 'Tokens and context',
        detail: 'Models operate on tokens with a bounded context window.',
      },
      { point: 'RAG', detail: 'Retrieval-augmented generation grounds answers in your own data.' },
      {
        point: 'Prompt vs fine-tune',
        detail: 'Prompt/RAG for knowledge; fine-tune for behavior/format.',
      },
    ],
    related: [
      { toId: 'nlp', kind: 'related' },
      { toId: 'machine-learning', kind: 'prerequisite' },
      { toId: 'python', kind: 'pairs_with' },
      { toId: 'pytorch', kind: 'related' },
    ],
    icon: 'Sparkles',
  },
  {
    id: 'nlp',
    name: 'NLP',
    lexiconName: 'NLP',
    kind: 'concept',
    categoryIds: ['ai-ml'],
    aliases: ['natural language processing'],
    summary: 'Natural language processing — teaching software to understand and generate text.',
    description:
      'NLP covers tokenization, classification, entity recognition, translation, search, and generation over human language. Modern NLP is dominated by transformer models and LLMs, but classical features and evaluation still matter for smaller, cheaper systems.',
    whenToUse: [
      'Text classification, search relevance, entity extraction, summarization, and chat interfaces.',
      'Pipelines that need language understanding beyond keyword matching.',
    ],
    whenNot: [
      'Structured numeric problems with no language component — use standard ML/tabular methods.',
    ],
    pitfalls: [
      {
        title: 'Ignoring domain language',
        detail:
          'Generic models miss jargon; evaluate on your domain text and consider fine-tuning.',
      },
      {
        title: 'Leaky preprocessing',
        detail: 'Inconsistent tokenization/normalization between train and serve breaks quality.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Bag of words vs embeddings — tradeoffs?',
        notes: 'BoW is simple/interpretable; embeddings capture semantics and transfer better.',
      },
      {
        prompt: 'How do you evaluate a classifier on imbalanced labels?',
        notes: 'Precision/recall/F1, PR curves, not accuracy alone.',
      },
    ],
    cheatSheet: [
      { term: 'Tokenization', meaning: 'Split text into model/input units (words, subwords).' },
      { term: 'NER', meaning: 'Named entity recognition — find people, orgs, dates, etc.' },
      { term: 'Embedding', meaning: 'Dense vector representation of text for similarity/ML.' },
    ],
    docsUrl: 'https://huggingface.co/docs/transformers/index',
    reviewPoints: [
      {
        point: 'Task framing',
        detail:
          'Classification, sequence labeling, generation, and retrieval are different problems.',
      },
      {
        point: 'Evaluation',
        detail: 'Choose metrics that match user harm (precision vs recall tradeoffs).',
      },
      {
        point: 'LLMs vs classical NLP',
        detail: 'LLMs are flexible; smaller models can be cheaper and more controllable.',
      },
    ],
    related: [
      { toId: 'llms', kind: 'related' },
      { toId: 'machine-learning', kind: 'prerequisite' },
      { toId: 'python', kind: 'pairs_with' },
    ],
    icon: 'MessageSquare',
  },
  {
    id: 'computer-vision',
    name: 'Computer Vision',
    lexiconName: 'Computer Vision',
    kind: 'concept',
    categoryIds: ['ai-ml'],
    aliases: ['cv'],
    summary: 'Systems that interpret images and video.',
    description:
      'Computer vision extracts meaning from pixels: classification, detection, segmentation, OCR, and tracking. Modern approaches use convolutional networks and vision transformers, with careful dataset design and augmentation for robustness.',
    whenToUse: [
      'Detecting/classifying objects, OCR, medical imaging, visual QA, and video analytics.',
      'When cameras or images are a primary signal for the product.',
    ],
    whenNot: ['Problems fully solved by metadata or sensors without needing pixel understanding.'],
    pitfalls: [
      {
        title: 'Dataset bias and domain shift',
        detail: 'Models trained on one camera/lighting fail in the wild without careful eval.',
      },
      {
        title: 'Wrong task framing',
        detail: 'Classification vs detection vs segmentation need different labels and metrics.',
      },
    ],
    interviewAngles: [
      {
        prompt: 'Classification vs object detection — what changes in labels and metrics?',
        notes: 'Detection needs boxes/classes and mAP; classification needs image-level labels.',
      },
      {
        prompt: 'Why data augmentation?',
        notes: 'Improves robustness to crop/flip/color shifts; must match real variations.',
      },
    ],
    cheatSheet: [
      { term: 'CNN', meaning: 'Convolutional neural network — classic vision backbone.' },
      { term: 'Bounding box', meaning: 'Rectangle localizing an object for detection.' },
      { term: 'mAP', meaning: 'Mean average precision — common detection metric.' },
    ],
    docsUrl: 'https://pytorch.org/vision/stable/index.html',
    reviewPoints: [
      {
        point: 'Task types',
        detail: 'Classify, detect, segment, or embed — pick metrics accordingly.',
      },
      {
        point: 'Data quality',
        detail: 'Label noise and imbalance dominate model choice for many CV products.',
      },
      {
        point: 'Latency budgets',
        detail: 'Edge/mobile inference constrains model size and resolution.',
      },
    ],
    related: [
      { toId: 'machine-learning', kind: 'prerequisite' },
      { toId: 'pytorch', kind: 'pairs_with' },
      { toId: 'python', kind: 'pairs_with' },
    ],
    icon: 'Eye',
  },
];
