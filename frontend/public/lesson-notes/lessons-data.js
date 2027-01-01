window.LESSON_DATA = {
  courses: [
    {
      title: "Basic English",
      lessons: [
        {
          title: "Lesson 1: Greetings and Introductions",
          instructions: "<p>Welcome to Basic English! In this lesson you learn how to greet people and introduce yourself.</p><p><strong>Key phrases:</strong></p><ul><li>Hello / Hi — a friendly greeting.</li><li>Good morning / Good afternoon / Good evening — time-based greetings.</li><li>My name is ... — to say your name.</li><li>Nice to meet you — after meeting someone.</li></ul><p><strong>How it works:</strong> A greeting opens a conversation. Choose a time-based greeting when you know the time of day, and a simple 'Hello' any time.</p><p><strong>Task:</strong> Build a small web page that shows a greeting and your name. Change the name in the code to yours.</p>",
          hints: ["Use an <h1> for the greeting and a <p> for your name.", "Try changing the text and clicking Run to see it update.", "You can use any greeting: Hello, Hi, Good morning, etc."],
          examples: ["<h1>Hello!</h1>\n<p>My name is Ama.</p>", "<h1>Good morning!</h1>\n<p>Nice to meet you.</p>", "<h1>Hi there!</h1>\n<p>My name is Kofi. Nice to meet you.</p>"],
          starter: "<!DOCTYPE html>\n<html>\n<head><title>Greetings</title></head>\n<body>\n  <h1>Hello!</h1>\n  <p>My name is Student.</p>\n  <p>Nice to meet you.</p>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "h1", desc: "Page has a heading (h1)" },
            { type: "dom", selector: "p", desc: "Page has a paragraph" },
            { type: "contains", text: "Hello", desc: "Greeting word present" }
          ]
        },
        {
          title: "Lesson 2: Basic Pronouns and the Verb To Be",
          instructions: "<p>Pronouns replace names: <strong>I, you, he, she, it, we, they</strong>.</p><p>The verb <strong>to be</strong>: am (I), is (he/she/it), are (you/we/they).</p><p>Examples: 'I am a student.' 'She is a teacher.' 'They are friends.'</p><p><strong>Rule:</strong> Match the pronoun to the correct form of 'to be'. I am, you are, he/she/it is, we are, they are.</p><p><strong>Task:</strong> Create three sentences using I am, He/She is, and They are.</p>",
          hints: ["Use three <p> tags, one per sentence.", "Remember: I am, she is, they are.", "You can add more pronouns like 'we are' or 'you are'."],
          examples: ["<p>I am a student.</p>\n<p>She is a teacher.</p>\n<p>They are friends.</p>", "<p>I am happy.</p>\n<p>He is tall.</p>\n<p>We are ready.</p>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Pronouns & To Be</h2>\n  <p>I am a student.</p>\n  <p>She is a teacher.</p>\n  <p>They are friends.</p>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "p", desc: "At least one paragraph" },
            { type: "contains", text: "am", desc: "Uses 'am'" },
            { type: "contains", text: "is", desc: "Uses 'is'" }
          ]
        },
        {
          title: "Lesson 3: Introducing Yourself",
          instructions: "<p>Practice saying your name, where you are from, and your age.</p><p>Pattern: 'My name is ___. I am from ___. I am ___ years old.'</p><p><strong>Tip:</strong> Use this pattern when you meet someone new. It works in school, at work, and online.</p><p><strong>Task:</strong> Fill in the blanks in the page with your real details.</p>",
          hints: ["Edit the text inside the <p> tags.", "Replace each ___ with your real information.", "You can add more details like your school or hobby."],
          examples: ["<p>My name is Kofi. I am from Ghana. I am 12 years old.</p>", "<p>My name is Ama. I am from Accra. I am 10 years old.</p>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>About Me</h2>\n  <p>My name is Kofi.</p>\n  <p>I am from Ghana.</p>\n  <p>I am 12 years old.</p>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "p", desc: "Has paragraphs" },
            { type: "contains", text: "My name is", desc: "Includes name sentence" }
          ]
        },
        {
          title: "Lesson 4: English Basics in 30 Minutes",
          instructions: "<p>Review greetings, questions, and everyday phrases.</p><p>Useful questions: 'What is your name?' 'How are you?' 'Where are you from?'</p><p><strong>Tip:</strong> Questions usually start with What, How, Where, When, or Why. Answers follow the question words.</p><p><strong>Task:</strong> Make a Q&A list: 3 questions and 3 answers.</p>",
          hints: ["Use <ul> and <li> for the list.", "Pair each question with its answer.", "You can use Q: and A: to label them."],
          examples: ["<ul>\n  <li>Q: How are you? A: I am fine.</li>\n  <li>Q: What is your name? A: My name is Kofi.</li>\n</ul>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Q&A</h2>\n  <ul>\n    <li>Q: What is your name? A: My name is Student.</li>\n    <li>Q: How are you? A: I am fine, thank you.</li>\n    <li>Q: Where are you from? A: I am from Ghana.</li>\n  </ul>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "ul", desc: "Has a list" },
            { type: "dom", selector: "li", desc: "Has list items" }
          ]
        },
        {
          title: "Lesson 5: How to Learn English",
          instructions: "<p>Tips for building English skills: read a little every day, listen to English songs, practice speaking, keep a vocabulary notebook.</p><p><strong>Study plan:</strong> Small daily habits beat long weekly sessions. Pick 2-3 habits and stick to them.</p><p><strong>Task:</strong> Create a 'My Study Plan' page listing 4 habits you will follow.</p>",
          hints: ["Use an ordered list <ol> for ranked habits.", "Number your habits from most important to least.", "Be specific: 'Read 10 minutes daily' beats 'Read more'."],
          examples: ["<ol>\n  <li>Read 10 minutes daily</li>\n  <li>Learn 5 new words</li>\n  <li>Listen to English songs</li>\n  <li>Practice speaking with a friend</li>\n</ol>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>My Study Plan</h2>\n  <ol>\n    <li>Read 10 minutes every day</li>\n    <li>Learn 5 new words</li>\n    <li>Listen to English songs</li>\n    <li>Practice speaking with a friend</li>\n  </ol>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "ol", desc: "Has ordered list" },
            { type: "dom", selector: "li", desc: "Has items" }
          ]
        },
        {
          title: "Lesson 6: Basic English Course Overview",
          instructions: "<p>Review everything: greetings, pronouns, to be, introductions, questions, and study habits.</p><p><strong>Summary:</strong> You now know how to greet people, introduce yourself, use pronouns with 'to be', ask basic questions, and plan your study.</p><p><strong>Task:</strong> Build a one-page summary with a heading, a short paragraph, and a list of 5 words you learned.</p>",
          hints: ["Combine h1, p, and ul.", "Pick 5 words from the lessons you remember.", "Write a short paragraph summarizing what you learned."],
          examples: ["<h1>My English Summary</h1>\n<p>I learned greetings, pronouns, and how to introduce myself.</p>\n<ul>\n  <li>Hello</li>\n  <li>Pronoun</li>\n  <li>Greeting</li>\n</ul>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h1>My English Summary</h1>\n  <p>I learned greetings, pronouns, and how to introduce myself.</p>\n  <ul>\n    <li>Hello</li>\n    <li>Pronoun</li>\n    <li>Greeting</li>\n    <li>Question</li>\n    <li>Vocabulary</li>\n  </ul>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "h1", desc: "Has heading" },
            { type: "dom", selector: "ul", desc: "Has list" }
          ]
        }
      ]
    },
    {
      title: "Basic Math",
      lessons: [
        {
          title: "Lesson 1: Addition and Subtraction",
          instructions: "<p>Addition combines numbers; subtraction takes away. 3 + 2 = 5, 5 - 2 = 3.</p><p><strong>Tip:</strong> Addition and subtraction are inverse operations. If 3 + 2 = 5, then 5 - 2 = 3.</p><p><strong>Task:</strong> Show the results of 7+4 and 9-3 on the page.</p>",
          hints: ["Use <p> tags to display results.", "7 + 4 = 11 and 9 - 3 = 6.", "Write the full equation, not just the answer."],
          examples: ["<p>7 + 4 = 11</p>", "<p>9 - 3 = 6</p>", "<p>5 + 3 = 8</p>\n<p>10 - 4 = 6</p>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Addition & Subtraction</h2>\n  <p>7 + 4 = 11</p>\n  <p>9 - 3 = 6</p>\n</body>\n</html>",
          tests: [
            { type: "contains", text: "11", desc: "7+4 result shown" },
            { type: "contains", text: "6", desc: "9-3 result shown" }
          ]
        },
        {
          title: "Lesson 2: Basic Addition (Visual)",
          instructions: "<p>Visual addition: count objects. 🍎🍎 + 🍎 = 🍎🍎🍎.</p><p><strong>Tip:</strong> Counting real objects makes addition concrete. Use emojis, dots, or blocks.</p><p><strong>Task:</strong> Display an emoji addition example with at least 3 items.</p>",
          hints: ["Use emojis inside a <p>.", "Show both sides of the equation.", "Try different fruits or objects."],
          examples: ["<p>🍎🍎 + 🍎 = 🍎🍎🍎</p>", "<p>⭐⭐⭐ + ⭐⭐ = ⭐⭐⭐⭐⭐</p>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Visual Addition</h2>\n  <p>🍎🍎 + 🍎 = 🍎🍎🍎</p>\n  <p>⭐⭐ + ⭐⭐⭐ = ⭐⭐⭐⭐⭐</p>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "p", desc: "Has paragraph" },
            { type: "contains", text: "+", desc: "Shows plus sign" }
          ]
        },
        {
          title: "Lesson 3: Numbers and Number Sets",
          instructions: "<p>Natural numbers: 1,2,3,... Integers include negatives: ..., -1,0,1,... Rational numbers are fractions like 1/2.</p><p><strong>Tip:</strong> Natural numbers start at 1. Whole numbers include 0. Integers add negatives. Rationals add fractions.</p><p><strong>Task:</strong> List three examples of each set.</p>",
          hints: ["Use three <ul> lists.", "Natural: 1, 2, 3. Integers: -1, 0, 1. Rational: 1/2, 3/4, -2/5.", "Label each list clearly."],
          examples: ["<h3>Natural</h3><ul><li>1</li><li>2</li><li>3</li></ul>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Number Sets</h2>\n  <h3>Natural Numbers</h3>\n  <ul><li>1</li><li>2</li><li>3</li></ul>\n  <h3>Integers</h3>\n  <ul><li>-1</li><li>0</li><li>1</li></ul>\n  <h3>Rational Numbers</h3>\n  <ul><li>1/2</li><li>3/4</li><li>-2/5</li></ul>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "ul", desc: "Has lists" },
            { type: "contains", text: "Natural", desc: "Natural section" }
          ]
        },
        {
          title: "Lesson 4: Decimals",
          instructions: "<p>Decimals use a point: 3.5 means 3 and a half. Add: 1.2 + 2.3 = 3.5.</p><p><strong>Tip:</strong> Align decimal points when adding. 1.2 + 2.3: 2+3=5 (tenths), 1+2=3 (ones), so 3.5.</p><p><strong>Task:</strong> Show two decimal additions with results.</p>",
          hints: ["Write the equations in <p> tags.", "1.2 + 2.3 = 3.5 and 4.5 - 1.1 = 3.4.", "Show the working, not just the answer."],
          examples: ["<p>1.2 + 2.3 = 3.5</p>", "<p>4.5 - 1.1 = 3.4</p>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Decimals</h2>\n  <p>1.2 + 2.3 = 3.5</p>\n  <p>4.5 - 1.1 = 3.4</p>\n</body>\n</html>",
          tests: [
            { type: "contains", text: "3.5", desc: "First result" },
            { type: "contains", text: "3.4", desc: "Second result" }
          ]
        },
        {
          title: "Lesson 5: Basic Math Full Course Review",
          instructions: "<p>Review 28 must-know topics: +, -, ×, ÷, fractions, decimals, percentages.</p><p><strong>Cheat sheet:</strong> A quick reference helps you remember formulas. Include operation, example, and result.</p><p><strong>Task:</strong> Create a cheat sheet of 5 formulas.</p>",
          hints: ["Use <table> for neat layout.", "Include columns for Operation, Example, Result.", "Add at least 5 rows."],
          examples: ["<table border='1'>\n  <tr><th>Operation</th><th>Example</th><th>Result</th></tr>\n  <tr><td>Addition</td><td>2+3</td><td>5</td></tr>\n</table>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Math Cheat Sheet</h2>\n  <table border='1'>\n    <tr><th>Operation</th><th>Example</th><th>Result</th></tr>\n    <tr><td>Addition</td><td>2+3</td><td>5</td></tr>\n    <tr><td>Subtraction</td><td>5-2</td><td>3</td></tr>\n    <tr><td>Multiplication</td><td>3x4</td><td>12</td></tr>\n    <tr><td>Division</td><td>10/2</td><td>5</td></tr>\n    <tr><td>Decimal</td><td>1.2+2.3</td><td>3.5</td></tr>\n  </table>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "table", desc: "Has table" },
            { type: "dom", selector: "tr", desc: "Has rows" }
          ]
        },
        {
          title: "Lesson 6: Natural Numbers",
          instructions: "<p>Natural numbers start at 1 and go up. Properties: adding 0 keeps a number the same (identity).</p><p><strong>Tip:</strong> The identity property: n + 0 = n. Doubling means n × 2.</p><p><strong>Task:</strong> List the first 10 natural numbers and their doubles.</p>",
          hints: ["Use a table with two columns.", "n from 1 to 10, 2n is the double.", "First row: 1, 2. Last row: 10, 20."],
          examples: ["<table border='1'>\n  <tr><th>n</th><th>2n</th></tr>\n  <tr><td>1</td><td>2</td></tr>\n</table>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Natural Numbers</h2>\n  <table border='1'>\n    <tr><th>n</th><th>2n</th></tr>\n    <tr><td>1</td><td>2</td></tr>\n    <tr><td>2</td><td>4</td></tr>\n    <tr><td>3</td><td>6</td></tr>\n    <tr><td>4</td><td>8</td></tr>\n    <tr><td>5</td><td>10</td></tr>\n  </table>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "table", desc: "Has table" }
          ]
        }
      ]
    },
    {
      title: "Basic Science",
      lessons: [
        {
          title: "Lesson 1: Introduction to Science",
          instructions: "<p>Science is the study of the natural world. We observe, ask questions, and test ideas.</p><p><strong>Branches:</strong> Physics studies matter and energy. Chemistry studies substances. Biology studies living things.</p><p><strong>Task:</strong> List the 3 main branches: Physics, Chemistry, Biology.</p>",
          hints: ["Use a <ul> list.", "Include a short description for each branch.", "Physics, Chemistry, Biology are the main three."],
          examples: ["<ul>\n  <li>Physics — study of matter and energy</li>\n  <li>Chemistry — study of substances</li>\n  <li>Biology — study of living things</li>\n</ul>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Branches of Science</h2>\n  <ul>\n    <li>Physics — study of matter and energy</li>\n    <li>Chemistry — study of substances</li>\n    <li>Biology — study of living things</li>\n  </ul>\n</body>\n</html>",
          tests: [
            { type: "contains", text: "Physics", desc: "Physics listed" },
            { type: "contains", text: "Chemistry", desc: "Chemistry listed" },
            { type: "contains", text: "Biology", desc: "Biology listed" }
          ]
        },
        {
          title: "Lesson 2: Basic Chemistry Concepts",
          instructions: "<p>Elements are pure substances: H (Hydrogen), O (Oxygen), C (Carbon). Water is H2O.</p><p><strong>Tip:</strong> Use <sub> for subscripts in chemical formulas. H2O means 2 Hydrogen + 1 Oxygen.</p><p><strong>Task:</strong> Show the formula for water and CO2.</p>",
          hints: ["Use subscripts with <sub>.", "Water = H2O, Carbon dioxide = CO2.", "CO2 means 1 Carbon + 2 Oxygen."],
          examples: ["<p>H<sub>2</sub>O</p>", "<p>CO<sub>2</sub></p>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Chemistry Basics</h2>\n  <p>Water: H<sub>2</sub>O</p>\n  <p>Carbon dioxide: CO<sub>2</sub></p>\n</body>\n</html>",
          tests: [
            { type: "contains", text: "H", desc: "H present" },
            { type: "contains", text: "O", desc: "O present" }
          ]
        },
        {
          title: "Lesson 3: Physics Basics",
          instructions: "<p>Distance, speed, force, and motion. Speed = distance / time.</p><p><strong>Formula:</strong> Speed = Distance ÷ Time. Units: meters per second (m/s).</p><p><strong>Task:</strong> Calculate speed if distance=100m and time=20s.</p>",
          hints: ["Speed = 100/20 = 5 m/s.", "Show the formula and the result.", "Units matter: m/s."],
          examples: ["<p>Speed = 100 m / 20 s = 5 m/s</p>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Physics: Speed</h2>\n  <p>Distance = 100 m</p>\n  <p>Time = 20 s</p>\n  <p>Speed = 5 m/s</p>\n</body>\n</html>",
          tests: [
            { type: "contains", text: "5", desc: "Speed result" }
          ]
        },
        {
          title: "Lesson 4: Chemistry from Scratch",
          instructions: "<p>Atoms, molecules, and the mole. An atom is the smallest unit of an element.</p><p><strong>Tip:</strong> Atoms bond to form molecules. H2 is a molecule of two Hydrogen atoms.</p><p><strong>Task:</strong> List 3 atoms and what they form.</p>",
          hints: ["Use a <ul> list.", "Hydrogen -> H2, Oxygen -> O2, Carbon -> CO2.", "Show atom -> molecule."],
          examples: ["<ul>\n  <li>Hydrogen atom -> H2 molecule</li>\n  <li>Oxygen atom -> O2 molecule</li>\n  <li>Carbon + Oxygen -> CO2 molecule</li>\n</ul>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Atoms & Molecules</h2>\n  <ul>\n    <li>Hydrogen atom -> H2 molecule</li>\n    <li>Oxygen atom -> O2 molecule</li>\n    <li>Carbon + Oxygen -> CO2 molecule</li>\n  </ul>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "ul", desc: "Has list" }
          ]
        },
        {
          title: "Lesson 5: Simple Science Introduction",
          instructions: "<p>Science is for everyone: students, parents, teachers. Observe your world daily.</p><p><strong>Tip:</strong> Science starts with observation. Write down what you see, hear, and measure.</p><p><strong>Task:</strong> Write 3 things you observed today.</p>",
          hints: ["Use an <ol> list.", "Be specific: 'The sky was cloudy' beats 'Weather'.", "Include what you saw, heard, or felt."],
          examples: ["<ol>\n  <li>The sky was partly cloudy</li>\n  <li>I heard birds singing</li>\n  <li>The water boiled at 100 degrees</li>\n</ol>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>My Observations</h2>\n  <ol>\n    <li>The sky was partly cloudy</li>\n    <li>I heard birds singing</li>\n    <li>The water boiled at 100 degrees</li>\n  </ol>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "ol", desc: "Has list" }
          ]
        },
        {
          title: "Lesson 6: Introduction to Chemistry",
          instructions: "<p>Start chemistry from scratch: matter, elements, compounds, reactions.</p><p><strong>Glossary:</strong> Matter = anything with mass. Element = pure substance. Compound = two+ elements bonded. Reaction = change in substances.</p><p><strong>Task:</strong> Create a mini glossary of 4 terms.</p>",
          hints: ["Use <dl> for definition lists.", "Include term and definition.", "Matter, Element, Compound, Reaction."],
          examples: ["<dl>\n  <dt>Atom</dt><dd>Smallest unit of matter</dd>\n  <dt>Molecule</dt><dd>Two or more atoms bonded</dd>\n</dl>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Chemistry Glossary</h2>\n  <dl>\n    <dt>Atom</dt><dd>Smallest unit of matter</dd>\n    <dt>Element</dt><dd>Pure substance made of one type of atom</dd>\n    <dt>Compound</dt><dd>Two or more elements bonded together</dd>\n    <dt>Reaction</dt><dd>A change that forms new substances</dd>\n  </dl>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "dl", desc: "Has definition list" }
          ]
        }
      ]
    },
    {
      title: "Basic Computer Skills",
      lessons: [
        {
          title: "Lesson 1: How the Internet Works",
          instructions: "<p>The Internet connects computers worldwide. Clients (your browser) request data from servers.</p><p><strong>Reference:</strong> roadmap.sh Internet Fundamentals (replicated with our own diagrams).</p><p><strong>Flow:</strong> Client sends request -> Server processes -> Server sends response -> Client displays.</p><p><strong>Task:</strong> Draw a simple diagram in HTML showing Client -> Server -> Response.</p>",
          hints: ["Use boxes (divs) and arrows (text).", "Show the three steps: Client, Server, Response.", "Use inline styles for borders and spacing."],
          examples: ["<div style='display:flex;gap:20px;align-items:center;'>\n  <div style='border:1px solid #333;padding:10px;'>Client</div>\n  <span>-></span>\n  <div style='border:1px solid #333;padding:10px;'>Server</div>\n  <span>-></span>\n  <div style='border:1px solid #333;padding:10px;'>Response</div>\n</div>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>How Internet Works</h2>\n  <div style='display:flex;gap:20px;align-items:center;'>\n    <div style='border:1px solid #333;padding:10px;'>Client</div>\n    <span>-></span>\n    <div style='border:1px solid #333;padding:10px;'>Server</div>\n    <span>-></span>\n    <div style='border:1px solid #333;padding:10px;'>Response</div>\n  </div>\n</body>\n</html>",
          tests: [
            { type: "contains", text: "Client", desc: "Client shown" },
            { type: "contains", text: "Server", desc: "Server shown" }
          ]
        },
        {
          title: "Lesson 2: What is HTTP?",
          instructions: "<p>HTTP is how browsers talk to servers. Methods: GET (read), POST (create). Status codes: 200 OK, 404 Not Found.</p><p><strong>Tip:</strong> GET requests data, POST sends data. 200 means success, 404 means not found, 500 means server error.</p><p><strong>Task:</strong> List 3 HTTP methods and 3 status codes.</p>",
          hints: ["Use two lists: methods and status codes.", "Methods: GET, POST, PUT, DELETE.", "Status codes: 200, 404, 500."],
          examples: ["<h3>Methods</h3><ul><li>GET - read data</li><li>POST - create data</li><li>PUT - update data</li></ul>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>HTTP Basics</h2>\n  <h3>Methods</h3>\n  <ul><li>GET - read data</li><li>POST - create data</li><li>PUT - update data</li></ul>\n  <h3>Status Codes</h3>\n  <ul><li>200 OK</li><li>404 Not Found</li><li>500 Server Error</li></ul>\n</body>\n</html>",
          tests: [
            { type: "contains", text: "GET", desc: "GET method" },
            { type: "contains", text: "200", desc: "200 status" }
          ]
        },
        {
          title: "Lesson 3: Domain Names and URLs",
          instructions: "<p>A URL has parts: protocol (https://), domain (example.com), path (/about).</p><p><strong>Tip:</strong> Protocol = how to connect. Domain = which site. Path = which page.</p><p><strong>Task:</strong> Break down https://nexuslearn.app/courses into parts.</p>",
          hints: ["Fill in protocol, domain, path.", "Protocol = https, Domain = nexuslearn.app, Path = /courses.", "Query strings start with ?."],
          examples: ["<p>Protocol: https</p>\n<p>Domain: nexuslearn.app</p>\n<p>Path: /courses</p>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>URL Parts</h2>\n  <p>Protocol: https</p>\n  <p>Domain: nexuslearn.app</p>\n  <p>Path: /courses</p>\n</body>\n</html>",
          tests: [
            { type: "contains", text: "https", desc: "Protocol" },
            { type: "contains", text: "nexuslearn", desc: "Domain" }
          ]
        },
        {
          title: "Lesson 4: Hosting and Deployment",
          instructions: "<p>Static hosting serves files as-is (HTML/CSS/JS). Dynamic hosting runs code on a server.</p><p><strong>Tip:</strong> Static = files only (GitHub Pages, Netlify). Dynamic = server runs code (Node, PHP, Python).</p><p><strong>Task:</strong> Classify 3 sites as static or dynamic.</p>",
          hints: ["Use a list with classifications.", "Portfolio = static, Blog with comments = dynamic.", "E-commerce = dynamic."],
          examples: ["<ul>\n  <li>Portfolio site - Static</li>\n  <li>Online store - Dynamic</li>\n  <li>Blog with comments - Dynamic</li>\n</ul>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Hosting Types</h2>\n  <ul>\n    <li>Portfolio site - Static</li>\n    <li>Online store - Dynamic</li>\n    <li>Blog with comments - Dynamic</li>\n  </ul>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "ul", desc: "Has list" }
          ]
        },
        {
          title: "Lesson 5: DNS and How It Works",
          instructions: "<p>DNS translates domain names to IP addresses like a phone book.</p><p><strong>Tip:</strong> When you type a domain, DNS finds the IP address. Then your browser connects to that IP.</p><p><strong>Task:</strong> Explain DNS in one sentence on the page.</p>",
          hints: ["Write a clear one-sentence explanation.", "DNS = Domain Name System.", "It maps names to numbers (IPs)."],
          examples: ["<p>DNS translates domain names like nexuslearn.app into IP addresses so browsers can find servers.</p>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>DNS</h2>\n  <p>DNS translates domain names like nexuslearn.app into IP addresses so browsers can find servers.</p>\n</body>\n</html>",
          tests: [
            { type: "contains", text: "DNS", desc: "DNS mentioned" }
          ]
        },
        {
          title: "Lesson 6: What Browsers Do",
          instructions: "<p>Browsers fetch HTML, render it, run JavaScript, and provide DevTools for debugging.</p><p><strong>Tip:</strong> Browsers parse HTML into a DOM, apply CSS, execute JS, and paint pixels on screen.</p><p><strong>Task:</strong> List 4 things a browser does.</p>",
          hints: ["Use an <ol> list.", "Fetch, parse, render, execute JS.", "DevTools help you debug."],
          examples: ["<ol>\n  <li>Fetch HTML from the server</li>\n  <li>Parse and build the DOM</li>\n  <li>Apply CSS styles</li>\n  <li>Run JavaScript</li>\n</ol>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Browser Jobs</h2>\n  <ol>\n    <li>Fetch HTML from the server</li>\n    <li>Parse and build the DOM</li>\n    <li>Apply CSS styles</li>\n    <li>Run JavaScript</li>\n  </ol>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "ol", desc: "Has list" }
          ]
        }
      ]
    },
    {
      title: "Digital Literacy",
      lessons: [
        {
          title: "Lesson 1: Using the Web Safely",
          instructions: "<p>Search smartly, protect privacy, use strong passwords, and avoid suspicious links.</p><p><strong>Tip:</strong> A strong password has 12+ characters, mixed case, numbers, and symbols. Never reuse passwords.</p><p><strong>Task:</strong> Create a 'Safe Browsing Checklist' with 5 rules.</p>",
          hints: ["Use a <ul> list.", "Include password, privacy, and link safety rules.", "Be specific and actionable."],
          examples: ["<ul>\n  <li>Use strong, unique passwords</li>\n  <li>Enable two-factor authentication</li>\n  <li>Don't click suspicious links</li>\n  <li>Keep software updated</li>\n  <li>Check website URLs carefully</li>\n</ul>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Safe Browsing Checklist</h2>\n  <ul>\n    <li>Use strong, unique passwords</li>\n    <li>Enable two-factor authentication</li>\n    <li>Don't click suspicious links</li>\n    <li>Keep software updated</li>\n    <li>Check website URLs carefully</li>\n  </ul>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "ul", desc: "Has list" },
            { type: "contains", text: "password", desc: "Password mentioned" }
          ]
        },
        {
          title: "Lesson 2: Reading a Web Page",
          instructions: "<p>Web pages have headings, links, and images. Headings (h1-h6) organize content.</p><p><strong>Tip:</strong> h1 is the main title. h2 is a section. h3 is a subsection. Links use <a href='...'>.</p><p><strong>Task:</strong> Build a mini article with h1, h2, p, and a link.</p>",
          hints: ["Use h1 for title, h2 for section.", "Add a paragraph and a link.", "The link needs an href attribute."],
          examples: ["<h1>Article Title</h1>\n<h2>Section</h2>\n<p>Text here.</p>\n<a href='#'>Link</a>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h1>Article Title</h1>\n  <h2>Section</h2>\n  <p>Text here.</p>\n  <a href='#'>Link</a>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "h1", desc: "Has h1" },
            { type: "dom", selector: "a", desc: "Has link" }
          ]
        },
        {
          title: "Lesson 3: Creating a Simple Page",
          instructions: "<p>Basic HTML tags: <html>, <head>, <body>, <p>, <h1>.</p><p><strong>Structure:</strong> Every HTML page needs <!DOCTYPE html>, <html>, <head> (title), and <body> (content).</p><p><strong>Task:</strong> Create your first full HTML page with a title and paragraph.</p>",
          hints: ["Include DOCTYPE, html, head, body.", "Put the title in <head>.", "Put content in <body>."],
          examples: ["<!DOCTYPE html>\n<html>\n<head><title>My Page</title></head>\n<body>\n  <h1>My First Page</h1>\n  <p>Hello world!</p>\n</body>\n</html>"],
          starter: "<!DOCTYPE html>\n<html>\n<head><title>My Page</title></head>\n<body>\n  <h1>My First Page</h1>\n  <p>Hello world!</p>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "title", desc: "Has title" },
            { type: "dom", selector: "h1", desc: "Has heading" }
          ]
        },
        {
          title: "Lesson 4: Images and Media",
          instructions: "<p>Images use <img src='...' alt='description'>. Alt text helps accessibility.</p><p><strong>Tip:</strong> Always include alt text. It describes the image for screen readers and shows if the image fails to load.</p><p><strong>Task:</strong> Add an image with alt text.</p>",
          hints: ["Use a placeholder image URL.", "Include alt attribute.", "You can set width and height."],
          examples: ["<img src='https://via.placeholder.com/200' alt='A placeholder image' />"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>My Image</h2>\n  <img src='https://via.placeholder.com/200' alt='A placeholder image' />\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "img", desc: "Has image" }
          ]
        },
        {
          title: "Lesson 5: Forms and Input",
          instructions: "<p>Forms collect data: <input>, <label>, <button>.</p><p><strong>Tip:</strong> Wrap inputs in a <form>. Use <label> for accessibility. Button type='submit' sends the form.</p><p><strong>Task:</strong> Build a simple login form.</p>",
          hints: ["Include name and password fields.", "Use labels for each input.", "Add a submit button."],
          examples: ["<form>\n  <label>Name: <input type='text' /></label>\n  <label>Password: <input type='password' /></label>\n  <button type='submit'>Submit</button>\n</form>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Login</h2>\n  <form>\n    <label>Name: <input type='text' /></label>\n    <label>Password: <input type='password' /></label>\n    <button type='submit'>Submit</button>\n  </form>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "form", desc: "Has form" },
            { type: "dom", selector: "input", desc: "Has input" },
            { type: "dom", selector: "button", desc: "Has button" }
          ]
        },
        {
          title: "Lesson 6: Staying Organized Online",
          instructions: "<p>Organize bookmarks, files, and folders. Name files clearly.</p><p><strong>Tip:</strong> Use folders by topic. Name files with dates: 2025-01-15-notes.html. Avoid spaces in filenames.</p><p><strong>Task:</strong> Create a folder structure list.</p>",
          hints: ["Use nested <ul> for folders.", "Show at least 2 levels deep.", "Include file names with extensions."],
          examples: ["<ul>\n  <li>Documents/\n    <ul><li>homework.pdf</li><li>notes.txt</li></ul>\n  </li>\n  <li>Pictures/\n    <ul><li>photo.jpg</li></ul>\n  </li>\n</ul>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>My Files</h2>\n  <ul>\n    <li>Documents/\n      <ul><li>homework.pdf</li><li>notes.txt</li></ul>\n    </li>\n    <li>Pictures/\n      <ul><li>photo.jpg</li></ul>\n    </li>\n  </ul>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "ul", desc: "Has list" }
          ]
        }
      ]
    },
    {
      title: "Introduction to Artificial Intelligence",
      lessons: [
        {
          title: "Lesson 1: What is AI?",
          instructions: "<p>AI is software that can learn and make decisions. Examples: voice assistants, recommendations.</p><p><strong>Tip:</strong> AI learns from data. More data = better predictions. AI is not magic; it's math and code.</p><p><strong>Task:</strong> List 3 AI examples you use daily.</p>",
          hints: ["Use a <ul> list.", "Think of apps on your phone.", "Voice assistants, search, recommendations."],
          examples: ["<ul>\n  <li>Voice assistant (Siri, Alexa)</li>\n  <li>Search engine autocomplete</li>\n  <li>Video recommendations</li>\n</ul>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>AI Examples</h2>\n  <ul>\n    <li>Voice assistant</li>\n    <li>Search autocomplete</li>\n    <li>Video recommendations</li>\n  </ul>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "ul", desc: "Has list" }
          ]
        },
        {
          title: "Lesson 2: How AI Helps Learning",
          instructions: "<p>AI can tutor, translate, summarize, and generate practice questions.</p><p><strong>Tip:</strong> AI is a study buddy, not a replacement for thinking. Use it to explain, then verify yourself.</p><p><strong>Task:</strong> Write 3 ways AI helps you study.</p>",
          hints: ["Use an <ol> list.", "Tutoring, translation, summarizing.", "Be specific about each use."],
          examples: ["<ol>\n  <li>Explains difficult concepts step by step</li>\n  <li>Translates text between languages</li>\n  <li>Generates practice quiz questions</li>\n</ol>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>AI for Learning</h2>\n  <ol>\n    <li>Explains difficult concepts step by step</li>\n    <li>Translates text between languages</li>\n    <li>Generates practice quiz questions</li>\n  </ol>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "ol", desc: "Has list" }
          ]
        },
        {
          title: "Lesson 3: Using AI Responsibly",
          instructions: "<p>Use AI as a helper, not a cheat. Check facts, cite sources, protect privacy.</p><p><strong>Tip:</strong> AI can be wrong. Always verify important facts. Don't share personal data with AI tools.</p><p><strong>Task:</strong> Write a 'Responsible AI' pledge.</p>",
          hints: ["Start with 'I will...'.", "Include fact-checking and privacy.", "Make it personal and specific."],
          examples: ["<p>I will use AI to learn, not to cheat. I will check facts before trusting them. I will protect my privacy and others'.</p>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>My AI Pledge</h2>\n  <p>I will use AI to learn, not to cheat.</p>\n  <p>I will check facts before trusting them.</p>\n  <p>I will protect my privacy and others'.</p>\n</body>\n</html>",
          tests: [
            { type: "contains", text: "I will", desc: "Pledge present" }
          ]
        },
        {
          title: "Lesson 4: AI in Daily Life",
          instructions: "<p>AI is in phones, cars, shops, and healthcare.</p><p><strong>Tip:</strong> Look around: phone keyboard prediction, car navigation, shop recommendations, medical imaging.</p><p><strong>Task:</strong> List 4 places AI appears.</p>",
          hints: ["Use a <ul> list.", "Think of daily activities.", "Phone, car, shop, hospital."],
          examples: ["<ul>\n  <li>Phone keyboard prediction</li>\n  <li>Car navigation and self-driving</li>\n  <li>Online shop recommendations</li>\n  <li>Medical image analysis</li>\n</ul>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>AI Around Us</h2>\n  <ul>\n    <li>Phone keyboard prediction</li>\n    <li>Car navigation and self-driving</li>\n    <li>Online shop recommendations</li>\n    <li>Medical image analysis</li>\n  </ul>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "ul", desc: "Has list" }
          ]
        },
        {
          title: "Lesson 5: Simple AI Demos",
          instructions: "<p>Try a simple AI demo: text classification or image recognition in the browser.</p><p><strong>Tip:</strong> Many AI demos run in the browser with no install. Search 'TensorFlow.js demos' to try them.</p><p><strong>Task:</strong> Describe one AI demo you tried.</p>",
          hints: ["Describe what the demo did.", "Include what you input and the output.", "Was it accurate?"],
          examples: ["<p>I tried an image classifier. I uploaded a photo of a cat and it said 'cat' with 95% confidence.</p>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>My AI Demo</h2>\n  <p>I tried an image classifier. I uploaded a photo of a cat and it said 'cat' with 95% confidence.</p>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "p", desc: "Has paragraph" }
          ]
        },
        {
          title: "Lesson 6: Your AI Learning Plan",
          instructions: "<p>Plan your next steps: which AI tools to explore, what to build.</p><p><strong>Tip:</strong> Start small. Pick one tool, use it for a week, then try another. Build a tiny project.</p><p><strong>Task:</strong> Write a 3-step learning plan.</p>",
          hints: ["Use an <ol> list.", "Step 1: explore a tool. Step 2: practice. Step 3: build.", "Be specific and realistic."],
          examples: ["<ol>\n  <li>Try ChatGPT for explaining math problems</li>\n  <li>Use it daily for one week</li>\n  <li>Build a simple chatbot project</li>\n</ol>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>My AI Plan</h2>\n  <ol>\n    <li>Try ChatGPT for explaining math problems</li>\n    <li>Use it daily for one week</li>\n    <li>Build a simple chatbot project</li>\n  </ol>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "ol", desc: "Has list" }
          ]
        }
      ]
    },
    {
      title: "Coding Fundamentals for Kids",
      lessons: [
        {
          title: "Lesson 1: What is Coding?",
          instructions: "<p>Coding is writing instructions for a computer. Like a recipe: steps in order.</p><p><strong>Reference:</strong> roadmap.sh JavaScript Foundations (replicated with our own examples).</p><p><strong>Tip:</strong> Computers do exactly what you tell them. No more, no less. Order matters!</p><p><strong>Task:</strong> Write 3 instructions a computer could follow to make a sandwich.</p>",
          hints: ["Use an <ol> list.", "Be precise: 'Get bread' not 'Prepare bread'.", "Think of every tiny step."],
          examples: ["<ol>\n  <li>Get two slices of bread</li>\n  <li>Spread butter on one slice</li>\n  <li>Place cheese on top</li>\n  <li>Put the second slice on top</li>\n</ol>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Make a Sandwich</h2>\n  <ol>\n    <li>Get two slices of bread</li>\n    <li>Spread butter on one slice</li>\n    <li>Place cheese on top</li>\n    <li>Put the second slice on top</li>\n  </ol>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "ol", desc: "Has list" }
          ]
        },
        {
          title: "Lesson 2: Values and Variables",
          instructions: "<p>A variable stores a value. In JS: <code>let name = 'Kofi';</code></p><p><strong>Tip:</strong> Variables are like labeled boxes. You put a value in and read it later. Use <code>let</code> for changeable values.</p><p><strong>Task:</strong> Declare a variable and display it on the page using JS.</p>",
          hints: ["Use document.getElementById to set text.", "let name = 'Student'; then display it.", "Use textContent, not innerHTML for simple text."],
          examples: ["<script>let name='Kofi'; document.write('Hello '+name);</script>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Variables</h2>\n  <p id='out'></p>\n  <script>\n    let name = 'Student';\n    document.getElementById('out').textContent = 'Hello ' + name;\n  </script>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "#out", desc: "Has output element" },
            { type: "contains", text: "let", desc: "Uses let" }
          ]
        },
        {
          title: "Lesson 3: Making Decisions",
          instructions: "<p>If/else lets code choose. <code>if (age >= 13) { ... } else { ... }</code></p><p><strong>Tip:</strong> Conditions use comparison operators: >=, <=, ===, !==. The code in the matching block runs.</p><p><strong>Task:</strong> Write code that shows 'Teen' if age>=13 else 'Child'.</p>",
          hints: ["Use if/else with a condition.", "age >= 13 checks if 13 or older.", "Set textContent in each branch."],
          examples: ["<script>\n  let age = 10;\n  if (age >= 13) {\n    document.getElementById('out').textContent = 'Teen';\n  } else {\n    document.getElementById('out').textContent = 'Child';\n  }\n</script>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <p id='out'></p>\n  <script>\n    let age = 10;\n    if (age >= 13) {\n      document.getElementById('out').textContent = 'Teen';\n    } else {\n      document.getElementById('out').textContent = 'Child';\n    }\n  </script>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "#out", desc: "Has output" },
            { type: "contains", text: "if", desc: "Uses if" }
          ]
        },
        {
          title: "Lesson 4: Loops",
          instructions: "<p>Loops repeat code. <code>for (let i=0; i<5; i++) { ... }</code></p><p><strong>Tip:</strong> for (start; condition; increment). The loop runs while the condition is true.</p><p><strong>Task:</strong> Use a loop to print numbers 1 to 5.</p>",
          hints: ["Use for loop with i from 1 to 5.", "Create an <li> for each number.", "appendChild adds to the list."],
          examples: ["<script>\n  let ul = document.getElementById('list');\n  for (let i = 1; i <= 5; i++) {\n    let li = document.createElement('li');\n    li.textContent = i;\n    ul.appendChild(li);\n  }\n</script>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <ul id='list'></ul>\n  <script>\n    let ul = document.getElementById('list');\n    for (let i = 1; i <= 5; i++) {\n      let li = document.createElement('li');\n      li.textContent = i;\n      ul.appendChild(li);\n    }\n  </script>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "#list", desc: "Has list" },
            { type: "contains", text: "for", desc: "Uses for loop" }
          ]
        },
        {
          title: "Lesson 5: Functions",
          instructions: "<p>Functions are reusable blocks. <code>function greet(name) { return 'Hi '+name; }</code></p><p><strong>Tip:</strong> Functions take inputs (parameters) and return outputs. Define once, call many times.</p><p><strong>Task:</strong> Write a function that adds two numbers and display the result.</p>",
          hints: ["Define function add(a, b).", "Return a + b.", "Call it and display the result."],
          examples: ["<script>\n  function add(a, b) {\n    return a + b;\n  }\n  document.getElementById('out').textContent = '2 + 3 = ' + add(2, 3);\n</script>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <p id='out'></p>\n  <script>\n    function add(a, b) {\n      return a + b;\n    }\n    document.getElementById('out').textContent = '2 + 3 = ' + add(2, 3);\n  </script>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "#out", desc: "Has output" },
            { type: "contains", text: "function", desc: "Uses function" }
          ]
        },
        {
          title: "Lesson 6: Build a Small Project",
          instructions: "<p>Combine variables, decisions, loops, and functions to build a tiny counter app.</p><p><strong>Tip:</strong> State (the count) lives in a variable. Buttons call functions that update state and the display.</p><p><strong>Task:</strong> Create a page with a number, an Increment button, and a Decrement button.</p>",
          hints: ["Use onclick handlers.", "Keep count in a variable.", "Update the display after each click."],
          examples: ["<button onclick='inc()'>+</button>\n<button onclick='dec()'>-</button>"],
          starter: "<!DOCTYPE html>\n<html>\n<body>\n  <h2>Counter</h2>\n  <p id='count'>0</p>\n  <button onclick='inc()'>+</button>\n  <button onclick='dec()'>-</button>\n  <script>\n    let n = 0;\n    function inc() { n++; document.getElementById('count').textContent = n; }\n    function dec() { n--; document.getElementById('count').textContent = n; }\n  </script>\n</body>\n</html>",
          tests: [
            { type: "dom", selector: "button", desc: "Has buttons" },
            { type: "dom", selector: "#count", desc: "Has counter" }
          ]
        }
      ]
    }
  ]
};