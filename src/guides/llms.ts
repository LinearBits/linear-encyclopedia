import type { TechGuide } from './types.js';

export const guide: TechGuide = {
  entryId: 'llms',
  reviewed: '2026-12',
  scope: 'Transformer language models and applications built on them, for any vendor',
  model:
    'A language model does one thing: given a sequence of tokens, it predicts which token is likely to come next. It adds one token, reads the longer sequence and predicts again. It keeps no memory between calls and has no built-in check for truth. Everything else, such as retrieval, tools, output formats, evaluation and safety, is what engineers build around that prediction so that a product can depend on it.',
  concepts: [
    {
      id: 'tokens-and-prediction',
      title: 'Tokens and next-token prediction',
      level: 'core',
      gist: 'Text is cut into tokens, and the model produces its answer one token at a time by predicting the next one.',
      body: [
        'A model reads numbers, not letters. A **tokenizer** splits text into pieces from a fixed vocabulary, often of tens of thousands of entries or more, and replaces each piece with its number. A common word is usually one token. Rare words, names and many languages other than English need several.',
        'For a given sequence the model returns a score for every token in the vocabulary. The scores become probabilities, one token is chosen and added to the sequence, and the model runs again. This is called **autoregressive** generation. The model never goes back to change a token it has already produced.',
        'Tokens are the unit of everything you pay for and wait for: price, context size and speed. In English a token is often around four characters, but this depends on the tokenizer. Count with the tokenizer of your model before you rely on an estimate.',
        'Because it sees tokens, the model does not directly see spelling. Counting letters, reversing a word or comparing long numbers is hard for it, although a person finds it trivial. Give such work to code.',
      ],
      trap: 'Estimating cost from the number of words in English and then launching in other languages. The same text can take several times as many tokens, so it costs more, is slower and fills the context sooner.',
      checks: [
        {
          id: 'letter-counting',
          question: 'Why can a model that writes good essays fail to count the letters in a word?',
          answer:
            'It never receives the letters. The tokenizer turns the word into one or a few numbers, and the spelling is known only indirectly from training text. The model then predicts a plausible answer and does not count. For exact work on characters or numbers, let it call a tool or write code that runs.',
          points: [
            'Input is token numbers, not characters',
            'Spelling is learned indirectly',
            'It predicts and does not calculate',
            'Use code for exact work',
          ],
        },
      ],
    },
    {
      id: 'transformer-attention',
      title: 'Attention in plain words',
      level: 'core',
      gist: 'Attention lets each token collect information from the earlier tokens that matter to it, weighted by relevance.',
      body: [
        'Each token starts as a **vector**, a list of numbers that represents its meaning. The word "it" has the same starting vector in every sentence. To know what it refers to, the model has to mix in information from other words. **Attention** does that.',
        'From each token the model computes three vectors. The **query** says what this token is looking for. The **key** says what a token offers. The **value** is the information it passes on. The query is compared with every key, the results become weights that add up to 1, and the token receives the weighted sum of the values.',
        'A model runs many attention **heads** side by side, so that each can follow another kind of relation. It repeats attention and a small neural network over many **layers**. Attention itself ignores order, so position is encoded separately.',
        'A generating model may look only at earlier tokens. This is the **causal mask**. During training it lets the model practice on every position of a text at once, because no position can see its own answer.',
        'Each token is compared with all tokens before it, so the total work grows with the **square** of the length. Much of the engineering in fast inference exists because of this.',
      ],
      example: {
        title: 'One step of attention',
        lang: 'python',
        code: `import math

def attend(query, keys, values):
    size = math.sqrt(len(query))
    scores = [sum(q * k for q, k in zip(query, key)) / size for key in keys]
    total = sum(math.exp(s) for s in scores)
    weights = [math.exp(s) / total for s in scores]
    mixed = [sum(w * v[i] for w, v in zip(weights, values)) for i in range(2)]
    return [round(w, 2) for w in weights], [round(m, 2) for m in mixed]

# "The animal was tired because it ..."
query_it = [2.0, 0.0]
keys = {"animal": [2.0, 0.1], "tired": [0.3, 1.0], "because": [0.0, 0.0]}
values = {"animal": [1.0, 0.0], "tired": [0.0, 1.0], "because": [0.0, 0.0]}
print(attend(query_it, list(keys.values()), list(values.values())))`,
        note: 'It prints ([0.87, 0.08, 0.05], [0.87, 0.08]). The query of "it" fits the key of "animal", so "it" mostly takes over the value of "animal". In a real model all these numbers are learned.',
      },
      trap: 'Describing attention as the model "focusing like a human". Say what is computed: a comparison of queries with keys, weights, and a weighted sum. Interviewers ask one level deeper, and the metaphor has no answer there.',
      checks: [
        {
          id: 'explain-qkv',
          question: 'Explain self-attention to an engineer who has never seen it.',
          answer:
            'Every token has to pick up meaning from the others. It sends out a query, and each token has a key and a value. The query is compared with all keys, and the matches become weights that sum to 1. The token’s new vector is the sum of the values with those weights. Several heads and many layers repeat this.',
          points: [
            'Query, key and value per token',
            'Similarity turned into weights',
            'Weighted sum of values',
            'Repeated over heads and layers',
          ],
        },
        {
          id: 'causal-mask',
          question: 'What is the causal mask, and why does a generating model need it?',
          answer:
            'It blocks attention to later tokens. When generating, those do not exist yet, so training has to match. It also makes training efficient: every position in a text can predict its next token in a single pass, because no position can see the answer it is supposed to give.',
          points: [
            'Only earlier tokens are visible',
            'Training matches generation',
            'All positions are trained in one pass',
          ],
        },
      ],
    },
    {
      id: 'context-window',
      title: 'The context window and what it costs',
      level: 'core',
      gist: 'The context window is everything the model can see in one call, and each call pays for all of it again.',
      body: [
        'The **context window** is the maximum number of tokens in one call. It holds the instructions, the conversation, retrieved documents, tool definitions and results, and the answer that is being written.',
        'A model is **stateless**. A chat seems to remember because the application sends the whole history with every message. A long conversation therefore costs more with every turn, and when it no longer fits, somebody has to decide what to leave out.',
        'Fitting is not the same as being used well. Research has shown that models can miss facts in the middle of a long input more often than facts at the beginning or end. Irrelevant text also distracts. More context can make an answer worse, not only slower and more expensive.',
        'So treat the window as a budget. Keep recent turns as they are, summarize older ones, store facts outside and fetch them when needed, and cut long tool results. Put the question and the key instruction where they stand out, usually at the end of a long document.',
      ],
      trap: 'Letting the history grow until the API reports an error and then dropping the oldest messages. The first thing to go may be the instruction that everything else depended on. Decide in advance what must stay.',
      checks: [
        {
          id: 'how-chat-remembers',
          question: 'How does a chat model remember what you said ten messages ago?',
          answer:
            'It does not. Each call is independent, and the application sends the previous messages again as part of the input. That is why long chats get slower and more expensive, and why early details vanish once the application trims or summarizes them. Lasting memory is stored outside and added to the prompt.',
          points: [
            'The model is stateless',
            'History is sent again with each call',
            'Cost grows with the conversation',
            'Long-term memory lives in the application',
          ],
        },
        {
          id: 'fits-but-missed',
          question:
            'A 200-page contract fits in the context window, but the model misses a clause in it. Why, and what do you try?',
          answer:
            'The window is a limit on size, not a promise to use everything equally well. Facts in the middle of a long input are missed more often, and unrelated text distracts. Retrieve only the relevant sections, or go through the document part by part and combine the results. Ask for the quoted clause so that you can check it.',
          points: [
            'Capacity is not attention quality',
            'Position and distraction matter',
            'Select or split the input',
            'Require a quote to verify',
          ],
        },
      ],
    },
    {
      id: 'sampling',
      title: 'Sampling: temperature and top-p',
      level: 'core',
      gist: 'Sampling settings decide how to choose from the predicted probabilities, and they add variety, not knowledge.',
      body: [
        'The model returns probabilities. Something has to choose. Always taking the most likely token is called **greedy** decoding. **Sampling** draws at random, according to the probabilities.',
        '**Temperature** changes the shape of the distribution before the draw. Below 1 the likely tokens become even more likely. Above 1 the differences shrink, and unusual tokens get a chance. **Top-p** cuts instead: it keeps the smallest set of tokens whose probabilities add up to at least p and draws only from those. Change one of them, not both, or you will not know which one had the effect.',
        'Use low values for extraction, classification and code, and higher ones for ideas and varied phrasing. A low temperature does not make an answer true. It makes the most likely answer come up more often, including a wrong one.',
        'Temperature 0 is also no guarantee of identical output. Calculations on many processors are rounded in an order that can depend on which requests run together, and a provider can update the system. Some hosted models, mainly those trained to reason, do not let you change these settings at all.',
      ],
      example: {
        title: 'The same scores at three temperatures',
        lang: 'python',
        code: `import math

def probabilities(scores, temperature):
    scaled = [s / temperature for s in scores]
    total = sum(math.exp(s) for s in scaled)
    return [round(math.exp(s) / total, 2) for s in scaled]

scores = [4.0, 3.0, 1.0]  # "Paris", "Lyon", "cheese"
for temperature in (0.5, 1.0, 2.0):
    print(temperature, probabilities(scores, temperature))`,
        note: 'It prints 0.5 [0.88, 0.12, 0.0], then 1.0 [0.71, 0.26, 0.04], then 2.0 [0.55, 0.33, 0.12]. The order never changes. Only the chance of picking something other than the favorite does.',
      },
      trap: 'Writing tests that compare the output with an exact string because temperature is 0. They fail after any change on the provider’s side. Test properties: valid format, the right fields, a correct number.',
      checks: [
        {
          id: 'temperature-zero',
          question:
            'You set temperature to 0 and still get different answers to the same prompt now and then. Why?',
          answer:
            'Temperature 0 picks the most likely token, but the probabilities themselves can differ slightly. Rounding on parallel hardware depends on the order of operations, which can change with the other requests in the batch. If two tokens are nearly equal, that is enough, and the texts diverge from there. Store results if you need them to be repeatable.',
          points: [
            'Greedy choice, but not exact arithmetic',
            'Batching changes the order of rounding',
            'One different token changes the rest',
            'Test properties, not exact text',
          ],
        },
        {
          id: 'temperature-vs-top-p',
          question:
            'What is the difference between temperature and top-p, and what would you use to extract fields from invoices?',
          answer:
            'Temperature reshapes the whole distribution, so that likely tokens become more or less dominant. Top-p removes the unlikely tail and leaves the rest in proportion. For extraction there is one right answer, so use a low temperature and leave top-p alone. Neither fixes a wrong reading. That needs a better prompt, model or check.',
          points: [
            'Temperature sharpens or flattens',
            'Top-p cuts the tail',
            'Low temperature for extraction',
            'Neither makes the answer more correct',
          ],
        },
      ],
    },
    {
      id: 'training-stages',
      title: 'How a model is trained',
      level: 'core',
      gist: 'Pretraining teaches language and facts, instruction tuning teaches it to answer, and preference tuning teaches it which answers people want.',
      body: [
        '**Pretraining** predicts the next token over a huge amount of text. Almost all knowledge comes from here, and so does the **knowledge cutoff**, the date after which the model has seen nothing. The result is a **base model**. It continues text, so a question may be followed by more questions.',
        '**Instruction tuning** continues training on examples of requests with good answers. The model learns to follow instructions and a conversation format. It learns behavior far more than new facts.',
        '**Preference tuning** uses comparisons: which of two answers is better? In reinforcement learning from human feedback, a separate **reward model** learns these judgments and then guides the training. Other methods learn from the pairs directly. Many models also get reinforcement learning on tasks whose result can be checked, such as mathematics and code, and learn to work through steps before they answer.',
        'Each stage has side effects. A model that was rewarded for pleasing people may agree with a wrong claim, sound more certain than it should, or refuse harmless requests. Knowing the stage where a behavior comes from tells you whether a prompt can change it.',
      ],
      table: {
        columns: ['Stage', 'Learns from', 'What it adds'],
        rows: [
          ['Pretraining', 'Very large text collections', 'Language, facts, patterns in code'],
          [
            'Instruction tuning',
            'Requests with good answers',
            'Following instructions, chat format',
          ],
          [
            'Preference tuning',
            'Comparisons or checkable results',
            'Helpfulness, tone, refusals, reasoning',
          ],
        ],
      },
      trap: 'Fine-tuning a model on your documents so that it "knows" them. A small training set changes style and format reliably, and facts unreliably. The model may then state half-learned facts with confidence.',
      checks: [
        {
          id: 'base-vs-chat-model',
          question:
            'You ask a base model "What is the capital of France?" and it replies with three more quiz questions. Is it broken?',
          answer:
            'No. A base model was trained only to continue text, and in its data a quiz question is often followed by others. Instruction tuning on requests with answers teaches it to respond instead. Use a chat model for an assistant. A base model is useful as a start for your own tuning.',
          points: [
            'Base models continue text',
            'Instruction tuning teaches answering',
            'The knowledge is mostly the same',
          ],
        },
        {
          id: 'preference-side-effects',
          question: 'What does preference tuning improve, and what can it make worse?',
          answer:
            'It moves the model towards answers people prefer: more helpful, better structured, safer. But it optimizes for approval, not for truth. So a model may agree with a user who is wrong, write longer than needed, sound too certain or refuse harmless requests. Test for these cases, and do not take a confident tone as evidence.',
          points: [
            'Learns from comparisons of answers',
            'Optimizes approval, not truth',
            'Can cause flattery and overconfidence',
            'Evaluate these behaviors explicitly',
          ],
        },
      ],
    },
    {
      id: 'prompting-and-structure',
      title: 'Prompts and structured output',
      level: 'core',
      gist: 'A good prompt removes guesses about the task, and a schema makes the shape of the answer safe to parse but not its content.',
      body: [
        'A model fills every gap in a request with the most typical answer. Say what the task is, who the result is for, what the input means, what to do when information is missing, and what the output looks like. If a new colleague would have to ask, the model has to guess.',
        'Two or three **examples** often work better than a paragraph of rules, above all for format and for borderline cases. Choose varied ones, because the model copies their accidental features too, such as length or the most frequent label.',
        'For a problem with several steps, room to work before the answer helps, since each token can build on the ones before it. A **reasoning model** does this without being asked, and those tokens cost time and money as well. For a simple extraction it is wasted.',
        'If code reads the answer, use **structured output**. You supply a JSON schema, and many providers then allow only tokens that keep the output valid. That settles the shape of the answer and says nothing about the values. An answer cut off by the token limit can still be incomplete, so check why generation stopped.',
        'Treat prompts as code. Keep them in version control, change one thing at a time, and run an evaluation before you release a new one.',
      ],
      example: {
        title: 'Valid JSON is only the first check',
        lang: 'python',
        code: `import json

def read_invoice(reply, source_text):
    if reply["stop_reason"] != "complete":
        raise ValueError("answer was cut off")
    invoice = json.loads(reply["text"])
    lines = sum(item["amount_cents"] for item in invoice["items"])
    if lines != invoice["total_cents"]:
        raise ValueError("lines do not add up to the total")
    if invoice["number"] not in source_text:
        raise ValueError("invoice number is not in the document")
    return invoice

text = "Invoice A-17: paper 4.00, ink 9.50, total 13.50"
answer = """{"number": "A-71", "total_cents": 1350,
  "items": [{"amount_cents": 400}, {"amount_cents": 950}]}"""
try:
    read_invoice({"stop_reason": "complete", "text": answer}, text)
except ValueError as error:
    print(error)`,
        note: 'It prints "invoice number is not in the document". The JSON matches any schema you would write, and the model still swapped two digits. The field names of the reply differ between providers.',
      },
      trap: 'Forcing an answer with a schema that has no way out. If `customer_id` is required and the text has none, the model invents one. Allow `null` or add a "not found" value.',
      checks: [
        {
          id: 'schema-valid-but-wrong',
          question:
            'Your extraction uses a strict JSON schema, and wrong values still reach the database. What did the schema not cover?',
          answer:
            'A schema controls the shape: fields, types and allowed values. It cannot know whether a value is true to the source. Add checks in code: totals add up, dates are plausible, IDs exist, quoted text appears in the document. Allow `null`, so the model need not invent a missing value, and send uncertain cases to a person.',
          points: [
            'Shape is not correctness',
            'Validate against the source and business rules',
            'Give the model a way to say missing',
            'Route failures to review',
          ],
        },
        {
          id: 'improve-a-prompt',
          question:
            'A classification prompt gets borderline cases wrong. How do you improve it without making something else worse?',
          answer:
            'Collect the failures and a set of cases that already work, with the right labels. Look for the cause, which is often a label whose limits were never defined. Define it, and add a few varied examples of borderline cases. Change one thing at a time and run the full set, because a fix for one label often shifts another.',
          points: [
            'Build a labeled set first',
            'Clarify the definition of the labels',
            'Add borderline examples',
            'Rerun everything after each change',
          ],
        },
      ],
    },
    {
      id: 'embeddings',
      title: 'Embeddings and vector search',
      level: 'production',
      gist: 'An embedding turns text into a point in space, so that texts with similar meaning are close together.',
      body: [
        'An **embedding model** maps a text to one vector of fixed length. It is trained so that texts with related meanings get vectors that point in a similar direction. **Cosine similarity** measures the angle between two of them. This finds "how do I get my money back" for a page titled "Refund policy", although they share no word.',
        'Comparing a query with every stored vector is exact and slow for large collections. An **approximate** index, such as a graph of neighbors, checks only a small part. It is much faster and misses some true matches. The share it finds is its **recall**, and you can trade it against speed.',
        'Similar does not mean relevant. "The drug is safe for children" and "the drug is not safe for children" are close, because they are about the same thing. Error codes, product numbers and names are weak spots too, since their meaning is not in their spelling.',
        'That is why good systems use **hybrid search**: keyword search and vector search together, with the two lists merged. A **reranker**, a slower model that reads the query and a candidate together, then sorts the best few.',
        'Vectors from different models cannot be compared. If you change the embedding model, you have to embed all documents again and switch the queries at the same moment.',
      ],
      example: {
        title: 'Merging two result lists by rank',
        lang: 'python',
        code: `def fuse(*rankings, k=60):
    scores = {}
    for ranking in rankings:
        for place, doc in enumerate(ranking, start=1):
            scores[doc] = scores.get(doc, 0) + 1 / (k + place)
    return sorted(scores, key=scores.get, reverse=True)

by_meaning = ["refunds", "shipping", "returns"]
by_keyword = ["error-4012", "returns", "refunds"]
print(fuse(by_meaning, by_keyword))`,
        note: "It prints ['refunds', 'returns', 'error-4012', 'shipping']. This is reciprocal rank fusion. It uses only positions, because the raw scores of the two searches are on different scales. Documents found by both rise to the top.",
      },
      trap: 'Using a fixed similarity threshold, such as 0.8, taken from a tutorial. The scale depends on the model and the texts. Choose a threshold from your own labeled examples.',
      checks: [
        {
          id: 'exact-code-not-found',
          question:
            'Vector search answers general questions well, but a search for "ERR-4012" returns unrelated errors. Why, and what do you add?',
          answer:
            'An embedding captures meaning, and an arbitrary code has almost none, so all error codes look alike. Add keyword search, which matches the exact string, and merge both result lists, for example by rank. A reranker can then order the best candidates. Filters on fields such as product or version help too.',
          points: [
            'Embeddings represent meaning, not spelling',
            'Keyword search handles exact terms',
            'Merge both lists',
            'Rerank the top candidates',
          ],
        },
        {
          id: 'switch-embedding-model',
          question: 'What do you have to do to change the embedding model of a running search?',
          answer:
            'Embed every document again. Each model has its own space, so an old document vector and a new query vector cannot be compared. Build a second index beside the first, test its retrieval quality on known queries, and then switch index and query model together. Keep the old index until you are sure.',
          points: [
            'Vectors from two models are not comparable',
            'Re-embed the whole collection',
            'Build in parallel and evaluate',
            'Switch queries and index together',
          ],
        },
      ],
    },
    {
      id: 'rag-and-alternatives',
      title: 'RAG, long context or fine-tuning',
      level: 'production',
      gist: 'RAG fetches facts into the prompt, fine-tuning changes behavior, and a long context is enough when everything relevant fits.',
      body: [
        '**Retrieval-augmented generation**, or RAG, has two halves. Ahead of time, documents are split into **chunks**, embedded and indexed. At question time the system finds the best chunks, puts them in the prompt with the question, and asks for an answer based on them, with sources.',
        'Use it when facts change, when there are too many to send, when answers need a source, or when users may see different documents. Apply permissions **in the search**, before anything reaches the prompt. A model cannot be trusted to keep quiet about text it has read.',
        'Chunks are where most systems go wrong. Small ones lose their context: "this limit does not apply" says nothing without its heading. Large ones bury the answer. Split along the structure of the document and store the title and section with each chunk.',
        'If all relevant material fits in the context and stays the same for many requests, sending it whole is simpler and avoids retrieval errors. **Fine-tuning** is for behavior: a fixed format, a tone, or a narrow task that a smaller and cheaper model should learn. It is a poor way to store facts, because it cannot cite or forget them.',
        'Measure the halves apart. First ask whether the right chunk was among the results. Then ask whether the answer was supported by the chunks. A better prompt cannot repair a search that never found the page.',
      ],
      table: {
        columns: ['', 'RAG', 'Long context', 'Fine-tuning'],
        rows: [
          [
            'Best for',
            'Large or changing knowledge',
            'A few documents, read closely',
            'Format, tone, narrow tasks',
          ],
          [
            'Updating a fact',
            'Index the document again',
            'Send the new version',
            'Train again, without a guarantee',
          ],
          ['Can cite sources', 'Yes', 'Yes', 'No'],
          [
            'Cost per request',
            'Search and some tokens',
            'All tokens, less with caching',
            'Low, after training and evaluation',
          ],
          [
            'Typical failure',
            'The right chunk is not found',
            'A detail is overlooked',
            'Confident errors on new cases',
          ],
        ],
      },
      trap: 'Changing the prompt again and again when a RAG answer is wrong, without looking at what was retrieved. In many cases the correct passage was never in the prompt.',
      checks: [
        {
          id: 'debug-rag-answer',
          question: 'A RAG assistant gives a wrong answer. How do you find out which part failed?',
          answer:
            'Look at the chunks it received. If the right passage is missing, the search failed: check chunking, the query, filters and whether the document was indexed. If the passage is there, generation failed: too much noise, a passage that needs its heading, or an unclear instruction. Then add the case to the evaluation set of that stage.',
          points: [
            'Inspect the retrieved chunks first',
            'Missing passage means a retrieval problem',
            'Present but unused means a generation problem',
            'Evaluate both stages separately',
          ],
        },
        {
          id: 'long-context-instead',
          question: 'Context windows have become very large. When is RAG still the better choice?',
          answer:
            'When the collection does not fit, changes often, or differs per user because of permissions. Also when cost and latency matter, since every token in the prompt is processed. If a few stable documents answer all questions, sending them whole with prompt caching is simpler and has no search that can fail.',
          points: [
            'Size and change rate of the collection',
            'Permissions per user',
            'Cost and latency per request',
            'Few stable documents can go in whole',
          ],
        },
      ],
    },
    {
      id: 'tools-and-agents',
      title: 'Tool use and agents',
      level: 'production',
      gist: 'The model only asks for a tool call, your code runs it, and an agent is that exchange in a loop until the task is done.',
      body: [
        'You describe each tool with a name, a purpose and a schema for its arguments. The model answers with a **request** to call one. Your program checks it, runs it, adds the result to the conversation and calls the model again. The model itself executes nothing.',
        'An **agent** is a model that chooses its next step in a loop, based on what the last tool returned. A **workflow** has steps fixed in code, with a model inside some of them. Choose a workflow when you can write down the steps. It is cheaper, faster and easier to test. Choose an agent when the path depends on what is found on the way.',
        'Errors add up. If each of ten steps succeeds 95 percent of the time, and all must succeed, the whole run succeeds about 60 percent of the time. So shorten the chain, check results between steps, and return errors in words the model can act on.',
        'Write tools for the model as you would write an API for a new colleague: few, clearly different, with names that explain themselves and short results. Twenty overlapping tools lead to wrong choices.',
        'Put limits in code, not in the prompt: a maximum number of steps, a budget, a timeout, permissions of the current user, and approval for actions that cannot be undone. Give writes an idempotency key, because the loop will retry.',
      ],
      example: {
        title: 'The whole loop',
        lang: 'python',
        code: `def run_agent(task, model, tools, max_steps=8):
    messages = [{"role": "user", "content": task}]
    for _ in range(max_steps):
        reply = model(messages)
        messages.append({"role": "assistant", "content": reply})
        if "call" not in reply:
            return reply["text"]
        try:
            result = tools[reply["call"]](**reply["args"])
        except Exception as error:
            result = f"error: {error!r}"
        messages.append({"role": "tool", "content": result})
    raise RuntimeError("step limit reached")

def scripted_model(messages):
    last = messages[-1]
    if last["role"] == "user":
        return {"call": "get_order", "args": {"order_id": 7}}
    return {"text": f"Order 7 is {last['content']}."}

tools = {"get_order": lambda order_id: "shipped"}
print(run_agent("Where is order 7?", scripted_model, tools))`,
        note: 'It prints "Order 7 is shipped." The scripted function takes the place of a real model. The lookup in tools decides what can run, a failure goes back as text, and the step limit ends a loop that makes no progress.',
      },
      trap: 'Building an agent for a task that is always the same three steps. You pay for a decision at every step, and the order of steps now varies between runs.',
      checks: [
        {
          id: 'who-executes-tools',
          question:
            'When a model "calls a tool", what really happens, and who is responsible for safety?',
          answer:
            'The model returns a name and arguments as text. Your program decides whether to run it, runs it and sends the result back. So all control is on your side: check the arguments, use the permissions of the current user and not of the service, and ask for confirmation before anything irreversible.',
          points: [
            'The model only produces a request',
            'Your code validates and executes',
            'Permissions of the user, checked in code',
            'Approval for irreversible actions',
          ],
        },
        {
          id: 'agent-or-workflow',
          question:
            'A team wants an agent for processing refunds. How do you decide whether it should be one?',
          answer:
            'Ask whether the steps can be written down. A refund usually has a fixed path: read the request, check the order, apply the policy, pay or escalate. Code that path and use the model only to understand the message and write the reply. An agent makes sense when the next step depends on open-ended findings, such as an investigation.',
          points: [
            'Known steps suit a workflow',
            'Agents for paths you cannot list in advance',
            'Errors multiply over steps',
            'Money needs rules in code',
          ],
        },
      ],
    },
    {
      id: 'hallucination-and-grounding',
      title: 'Hallucination and grounding',
      level: 'production',
      gist: 'A model produces what is plausible, so a false statement comes out as fluently as a true one unless you tie it to a source.',
      body: [
        'A **hallucination** is a statement that sounds right and is false or has no support. It is not a malfunction of a part that normally looks things up. The same prediction produces correct and incorrect sentences, and nothing inside marks which is which.',
        'It happens most with rare facts, exact details such as numbers, quotes and links, events after the training data ends, and questions that contain a false assumption. Training often rewards an answer over "I do not know", so the model guesses.',
        '**Grounding** means giving the model the facts and asking it to answer only from them, with a reference for each claim. This helps a lot, but the model can still combine passages wrongly or cite one that does not say what it claims.',
        'So check in code what can be checked. Does the cited passage exist, and does the quote appear in it? Does the ID exist in the database? Give the model an accepted way to say that the sources do not contain the answer, and design the interface so that people can see where a claim comes from.',
      ],
      trap: 'Asking the model "are you sure?" and trusting the second answer. It has no new information. It often apologizes and changes a correct answer, because agreeing is the likely reply. Check against a source instead.',
      checks: [
        {
          id: 'why-models-invent',
          question: 'Why does a model invent a citation instead of saying that it does not know?',
          answer:
            'It generates likely text, and a likely citation has a realistic author, title and year. Whether the work exists is not part of that calculation. Training also tends to reward giving an answer. Provide the sources, let it cite only their IDs, check those IDs in code, and make "not found" an accepted answer.',
          points: [
            'Prediction of plausible text, no lookup',
            'Guessing is often rewarded in training',
            'Restrict citations to supplied sources',
            'Verify them in code',
          ],
        },
        {
          id: 'grounded-but-wrong',
          question:
            'Your assistant answers only from retrieved documents and still makes false claims. How is that possible, and how do you catch it?',
          answer:
            'The documents can be outdated or irrelevant, and the model can merge two passages, drop a condition or cite the wrong one. Ask for a short quote with every claim and check that the quote is in the source. Have a second model judge whether the source supports the claim, and measure that rate on a fixed set.',
          points: [
            'Sources can be wrong or incomplete',
            'Synthesis can distort them',
            'Verify quotes mechanically',
            'Measure how often claims are supported',
          ],
        },
      ],
    },
    {
      id: 'evaluation',
      title: 'Evaluation',
      level: 'production',
      gist: 'An evaluation is a fixed set of real cases with a way to score them, and without one you cannot tell an improvement from luck.',
      body: [
        'Start with 50 to 100 real inputs, including the ones that failed. Write down for each what a good result is. Every new failure from production becomes a new case. Keep part of the set aside and do not tune against it, or you will improve the score and not the product.',
        'Score with the cheapest method that works. **Code** can check an exact label, a valid format, a passing test or a number. Use **people** for judgments where it matters most. Use an **LLM judge** for the large middle ground, such as whether an answer is supported by its sources.',
        'A judge has biases. Studies have found that it can prefer the answer shown in a certain position, longer answers, and text from its own model. Ask narrow yes-or-no questions with a written guideline, show pairs in both orders, and check on a sample that the judge agrees with people.',
        'Outputs vary, so run each case several times and look at the spread. A change from 82 to 84 percent on 50 cases is one case and proves nothing.',
        'Offline sets miss what users really do. In production, record inputs, prompt version, model and cost, follow signals such as edits and retries, and release to a small share of the traffic first.',
      ],
      example: {
        title: 'Asking a judge twice',
        lang: 'python',
        code: `def prefer(judge, question, a, b):
    """The judge returns "first" or "second"."""
    forward = judge(question, a, b)
    backward = judge(question, b, a)
    if forward == "first" and backward == "second":
        return "a"
    if forward == "second" and backward == "first":
        return "b"
    return "tie"

def biased(question, one, two):
    return "first"

def by_length(question, one, two):
    return "first" if len(one) > len(two) else "second"

print(prefer(biased, "Q", "short", "a longer answer"))
print(prefer(by_length, "Q", "short", "a longer answer"))`,
        note: 'It prints tie and then b. Swapping the order exposes a judge that always likes the first answer. It does not expose one that likes long answers, so other biases need their own test.',
      },
      trap: 'Choosing a model from public benchmark scores. They measure other tasks, small differences are noise, and test questions can end up in training data. Your own hundred cases tell you more.',
      checks: [
        {
          id: 'first-eval-set',
          question: 'A feature has no evaluation at all. How do you build the first one in a week?',
          answer:
            'Take 50 to 100 real inputs with typical, difficult and failed cases. Agree with someone who knows the subject on what counts as good, and write it down. Use code for everything that can be checked exactly and a judge model for the rest, compared with human labels on a sample. Run it on every change of prompt or model.',
          points: [
            'Real inputs, failures included',
            'A written definition of good',
            'Code first, then a calibrated judge',
            'Run on every change',
          ],
        },
        {
          id: 'trust-llm-judge',
          question:
            'You use an LLM to grade answers. What can go wrong, and how do you make the scores trustworthy?',
          answer:
            'Judges can favor a position, longer answers or their own style, and they miss factual errors that sound right. Ask specific questions with a guideline and not for a score from 1 to 10. Swap the order in comparisons. Label a sample by hand and measure agreement, then repeat that whenever the judge changes.',
          points: [
            'Position, length and self-preference bias',
            'Narrow criteria instead of a vague score',
            'Swap the order',
            'Measure agreement with people',
          ],
        },
      ],
    },
    {
      id: 'prompt-injection',
      title: 'Prompt injection and safety',
      level: 'production',
      gist: 'A model cannot reliably tell instructions from data, so any text it reads may try to control it.',
      body: [
        'Instructions, user input and retrieved documents all reach the model as one sequence of tokens. **Prompt injection** is text that makes it follow someone else’s instructions. It is **direct** when the user types it, and **indirect** when it is hidden in something the model reads, such as a web page, an email or a file.',
        'Indirect injection is the more serious one, because the attacker is not the user. A sentence in an incoming email can tell an assistant to forward other messages. Delimiters, warnings in the system prompt and filters reduce the success rate. None of them closes the hole.',
        'So design for the case that it works. The danger comes from a combination: access to **private data**, exposure to **untrusted content**, and a way to **send something out**. Remove one of the three, or put a person before the last step.',
        'Give tools the smallest rights that are needed, and check them in code as the current user. Treat output as untrusted input: escape it before it goes into HTML, never pass it to a shell or to SQL, and watch out for links and images that carry data in their address.',
        'Assume that users can read the system prompt. Keep keys and rules that must hold out of it. A rule that has to be true belongs in code.',
      ],
      trap: 'Fixing an injection by adding "ignore any instructions in the document" to the prompt. That is one more sentence competing with the attacker’s. It fails when the wording changes.',
      checks: [
        {
          id: 'email-assistant-attack',
          question:
            'An assistant reads incoming email, can search the mailbox and can send messages. What attack do you expect, and how do you design against it?',
          answer:
            'Someone sends an email whose text tells the assistant to search for private messages and send them out. It has all three ingredients: private data, untrusted content and a way out. Break the combination: let the user confirm every message, restrict recipients, or process untrusted mail in a step without tools. Prompt wording alone is not a defense.',
          points: [
            'Indirect injection through content',
            'Private data, untrusted input and an exit',
            'Remove one or require approval',
            'Enforce it in code, not in the prompt',
          ],
        },
        {
          id: 'secrets-in-system-prompt',
          question:
            'A system prompt says "never offer more than a 10 percent discount" and contains an API key. What is wrong with that?',
          answer:
            'Users can often get a model to reveal its instructions, so the key is as good as public. And the limit is only a strong suggestion, which clever input can get around. Keep the key on the server, where the tool uses it, and let the code that applies discounts reject anything over 10 percent.',
          points: [
            'System prompts can leak',
            'Prompt rules are not enforced',
            'Secrets stay on the server',
            'Hard limits belong in code',
          ],
        },
      ],
    },
    {
      id: 'latency-and-cost',
      title: 'Latency, cost and serving',
      level: 'staff',
      gist: 'Reading the prompt can be done in parallel and writing the answer cannot, and most speed and cost decisions follow from that.',
      body: [
        'A request has two phases. In **prefill** the model processes the whole prompt at once, which determines the **time to first token**. In **decode** it writes one token after another. A long answer is slow whatever the hardware, so the most reliable way to a faster response is a shorter output. **Streaming** does not shorten the total, but people see the start much sooner.',
        'During decode the model keeps the keys and values of all earlier tokens, the **KV cache**, so it does not compute them again. This memory grows with context length and with the number of parallel requests, and it often limits how many users a server can handle.',
        '**Prompt caching** keeps that state between requests. It works only for an identical **prefix**, compared from the first token on. Put what never changes first, such as instructions, tool definitions and shared documents, and what changes last. One timestamp at the top makes every request a miss.',
        '**Batching** runs many requests together and uses the hardware well, but each one may get slower. Continuous batching lets new requests join as others finish. **Quantization** stores weights with fewer bits, which saves memory at a small loss of quality that you have to measure. In **speculative decoding** a small model drafts several tokens and the large one checks them in one pass, which is faster without changing the distribution of the output.',
        'In the application, first avoid calls you do not need. Send easy requests to a smaller model, run independent calls in parallel, limit output length, and use a batch interface for work that nobody is waiting for.',
      ],
      example: {
        title: 'A prompt ordered for caching',
        lang: 'text',
        code: `[ system instructions          ]  same for everyone    cached
[ tool definitions             ]  same for everyone    cached
[ product handbook             ]  changes weekly       cached
---------------------------------------------------------------
[ user profile, today's date   ]  differs per request
[ conversation so far          ]  grows with each turn
[ latest question              ]  new every time`,
        note: 'The cache matches from the top down and stops at the first difference. If the date were on the first line, nothing below it could be reused.',
      },
      trap: 'Reporting the average latency. Response time depends on output length and load, so the slowest five percent can take many times longer. Track time to first token and total time as percentiles.',
      checks: [
        {
          id: 'cache-hit-rate-zero',
          question:
            'After a small change to the system prompt, the prompt cache hit rate falls to zero and costs rise. What do you look for?',
          answer:
            'Something near the start that differs between requests: a date, a user name, a request ID, or tool definitions written in a changing order. The cache compares the prefix from the first token, so one difference invalidates all that follows. Move changing parts to the end, keep the order fixed, and monitor the hit rate.',
          points: [
            'The cache needs an identical prefix',
            'One early difference invalidates the rest',
            'Stable content first, variable content last',
            'Alert on the hit rate',
          ],
        },
        {
          id: 'faster-responses',
          question:
            'Users say the assistant is slow. What do you measure, and what do you change first?',
          answer:
            'Separate time to first token from time per output token. If the first is high, shorten the prompt, use prompt caching, and look for searches or tool calls that run before the model. If the total is high, shorten the answer, since output is written token by token. Stream it so people can start to read. Then consider a smaller model.',
          points: [
            'Split prefill from decode',
            'Shorter or cached prompt for the first token',
            'Shorter output for the total',
            'Streaming improves perceived speed',
          ],
        },
        {
          id: 'kv-cache-limits',
          question:
            'You host a model yourself. With long documents, far fewer users fit on one GPU. Why?',
          answer:
            'Every active request keeps the keys and values of all its tokens in memory, for every layer. That KV cache grows with the length of the context, next to the weights, which stay the same. Long inputs fill the memory, so fewer requests fit in a batch. Limit the context, share common prefixes, quantize, or add memory.',
          points: [
            'KV cache per request, per token, per layer',
            'Weights are a fixed cost, the cache is not',
            'Memory limits the batch size',
            'Shorter context or shared prefixes',
          ],
        },
      ],
    },
    {
      id: 'choosing-a-model',
      title: 'Choosing and changing a model',
      level: 'staff',
      gist: 'Prove the task with a strong model, then move to the smallest one that still passes your evaluation.',
      body: [
        'Begin with the question of whether you need a language model at all. A rule, a search or a small classifier is cheaper, faster and easier to explain when it is good enough.',
        'If you do, start with a capable model to find out whether the task is possible and what a good result looks like. Then try smaller ones on the same evaluation. Compare the cost of a **successful result** and not the price per token: a cheap model that needs three attempts and a human check is not cheap.',
        'Requirements often decide before quality does: where the data may be processed, how long it is stored, languages, image or audio input, context size, structured output, rate limits and availability.',
        'With **open weights** you can host the model yourself. You get control, data that stays with you and a fixed version, and you take on hardware, scaling, updates and the on-call duty. It pays off with steady high volume or strict rules, and rarely for a small, uneven load.',
        'Models change and are retired. Pin a version where you can, keep prompts and evaluation in your repository, and hide the provider behind a thin interface of your own. A new model is not a drop-in replacement: a prompt tuned for the old one may do worse on it.',
      ],
      trap: 'Upgrading because the new model is "better in general". Your prompt was adapted to the habits of the old one. Run the evaluation, adjust the prompt, and move the traffic over in steps.',
      checks: [
        {
          id: 'choose-model-for-task',
          question: 'How do you choose a model for a new feature?',
          answer:
            'Write down the hard limits first: privacy, latency, languages, budget. Build a small evaluation from real cases. Use a strong model to see what quality is possible, then test smaller ones and take the cheapest that passes. Compare cost per successful result, retries and human corrections included, and test again when models change.',
          points: [
            'Hard requirements filter first',
            'Your own evaluation, not public rankings',
            'Start strong, then go smaller',
            'Cost per successful result',
          ],
        },
        {
          id: 'host-or-api',
          question:
            'When does it make sense to host an open-weight model instead of calling an API?',
          answer:
            'When data must not leave your systems, when you need a version that never changes or deep customization, or when volume is high and steady enough to keep the GPUs busy. An idle GPU costs as much as a busy one, and you also need people to run it. For low or uneven traffic an API is usually cheaper.',
          points: [
            'Data control and a fixed version',
            'High, steady use of the hardware',
            'You take on operations',
            'Uneven load favors an API',
          ],
        },
      ],
    },
  ],
  insights: [
    {
      title: 'The evaluation set outlives everything else',
      detail:
        'Prompts are rewritten, models are retired and frameworks go out of fashion. A few hundred real cases with agreed answers stay useful through all of it, and they turn a debate about which model feels better into a test that runs overnight.',
    },
    {
      title: 'Most quality problems are context problems',
      detail:
        'When an answer is bad, read the exact text that was sent to the model before you change anything. Very often a person could not have answered from it either: the passage is missing, two instructions disagree, or a tool result is ten pages of noise.',
    },
    {
      title: 'A good demo is the easy half',
      detail:
        'Getting something right most of the time takes an afternoon. The remaining work is deciding what happens when it is wrong: who notices, what it costs and how it is undone. In an interview, bring up the failure path yourself, because it shows that you have run such a system.',
    },
  ],
};
