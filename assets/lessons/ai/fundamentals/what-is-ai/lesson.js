/* Cybersharks AI Fundamentals: What Is AI? Classroom Crawl presentation. */
(() => {
  'use strict';

  const slideElement = document.getElementById('slide');
  const countElement = document.getElementById('slide-count');
  const labelElement = document.getElementById('slide-label');
  const progressElement = document.getElementById('progress-fill');
  const previousButton = document.getElementById('prev');
  const nextButton = document.getElementById('next');

  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);

  const terms = [
    ['Artificial Intelligence', 'A field of computing that builds systems able to perform tasks associated with intelligence, such as planning, reasoning, perception, or language use.', 'A chess-playing search system and a trained image classifier can both be AI.'],
    ['Algorithm', 'A sequence of computational steps for completing a task or solving a problem.', 'A sorting procedure is an algorithm, but not every algorithm is AI.'],
    ['Machine Learning', 'An approach to AI in which a model learns useful patterns from data instead of relying entirely on rules written by a programmer.', 'A spam filter learns from labeled examples of messages.'],
    ['Model', 'The computational system used to turn inputs into predictions or outputs. A learned model contains parameters adjusted during training.', 'A trained spam classifier is a model.'],
    ['Neural Network', 'A machine-learning model built from connected computational units. Adjustable numerical weights determine how strongly information affects its outputs.', 'An image-recognition network combines many measurements to classify an object.'],
    ['Deep Learning', 'Machine learning using neural networks with multiple processing layers, often capable of learning complex representations.', 'Modern speech recognition often uses deep neural networks.'],
    ['Generative AI', 'AI designed to generate new content, such as text, images, sound, video, code, or documents.', 'An image generator creates a new illustration from a prompt.'],
    ['Large Language Model', 'A language model trained on large amounts of data to predict and generate sequences of tokens. Modern LLMs generally use deep neural networks.', 'A chatbot generates an explanation by producing tokens in context.'],
    ['Training', 'A process that adjusts model parameters using examples and a learning objective.', 'A classifier changes its parameters as it learns from labeled email.'],
    ['Inference', 'Using an existing model to produce a prediction or response for new input.', 'A trained filter classifies a new email as spam or not spam.']
  ];

  const examples = [
    ['Calculator', 'Conventional program', 'Arithmetic rules are explicitly implemented. A normal calculator does not learn or reason about the task.'],
    ['Basic thermostat', 'Conventional automation', 'A fixed temperature threshold triggers heating. The threshold rule is explicitly specified.'],
    ['Rule-based medical expert system', 'AI: rules and logic', 'A knowledge base combines facts and encoded inference rules to suggest conclusions. Learning is not required.'],
    ['Chess search engine', 'AI: search and planning', 'Explores possible moves and evaluates future positions; it may or may not use learned components.'],
    ['Learned spam filter', 'AI: machine learning', 'Learns patterns from labeled messages, then predicts labels for new messages.'],
    ['Image classifier', 'AI: machine learning', 'Learns visual patterns from examples, then predicts categories for unseen images.'],
    ['Text-generating chatbot', 'AI: generative model', 'Produces token sequences using a trained language model.'],
    ['Fixed alarm clock', 'Conventional automation', 'Runs a predetermined rule at a scheduled time.']
  ];

  const slides = [
    {
      title: 'What Is Artificial Intelligence?',
      body: `<span class="kicker">Class discussion / Warmup</span>
        <h1>What makes a computer system an example of AI?</h1>
        <p class="lead">A calculator, a thermostat, a chess engine, a spam filter, and a chatbot all process information. Which are AI, and why?</p>
        <div class="card cyan"><h3>Guiding question</h3><p>How can we tell AI apart from ordinary programming, and how do the major AI technologies fit together?</p></div>
        <p class="note">Invite competing answers. Do not reveal classifications yet. We'll return to these examples at the end.</p>`
    },
    {
      title: 'Make your first predictions',
      body: `<span class="kicker">Warmup challenge</span><h2>Which systems count as AI?</h2>
        <p>Choose any examples you think use AI. You can change your mind later.</p>
        <div class="check-grid" id="warmup-grid">${examples.map((entry, index) => `<button class="choice" data-warmup="${index}" type="button">${escapeHtml(entry[0])}</button>`).join('')}</div>
        <p class="note">This is a prediction, not a graded quiz. Ask students to justify at least two selections.</p>`
    },
    {
      title: 'What AI means',
      body: `<span class="kicker">Core concept</span><h2>AI is a field, not a single product</h2>
        <p class="big-idea">Artificial intelligence develops computer systems that perform tasks associated with intelligence.</p>
        <div class="three"><div class="card"><h3>Reason and plan</h3><p>Compare possible actions and choose a useful path.</p></div><div class="card"><h3>Recognize patterns</h3><p>Identify objects, sounds, or patterns in data.</p></div><div class="card"><h3>Work with language</h3><p>Interpret, summarize, translate, or generate text.</p></div></div>
        <p class="note">There is no single universally accepted test for AI. Context and the system's mechanism matter.</p>`
    },
    {
      title: 'Two ways to make decisions',
      body: `<span class="kicker">Visual explanation</span><h2>Explicit rules versus learned patterns</h2>
        <div class="columns"><div class="card cyan"><h3>Conventional programming</h3><div class="diagram"><div class="node">Programmer writes rules</div><div class="arrow">→</div><div class="node">Program applies rules to input</div></div><p>Example: <strong>IF</strong> temperature falls below 18°C, turn on the heater.</p></div>
        <div class="card lime"><h3>Machine learning</h3><div class="diagram"><div class="node">Examples + training</div><div class="arrow">→</div><div class="node">Model learns patterns</div></div><p>Example: learn to recognize spam from thousands of labeled messages.</p></div></div>
        <p><strong>Key distinction:</strong> In machine learning, much of the decision behavior emerges from training instead of being explicitly written as rules.</p>
        <p class="note">Not all AI is machine learning. Rules and search can also power AI systems.</p>`
    },
    {
      title: 'A third way: search and logic',
      body: `<span class="kicker">Worked example</span><h2>AI does not always need training data</h2>
        <div class="columns"><div class="card"><h3>Rules and logic</h3><ul class="bullets"><li>Known fact: the door is locked.</li><li>Rule: a locked door requires a key.</li><li>Conclusion: find the key before opening the door.</li></ul></div><div class="card"><h3>Search and planning</h3><ul class="bullets"><li>Represent possible moves as states.</li><li>Explore paths through a maze.</li><li>Select a route toward the exit.</li></ul></div></div>
        <p>Both can be AI without learning patterns from labeled examples.</p>
        <div class="card purple"><strong>Ask the class:</strong> Would a maze solver stop being AI if it never changed its rules? <button class="btn secondary" data-reveal="maze" type="button">Reveal explanation</button><div id="maze" class="answer" hidden>Not necessarily. Search and planning are classical AI approaches. Learning is one method, not a requirement for every AI system.</div></div>`
    },
    {
      title: 'Explore the vocabulary',
      body: `<span class="kicker">Interactive glossary</span><h2>What do these terms actually mean?</h2>
        <p>Choose a term to reveal its definition and a real example.</p>
        <div class="three" id="terms-grid">${terms.map((term, index) => `<button class="term-card" type="button" data-term="${index}"><strong>${escapeHtml(term[0])}</strong><p>Click to explore →</p></button>`).join('')}</div>
        <div id="term-detail" class="term-detail" aria-live="polite"><strong>Select a term above.</strong></div>`
    },
    {
      title: 'How the terms relate',
      body: `<span class="kicker">Concept map</span><h2>These aren't competing definitions</h2>
        <div class="card cyan"><h3>Artificial intelligence: the broad field</h3><p>Includes rules, logic, search, planning, and machine learning.</p><div class="card lime"><h3>Machine learning: one approach to AI</h3><p>Learn behavior from data.</p><div class="card purple"><h3>Neural networks → Deep learning</h3><p>Neural networks use adjustable weights. Deep learning uses multiple layers.</p></div></div></div>
        <div class="card"><h3>Generative AI describes a capability</h3><p>Generates content rather than only predicting a label. Modern LLMs are generative models commonly built using deep learning.</p></div>`
    },
    {
      title: 'Neural networks without the mystery',
      body: `<span class="kicker">Mini demonstration</span><h2>A neuron combines inputs with weights</h2>
        <div class="diagram"><div class="node">Input: features<br>e.g. word frequency</div><div class="arrow">→</div><div class="node">Weights multiply inputs<br>and combine values</div><div class="arrow">→</div><div class="node">Output: a score<br>or prediction</div></div>
        <div class="card"><h3>Try a simplified score</h3><p>Suppose a message contains 2 suspicious links. Each link adds 3 points. The model also starts at −2.</p><p><strong>Score = (2 × 3) − 2 = 4.</strong></p><p>Training can adjust the weight (3) and bias (−2). A real neural network combines many such computations.</p></div>
        <p class="note">This is a simplified linear unit, not a complete neural network or spam filter.</p>`
    },
    {
      title: 'What is a large language model?',
      body: `<span class="kicker">Concept explanation</span><h2>An LLM predicts and generates tokens</h2>
        <ul class="bullets"><li><strong>Token:</strong> a unit of text, such as a word, word piece, or punctuation.</li><li><strong>Context:</strong> the text and other information available to the model for its next prediction.</li><li><strong>Language model:</strong> assigns probabilities to possible next tokens.</li><li><strong>Generation:</strong> repeatedly selects tokens to build a response.</li></ul>
        <div class="diagram"><div class="node">Prompt + context</div><div class="arrow">→</div><div class="node">Possible next tokens</div><div class="arrow">→</div><div class="node">Generated response</div></div>
        <p class="note">LLMs can also help produce code or file contents. Their output still needs checking.</p>`
    },
    {
      title: 'Check on learning: Recall',
      body: `<span class="kicker">Check on learning / Level 1: Recall</span><h2>Which statement defines machine learning?</h2>
        <div class="three" id="quiz-options"><button class="choice" data-answer="wrong" type="button">Any program that runs automatically</button><button class="choice" data-answer="correct" type="button">A method where a model learns patterns from data</button><button class="choice" data-answer="wrong" type="button">A computer that always creates new text</button></div>
        <div id="quiz-feedback" class="answer" hidden></div><p class="note">Ask students to choose before revealing the explanation.</p>`
    },
    {
      title: 'Check on learning: Application',
      body: `<span class="kicker">Check on learning / Level 2: Application</span><h2>A company trains a system on thousands of labeled photos. What is it doing?</h2>
        <div class="three" id="quiz-options"><button class="choice" data-answer="wrong" type="button">Only conventional automation</button><button class="choice" data-answer="correct" type="button">Supervised machine learning</button><button class="choice" data-answer="wrong" type="button">Only search and planning</button></div>
        <div id="quiz-feedback" class="answer" hidden></div><p class="note">Explain that supervised means the examples have known target labels; the next lesson goes deeper.</p>`
    },
    {
      title: 'Check on learning: Analysis',
      body: `<span class="kicker">Check on learning / Level 3: Analysis</span><h2>Two systems detect suspicious emails. Must they use the same AI technique?</h2>
        <div class="columns" id="quiz-options"><button class="choice" data-answer="wrong" type="button">Yes. The same output proves the same internal method.</button><button class="choice" data-answer="correct" type="button">No. One could follow explicit rules while another learns patterns.</button></div>
        <div id="quiz-feedback" class="answer" hidden></div><p class="note">Ask for an explanation of how the two systems could behave differently on a new message.</p>`
    },
    {
      title: 'Return to the opening challenge',
      body: `<span class="kicker">Close the loop / Warmup revisited</span><h2>Which examples count as AI, and why?</h2>
        <p>Click each example to reveal the classification and the mechanism behind it.</p>
        <div class="check-grid">${examples.map((entry, index) => `<button class="term-card" type="button" data-example="${index}"><strong>${escapeHtml(entry[0])}</strong><p>Reveal classification →</p></button>`).join('')}</div>
        <div id="example-detail" class="term-detail" aria-live="polite"><strong>Use the concepts from today's lesson to explain your answer.</strong></div>`
    },
    {
      title: 'Answer the guiding question',
      body: `<span class="kicker">Closing explanation</span><h2>How do we tell AI from ordinary programming?</h2>
        <div class="card lime"><p class="big-idea">Look at the task and the mechanism, not just whether the computer seems clever.</p></div>
        <ul class="bullets"><li>Ordinary automation follows explicit, predetermined instructions.</li><li>AI may use logic, search, planning, or learned patterns to handle tasks associated with intelligence.</li><li>Machine learning learns behavior from data; neural networks are one kind of learning model.</li><li>Generative AI produces content; an LLM is a language-focused generative model.</li></ul>
        <p class="note">Important nuance: boundaries between AI and advanced conventional software are sometimes debated.</p>`
    },
    {
      title: 'Lesson Complete',
      body: `<span class="kicker">Lesson complete</span><h1>What Is Artificial Intelligence?</h1>
        <p class="lead">You can now explain what AI means, distinguish conventional automation from major AI approaches, and define machine learning, neural networks, deep learning, generative AI, and LLMs.</p>
        <div class="card"><h3>Next lesson</h3><p><strong>Training & Machine Learning:</strong> how examples and feedback change a model's predictions.</p></div>
        <div class="card cyan"><h3>Optional independent exploration</h3><p>Explore <strong>Train the Classifier</strong> after the next lesson to see how training data affects predictions.</p><a href="../../../../simulators/ai/train-the-classifier/">Open Train the Classifier (if installed)</a></div>`
    }
  ];

  let currentSlide = 0;
  const warmupChoices = new Set();
  const selectedAnswers = new Map();

  function render() {
    const slide = slides[currentSlide];
    slideElement.innerHTML = slide.body;
    countElement.textContent = `Slide ${currentSlide + 1} / ${slides.length}`;
    labelElement.textContent = slide.title;
    progressElement.style.width = `${((currentSlide + 1) / slides.length) * 100}%`;
    previousButton.disabled = currentSlide === 0;
    nextButton.disabled = currentSlide === slides.length - 1;
    slideElement.querySelectorAll('[data-warmup]').forEach(button => {
      button.classList.toggle('selected', warmupChoices.has(Number(button.dataset.warmup)));
    });
    if (selectedAnswers.has(currentSlide)) {
      showQuizFeedback(selectedAnswers.get(currentSlide));
    }
  }

  function move(amount) {
    const target = Math.min(slides.length - 1, Math.max(0, currentSlide + amount));
    if (target === currentSlide) return;
    currentSlide = target;
    render();
  }

  function showQuizFeedback(answer) {
    const feedback = document.getElementById('quiz-feedback');
    if (!feedback) return;
    const correct = answer === 'correct';
    const explanations = {
      9: 'Machine learning learns patterns from data. Automatic behavior alone does not imply learning, and not every learning model generates text.',
      10: 'Known labels make this supervised learning. The model can use those examples to learn how to classify new photos.',
      11: 'The same outcome can be produced by very different mechanisms. A rule-based filter applies human-written criteria; a learned filter uses patterns derived from examples.'
    };
    feedback.hidden = false;
    feedback.classList.toggle('warning', !correct);
    feedback.textContent = `${correct ? 'Correct.' : 'Not quite.'} ${explanations[currentSlide] || ''}`;
    slideElement.querySelectorAll('[data-answer]').forEach(button => {
      button.classList.toggle('selected', button.dataset.answer === answer);
      button.classList.toggle('correct', button.dataset.answer === 'correct');
    });
  }

  slideElement.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.warmup !== undefined) {
      const index = Number(button.dataset.warmup);
      if (warmupChoices.has(index)) warmupChoices.delete(index);
      else warmupChoices.add(index);
      button.classList.toggle('selected', warmupChoices.has(index));
    }
    if (button.dataset.term !== undefined) {
      const index = Number(button.dataset.term);
      const [name, definition, example] = terms[index];
      document.getElementById('term-detail').innerHTML = `<strong>${escapeHtml(name)}</strong><p>${escapeHtml(definition)}</p><p><em>Example:</em> ${escapeHtml(example)}</p>`;
      slideElement.querySelectorAll('[data-term]').forEach(card => card.classList.toggle('active', card === button));
    }
    if (button.dataset.example !== undefined) {
      const [name, classification, explanation] = examples[Number(button.dataset.example)];
      document.getElementById('example-detail').innerHTML = `<strong>${escapeHtml(name)}: ${escapeHtml(classification)}</strong><p>${escapeHtml(explanation)}</p>`;
      slideElement.querySelectorAll('[data-example]').forEach(card => card.classList.toggle('active', card === button));
    }
    if (button.dataset.answer !== undefined) {
      selectedAnswers.set(currentSlide, button.dataset.answer);
      showQuizFeedback(button.dataset.answer);
    }
    if (button.dataset.reveal !== undefined) {
      const target = document.getElementById(button.dataset.reveal);
      if (target) target.hidden = !target.hidden;
    }
  });

  previousButton.addEventListener('click', () => move(-1));
  nextButton.addEventListener('click', () => move(1));
  document.addEventListener('keydown', event => {
    if (event.target.closest('input, textarea, select')) return;
    if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      event.preventDefault();
      move(1);
    } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      event.preventDefault();
      move(-1);
    } else if (event.key.toLowerCase() === 'f' && !event.ctrlKey && !event.metaKey) {
      document.body.classList.toggle('presentation-mode');
    }
  });
  render();
})();
