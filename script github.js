const steps = {
  1: { label: 'Step 1 of 4 — Set your destination', title: 'What are you<br>working toward?', prog: '25%' },
  2: { label: 'Step 2 of 4 — Set your timeline',    title: 'How long on<br>this path?',       prog: '50%' },
  3: { label: 'Step 3 of 4 — Paint your train',     title: 'Make it yours.',                  prog: '75%' },
  4: { label: 'Step 4 of 4 — One last thing',       title: 'Add a notebook?',                 prog: '100%' }
};

function openModal()  { document.getElementById('overlay').classList.add('open'); }
function closeModal() { document.getElementById('overlay').classList.remove('open'); }

function goStep(n) {
  for (let i = 1; i <= 4; i++) {
    document.getElementById('s'+i).classList.toggle('active', i === n);
  }
  const s = steps[n];
  document.getElementById('stepLabel').textContent = s.label;
  document.getElementById('modalTitle').innerHTML  = s.title;
  document.getElementById('progFill').style.width  = s.prog;
}

function pickColor(el) {
  document.querySelectorAll('.swatch').forEach(s => s.classList.remove('sel'));
  el.classList.add('sel');
}

function toggleNb(choice) {
  document.getElementById('nbEnable').classList.toggle('active', choice === 'enable');
  document.getElementById('nbSkip').classList.toggle('active',   choice === 'skip');
}

// fallback if logo image doesn't load
if (document.getElementById('navLogo')) {
  document.getElementById('navLogo').onerror = function() {
    this.style.display = 'none';
  };
}

// ========== PHASE 2: STAR + BALL + ANIMATION ==========

// Create the ball element (if it doesn't exist)
function createBall() {
  if (!document.getElementById('glowBall')) {
    const ball = document.createElement('div');
    ball.id = 'glowBall';
    document.body.appendChild(ball);
  }
  return document.getElementById('glowBall');
}

// Get position of an element
function getPosition(element) {
  const rect = element.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2
  };
}

// Animate ball from triangle to star
function animateBallToStar() {
  const triangle = document.getElementById('triBtn');
  const star = document.getElementById('goalStar');
  const ball = createBall();
  
  if (!triangle || !star) return;
  
  // Get positions
  const startPos = getPosition(triangle);
  const endPos = getPosition(star);
  
  // Position ball at triangle
  ball.style.left = (startPos.x - 12) + 'px';
  ball.style.top = (startPos.y - 12) + 'px';
  ball.classList.add('visible');
  
  // Force a reflow to ensure the starting position is set
  ball.offsetHeight;
  
  // Add moving class and set destination
  ball.classList.add('moving');
  ball.style.left = (endPos.x - 12) + 'px';
  ball.style.top = (endPos.y - 12) + 'px';
  
  // When animation ends, make star glow
  const onAnimationEnd = () => {
    ball.classList.remove('moving', 'visible');
    star.classList.add('glow');
    
    ball.removeEventListener('transitionend', onAnimationEnd);
  };
  
  ball.addEventListener('transitionend', onAnimationEnd);
}

// ========== PHASE 3: SIDE PULL TAB + NAVIGATION ==========

// DOM Elements
let sidePullTab, homeIcon, trainPage, effortBtn, goalTabsContainer;

// Initialize Phase 3 after DOM loads
document.addEventListener('DOMContentLoaded', function() {
  sidePullTab = document.getElementById('sidePullTab');
  homeIcon = document.getElementById('homeIcon');
  trainPage = document.getElementById('trainPage');
  effortBtn = document.getElementById('effortBtn');
  goalTabsContainer = document.getElementById('goalTabsContainer');
  
  // Setup event listeners
  if (sidePullTab) {
    const handle = sidePullTab.querySelector('.pull-handle');
    if (handle) {
      handle.onclick = toggleSideTab;
    }
  }
  
  if (homeIcon) {
    homeIcon.onclick = goToHomePage;
  }
  
  if (effortBtn) {
    effortBtn.onclick = openEffortModal;
  }
  
  // Delegate effort ball clicks
  document.addEventListener('click', function(e) {
    const ballDiv = e.target.closest('.effort-ball');
    if (ballDiv) {
      const effort = ballDiv.dataset.effort;
      if (effort) selectEffort(effort);
    }
  });
});

// Store multiple journeys
window.journeys = window.journeys || [];
window.currentJourneyId = null;

// Modified launchJourney to show side tab
window.launchJourney = function() {
  const goal = document.getElementById('goalInput')?.value || 'My Goal';
  const days = parseInt(document.getElementById('daysInput')?.value) || 30;
  const color = document.querySelector('.swatch.sel')?.style.background || '#7b6fd4';
  const notebookEnabled = document.getElementById('nbEnable')?.classList.contains('active') || false;
  
  const journeyId = Date.now();
  const newJourney = {
    id: journeyId,
    goal: goal,
    days: days,
    color: color,
    notebookEnabled: notebookEnabled,
    currentStop: 0,
    totalStops: days,
    effortLog: []
  };
  
  window.journeys.push(newJourney);
  window.currentJourneyId = journeyId;
  
  closeModal();
  
  // Show success message
  showTempMessage('✨ Journey created! ✨');
  
  // Animate ball to star
  setTimeout(() => {
    if (typeof animateBallToStar === 'function') {
      animateBallToStar();
    }
  }, 300);
  
  // Show the side pull tab
  if (sidePullTab) {
    sidePullTab.style.display = 'flex';
  }
  
  // Update goal tabs
  updateGoalTabs();
  
  // Auto-open the new journey's train page after ball animation
  setTimeout(() => {
    openTrainPage(journeyId);
  }, 1500);
  
  console.log('Journey created:', newJourney);
};

// Update goal tabs in side pull
function updateGoalTabs() {
  if (!goalTabsContainer) return;
  
  goalTabsContainer.innerHTML = '';
  window.journeys.forEach(journey => {
    const tab = document.createElement('div');
    tab.className = 'goal-tab';
    if (window.currentJourneyId === journey.id) tab.classList.add('active');
    tab.style.borderLeftColor = journey.color;
    tab.innerHTML = `
      <div class="goal-tab-title">${journey.goal.substring(0, 20)}${journey.goal.length > 20 ? '...' : ''}</div>
      <div class="goal-tab-progress">Stop ${journey.currentStop + 1} / ${journey.totalStops}</div>
    `;
    tab.onclick = () => openTrainPage(journey.id);
    goalTabsContainer.appendChild(tab);
  });
}

// ========== REDESIGNED TRAIN PAGE FUNCTIONS ==========

// Open train page for a specific journey
function openTrainPage(journeyId) {
  const journey = window.journeys.find(j => j.id === journeyId);
  if (!journey) return;
  
  window.currentJourneyId = journeyId;
  updateGoalTabs();
  
  // Show home icon and effort button
  if (homeIcon) homeIcon.style.display = 'flex';
  if (effortBtn) effortBtn.style.display = 'flex';
  
  // Update progress header
  const goalNameEl = document.getElementById('trainGoalName');
  const progressTextEl = document.getElementById('trainProgressText');
  if (goalNameEl) goalNameEl.textContent = journey.goal;
  if (progressTextEl) progressTextEl.textContent = `Stop ${journey.currentStop + 1} / ${journey.totalStops}`;
  
  // Update train color
  const trainMain = document.getElementById('trainMain');
  const trainChimney = document.querySelector('.train-chimney');
  if (trainMain) {
    trainMain.style.background = journey.color;
  }
  if (trainChimney) {
    trainChimney.style.background = journey.color;
  }
  
  // Create stops on horizontal track
  createHorizontalStops(journey.totalStops, journey.currentStop);
  
  // Position train at current stop
  positionTrainAtStop(journey.currentStop, journey.totalStops, false);
  
  // Show train page
  if (trainPage) {
    trainPage.classList.add('active');
    // Close side tab automatically
    if (sidePullTab && sidePullTab.classList.contains('open')) {
      sidePullTab.classList.remove('open');
    }
  }
}

// Create stops along the horizontal track
function createHorizontalStops(totalStops, reachedStops) {
  const container = document.getElementById('trackStops');
  if (!container) return;
  
  container.innerHTML = '';
  
  // Limit display to reasonable number
  const displayStops = Math.min(totalStops, 20);
  
  for (let i = 0; i < displayStops; i++) {
    const stop = document.createElement('div');
    stop.className = 'track-stop';
    stop.dataset.stopIndex = i;
    
    if (i < reachedStops) {
      stop.classList.add('reached');
    }
    
    container.appendChild(stop);
  }
}

// Position train at a specific stop
function positionTrainAtStop(stopIndex, totalStops, animate = true) {
  const trainEl = document.getElementById('trainOnTrack');
  const trackContainer = document.querySelector('.track-container');
  
  if (!trainEl || !trackContainer) return;
  
  // Calculate position
  const containerWidth = trackContainer.offsetWidth;
  const trackPadding = 20; // Padding from track edges
  const availableWidth = containerWidth - (trackPadding * 2) - 140; // 140 is train width
  
  // Calculate percentage along track
  const displayStops = Math.min(totalStops, 20);
  const percentage = displayStops > 1 ? stopIndex / (displayStops - 1) : 0;
  const leftPosition = trackPadding + (availableWidth * percentage);
  
  if (animate) {
    trainEl.style.transition = 'left 0.8s cubic-bezier(0.4, 0.0, 0.2, 1)';
  } else {
    trainEl.style.transition = 'none';
  }
  
  trainEl.style.left = leftPosition + 'px';
  
  // Force reflow
  if (!animate) {
    trainEl.offsetHeight;
  }
}

// Go back to home page (Intro)
function goToHomePage() {
  if (trainPage) {
    trainPage.classList.remove('active');
  }
  if (homeIcon) homeIcon.style.display = 'none';
  if (effortBtn) effortBtn.style.display = 'none';
}

// Toggle side tab open/close
function toggleSideTab() {
  if (sidePullTab) {
    sidePullTab.classList.toggle('open');
  }
}

// Effort modal functions
function openEffortModal() {
  const modal = document.getElementById('effortModal');
  if (modal) modal.classList.add('open');
}

function closeEffortModal() {
  const modal = document.getElementById('effortModal');
  if (modal) modal.classList.remove('open');
}

// Handle effort selection - REDESIGNED for horizontal movement
function selectEffort(level) {
  const journey = window.journeys.find(j => j.id === window.currentJourneyId);
  if (!journey) return;
  
  // Update wheel animation speed
  const wheels = document.querySelectorAll('.train-wheel');
  wheels.forEach(wheel => {
    // Remove existing classes
    wheel.classList.remove('spinning-slow', 'spinning-medium', 'spinning-fast');
    
    // Add appropriate class based on effort
    switch(level) {
      case 'low':
        wheel.classList.add('spinning-slow');
        break;
      case 'medium':
        wheel.classList.add('spinning-medium');
        break;
      case 'high':
        wheel.classList.add('spinning-fast');
        break;
    }
  });
  
  // Check if journey is complete
  if (journey.currentStop >= journey.totalStops - 1) {
    showTempMessage('🏆 You\'ve already completed your goal! 🏆');
    closeEffortModal();
    return;
  }
  
  // Advance to next stop
  journey.currentStop++;
  
  // Update stop visuals
  const stops = document.querySelectorAll('.track-stop');
  if (stops[journey.currentStop]) {
    stops[journey.currentStop].classList.add('reached');
  }
  
  // Move train to new position
  positionTrainAtStop(journey.currentStop, journey.totalStops, true);
  
  // If high effort, add train glow
  const trainOnTrack = document.getElementById('trainOnTrack');
  if (level === 'high' && trainOnTrack) {
    trainOnTrack.classList.add('glowing');
    setTimeout(() => trainOnTrack.classList.remove('glowing'), 1500);
  }
  
  // Update progress text
  const progressTextEl = document.getElementById('trainProgressText');
  if (progressTextEl) {
    progressTextEl.textContent = `Stop ${journey.currentStop + 1} / ${journey.totalStops}`;
  }
  
  // Check if completed
  if (journey.currentStop >= journey.totalStops - 1) {
    // Journey completed!
    setTimeout(() => {
      showCongratsOverlay(journey.goal);
    }, 1000);
    showTempMessage('🎉 Final stop reached! 🎉');
  } else {
    showTempMessage(`✨ Progress! Stop ${journey.currentStop + 1} reached! ✨`);
  }
  
  // Log effort
  journey.effortLog.push({
    date: new Date().toISOString(),
    level: level,
    stop: journey.currentStop
  });
  
  // Update tabs
  updateGoalTabs();
  closeEffortModal();
}

// Show congratulations overlay
function showCongratsOverlay(goalName) {
  const overlay = document.getElementById('congratsOverlay');
  const goalNameEl = document.getElementById('congratsGoalName');
  
  if (overlay) {
    if (goalNameEl) {
      goalNameEl.textContent = `You completed "${goalName}"!`;
    }
    overlay.classList.add('show');
    
    // Hide after 5 seconds
    setTimeout(() => {
      overlay.classList.remove('show');
    }, 5000);
  }
}

// Helper function to show temporary message
function showTempMessage(text) {
  const msg = document.createElement('div');
  msg.textContent = text;
  msg.style.cssText = `
    position: fixed;
    bottom: 200px;
    left: 50%;
    transform: translateX(-50%);
    background: linear-gradient(135deg, #5a4fb8, #8b7dd8);
    color: white;
    padding: 12px 24px;
    border-radius: 40px;
    font-family: 'Space Mono', monospace;
    font-size: 12px;
    z-index: 1000;
    white-space: nowrap;
    opacity: 1;
    transition: opacity 0.5s ease;
  `;
  document.body.appendChild(msg);
  setTimeout(() => {
    msg.style.opacity = '0';
    setTimeout(() => msg.remove(), 500);
  }, 2000);
}
