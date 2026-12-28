import { mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const classes = ['B1','B2','B3','B4','B5','B6','B7','B8','B9']
const classLabels = {B1:'Basic 1',B2:'Basic 2',B3:'Basic 3',B4:'Basic 4',B5:'Basic 5',B6:'Basic 6',B7:'JHS 1 (Basic 7)',B8:'JHS 2 (Basic 8)',B9:'JHS 3 (Basic 9)'}
const subjects = [
  { id: 'english', name: 'English Language', units: ['Reading and understanding','Grammar and writing','Communication'] },
  { id: 'maths', name: 'Mathematics', units: ['Numbers','Operations','Shapes and measurement'] },
  { id: 'science', name: 'Science', units: ['Living things','Matter and energy','Our environment'] },
  { id: 'computing', name: 'Computing', units: ['Digital literacy','Computational thinking','Safe and responsible use'] },
]

const topics = {
  B1: {
    english:[['Letter sounds','Hear and say beginning sounds in words.'],['Naming words','Name people, places and things around you.'],['Action words','Use action words in short sentences.'],['Simple sentences','Read and build simple sentences.'],['Story listening','Listen to a story and answer questions.'],['Describing things','Use colour and size words.'],['Opposites','Match common opposite words.'],['Rhyming words','Find words that sound alike.'],['Capital letters','Use capital letters for names and starts.'],['Question words','Use who, what, where in questions.'],['Reading a picture','Talk about what you see in a picture.'],['My day story','Put events of a day in order.']],
    maths:[['Counting to 20','Count objects up to 20.'],['Number names','Match numbers to number names.'],['Comparing numbers','Say which group has more or fewer.'],['Adding within 10','Add small numbers using objects.'],['Subtracting within 10','Take away small numbers.'],['Shapes around us','Name circles, squares, triangles and rectangles.'],['Patterns','Continue a simple colour or shape pattern.'],['Length','Compare long and short objects.'],['Time of day','Talk about morning, afternoon and evening.'],['Money','Identify Ghana cedi coins and notes.'],['Sorting','Sort objects by colour, shape or size.'],['Simple data','Count and compare groups using a tally.']],
    science:[['Living things','Tell living things from non-living things.'],['My body','Name main parts of the body.'],['The five senses','Match senses to body parts.'],['Plants around us','Name parts of a plant.'],['Animals around us','Name common animals and where they live.'],['Water','Say ways we use water at home and school.'],['Weather','Describe sunny, rainy and windy weather.'],['Clean and safe','Practise clean habits to stay healthy.'],['Food','Choose foods that help us grow.'],['Materials','Sort objects by material.'],['Day and night','Describe what we see in day and night.'],['Caring for the environment','Keep our surroundings clean.']],
    computing:[['What is a computer','Identify a computer and what it is used for.'],['Parts we can touch','Name keyboard, mouse, screen.'],['Using devices safely','Use devices with care and adult help.'],['Mouse and touch','Practice pointing and clicking/tapping.'],['Typing letters','Find letters on a keyboard.'],['Pictures and sounds','Know that computers can show pictures and play sounds.'],['Following steps','Follow simple steps in order.'],['Patterns and instructions','Give clear instructions.'],['Keeping safe','Know when to ask an adult for help.'],['Good behaviour','Take turns and be kind when using devices.'],['Drawing on a computer','Use simple drawing tools.'],['Technology at home','Identify useful technology around us.']],
  },
}

const genericTopics = {
  english: [
    ['Main idea','Find what a text is mostly about.'],['Key details','Use details to support an answer.'],['Vocabulary in context','Work out word meaning from a sentence.'],['Sentence punctuation','Use capital letters and full stops.'],['Nouns and verbs','Identify naming and action words.'],['Adjectives','Use describing words clearly.'],['Story sequence','Put events in order.'],['Cause and effect','Explain why something happened.'],['Compare and contrast','Tell how two things are alike and different.'],['Writing a paragraph','Write a clear paragraph with one main idea.'],['Reading comprehension','Answer questions about a short passage.'],['Speaking and listening','Listen carefully and respond clearly.']
  ],
  maths: [
    ['Place value','Understand the value of digits in a number.'],['Comparing numbers','Compare and order numbers.'],['Addition','Add numbers accurately.'],['Subtraction','Subtract numbers accurately.'],['Multiplication','Multiply using patterns and facts.'],['Division','Share and group equally.'],['Fractions','Understand parts of a whole.'],['Measurement','Measure length, mass or time.'],['Perimeter and area','Find distance around and space inside shapes.'],['Shapes','Identify and describe shapes.'],['Data','Read tables and charts.'],['Word problems','Solve real-life number problems.']
  ],
  science: [
    ['Living and non-living things','Group things by life characteristics.'],['Plants','Understand plant parts and needs.'],['Animals and habitats','Match animals to where they live.'],['Materials','Describe properties of materials.'],['States of matter','Compare solids, liquids and gases.'],['Forces','Describe pushes, pulls and simple machines.'],['Energy','Identify forms and uses of energy.'],['Earth and weather','Observe weather and natural features.'],['Human body and health','Practise healthy habits.'],['Ecosystems','See how living things depend on each other.'],['Mixtures','Separate simple mixtures.'],['Science safety','Use safe habits during investigations.']
  ],
  computing: [
    ['Parts of a computer','Identify hardware parts and their uses.'],['Input and output','Tell input and output devices apart.'],['Files and storage','Understand saving and storage.'],['Typing skills','Build keyboard confidence.'],['Algorithms','Follow and create step-by-step instructions.'],['Programming basics','Use blocks or code to solve problems.'],['Digital safety','Protect personal information online.'],['Passwords and security','Use strong passwords and safe habits.'],['Data and charts','Collect and show data clearly.'],['Internet use','Use online information responsibly.'],['Creating documents','Create and edit simple digital work.'],['Careers in technology','See how technology helps work and learning.']
  ]
}

const weekFocus = ['Week 1','Week 2','Week 3','Week 4','Week 5','Week 6','Week 7','Week 8','Week 9','Week 10','Week 11','Week 12']

function slug(...parts){ return parts.join('-').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'') }

function pick(arr, i){ return arr[i % arr.length] }

function makeLesson(classId, subject, topic, objective, order, week){
  const id = slug(classId, subject.id, 'w' + order, topic)
  const unitId = slug(subject.id, pick(subject.units, order-1))
  const unitTitle = pick(subject.units, order-1)
  const section1 = {
    id: 'learn',
    heading: topic,
    text: `${objective} In ${classLabels[classId]}, learners practise this with examples from home, school and community life in Ghana. Take your time, read carefully, and notice the key idea before you answer.`
  }
  const section2 = {
    id: 'practice-steps',
    heading: 'Try it step by step',
    text: `Start with the easy question first. If a question feels hard, read the lesson again, use the hint, and try once more. Mistakes help you learn.`
  }
  const promptBase = `${topic}: ${objective}`
  const exercises = [
    {
      id: slug(id,'q1'), sectionId:'learn', type:'multiple_choice',
      prompt: `What is the main focus of this lesson: ${topic}?`,
      options: [objective, 'To skip practice', 'To memorise without understanding', 'To avoid reading'],
      answer: objective,
      explanation: `This lesson focuses on: ${objective}`,
      hint: 'Look at the lesson objective.'
    },
    {
      id: slug(id,'q2'), sectionId:'learn', type:'true_false',
      prompt: `This lesson helps you practise: ${topic}.`,
      answer: true,
      explanation: `Yes. The lesson is about ${topic}.`,
      hint: 'Read the lesson title again.'
    },
    {
      id: slug(id,'q3'), sectionId:'practice-steps', type:'fill_in_blank',
      prompt: `Complete the idea: This lesson is about _____. (${topic.toLowerCase()})`,
      answers: [topic.toLowerCase(), topic],
      explanation: `The missing word is ${topic.toLowerCase()}.`,
      hint: 'Use the lesson title.'
    },
    {
      id: slug(id,'q4'), sectionId:'practice-steps', type:'multiple_choice',
      prompt: 'What should you do when an answer is wrong?',
      options: ['Read the hint and try again','Stop learning','Guess without reading','Skip every question'],
      answer: 'Read the hint and try again',
      explanation: 'Trying again helps you understand.',
      hint: 'Learning means improving.'
    },
    {
      id: slug(id,'q5'), sectionId:'learn', type:'match_pairs',
      prompt: 'Match each learning action with what it helps you do.',
      pairs: [
        { left:'Read the lesson', right:'Understand the idea' },
        { left:'Use a hint', right:'Get help when stuck' },
        { left:'Try again', right:'Improve your answer' }
      ],
      explanation: 'Reading, hints and retrying help you learn.',
      hint: 'Think about what each action gives you.'
    },
    {
      id: slug(id,'q6'), sectionId:'practice-steps', type:'put_in_order',
      prompt: 'Put these learning steps in order.',
      items: [
        { id:'read', text:'Read the lesson' },
        { id:'answer', text:'Answer a question' },
        { id:'check', text:'Check the feedback' },
        { id:'retry', text:'Try again if needed' }
      ],
      explanation: 'A good learning loop is read, answer, check, then retry.',
      hint: 'Start by reading first.'
    }
  ]

  return {
    id,
    classId,
    area: 'school',
    subjectId: subject.id,
    unit: { id: unitId, title: unitTitle },
    order,
    title: topic,
    objective,
    curriculumRef: '',
    status: 'draft',
    estimatedMinutes: 8,
    sections: [section1, section2],
    exercises
  }
}

const outDir = join(process.cwd(), 'src/content/lessons')
mkdirSync(outDir, { recursive: true })
let created = 0
for (const classId of classes) {
  for (const subject of subjects) {
    const source = (topics[classId]?.[subject.id]) ?? genericTopics[subject.id]
    for (let i=0; i<12; i++) {
      const [topic, objective] = pick(source, i)
      const order = 20 + i + 1
      const lesson = makeLesson(classId, subject, `${topic} (Week ${i+1})`, `${objective}`, order, weekFocus[i])
      const file = join(outDir, `${lesson.id}.json`)
      if (!existsSync(file)) {
        writeFileSync(file, JSON.stringify(lesson, null, 2) + '\n')
        created++
      }
    }
  }
}
console.log('created', created)
