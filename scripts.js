const question = document.querySelector(".question-text");
const answer = document.querySelectorAll(".button-group > button");
const sum_page  = document.querySelector(".sum");
const Q_page  = document.querySelector(".question");
const sum_text = document.querySelector(".sum-text");

sum_page.style.display = "none";

let current_q = -1;
const total_q = 5;

function generateWrongAnswers(correctAnswer, count = 4, options = {}) {
    const {
        allowNegative = true,
        maxDeviation = null,
        strategy = 'mixed'
    } = options;
    
    const wrongAnswers = new Set();
    const correct = Number(correctAnswer);
    
    // Calculate reasonable deviation range
    const deviation = maxDeviation || Math.max(Math.abs(correct) * 0.5, 10);
    
    const strategies = {
        // Common calculation errors
        offByOne: () => [correct + 1, correct - 1],
        
        // Close but wrong (within 10-50% of correct answer)
        nearby: () => {
            const range = Math.max(Math.abs(correct) * 0.2, 3);
            return [
                Math.round(correct + Math.random() * range + 1),
                Math.round(correct - Math.random() * range - 1)
            ];
        },
        
        // Common multiplication/division errors
        operationError: () => {
            if (correct === 0) return [1, -1];
            return [
                Math.round(correct * 2),
                Math.round(correct / 2),
                Math.round(correct * 1.5)
            ];
        },
        
        // Sign errors
        signError: () => allowNegative ? [-correct] : [Math.abs(correct) + 1],
        
        // Digit transposition (for multi-digit numbers)
        digitError: () => {
            const str = Math.abs(correct).toString();
            if (str.length < 2) return [correct + 10, correct + 100];
            
            // Swap first two digits
            const swapped = str[1] + str[0] + str.slice(2);
            return [correct < 0 ? -parseInt(swapped) : parseInt(swapped)];
        },
        
        // Random but reasonable
        random: () => {
            return Array(2).fill().map(() => {
                const offset = (Math.random() - 0.5) * deviation * 2;
                return Math.round(correct + offset);
            });
        }
    };
    
    // Generate wrong answers using different strategies
    let attempts = 0;
    while (wrongAnswers.size < count && attempts < 50) {
        let candidates = [];
        
        if (strategy === 'mixed') {
            // Use a mix of strategies
            const strategyNames = Object.keys(strategies);
            const randomStrategy = strategyNames[Math.floor(Math.random() * strategyNames.length)];
            candidates = strategies[randomStrategy]();
        } else if (strategies[strategy]) {
            candidates = strategies[strategy]();
        } else {
            candidates = strategies.random();
        }
        
        candidates.forEach(candidate => {
            if (candidate !== correct && 
                (allowNegative || candidate >= 0) &&
                !wrongAnswers.has(candidate)) {
                wrongAnswers.add(candidate);
            }
        });
        
        attempts++;
    }
    
    // Fill remaining slots with random nearby numbers if needed
    while (wrongAnswers.size < count) {
        const offset = (Math.random() - 0.5) * deviation * 2;
        const candidate = Math.round(correct + offset);
        
        if (candidate !== correct && 
            (allowNegative || candidate >= 0) &&
            !wrongAnswers.has(candidate)) {
            wrongAnswers.add(candidate);
        }
    }
    
    return Array.from(wrongAnswers).slice(0, count);
}



function shuffle(array) {
  let currentIndex = array.length;
  let randomIndex;

  while (currentIndex != 0) {
    // The loop repeats until there are elements to mix
    randomIndex = Math.floor(Math.random() * currentIndex); // Select the remaining element.
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [
      // Swapping with the current element.
      array[randomIndex],
      array[currentIndex],
    ];
  }
  return array; // Returning the shuffled array
}

class Question {
  constructor(
    question,
    answer_1,
    answer_2,
    answer_3,
    answer_4,
    answer_correct
  ) {
    this.question = question;
    this.answer_correct = answer_correct;
    this.answer_array = [
      answer_1,
      answer_2,
      answer_3,
      answer_4,
      answer_correct,
    ];
  }
}

const questions = [];
const operators = ["+", "-", "*"];

function getRandomInt(min, max) {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function createCorrectAns(ops, n1, n2) {
  switch (ops) {
    case "+":
      return n1 + n2;
    case "-":
      return n1 - n2;
    case "*":
      return n1 * n2;
  }
}

function generateQ() {
  const operator = operators[getRandomInt(0, operators.length - 1)];
  const n1 = getRandomInt(1, 30);
  const n2 = getRandomInt(1, 30);
  const correctAns = createCorrectAns(operator, n1, n2);

  const wrongAns = generateWrongAnswers(correctAns);

  const Q = new Question(`${n1} ${operator} ${n2}`, wrongAns[0], wrongAns[1], wrongAns[2], wrongAns[3], correctAns);

  current_q++;
  questions.push(Q);
}

function displayCurrentQ() {
  const currentQ = questions[current_q].question;
  question.innerHTML = currentQ;

  const answer_array = shuffle(questions[current_q].answer_array);

  for (let i = 0; i < answer_array.length; i++) {
    answer[i].innerText = questions[current_q].answer_array[i];
  }
}
function handleQuestions() {
  if (current_q+1 < total_q) {
    generateQ();
    displayCurrentQ();
  }
  else {
    console.log("N");
    const accpercent = String((point/total_q)*100)
    console.log(accpercent+"%");
    question.innerHTML = "Your score is "+String(point)+" out of "+String(total_q);
  }
}

handleQuestions()

let point = 0;

function handAnswer(event) {
 const current_choice_event = event.currentTarget;
  const current_answer = event.target.innerText;
  const correct_answer = questions[current_q].answer_correct;
  isCorrect = correct_answer == current_answer
  if (isCorrect) {
    point += 1;
  }
  anime({
      targets: current_choice_event,
      backgroundColor: [isCorrect ? "#90ee20" : "#d31e20", "#ffffff"], 
      delay: 200,
      duration: 1000,
      easing: "easeOutSine",
      complete: () => {
        console.log(current_q)
        console.log(total_q)
        current_choice_event.disabled = false;
        if (current_q+1 == total_q) {
          sum_text.innerText = `Your score is ${point} out of ${total_q}. Accuracy is ${(point/total_q)*100}%`
          sum_page.style.display = "block";
          Q_page.style.display = "none";
        }
        else {
        handleQuestions()
        }
      }
  })
  

}

for (let i = 0; i < answer.length; i++) {
  answer[i].addEventListener("click", handAnswer);
}


// Generate plausible wrong answers for math quiz questions
