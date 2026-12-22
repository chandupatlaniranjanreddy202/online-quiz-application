/**
 * QuizMaster Question Database
 * Contains 6 categories with 12 carefully verified questions each (72 total).
 * Each category balances Easy (4), Medium (4), and Hard (4) difficulty levels.
 */

(function (global) {
  'use strict';

  const QUIZ_CATEGORIES = [
    {
      id: 'html',
      name: 'HTML',
      description: 'Semantic markup, forms, accessibility, document structure, and modern HTML5 APIs.',
      difficulty: 'Mixed',
      timeLimitMinutes: 6,
      passPercentage: 50,
      accent: '#C2410C',
      iconPath:
        '<path d="M4 3l1.5 14.5L12 20l6.5-2.5L20 3H4z"/><path d="M16.5 7H8l.3 3h7.9l-.7 5.8L12 17l-3.5-1.2-.2-2.3"/>'
    },
    {
      id: 'css',
      name: 'CSS',
      description: 'Selectors, cascade specificity, Flexbox, Grid layouts, responsive design, and animations.',
      difficulty: 'Mixed',
      timeLimitMinutes: 6,
      passPercentage: 50,
      accent: '#1D4ED8',
      iconPath:
        '<path d="M4 3l1.5 14.5L12 20l6.5-2.5L20 3H4z"/><path d="M8.5 7h7.5l-.3 3H9.5l.2 2.5h5.6l-.4 3.2L12 16.8l-2.9-1.1"/>'
    },
    {
      id: 'javascript',
      name: 'JavaScript',
      description: 'Scope, closures, asynchronous promises, DOM events, ES6+ syntax, and data structures.',
      difficulty: 'Mixed',
      timeLimitMinutes: 7,
      passPercentage: 50,
      accent: '#A16207',
      iconPath:
        '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M10.5 8v6.2a1.8 1.8 0 0 1-3.3 1"/><path d="M14.2 14.8c.5.7 1.3 1.1 2.2 1.1 1.2 0 2.1-.6 2.1-1.6 0-2.1-4.1-1.2-4.1-3.5 0-1 .9-1.8 2.1-1.8.8 0 1.5.3 1.9.9"/>'
    },
    {
      id: 'python',
      name: 'Python',
      description: 'Core syntax, built-in collections, comprehensions, OOP, generators, and exception handling.',
      difficulty: 'Mixed',
      timeLimitMinutes: 7,
      passPercentage: 50,
      accent: '#0F766E',
      iconPath:
        '<path d="M12 3c-3 0-4 1.2-4 3.5V9h5v1H7.5C5 10 4 11.4 4 14s1 4 3.5 4H9v-2.2C9 14.1 10.3 13 12 13h4c1.7 0 3-1.2 3-3V6.5C19 4.2 17 3 12 3z"/><path d="M12 21c3 0 4-1.2 4-3.5V15h-5v-1h5.5c2.5 0 3.5-1.4 3.5-4s-1-4-3.5-4H15v2.2c0 1.7-1.3 2.8-3 2.8H8c-1.7 0-3 1.2-3 3v3.5C5 19.8 7 21 12 21z"/>'
    },
    {
      id: 'java',
      name: 'Java',
      description: 'Object-oriented principles, JVM execution, collections, generics, streams, and concurrency basics.',
      difficulty: 'Mixed',
      timeLimitMinutes: 7,
      passPercentage: 50,
      accent: '#991B1B',
      iconPath:
        '<path d="M5 10h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-4z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8.5 3.5c0 1.5-1.5 2-1.5 3.5"/><path d="M12.5 3.5c0 1.5-1.5 2-1.5 3.5"/>'
    },
    {
      id: 'general-knowledge',
      name: 'General Knowledge',
      description: 'World geography, science fundamentals, computing history, literature, and global landmarks.',
      difficulty: 'Mixed',
      timeLimitMinutes: 6,
      passPercentage: 50,
      accent: '#5B3DF5',
      iconPath:
        '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a13.5 13.5 0 0 1 0 18"/><path d="M12 3a13.5 13.5 0 0 0 0 18"/>'
    }
  ];

  const QUESTION_BANK = [
    // ================= HTML (12 questions) =================
    {
      id: 'html-01',
      categoryId: 'html',
      question: 'Which HTML element is used to define the primary heading of a page for both users and search engines?',
      options: ['<heading>', '<h1>', '<head>', '<title>'],
      correctIndex: 1,
      explanation: '<h1> represents the highest-level section heading in the document body, while <title> only sets the browser tab name inside <head>.',
      difficulty: 'Easy'
    },
    {
      id: 'html-02',
      categoryId: 'html',
      question: 'Which attribute on an <img> tag provides alternative text when the image cannot be loaded or is read by screen readers?',
      options: ['title', 'caption', 'alt', 'srcdesc'],
      correctIndex: 2,
      explanation: 'The alt attribute supplies accessible replacement text for assistive technologies and failed image requests.',
      difficulty: 'Easy'
    },
    {
      id: 'html-03',
      categoryId: 'html',
      question: 'Which HTML tag creates a clickable hyperlink?',
      options: ['<link>', '<a>', '<href>', '<nav>'],
      correctIndex: 1,
      explanation: 'The anchor element <a> with an href attribute defines hyperlinks between pages, sections, or external resources.',
      difficulty: 'Easy'
    },
    {
      id: 'html-04',
      categoryId: 'html',
      question: 'Which HTML element creates an ordered (numbered) list?',
      options: ['<ul>', '<li>', '<ol>', '<dl>'],
      correctIndex: 2,
      explanation: '<ol> creates a numbered ordered list, whereas <ul> creates a bulleted unordered list and <dl> creates a description list.',
      difficulty: 'Easy'
    },
    {
      id: 'html-05',
      categoryId: 'html',
      question: 'Which HTML5 semantic element best wraps self-contained content such as a blog post or news story that could be distributed independently?',
      options: ['<section>', '<div>', '<article>', '<aside>'],
      correctIndex: 2,
      explanation: '<article> designates independent, self-contained content, while <section> groups thematically related content inside a larger document.',
      difficulty: 'Medium'
    },
    {
      id: 'html-06',
      categoryId: 'html',
      question: 'How do you explicitly associate a <label> element with an <input id="email"> control?',
      options: ['target="email"', 'for="email"', 'name="email"', 'ref="email"'],
      correctIndex: 1,
      explanation: 'Setting the label\'s for attribute equal to the input\'s id binds them programmatically for accessibility and click focus.',
      difficulty: 'Medium'
    },
    {
      id: 'html-07',
      categoryId: 'html',
      question: 'What is the effect of placing the defer attribute on an external <script> tag inside <head>?',
      options: [
        'It executes immediately and blocks HTML parsing.',
        'It downloads in parallel and executes after the HTML document is parsed, preserving script order.',
        'It only executes if the user clicks the document.',
        'It skips downloading the script until images finish loading.'
      ],
      correctIndex: 1,
      explanation: 'Deferred scripts fetch without blocking the parser and execute in document order right before the DOMContentLoaded event.',
      difficulty: 'Medium'
    },
    {
      id: 'html-08',
      categoryId: 'html',
      question: 'Which attribute on a <button> inside a <form> prevents it from submitting the form by default?',
      options: ['type="action"', 'type="button"', 'formnovalidate', 'role="button"'],
      correctIndex: 1,
      explanation: 'A <button> inside a form defaults to type="submit". Explicitly setting type="button" disables default form submission.',
      difficulty: 'Medium'
    },
    {
      id: 'html-09',
      categoryId: 'html',
      question: 'What does the srcset attribute on an <img> element allow browsers to do?',
      options: [
        'Preload backup JavaScript files.',
        'Choose the most appropriate image resolution or size based on viewport width and pixel density.',
        'Embed vector graphics inline inside an image tag.',
        'Apply CSS filters automatically before rendering.'
      ],
      correctIndex: 1,
      explanation: 'srcset lets authors list candidate image files with width (w) or density (x) descriptors so browsers fetch the optimal asset.',
      difficulty: 'Hard'
    },
    {
      id: 'html-10',
      categoryId: 'html',
      question: 'Which HTML element provides a native disclosure widget that users can expand and collapse without JavaScript?',
      options: ['<dialog> and <header>', '<details> and <summary>', '<collapse> and <title>', '<accordion> and <label>'],
      correctIndex: 1,
      explanation: '<details> paired with a <summary> heading creates a built-in expandable widget supported natively by modern browsers.',
      difficulty: 'Hard'
    },
    {
      id: 'html-11',
      categoryId: 'html',
      question: 'When using <meta name="viewport" content="width=device-width, initial-scale=1.0">, what problem does it primarily solve on mobile browsers?',
      options: [
        'It compresses stylesheets automatically.',
        'It aligns the layout viewport width with the device screen width instead of shrinking a virtual desktop canvas.',
        'It enables touch events on buttons.',
        'It blocks horizontal scrollbars unconditionally.'
      ],
      correctIndex: 1,
      explanation: 'Without the viewport meta tag, mobile browsers simulate a ~980px desktop layout and zoom out, making text tiny and unreadable.',
      difficulty: 'Hard'
    },
    {
      id: 'html-12',
      categoryId: 'html',
      question: 'Which ARIA attribute announces dynamic status updates (such as a quiz timer warning) to screen readers without moving focus?',
      options: ['aria-hidden="true"', 'aria-live="polite"', 'aria-pressed="true"', 'aria-expanded="false"'],
      correctIndex: 1,
      explanation: 'aria-live="polite" marks a live region so assistive technologies announce content changes when the user is idle.',
      difficulty: 'Hard'
    },

    // ================= CSS (12 questions) =================
    {
      id: 'css-01',
      categoryId: 'css',
      question: 'Which CSS property controls the text color of an element?',
      options: ['font-color', 'text-color', 'color', 'foreground'],
      correctIndex: 2,
      explanation: 'The color property sets the foreground color of text and text decorations.',
      difficulty: 'Easy'
    },
    {
      id: 'css-02',
      categoryId: 'css',
      question: 'Which property adds space inside an element\'s border, between the border and its content?',
      options: ['margin', 'padding', 'gap', 'outline-offset'],
      correctIndex: 1,
      explanation: 'Padding creates inner spacing inside the border box; margin creates outer spacing outside the border.',
      difficulty: 'Easy'
    },
    {
      id: 'css-03',
      categoryId: 'css',
      question: 'Which CSS selector targets an element with id="header"?',
      options: ['.header', '#header', '*header', '@header'],
      correctIndex: 1,
      explanation: 'A hash (#) prefix selects elements by ID, while a dot (.) prefix selects elements by class name.',
      difficulty: 'Easy'
    },
    {
      id: 'css-04',
      categoryId: 'css',
      question: 'Which declaration converts a container into a Flexbox layout?',
      options: ['layout: flex;', 'position: flex;', 'display: flex;', 'float: flex;'],
      correctIndex: 2,
      explanation: 'display: flex establishes a flex formatting context so direct children become flex items.',
      difficulty: 'Easy'
    },
    {
      id: 'css-05',
      categoryId: 'css',
      question: 'What does box-sizing: border-box do to an element\'s declared width?',
      options: [
        'It excludes padding and border from width.',
        'It includes padding and border within the declared width and height.',
        'It adds margin inside the width calculation.',
        'It forces the element to fit the viewport width.'
      ],
      correctIndex: 1,
      explanation: 'With border-box, setting width: 300px guarantees the total rendered box width (content + padding + border) stays 300px.',
      difficulty: 'Medium'
    },
    {
      id: 'css-06',
      categoryId: 'css',
      question: 'In a default horizontal Flexbox row (flex-direction: row), which property aligns items vertically along the cross axis?',
      options: ['justify-content', 'align-items', 'flex-wrap', 'place-self'],
      correctIndex: 1,
      explanation: 'align-items aligns items along the cross axis (vertical in a row), while justify-content aligns along the main axis (horizontal).',
      difficulty: 'Medium'
    },
    {
      id: 'css-07',
      categoryId: 'css',
      question: 'Which CSS selector has the highest specificity?',
      options: ['div p span', '.card .title', '#nav .link:hover', 'ul > li > a'],
      correctIndex: 2,
      explanation: '#nav .link:hover has specificity (1, 2, 0) because it contains an ID selector, a class selector, and a pseudo-class.',
      difficulty: 'Medium'
    },
    {
      id: 'css-08',
      categoryId: 'css',
      question: 'How does the CSS unit rem compute its size?',
      options: [
        'Relative to the parent element\'s font size.',
        'Relative to the root (<html>) element\'s font size.',
        'Relative to 1% of the viewport width.',
        'Relative to the element\'s line height.'
      ],
      correctIndex: 1,
      explanation: 'rem stands for root em, scaling consistently against the document root font size rather than compounding per parent like em.',
      difficulty: 'Medium'
    },
    {
      id: 'css-09',
      categoryId: 'css',
      question: 'Which CSS Grid rule creates responsive columns that are at least 240px wide and expand equally to fill available space?',
      options: [
        'grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));',
        'grid-template-columns: flex(240px, 1fr);',
        'grid-auto-flow: dense 240px;',
        'grid-template-areas: minmax(240px, auto);'
      ],
      correctIndex: 0,
      explanation: 'repeat(auto-fit, minmax(240px, 1fr)) automatically wraps columns as space narrows while distributing remaining space evenly.',
      difficulty: 'Hard'
    },
    {
      id: 'css-10',
      categoryId: 'css',
      question: 'When does a CSS element with position: sticky stop sticking inside its scrolling container?',
      options: [
        'Never, it always stays pinned to the viewport.',
        'When the user scrolls past the bottom edge of its nearest containing block.',
        'Whenever z-index is set to 0.',
        'Only after a media query breakpoint triggers.'
      ],
      correctIndex: 1,
      explanation: 'A sticky element remains constrained within its parent containing block and scrolls away once the parent exits view.',
      difficulty: 'Hard'
    },
    {
      id: 'css-11',
      categoryId: 'css',
      question: 'Which CSS properties can be animated on the browser compositor without triggering layout reflows?',
      options: ['width and height', 'top and left', 'transform and opacity', 'margin and padding'],
      correctIndex: 2,
      explanation: 'Animating transform and opacity generally stays on the compositor thread, yielding smoother 60fps transitions.',
      difficulty: 'Hard'
    },
    {
      id: 'css-12',
      categoryId: 'css',
      question: 'Why does vertical margin collapsing occur between two adjacent block-level siblings?',
      options: [
        'Because CSS ignores the smaller margin value in normal block flow.',
        'Because Flexbox is active by default.',
        'Because padding converts into margin.',
        'Because browser resets disable top margins.'
      ],
      correctIndex: 0,
      explanation: 'In normal block flow, adjoining vertical margins collapse into a single margin equal to the larger value (unlike flex/grid items).',
      difficulty: 'Hard'
    },

    // ================= JAVASCRIPT (12 questions) =================
    {
      id: 'js-01',
      categoryId: 'javascript',
      question: 'Which keyword declares a block-scoped variable whose binding cannot be reassigned?',
      options: ['var', 'let', 'const', 'static'],
      correctIndex: 2,
      explanation: 'const creates a block-scoped binding that cannot be reassigned, although objects referenced by it can still have mutated properties.',
      difficulty: 'Easy'
    },
    {
      id: 'js-02',
      categoryId: 'javascript',
      question: 'What is the result of evaluating 5 === "5" in JavaScript?',
      options: ['true', 'false', 'undefined', 'TypeError'],
      correctIndex: 1,
      explanation: 'The strict equality operator (===) compares both value and type without type coercion, so number 5 is not strictly equal to string "5".',
      difficulty: 'Easy'
    },
    {
      id: 'js-03',
      categoryId: 'javascript',
      question: 'Which method converts a JavaScript object into a JSON string for storage in LocalStorage?',
      options: ['JSON.parse()', 'JSON.stringify()', 'Object.toJSON()', 'String.encode()'],
      correctIndex: 1,
      explanation: 'LocalStorage stores string key-value pairs only, so JSON.stringify() serializes objects into valid JSON strings.',
      difficulty: 'Easy'
    },
    {
      id: 'js-04',
      categoryId: 'javascript',
      question: 'Which array method adds a new element to the end of an array and returns the new length?',
      options: ['pop()', 'shift()', 'push()', 'unshift()'],
      correctIndex: 2,
      explanation: 'push() appends one or more elements to the end of an array; pop() removes from the end, and unshift() adds to the start.',
      difficulty: 'Easy'
    },
    {
      id: 'js-05',
      categoryId: 'javascript',
      question: 'What does Array.prototype.map() return?',
      options: [
        'It mutates the original array in place and returns undefined.',
        'A new array containing the transformed result of calling the callback on every element.',
        'Only the elements for which the callback returns true.',
        'The first element that matches a condition.'
      ],
      correctIndex: 1,
      explanation: 'map() creates a new array of the same length with transformed elements, leaving the source array unchanged.',
      difficulty: 'Medium'
    },
    {
      id: 'js-06',
      categoryId: 'javascript',
      question: 'What is a closure in JavaScript?',
      options: [
        'A syntax error caused by missing braces.',
        'A function bundled together with references to variables from its lexical outer scope.',
        'A method that terminates an infinite loop.',
        'A special comment used to seal a file.'
      ],
      correctIndex: 1,
      explanation: 'A closure lets an inner function retain access to its enclosing scope\'s variables even after the outer function has returned.',
      difficulty: 'Medium'
    },
    {
      id: 'js-07',
      categoryId: 'javascript',
      question: 'What does typeof null evaluate to in JavaScript?',
      options: ['"null"', '"undefined"', '"object"', '"boolean"'],
      correctIndex: 2,
      explanation: 'Due to a long-standing historical quirk in the first implementation of JavaScript, typeof null returns "object".',
      difficulty: 'Medium'
    },
    {
      id: 'js-08',
      categoryId: 'javascript',
      question: 'What does event.preventDefault() accomplish inside a form submit listener?',
      options: [
        'It stops the event from bubbling to parent nodes.',
        'It cancels the browser\'s default action (such as reloading the page on submit).',
        'It removes the event listener permanently.',
        'It disables all form inputs.'
      ],
      correctIndex: 1,
      explanation: 'preventDefault() cancels native browser behavior; stopPropagation() is what stops event bubbling up the DOM tree.',
      difficulty: 'Medium'
    },
    {
      id: 'js-09',
      categoryId: 'javascript',
      question: 'In the JavaScript event loop, which queue runs before the next macrotask (like setTimeout with 0ms delay)?',
      options: [
        'The rendering animation queue only.',
        'The microtask queue (resolved Promise .then callbacks).',
        'The network cache queue.',
        'The LocalStorage flush queue.'
      ],
      correctIndex: 1,
      explanation: 'After synchronous code finishes, JavaScript drains the entire microtask queue (Promises, queueMicrotask) before picking up the next macrotask.',
      difficulty: 'Hard'
    },
    {
      id: 'js-10',
      categoryId: 'javascript',
      question: 'What happens if you access a let variable inside its block before its declaration line executes?',
      options: [
        'It returns undefined silently.',
        'It throws a ReferenceError due to the Temporal Dead Zone (TDZ).',
        'It returns null.',
        'It reads the value from window.'
      ],
      correctIndex: 1,
      explanation: 'let and const bindings are hoisted into scope but remain uninitialized in the Temporal Dead Zone until their declaration executes.',
      difficulty: 'Hard'
    },
    {
      id: 'js-11',
      categoryId: 'javascript',
      question: 'How does Promise.allSettled() differ from Promise.all()?',
      options: [
        'Promise.allSettled() cancels slower promises after the first resolves.',
        'Promise.allSettled() waits for every promise to complete and reports each fulfilled or rejected status without short-circuiting.',
        'Promise.allSettled() runs promises strictly one at a time.',
        'Promise.allSettled() ignores fulfilled values.'
      ],
      correctIndex: 1,
      explanation: 'Unlike Promise.all(), which rejects immediately on the first failure, allSettled() always resolves with an array describing every outcome.',
      difficulty: 'Hard'
    },
    {
      id: 'js-12',
      categoryId: 'javascript',
      question: 'What is the main advantage of event delegation on a parent container?',
      options: [
        'It makes CSS animations run twice as fast.',
        'It attaches one listener to handle events from many current and dynamically added child elements via bubbling.',
        'It prevents garbage collection of DOM nodes.',
        'It bypasses browser security checks.'
      ],
      correctIndex: 1,
      explanation: 'Event delegation leverages event bubbling so a single listener can manage dynamic lists efficiently with minimal memory overhead.',
      difficulty: 'Hard'
    },

    // ================= PYTHON (12 questions) =================
    {
      id: 'py-01',
      categoryId: 'python',
      question: 'Which keyword is used to define a function in Python?',
      options: ['function', 'func', 'def', 'fn'],
      correctIndex: 2,
      explanation: 'Python functions are declared using the def keyword followed by the function name and parentheses.',
      difficulty: 'Easy'
    },
    {
      id: 'py-02',
      categoryId: 'python',
      question: 'Which built-in Python data type is ordered and immutable?',
      options: ['list', 'tuple', 'set', 'dict'],
      correctIndex: 1,
      explanation: 'Tuples preserve order and cannot be modified after creation, whereas lists are mutable.',
      difficulty: 'Easy'
    },
    {
      id: 'py-03',
      categoryId: 'python',
      question: 'What does len([10, 20, 30, 40]) return?',
      options: ['3', '4', '40', '100'],
      correctIndex: 1,
      explanation: 'len() returns the total number of items in a sequence or collection, which is 4 here.',
      difficulty: 'Easy'
    },
    {
      id: 'py-04',
      categoryId: 'python',
      question: 'Which operator performs floor (integer) division in Python 3?',
      options: ['/', '//', '%', '**'],
      correctIndex: 1,
      explanation: '// returns the quotient rounded down to the nearest integer (e.g. 7 // 2 == 3), while / always returns a float.',
      difficulty: 'Easy'
    },
    {
      id: 'py-05',
      categoryId: 'python',
      question: 'What is the output of [x * 2 for x in range(3)]?',
      options: ['[2, 4, 6]', '[0, 2, 4]', '[0, 1, 2]', '(0, 2, 4)'],
      correctIndex: 1,
      explanation: 'range(3) produces 0, 1, 2; multiplying each by 2 in a list comprehension yields [0, 2, 4].',
      difficulty: 'Medium'
    },
    {
      id: 'py-06',
      categoryId: 'python',
      question: 'Which dictionary method retrieves a value safely with a fallback instead of raising a KeyError?',
      options: ['dict.fetch()', 'dict.get()', 'dict.lookup()', 'dict.find()'],
      correctIndex: 1,
      explanation: 'dict.get(key, default) returns default (or None) when key is absent, avoiding a KeyError exception.',
      difficulty: 'Medium'
    },
    {
      id: 'py-07',
      categoryId: 'python',
      question: 'What does the finally block do in a Python try/except/finally statement?',
      options: [
        'It runs only if no exception occurred.',
        'It runs only when an exception is caught.',
        'It always executes whether an exception occurred or not.',
        'It suppresses all raised exceptions.'
      ],
      correctIndex: 2,
      explanation: 'The finally block is reserved for guaranteed cleanup actions such as closing files or releasing resources.',
      difficulty: 'Medium'
    },
    {
      id: 'py-08',
      categoryId: 'python',
      question: 'What does the expression "python"[::-1] evaluate to?',
      options: ['"p"', '"nohtyp"', '"pytho"', 'IndexError'],
      correctIndex: 1,
      explanation: 'Slicing with a step of -1 iterates backward through the entire sequence, reversing the string.',
      difficulty: 'Medium'
    },
    {
      id: 'py-09',
      categoryId: 'python',
      question: 'Why is using a mutable default argument like def add_item(item, items=[]) considered a classic Python pitfall?',
      options: [
        'Python forbids default lists at compile time.',
        'The default list object is created once at function definition time and shared across subsequent calls.',
        'It slows down recursion linearly.',
        'It converts the list into a tuple silently.'
      ],
      correctIndex: 1,
      explanation: 'Default argument values are evaluated once when def executes. Use None as the default and create a new list inside the function body.',
      difficulty: 'Hard'
    },
    {
      id: 'py-10',
      categoryId: 'python',
      question: 'What distinguishes a generator function using yield from a regular function using return?',
      options: [
        'Generators can only yield strings.',
        'A generator pauses state between iterations and produces items lazily one at a time.',
        'Generators always execute across multiple CPU cores.',
        'Generators cannot accept parameters.'
      ],
      correctIndex: 1,
      explanation: 'yield turns a function into a lazy iterator that retains local state across next() calls, dramatically reducing memory use for large streams.',
      difficulty: 'Hard'
    },
    {
      id: 'py-11',
      categoryId: 'python',
      question: 'Which statement accurately describes Python\'s Global Interpreter Lock (GIL) in standard CPython?',
      options: [
        'It prevents reading multiple files asynchronously.',
        'It allows only one thread to execute Python bytecode at a time within a single process.',
        'It stops multiprocessing from spawning separate processes.',
        'It encrypts global variables in memory.'
      ],
      correctIndex: 1,
      explanation: 'The GIL serializes Python bytecode execution per process, so CPU-bound parallelism typically uses multiprocessing rather than threads.',
      difficulty: 'Hard'
    },
    {
      id: 'py-12',
      categoryId: 'python',
      question: 'What is the difference between the == operator and the is operator in Python?',
      options: [
        'They are identical aliases.',
        '== checks value equality, while is checks whether both operands refer to the exact same object in memory.',
        'is checks equality only for strings.',
        '== checks memory identity for integers.'
      ],
      correctIndex: 1,
      explanation: 'Two distinct list objects [1, 2] and [1, 2] satisfy a == b (same values), whereas a is b is False (different object identities).',
      difficulty: 'Hard'
    },

    // ================= JAVA (12 questions) =================
    {
      id: 'java-01',
      categoryId: 'java',
      question: 'Which method serves as the standard entry point when executing a standalone Java application?',
      options: [
        'public void start(String[] args)',
        'public static void main(String[] args)',
        'static int run()',
        'public main()'
      ],
      correctIndex: 1,
      explanation: 'The JVM looks specifically for the public static void main(String[] args) signature to begin program execution.',
      difficulty: 'Easy'
    },
    {
      id: 'java-02',
      categoryId: 'java',
      question: 'Which keyword is used to inherit from a superclass in Java?',
      options: ['implements', 'inherits', 'extends', 'super'],
      correctIndex: 2,
      explanation: 'A class uses extends to inherit from another class and implements to fulfill an interface contract.',
      difficulty: 'Easy'
    },
    {
      id: 'java-03',
      categoryId: 'java',
      question: 'Which of the following is a primitive data type in Java?',
      options: ['String', 'ArrayList', 'boolean', 'Integer'],
      correctIndex: 2,
      explanation: 'boolean is one of Java\'s eight primitive types; String, Integer, and ArrayList are reference (object) types.',
      difficulty: 'Easy'
    },
    {
      id: 'java-04',
      categoryId: 'java',
      question: 'What does the final keyword do when applied to a Java variable?',
      options: [
        'It deletes the variable after the method exits.',
        'It ensures the variable can be assigned only once.',
        'It makes the variable accessible from every package.',
        'It converts the variable into a float.'
      ],
      correctIndex: 1,
      explanation: 'A final variable cannot be reassigned once initialized; on methods it prevents overriding, and on classes it prevents subclassing.',
      difficulty: 'Easy'
    },
    {
      id: 'java-05',
      categoryId: 'java',
      question: 'Why should you use str1.equals(str2) instead of str1 == str2 when comparing Java String values?',
      options: [
        '== causes a compilation error on Strings.',
        '== compares object references, whereas equals() compares the actual sequence of characters.',
        'equals() ignores case sensitivity automatically.',
        '== only works inside static methods.'
      ],
      correctIndex: 1,
      explanation: 'Two separately allocated String objects with identical text fail == because their references differ, while equals() returns true.',
      difficulty: 'Medium'
    },
    {
      id: 'java-06',
      categoryId: 'java',
      question: 'Which Java collection guarantees unique elements and does not permit duplicates?',
      options: ['ArrayList', 'LinkedList', 'HashSet', 'Vector'],
      correctIndex: 2,
      explanation: 'HashSet implements the Set interface and enforces uniqueness using hashCode() and equals().',
      difficulty: 'Medium'
    },
    {
      id: 'java-07',
      categoryId: 'java',
      question: 'What is method overloading in Java?',
      options: [
        'Redefining a superclass method in a subclass with the exact same signature.',
        'Defining multiple methods with the same name in the same class but with different parameter lists.',
        'Calling a private method from outside its class.',
        'Running a method inside multiple threads.'
      ],
      correctIndex: 1,
      explanation: 'Overloading happens at compile time using different parameter counts or types; overriding happens at runtime in subclasses.',
      difficulty: 'Medium'
    },
    {
      id: 'java-08',
      categoryId: 'java',
      question: 'What distinguishes a checked exception from an unchecked exception in Java?',
      options: [
        'Checked exceptions never occur at runtime.',
        'Checked exceptions must be caught or declared with throws at compile time.',
        'Unchecked exceptions are always syntax errors.',
        'Checked exceptions inherit from RuntimeException.'
      ],
      correctIndex: 1,
      explanation: 'Subclasses of Exception (excluding RuntimeException) are checked exceptions enforced by the Java compiler.',
      difficulty: 'Medium'
    },
    {
      id: 'java-09',
      categoryId: 'java',
      question: 'Why must a class that overrides equals() also override hashCode() consistently?',
      options: [
        'Otherwise the class cannot be serialized.',
        'Hash-based collections like HashMap and HashSet rely on equal objects producing the same hash code.',
        'The JVM refuses to compile a class missing hashCode().',
        'To enable garbage collection on unused instances.'
      ],
      correctIndex: 1,
      explanation: 'Breaking the equals/hashCode contract causes HashMap and HashSet lookups to fail to locate logically equal keys.',
      difficulty: 'Hard'
    },
    {
      id: 'java-10',
      categoryId: 'java',
      question: 'What happens to Java generic type parameters (like List<String>) during compilation?',
      options: [
        'They are replaced with separate runtime classes for each type.',
        'Type erasure removes the type arguments and inserts necessary casts for backward compatibility.',
        'They are stored as encrypted annotations.',
        'They force every element to become final.'
      ],
      correctIndex: 1,
      explanation: 'Java implements generics via type erasure, checking type safety at compile time and compiling down to raw types in bytecode.',
      difficulty: 'Hard'
    },
    {
      id: 'java-11',
      categoryId: 'java',
      question: 'What does declaring a variable volatile guarantee in multi-threaded Java code?',
      options: [
        'It makes compound operations like count++ atomic.',
        'Writes are immediately visible to other threads by preventing stale thread-local caching.',
        'It locks the entire object monitor automatically.',
        'It prevents garbage collection until program exit.'
      ],
      correctIndex: 1,
      explanation: 'volatile guarantees visibility and ordering across threads, though compound read-modify-write operations still require synchronization or Atomic classes.',
      difficulty: 'Hard'
    },
    {
      id: 'java-12',
      categoryId: 'java',
      question: 'What is the main benefit of Java\'s try-with-resources statement?',
      options: [
        'It automatically retries failing network calls.',
        'It automatically closes resources implementing AutoCloseable when the block finishes, even on exceptions.',
        'It converts checked exceptions into unchecked ones.',
        'It executes code in parallel threads.'
      ],
      correctIndex: 1,
      explanation: 'try-with-resources eliminates resource leaks and verbose nested finally blocks for streams, readers, and database connections.',
      difficulty: 'Hard'
    },

    // ================= GENERAL KNOWLEDGE (12 questions) =================
    {
      id: 'gk-01',
      categoryId: 'general-knowledge',
      question: 'Which planet in our solar system is known as the Red Planet?',
      options: ['Venus', 'Mars', 'Jupiter', 'Mercury'],
      correctIndex: 1,
      explanation: 'Iron oxide (rust) dust covering much of Mars\'s surface gives it a distinctive reddish appearance.',
      difficulty: 'Easy'
    },
    {
      id: 'gk-02',
      categoryId: 'general-knowledge',
      question: 'What is the largest ocean on Earth by surface area?',
      options: ['Atlantic Ocean', 'Indian Ocean', 'Pacific Ocean', 'Arctic Ocean'],
      correctIndex: 2,
      explanation: 'The Pacific Ocean spans over 165 million square kilometers—covering more area than all landmasses combined.',
      difficulty: 'Easy'
    },
    {
      id: 'gk-03',
      categoryId: 'general-knowledge',
      question: 'Who is widely credited with writing the first published computer algorithm in the 1840s?',
      options: ['Grace Hopper', 'Ada Lovelace', 'Alan Turing', 'Margaret Hamilton'],
      correctIndex: 1,
      explanation: 'Ada Lovelace wrote notes for Charles Babbage\'s Analytical Engine that included an algorithm to compute Bernoulli numbers.',
      difficulty: 'Easy'
    },
    {
      id: 'gk-04',
      categoryId: 'general-knowledge',
      question: 'Which gas makes up approximately 78% of Earth\'s dry atmosphere?',
      options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Argon'],
      correctIndex: 2,
      explanation: 'Earth\'s dry atmosphere is roughly 78% nitrogen, 21% oxygen, and ~1% argon and trace gases.',
      difficulty: 'Easy'
    },
    {
      id: 'gk-05',
      categoryId: 'general-knowledge',
      question: 'Which city served as the capital of Japan before Tokyo?',
      options: ['Osaka', 'Kyoto', 'Yokohama', 'Nagasaki'],
      correctIndex: 1,
      explanation: 'Kyoto was the imperial capital of Japan for more than a thousand years until the court moved to Tokyo in 1868–1869.',
      difficulty: 'Medium'
    },
    {
      id: 'gk-06',
      categoryId: 'general-knowledge',
      question: 'Which element has the chemical symbol Au on the periodic table?',
      options: ['Silver', 'Gold', 'Aluminum', 'Argon'],
      correctIndex: 1,
      explanation: 'Au comes from the Latin word aurum, meaning gold.',
      difficulty: 'Medium'
    },
    {
      id: 'gk-07',
      categoryId: 'general-knowledge',
      question: 'In which year did the World Wide Web become publicly available outside CERN?',
      options: ['1983', '1991', '1996', '2000'],
      correctIndex: 1,
      explanation: 'Tim Berners-Lee published the first web page publicly in August 1991, opening the web to the broader world.',
      difficulty: 'Medium'
    },
    {
      id: 'gk-08',
      categoryId: 'general-knowledge',
      question: 'Which continent contains the largest number of sovereign countries?',
      options: ['Asia', 'Europe', 'Africa', 'South America'],
      correctIndex: 2,
      explanation: 'Africa comprises 54 recognized sovereign nations, more than any other continent.',
      difficulty: 'Medium'
    },
    {
      id: 'gk-09',
      categoryId: 'general-knowledge',
      question: 'Approximately how long does sunlight take to travel from the Sun to Earth?',
      options: ['About 8 seconds', 'About 8 minutes 20 seconds', 'About 24 minutes', 'About 1 hour'],
      correctIndex: 1,
      explanation: 'At ~299,792 km/s, light covers the average 150 million km distance (1 astronomical unit) in about 8 minutes and 20 seconds.',
      difficulty: 'Hard'
    },
    {
      id: 'gk-10',
      categoryId: 'general-knowledge',
      question: 'Which scientist formulated the three laws of planetary motion in the early 17th century?',
      options: ['Galileo Galilei', 'Johannes Kepler', 'Tycho Brahe', 'Nicolaus Copernicus'],
      correctIndex: 1,
      explanation: 'Using Tycho Brahe\'s astronomical measurements, Johannes Kepler proved that planets move in elliptical orbits around the Sun.',
      difficulty: 'Hard'
    },
    {
      id: 'gk-11',
      categoryId: 'general-knowledge',
      question: 'Which strait separates Spain in Europe from Morocco in North Africa?',
      options: ['Strait of Hormuz', 'Bosphorus Strait', 'Strait of Gibraltar', 'Bering Strait'],
      correctIndex: 2,
      explanation: 'The Strait of Gibraltar links the Atlantic Ocean to the Mediterranean Sea, narrowing to about 14 km between Europe and Africa.',
      difficulty: 'Hard'
    },
    {
      id: 'gk-12',
      categoryId: 'general-knowledge',
      question: 'Which protocol is primarily responsible for translating human-readable domain names into IP addresses?',
      options: ['HTTP', 'FTP', 'DNS', 'SMTP'],
      correctIndex: 2,
      explanation: 'The Domain Name System (DNS) resolves domain names like example.org into numeric IP addresses so browsers can connect.',
      difficulty: 'Hard'
    }
  ];

  function getCategoryById(categoryId) {
    return QUIZ_CATEGORIES.find(function (cat) {
      return cat.id === categoryId;
    }) || null;
  }

  function getQuestionsByCategory(categoryId) {
    return QUESTION_BANK.filter(function (q) {
      return q.categoryId === categoryId;
    });
  }

  function getTotalQuestionsCount() {
    return QUESTION_BANK.length;
  }

  global.QuizData = {
    categories: QUIZ_CATEGORIES,
    questions: QUESTION_BANK,
    getCategoryById: getCategoryById,
    getQuestionsByCategory: getQuestionsByCategory,
    getTotalQuestionsCount: getTotalQuestionsCount
  };
})(window);
