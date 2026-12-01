import { createIcons, icons } from 'lucide';
import Chart from 'chart.js/auto';
import confetti from 'canvas-confetti';

// Initial Default Application State
const defaultState = {
  user: {
    name: 'Ashish Swami',
    age: 24,
    gender: 'male',
    height: 178,
    weight: 74,
    activityLevel: 1.55,
    dailyCalorieTarget: 2400,
    dailyWaterTarget: 3.0,
    dailyActiveMinsTarget: 60
  },
  waterLoggedMl: 2250,
  caloriesBurned: 1840,
  activeMinutes: 52,
  workouts: [
    { id: 1, title: 'Upper Body Hypertrophy', category: 'Strength', duration: 45, calories: 340, time: '08:30 AM' },
    { id: 2, title: 'Morning HIIT Cardio', category: 'HIIT', duration: 25, calories: 260, time: '07:00 AM' }
  ],
  meals: [
    { id: 1, type: 'Breakfast', name: 'Oatmeal with Whey & Berries', calories: 420, protein: 32 },
    { id: 2, type: 'Lunch', name: 'Grilled Chicken & Quinoa Salad', calories: 580, protein: 48 },
    { id: 3, type: 'Snack', name: 'Greek Yogurt & Almonds', calories: 240, protein: 22 }
  ],
  habits: [
    { id: 1, text: 'Drink 3.0L Water', completed: true },
    { id: 2, text: 'Complete 10k Daily Steps', completed: true },
    { id: 3, text: '8 Hours Quality Sleep', completed: false },
    { id: 4, text: 'Post-Workout Stretch (10 min)', completed: true },
    { id: 5, text: 'No Processed Sugar', completed: false }
  ],
  badges: [
    { icon: '🔥', title: 'Streak Master', status: '7 Day Streak' },
    { icon: '💧', title: 'Hydration Hero', status: 'Unlocked' },
    { icon: '🏋️‍♂️', title: 'Iron Lifter', status: 'Unlocked' },
    { icon: '⚡', title: 'HIIT Beast', status: 'Unlocked' }
  ]
};

// Exercise Database
const exerciseDatabase = [
  { name: 'Barbell Bench Press', category: 'Strength', meta: '3-4 Sets • 8-12 Reps', tagClass: 'tag-strength' },
  { name: 'Barbell Squat', category: 'Strength', meta: '4 Sets • 6-10 Reps', tagClass: 'tag-strength' },
  { name: 'Deadlift', category: 'Strength', meta: '3 Sets • 5 Reps', tagClass: 'tag-strength' },
  { name: 'HIIT Treadmill Sprints', category: 'HIIT', meta: '15 Mins • High Intensity', tagClass: 'tag-hiit' },
  { name: 'Rowing Machine Intervals', category: 'Cardio', meta: '20 Mins • Steady Pace', tagClass: 'tag-cardio' },
  { name: 'Vinyasa Flow Yoga', category: 'Flexibility', meta: '30 Mins • Mobility', tagClass: 'tag-flexibility' },
  { name: 'Dumbbell Shoulder Press', category: 'Strength', meta: '3 Sets • 10 Reps', tagClass: 'tag-strength' },
  { name: 'Incline Cycling', category: 'Cardio', meta: '30 Mins • Moderate Pace', tagClass: 'tag-cardio' }
];

// Load State from LocalStorage
let state = JSON.parse(localStorage.getItem('vitafit_state')) || defaultState;

function saveState() {
  localStorage.setItem('vitafit_state', JSON.stringify(state));
  renderAll();
}

// Timer Variables
let timerInterval = null;
let timerSeconds = 0;
let isTimerRunning = false;

// DOM Initialization
document.addEventListener('DOMContentLoaded', () => {
  createIcons({ icons });
  setupNavigation();
  setupEventListeners();
  renderAll();
  initCharts();
});

// Render Main Dashboard & Controls
function renderAll() {
  renderMetrics();
  renderActivities();
  renderExercises(exerciseDatabase);
  renderMeals();
  renderHabits();
  renderBadges();
  calculateHealthMetrics();
}

function renderMetrics() {
  document.getElementById('val-calories').textContent = state.caloriesBurned.toLocaleString();
  document.getElementById('val-active-time').textContent = state.activeMinutes;
  
  const waterLiters = (state.waterLoggedMl / 1000).toFixed(2);
  document.getElementById('val-water').textContent = waterLiters;
  document.getElementById('water-current-liters').textContent = `${waterLiters}L`;

  // Calculate rings percentage
  const calPercent = Math.min(100, Math.round((state.caloriesBurned / state.user.dailyCalorieTarget) * 100));
  const workPercent = Math.min(100, Math.round((state.activeMinutes / state.user.dailyActiveMinsTarget) * 100));
  const waterPercent = Math.min(100, Math.round((state.waterLoggedMl / (state.user.dailyWaterTarget * 1000)) * 100));

  // Update ring dashoffset
  updateCircleOffset('ring-calories', calPercent, 534);
  updateCircleOffset('ring-workout', workPercent, 408);
  updateCircleOffset('ring-water', waterPercent, 282);

  // Total protein calculated from meals
  const totalProtein = state.meals.reduce((sum, m) => sum + (m.protein || 0), 0);
  const totalCaloriesIntake = state.meals.reduce((sum, m) => sum + (m.calories || 0), 0);

  document.getElementById('macro-protein').textContent = `${totalProtein}g / 180g`;
  document.getElementById('macro-carbs').textContent = `${Math.round(totalCaloriesIntake * 0.45 / 4)}g / 250g`;
  document.getElementById('macro-fats').textContent = `${Math.round(totalCaloriesIntake * 0.25 / 9)}g / 65g`;
}

function updateCircleOffset(id, percent, circumference) {
  const elem = document.getElementById(id);
  if (elem) {
    const offset = circumference - (percent / 100) * circumference;
    elem.style.strokeDashoffset = offset;
  }
}

function renderActivities() {
  const container = document.getElementById('activity-list');
  if (!container) return;

  if (state.workouts.length === 0) {
    container.innerHTML = `<p class="text-subtitle">No workouts logged today yet.</p>`;
    return;
  }

  container.innerHTML = state.workouts.map(w => `
    <div class="activity-item">
      <div class="activity-left">
        <div class="activity-icon"><i data-lucide="dumbbell"></i></div>
        <div>
          <div class="activity-title">${w.title}</div>
          <div class="activity-sub">${w.category} • ${w.duration} mins • ${w.time}</div>
        </div>
      </div>
      <div class="activity-val">+${w.calories} kcal</div>
    </div>
  `).join('');
  createIcons({ icons });
}

function renderExercises(list) {
  const container = document.getElementById('exercises-container');
  if (!container) return;

  container.innerHTML = list.map(e => `
    <div class="exercise-card">
      <span class="exercise-tag ${e.tagClass}">${e.category}</span>
      <div class="exercise-name">${e.name}</div>
      <div class="exercise-meta">${e.meta}</div>
      <button class="btn btn-outline btn-quick-add-exercise" data-name="${e.name}" data-category="${e.category}">
        <i data-lucide="plus"></i> Quick Log
      </button>
    </div>
  `).join('');
  createIcons({ icons });

  // Attach quick log handlers
  document.querySelectorAll('.btn-quick-add-exercise').forEach(btn => {
    btn.onclick = () => {
      const name = btn.dataset.name;
      const category = btn.dataset.category;
      state.workouts.push({
        id: Date.now(),
        title: name,
        category: category,
        duration: 30,
        calories: 220,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      state.caloriesBurned += 220;
      state.activeMinutes += 30;
      showToast(`Logged ${name} (+220 kcal)!`);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
      saveState();
    };
  });
}

function renderMeals() {
  const container = document.getElementById('meal-list');
  if (!container) return;

  if (state.meals.length === 0) {
    container.innerHTML = `<p class="text-subtitle">No meal items logged today.</p>`;
    return;
  }

  container.innerHTML = state.meals.map(m => `
    <div class="meal-item">
      <div>
        <span class="meal-type-tag">${m.type}</span>
        <div class="activity-title">${m.name}</div>
      </div>
      <div class="activity-val" style="color: var(--cyan);">${m.calories} kcal (${m.protein}g P)</div>
    </div>
  `).join('');
}

function renderHabits() {
  const container = document.getElementById('habits-list');
  if (!container) return;

  container.innerHTML = state.habits.map(h => `
    <div class="habit-item ${h.completed ? 'checked' : ''}" data-id="${h.id}">
      <div class="habit-checkbox">${h.completed ? '✓' : ''}</div>
      <span>${h.text}</span>
    </div>
  `).join('');

  document.querySelectorAll('.habit-item').forEach(item => {
    item.onclick = () => {
      const id = parseInt(item.dataset.id);
      const habit = state.habits.find(x => x.id === id);
      if (habit) {
        habit.completed = !habit.completed;
        if (habit.completed) {
          confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 } });
          showToast(`Habit completed: ${habit.text}`);
        }
        saveState();
      }
    };
  });
}

function renderBadges() {
  const container = document.getElementById('badges-grid');
  if (!container) return;

  container.innerHTML = state.badges.map(b => `
    <div class="badge-item">
      <div class="badge-icon">${b.icon}</div>
      <div class="badge-title">${b.title}</div>
      <div class="badge-status">${b.status}</div>
    </div>
  `).join('');
}

// Navigation & Tab Switching
function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const titleElem = document.getElementById('page-title');
  const subElem = document.getElementById('page-subtitle');

  const titles = {
    dashboard: { title: 'Dashboard', sub: 'Welcome back, Ashish! Here is your daily fitness summary.' },
    workouts: { title: 'Workouts & Exercises', sub: 'Browse exercises, use rest timer, and log your training.' },
    nutrition: { title: 'Nutrition & Water Journal', sub: 'Track your macronutrients and daily water intake.' },
    'ai-coach': { title: 'VitaAI Fitness Coach', sub: 'Get instant intelligent workout routines and personalized diet advice.' },
    analytics: { title: 'Fitness Analytics', sub: 'Visual insights on calorie burn, active minutes, and weight progress.' },
    calculator: { title: 'Health & Macro Calculator', sub: 'Calculate your BMI, BMR, TDEE, and optimal daily macros.' },
    habits: { title: 'Habits & Achievements', sub: 'Track daily healthy habits and collect performance badges.' }
  };

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const tab = item.dataset.tab;
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');

      document.querySelectorAll('.tab-page').forEach(page => page.classList.remove('active'));
      const activePage = document.getElementById(`tab-${tab}`);
      if (activePage) activePage.classList.add('active');

      if (titles[tab]) {
        titleElem.textContent = titles[tab].title;
        subElem.textContent = titles[tab].sub;
      }
    });
  });
}

// Event Listeners & Modals
function setupEventListeners() {
  // Quick Water Addition
  document.getElementById('btn-quick-water').onclick = () => addWater(250);

  document.querySelectorAll('.btn-water').forEach(btn => {
    btn.onclick = () => {
      const ml = parseInt(btn.dataset.ml);
      addWater(ml);
    };
  });

  document.getElementById('btn-reset-water').onclick = () => {
    state.waterLoggedMl = 0;
    showToast('Water log reset');
    saveState();
  };

  // Exercise Filter & Search
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.onclick = () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      if (cat === 'all') {
        renderExercises(exerciseDatabase);
      } else {
        renderExercises(exerciseDatabase.filter(e => e.category === cat));
      }
    };
  });

  document.getElementById('search-exercise').oninput = (e) => {
    const q = e.target.value.toLowerCase();
    renderExercises(exerciseDatabase.filter(ex => ex.name.toLowerCase().includes(q) || ex.category.toLowerCase().includes(q)));
  };

  // Workout Timer Controls
  document.getElementById('btn-timer-start').onclick = startTimer;
  document.getElementById('btn-timer-pause').onclick = pauseTimer;
  document.getElementById('btn-timer-reset').onclick = resetTimer;

  document.querySelectorAll('.quick-rest-btns .chip').forEach(chip => {
    chip.onclick = () => {
      timerSeconds = parseInt(chip.dataset.seconds);
      updateTimerDisplay();
      startTimer();
    };
  });

  // Modal Open/Close Controls
  document.getElementById('btn-open-log-workout').onclick = () => openModal('modal-log-workout');
  document.getElementById('btn-add-activity-modal').onclick = () => openModal('modal-log-workout');
  document.getElementById('btn-open-meal-modal').onclick = () => openModal('modal-log-meal');

  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.onclick = () => {
      closeModal(btn.dataset.close);
    };
  });

  // Form Submissions
  document.getElementById('form-log-workout').onsubmit = (e) => {
    e.preventDefault();
    const title = document.getElementById('w-title').value;
    const category = document.getElementById('w-category').value;
    const duration = parseInt(document.getElementById('w-duration').value);
    const calories = parseInt(document.getElementById('w-calories').value);

    state.workouts.unshift({
      id: Date.now(),
      title, category, duration, calories,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    state.caloriesBurned += calories;
    state.activeMinutes += duration;

    closeModal('modal-log-workout');
    showToast(`Workout "${title}" saved successfully!`);
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
    saveState();
  };

  document.getElementById('form-log-meal').onsubmit = (e) => {
    e.preventDefault();
    const type = document.getElementById('m-type').value;
    const name = document.getElementById('m-name').value;
    const calories = parseInt(document.getElementById('m-calories').value);
    const protein = parseInt(document.getElementById('m-protein').value);

    state.meals.unshift({ id: Date.now(), type, name, calories, protein });
    closeModal('modal-log-meal');
    showToast(`Meal "${name}" added to food journal!`);
    saveState();
  };

  // AI Chat Assistant
  const aiForm = document.getElementById('ai-chat-form');
  aiForm.onsubmit = (e) => {
    e.preventDefault();
    const input = document.getElementById('ai-input-text');
    const text = input.value.trim();
    if (!text) return;
    sendAiMessage(text);
    input.value = '';
  };

  document.querySelectorAll('.prompt-chip').forEach(chip => {
    chip.onclick = () => {
      sendAiMessage(chip.dataset.prompt);
    };
  });

  document.getElementById('btn-ask-ai-quick').onclick = () => {
    document.querySelector('[data-tab="ai-coach"]').click();
  };

  // Health Calculator Form
  document.getElementById('health-calc-form').onsubmit = (e) => {
    e.preventDefault();
    calculateHealthMetrics();
    showToast('Health metrics updated!');
  };
}

function addWater(ml) {
  state.waterLoggedMl += ml;
  showToast(`Added +${ml}ml Water! 💧`);
  if (state.waterLoggedMl >= state.user.dailyWaterTarget * 1000) {
    confetti({ particleCount: 80, spread: 80, origin: { y: 0.8 } });
  }
  saveState();
}

function openModal(id) {
  document.getElementById(id).classList.add('active');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('active');
}

// Timer Implementation
function startTimer() {
  if (isTimerRunning) return;
  isTimerRunning = true;
  timerInterval = setInterval(() => {
    timerSeconds++;
    updateTimerDisplay();
  }, 1000);
}

function pauseTimer() {
  isTimerRunning = false;
  clearInterval(timerInterval);
}

function resetTimer() {
  pauseTimer();
  timerSeconds = 0;
  updateTimerDisplay();
}

function updateTimerDisplay() {
  const mins = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
  const secs = String(timerSeconds % 60).padStart(2, '0');
  document.getElementById('timer-display').textContent = `${mins}:${secs}`;
}

// Toast Notifications
function showToast(msg) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3500);
}

// AI Coach Conversational Bot
function sendAiMessage(userText) {
  const container = document.getElementById('ai-chat-messages');

  // Append User Msg
  const userDiv = document.createElement('div');
  userDiv.className = 'chat-msg user';
  userDiv.innerHTML = `<div class="msg-bubble">${userText}</div>`;
  container.appendChild(userDiv);
  container.scrollTop = container.scrollHeight;

  // Generate Response
  setTimeout(() => {
    let reply = "That's a great question! Based on your target goals and today's activity, ";
    const q = userText.toLowerCase();

    if (q.includes('hypertrophy') || q.includes('workout plan')) {
      reply += "here is your 3-day Hypertrophy Split:\n\n• **Day 1 (Push):** Bench Press 4x8, Shoulder Press 3x10, Incline DB Press 3x12, Tricep Dips 3x15.\n• **Day 2 (Pull):** Deadlifts 3x5, Lat Pulldowns 4x10, Bent Over Rows 3x10, Bicep Curls 3x12.\n• **Day 3 (Legs & Core):** Squats 4x8, Romanian Deadlift 3x10, Leg Press 3x12, Hanging Leg Raises 4x15.";
    } else if (q.includes('diet') || q.includes('post-workout') || q.includes('eat')) {
      reply += "for optimal recovery within 45 minutes after training, aim for 30-40g fast-digesting protein and 50g carbohydrates. Great options:\n1. Whey Protein shake + 1 Banana\n2. Grilled Chicken Breast with Brown Rice & Steamed Broccoli\n3. Egg Whites scramble with Whole Wheat Toast.";
    } else if (q.includes('protein') || q.includes('calculate')) {
      reply += `for a current bodyweight of ${state.user.weight}kg looking to build lean muscle, your target protein range is **1.8g to 2.2g per kg**, which comes out to **148g - 162g of protein daily**. You've logged ${state.meals.reduce((sum,m)=>sum+m.protein,0)}g so far today!`;
    } else {
      reply += "consistency is key! Ensure you stay hydrated with at least 3.0L of water today, keep your protein intake high, and allow at least 7-8 hours of sleep for optimal muscle protein synthesis.";
    }

    const aiDiv = document.getElementById('ai-chat-messages');
    const aiMsg = document.createElement('div');
    aiMsg.className = 'chat-msg ai';
    aiMsg.innerHTML = `<div class="msg-bubble">${reply.replace(/\n/g, '<br>')}</div>`;
    aiDiv.appendChild(aiMsg);
    aiDiv.scrollTop = aiDiv.scrollHeight;
  }, 600);
}

// Health Metrics Calculator (BMI, BMR, TDEE)
function calculateHealthMetrics() {
  const age = parseFloat(document.getElementById('calc-age')?.value || 24);
  const gender = document.getElementById('calc-gender')?.value || 'male';
  const height = parseFloat(document.getElementById('calc-height')?.value || 178);
  const weight = parseFloat(document.getElementById('calc-weight')?.value || 74);
  const activity = parseFloat(document.getElementById('calc-activity')?.value || 1.55);

  // BMI = weight(kg) / (height(m)^2)
  const heightM = height / 100;
  const bmi = (weight / (heightM * heightM)).toFixed(1);

  // Mifflin-St Jeor BMR
  let bmr = (10 * weight) + (6.25 * height) - (5 * age);
  bmr += (gender === 'male') ? 5 : -161;

  const tdee = Math.round(bmr * activity);

  // Target Macros
  const proteinGrams = Math.round(weight * 2.0); // 2g per kg
  const fatGrams = Math.round((tdee * 0.25) / 9);
  const carbGrams = Math.round((tdee - (proteinGrams * 4) - (fatGrams * 9)) / 4);

  // Update UI
  if (document.getElementById('res-bmi')) {
    document.getElementById('res-bmi').textContent = bmi;
    document.getElementById('res-bmr').textContent = `${Math.round(bmr).toLocaleString()} kcal`;
    document.getElementById('res-tdee').textContent = `${tdee.toLocaleString()} kcal`;

    document.getElementById('rec-protein').textContent = `${proteinGrams}g`;
    document.getElementById('rec-carbs').textContent = `${carbGrams}g`;
    document.getElementById('rec-fats').textContent = `${fatGrams}g`;
  }
}

// Chart.js Visualizations Setup
function initCharts() {
  const ctxWorkout = document.getElementById('chart-workout-minutes');
  const ctxCalories = document.getElementById('chart-calories-trend');
  const ctxWeight = document.getElementById('chart-weight-trend');

  if (ctxWorkout) {
    new Chart(ctxWorkout, {
      type: 'bar',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Active Minutes',
          data: [45, 60, 30, 52, 75, 90, 40],
          backgroundColor: 'rgba(6, 182, 212, 0.6)',
          borderColor: '#06b6d4',
          borderWidth: 2,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
          y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } }
        }
      }
    });
  }

  if (ctxCalories) {
    new Chart(ctxCalories, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
          {
            label: 'Burned (kcal)',
            data: [2100, 2450, 1950, 1840, 2600, 2800, 2200],
            borderColor: '#10b981',
            tension: 0.4,
            fill: false
          },
          {
            label: 'Intake (kcal)',
            data: [2200, 2300, 2100, 2040, 2400, 2500, 2150],
            borderColor: '#3b82f6',
            tension: 0.4,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#94a3b8' } } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
          y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } }
        }
      }
    });
  }

  if (ctxWeight) {
    new Chart(ctxWeight, {
      type: 'line',
      data: {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        datasets: [{
          label: 'Weight (kg)',
          data: [76.2, 75.5, 74.8, 74.0],
          borderColor: '#8b5cf6',
          backgroundColor: 'rgba(139, 92, 246, 0.1)',
          tension: 0.3,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
          y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } }
        }
      }
    });
  }
}
