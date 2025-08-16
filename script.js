 document.addEventListener('DOMContentLoaded', () => {
            // Check for saved quiz data in localStorage, otherwise use the default data
            const savedQuizData = localStorage.getItem('quizData');
            const defaultQuizData = {
                "Frontend Development": [
                    {
                        question: "What does CSS stand for?",
                        options: ["Creative Style Sheets", "Cascading Style Sheets", "Computer Style Sheets", "Colorful Style Sheets"],
                        answer: "Cascading Style Sheets"
                    },
                    {
                        question: "Which HTML tag is used to define an internal style sheet?",
                        options: ["<script>", "<css>", "<style>", "<link>"],
                        answer: "<style>"
                    },
                    {
                        question: "What is the correct syntax for referring to an external script called 'app.js'?",
                        options: ["<script href='app.js'>", "<script name='app.js'>", "<script src='app.js'>", "<script file='app.js'>"],
                        answer: "<script src='app.js'>"
                    },
                    {
                        question: "Which property is used to change the background color of an element?",
                        options: ["color", "bgcolor", "background-color", "background"],
                        answer: "background-color"
                    },
                    {
                        question: "In React, what hook is used to manage state in a functional component?",
                        options: ["useEffect", "useState", "useContext", "useReducer"],
                        answer: "useState"
                    }
                ],
                "General Knowledge": [
                    {
                        question: "What is the capital of Japan?",
                        options: ["Beijing", "Seoul", "Tokyo", "Bangkok"],
                        answer: "Tokyo"
                    },
                    {
                        question: "How many continents are there in the world?",
                        options: ["5", "6", "7", "8"],
                        answer: "7"
                    },
                    {
                        question: "Which is the longest river in the world?",
                        options: ["Amazon", "Nile", "Yangtze", "Mississippi"],
                        answer: "Nile"
                    },
                    {
                        question: "Who painted the Mona Lisa?",
                        options: ["Vincent van Gogh", "Pablo Picasso", "Leonardo da Vinci", "Claude Monet"],
                        answer: "Leonardo da Vinci"
                    }
                ],
                "Science": [
                    {
                        question: "What is the chemical symbol for Gold?",
                        options: ["Ag", "Go", "Ge", "Au"],
                        answer: "Au"
                    },
                    {
                        question: "What is the powerhouse of the cell?",
                        options: ["Nucleus", "Ribosome", "Mitochondrion", "Cell Wall"],
                        answer: "Mitochondrion"
                    },
                    {
                        question: "At what temperature does water boil at sea level?",
                        options: ["90°C", "100°C", "110°C", "120°C"],
                        answer: "100°C"
                    },
                    {
                        question: "Which planet is known as the Earth's twin?",
                        options: ["Mars", "Venus", "Jupiter", "Mercury"],
                        answer: "Venus"
                    }
                ]
            };
            let quizData = savedQuizData ? JSON.parse(savedQuizData) : defaultQuizData;

            // Define global state variables
            let currentQuestionIndex = 0;
            let score = 0;
            let userAnswers = [];
            let questions = [];
            let timerInterval;
            let timeStarted;
            const TIME_LIMIT = 15;
            
            // Using tone.js for audio, as per instructions.
            let correctSound, wrongSound;

            try {
                // Initialize Tone.js for sounds
                const synth = new Tone.Synth().toDestination();
                correctSound = () => synth.triggerAttackRelease("C4", "8n");
                wrongSound = () => synth.triggerAttackRelease("C#2", "8n");
            } catch (error) {
                console.error("Tone.js initialization failed:", error);
                // Fallback to no sound if Tone.js fails
                correctSound = () => {};
                wrongSound = () => {};
            }

            // Get references to all screens and elements
            const categoryScreen = document.getElementById('category-screen');
            const addQuestionScreen = document.getElementById('add-question-screen');
            const quizScreen = document.getElementById('quiz-screen');
            const resultScreen = document.getElementById('result-screen');
            const reviewScreen = document.getElementById('review-screen');
            
            const categoryButtonsContainer = document.getElementById('category-buttons');
            const nextBtn = document.getElementById('next-btn');
            const restartBtn = document.getElementById('restart-btn');
            const reviewBtn = document.getElementById('review-btn');
            const backToResultsBtn = document.getElementById('back-to-results-btn');
            const addQuestionBtn = document.getElementById('add-question-btn');
            const backToCategoriesBtn = document.getElementById('back-to-categories-btn');

            const topicHeading = document.getElementById('topic-heading');
            const questionText = document.getElementById('question-text');
            const optionsContainer = document.getElementById('options-container');
            const questionCounter = document.getElementById('question-counter');
            const scoreDisplay = document.getElementById('score');
            const finalScore = document.getElementById('final-score');
            const highScoreDisplay = document.getElementById('high-score-display');
            const progressBar = document.getElementById('progress-bar');
            const reviewContent = document.getElementById('review-content');
            const timerDisplay = document.getElementById('timer');
            const themeToggleBtn = document.getElementById('theme-toggle');
            const searchInput = document.querySelector('.search-input');
            
            // Form elements for adding questions
            const addQuestionForm = document.getElementById('add-question-form');
            const questionInput = document.getElementById('question-input');
            const option1Input = document.getElementById('option1-input');
            const option2Input = document.getElementById('option2-input');
            const option3Input = document.getElementById('option3-input');
            const option4Input = document.getElementById('option4-input');
            const correctAnswerInput = document.getElementById('correct-answer-input');
            const addQuestionMessage = document.getElementById('add-question-message');

            // Fisher-Yates shuffle algorithm
            function shuffleArray(array) {
                for (let i = array.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [array[i], array[j]] = [array[j], array[i]];
                }
            }

            // Function to save quiz data to localStorage
            function saveQuizData() {
                localStorage.setItem('quizData', JSON.stringify(quizData));
            }

            function setupCategories(filteredCategories = null) {
                categoryButtonsContainer.innerHTML = '';
                const categories = filteredCategories || Object.keys(quizData);
                
                if (categories.length === 0) {
                    categoryButtonsContainer.innerHTML = '<p class="text-gray-500 dark:text-gray-400">No categories found.</p>';
                } else {
                    categories.forEach(category => {
                        const buttonContainer = document.createElement('div');
                        buttonContainer.classList.add('category-box');
                        
                        const heading = document.createElement('h3');
                        heading.textContent = category;
                        heading.classList.add('text-xl', 'font-semibold', 'mb-4');
                        
                        const button = document.createElement('button');
                        button.textContent = `Start Quiz`;
                        button.classList.add('w-full', 'bg-indigo-600', 'text-white', 'font-bold', 'py-3', 'px-6', 'rounded-lg', 'hover:bg-indigo-700', 'transition', 'duration-300', 'ease-in-out', 'transform');
                        button.addEventListener('click', () => startQuiz(category));
                        
                        buttonContainer.appendChild(heading);
                        buttonContainer.appendChild(button);
                        categoryButtonsContainer.appendChild(buttonContainer);
                    });
                }
            }

            function startQuiz(category) {
                // Shuffle questions and options
                questions = [...quizData[category]];
                shuffleArray(questions);
                questions.forEach(q => shuffleArray(q.options));
                
                categoryScreen.classList.add('hidden');
                addQuestionScreen.classList.add('hidden');
                quizScreen.classList.remove('hidden');
                resultScreen.classList.add('hidden');
                reviewScreen.classList.add('hidden');
                currentQuestionIndex = 0;
                score = 0;
                userAnswers = [];
                scoreDisplay.textContent = `Score: ${score}`;
                topicHeading.textContent = `Topic: ${category}`;
                showQuestion();
            }

            function showQuestion() {
                resetState();
                const question = questions[currentQuestionIndex];
                questionText.textContent = question.question;
                questionCounter.textContent = `Question ${currentQuestionIndex + 1}/${questions.length}`;
                updateProgressBar();

                question.options.forEach(option => {
                    const button = document.createElement('button');
                    button.textContent = option;
                    // Updated classes to ensure visibility in both light and dark mode
                    button.classList.add('option-button', 'w-full', 'p-3', 'border', 'border-gray-300', 'rounded-lg', 'text-left', 'hover:bg-gray-100', 'transition', 'duration-200', 'bg-white', 'text-gray-800');
                    button.addEventListener('click', () => selectAnswer(button, option));
                    optionsContainer.appendChild(button);
                });

                startTimer();
            }
            
            function startTimer() {
                let timeLeft = TIME_LIMIT;
                timerDisplay.textContent = timeLeft;
                timerDisplay.classList.remove('low-time');
                timeStarted = Date.now();

                timerInterval = setInterval(() => {
                    timeLeft--;
                    timerDisplay.textContent = timeLeft;
                    if (timeLeft <= 5) {
                        timerDisplay.classList.add('low-time');
                    }
                    if (timeLeft <= 0) {
                        clearInterval(timerInterval);
                        handleTimeOut();
                    }
                }, 1000);
            }
            
            function handleTimeOut() {
                const question = questions[currentQuestionIndex];
                userAnswers[currentQuestionIndex] = { question: question.question, selected: "Time's Up!", correct: question.answer, isCorrect: false };
                
                Array.from(optionsContainer.children).forEach(btn => {
                    btn.disabled = true;
                    if (btn.textContent === question.answer) {
                        btn.classList.add('bg-green-500', 'text-white', 'border-green-500');
                    }
                });
                wrongSound();
                enableNextButton();
            }

            function resetState() {
                clearInterval(timerInterval);
                nextBtn.disabled = true;
                nextBtn.classList.add('bg-gray-300', 'text-gray-500', 'cursor-not-allowed');
                nextBtn.classList.remove('bg-indigo-600', 'text-white', 'hover:bg-indigo-700');
                while (optionsContainer.firstChild) {
                    optionsContainer.removeChild(optionsContainer.firstChild);
                }
            }

            function selectAnswer(button, selectedOption) {
                clearInterval(timerInterval);
                const timeTaken = (Date.now() - timeStarted) / 1000;
                
                Array.from(optionsContainer.children).forEach(btn => {
                    btn.disabled = true;
                });

                const question = questions[currentQuestionIndex];
                const isCorrect = selectedOption === question.answer;

                if (isCorrect) {
                    const timeBonus = Math.max(0, 5 - Math.floor(timeTaken / 3));
                    score += 1 + timeBonus;
                    scoreDisplay.textContent = `Score: ${score}`;
                    button.classList.add('bg-green-500', 'text-white', 'border-green-500');
                    correctSound();
                } else {
                    button.classList.add('bg-red-500', 'text-white', 'border-red-500');
                    Array.from(optionsContainer.children).forEach(btn => {
                        if (btn.textContent === question.answer) {
                            btn.classList.add('bg-green-500', 'text-white', 'border-green-500');
                        }
                    });
                    wrongSound();
                }

                userAnswers[currentQuestionIndex] = { question: question.question, selected: selectedOption, correct: question.answer, isCorrect: isCorrect };
                enableNextButton();
            }
            
            function enableNextButton() {
                nextBtn.disabled = false;
                nextBtn.classList.remove('bg-gray-300', 'text-gray-500', 'cursor-not-allowed');
                nextBtn.classList.add('bg-indigo-600', 'text-white', 'hover:bg-indigo-700');
            }
            
            function updateProgressBar() {
                const progressPercentage = ((currentQuestionIndex) / questions.length) * 100;
                progressBar.style.width = `${progressPercentage}%`;
            }

            function nextQuestion() {
                currentQuestionIndex++;
                if (currentQuestionIndex < questions.length) {
                    showQuestion();
                } else {
                    showResult();
                }
            }

            function showResult() {
                quizScreen.classList.add('hidden');
                resultScreen.classList.remove('hidden');
                
                const category = Object.keys(quizData).find(key => quizData[key] === questions);
                const savedScore = localStorage.getItem(`high-score-${category}`);
                const highScore = savedScore ? parseInt(savedScore) : 0;

                let scoreMessage = `Your total score: ${score}`;
                if (score > highScore) {
                    localStorage.setItem(`high-score-${category}`, score);
                    scoreMessage = `New High Score: ${score}! 🎉`;
                    highScoreDisplay.classList.add('text-green-600');
                } else {
                    scoreMessage = `Your total score: ${score}`;
                    highScoreDisplay.classList.remove('text-green-600');
                }
                
                finalScore.textContent = `${score}`;
                highScoreDisplay.textContent = `High Score for ${category}: ${Math.max(score, highScore)}`;
                progressBar.style.width = '100%';
            }
            
            function restartQuiz() {
                resultScreen.classList.add('hidden');
                reviewScreen.classList.add('hidden');
                categoryScreen.classList.remove('hidden');
                progressBar.style.width = '0%';
                
                // Reset search input and show all categories
                searchInput.value = '';
                setupCategories();
            }
            
            function showReview() {
                resultScreen.classList.add('hidden');
                reviewScreen.classList.remove('hidden');
                reviewContent.innerHTML = '';

                userAnswers.forEach((answer, index) => {
                    const reviewItem = document.createElement('div');
                    reviewItem.classList.add('p-4', 'border', 'rounded-lg', 'bg-gray-50', 'dark:bg-gray-700', 'dark:border-gray-600');
                    
                    let optionsHtml = '';
                    questions[index].options.forEach(option => {
                        let optionClass = 'border-gray-300 dark:border-gray-600';
                        if (option === answer.correct) {
                            optionClass = 'border-green-500 bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100 review-answer-correct';
                        } else if (option === answer.selected && !answer.isCorrect) {
                            optionClass = 'border-red-500 bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100 review-answer-incorrect';
                        }
                        optionsHtml += `<li class="p-2 border rounded-md mt-1 ${optionClass}">${option}</li>`;
                    });

                    reviewItem.innerHTML = `
                        <h3 class="font-semibold text-lg text-gray-800 dark:text-gray-100">${index + 1}. ${answer.question}</h3>
                        <ul class="list-none mt-2">${optionsHtml}</ul>
                        <p class="mt-3 text-sm text-gray-700 dark:text-gray-300">Your answer: <span class="font-bold ${answer.isCorrect ? 'text-green-600' : 'text-red-600'}">${answer.selected}</span></p>
                        ${!answer.isCorrect && answer.selected !== "Time's Up!" ? `<p class="text-sm text-gray-700 dark:text-gray-300">Correct answer: <span class="font-bold text-green-600"> ${answer.correct}</span></p>` : ''}
                    `;
                    reviewContent.appendChild(reviewItem);
                });
            }

            // Dark Mode Toggle Functionality
            function toggleDarkMode() {
                const isDark = document.documentElement.classList.toggle('dark');
                localStorage.setItem('theme', isDark ? 'dark' : 'light');
            }

            function loadTheme() {
                const savedTheme = localStorage.getItem('theme');
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                
                if (savedTheme === 'dark' || (savedTheme === null && prefersDark)) {
                    document.documentElement.classList.add('dark');
                }
            }
            
            function showAddQuestionScreen() {
                categoryScreen.classList.add('hidden');
                quizScreen.classList.add('hidden');
                resultScreen.classList.add('hidden');
                reviewScreen.classList.add('hidden');
                addQuestionScreen.classList.remove('hidden');
            }

            // Search functionality
            searchInput.addEventListener('input', () => {
                const query = searchInput.value.toLowerCase();
                const categories = Object.keys(quizData);
                const filteredCategories = categories.filter(category => category.toLowerCase().includes(query));
                setupCategories(filteredCategories);
            });

            // Handle adding a new question
            addQuestionForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const question = questionInput.value.trim();
                const option1 = option1Input.value.trim();
                const option2 = option2Input.value.trim();
                const option3 = option3Input.value.trim();
                const option4 = option4Input.value.trim();
                const correctAnswer = correctAnswerInput.value.trim();
                
                const options = [option1, option2, option3, option4];

                if (!options.includes(correctAnswer)) {
                    addQuestionMessage.textContent = "Error: Correct answer must be one of the provided options.";
                    addQuestionMessage.classList.add('text-red-500');
                    return;
                }

                const newQuestion = {
                    question: question,
                    options: options,
                    answer: correctAnswer
                };
                
                const myQuestionsCategory = "My Questions";
                if (!quizData[myQuestionsCategory]) {
                    quizData[myQuestionsCategory] = [];
                }
                quizData[myQuestionsCategory].push(newQuestion);
                saveQuizData(); // Save the updated data

                addQuestionMessage.textContent = "Question added successfully!";
                addQuestionMessage.classList.remove('text-red-500');
                addQuestionMessage.classList.add('text-green-500');
                
                addQuestionForm.reset();
                setupCategories(); // Refresh category list
            });

            // Event Listeners
            nextBtn.addEventListener('click', nextQuestion);
            restartBtn.addEventListener('click', restartQuiz);
            reviewBtn.addEventListener('click', showReview);
            backToResultsBtn.addEventListener('click', () => {
                reviewScreen.classList.add('hidden');
                resultScreen.classList.remove('hidden');
            });
            themeToggleBtn.addEventListener('click', toggleDarkMode);
            addQuestionBtn.addEventListener('click', showAddQuestionScreen);
            backToCategoriesBtn.addEventListener('click', restartQuiz);

            // Initial setup
            loadTheme();
            setupCategories();
        });