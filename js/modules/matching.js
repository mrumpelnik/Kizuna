// Kizuna App - Matching Module
// Handles profile matching, swiping, and card display

import { appState } from '../core/state.js';
import { APP_CONFIG } from '../data/constants.js';
import { UIComponents } from '../ui/components.js';

export class MatchingModule {
  constructor() {
    this.ui = new UIComponents();
    this.currentProfileIndex = 0;
    this.filteredProfiles = [];
    this.isInitialized = false;
  }
  
  initialize() {
    console.log('MatchingModule.initialize() called');
    
    // Only filter profiles if not already initialized or if profiles data changed
    const currentProfiles = appState.get('filteredProfiles');
    const swipedCount = appState.getSwipedProfiles().length;
    
    console.log('Current state:', {
      isInitialized: this.isInitialized,
      currentProfilesLength: currentProfiles?.length || 0,
      swipedProfilesCount: swipedCount,
      currentIndex: appState.get('currentProfileIndex')
    });
    
    if (!this.isInitialized || !currentProfiles || currentProfiles.length === 0) {
      console.log('Filtering profiles...');
      this.filterProfiles();
    } else {
      // Restore state from appState
      console.log('Restoring state from appState...');
      this.filteredProfiles = currentProfiles;
      this.currentProfileIndex = appState.get('currentProfileIndex');
    }
    
    if (!this.isInitialized) {
      console.log('Setting up swipe interface...');
      this.setupSwipeInterface();
      this.isInitialized = true;
    }
    
    this.renderProfileCards();
  }
  
  filterProfiles() {
    const userProfile = appState.getUserProfile();
    const allProfiles = appState.get('profilesData');
    const swipedProfiles = appState.getSwipedProfiles();
    
    if (!userProfile || !allProfiles.length) {
      this.filteredProfiles = [];
      return;
    }
    
    // Filter based on user's matching preferences and exclude swiped profiles
    let filtered = allProfiles.filter(profile => {
      // Skip already swiped profiles
      if (swipedProfiles.includes(profile.id)) {
        console.log(`Skipping swiped profile: ${profile.name} (ID: ${profile.id})`);
        return false;
      }
      
      // Filter by matching preferences
      if (userProfile.matchingPreferences === 'both') {
        console.log(`Including profile (both): ${profile.name} (${profile.gender})`);
        return true;
      }
      
      const matches = profile.gender === userProfile.matchingPreferences;
      console.log(`Profile ${profile.name} (${profile.gender}) ${matches ? 'matches' : 'does not match'} preference (${userProfile.matchingPreferences})`);
      return matches;
    });
    
    // Only shuffle if we don't have existing filtered profiles
    const existingFiltered = appState.get('filteredProfiles');
    if (!existingFiltered || existingFiltered.length === 0) {
      filtered = this.shuffleArray(filtered);
      this.currentProfileIndex = 0;
    } else {
      // Keep existing order and index
      this.currentProfileIndex = appState.get('currentProfileIndex');
      filtered = existingFiltered.filter(profile => !swipedProfiles.includes(profile.id));
    }
    
    this.filteredProfiles = filtered;
    
    appState.set('filteredProfiles', filtered);
    appState.set('currentProfileIndex', this.currentProfileIndex);
  }
  
  shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
  
  renderProfileCards() {
    const cardStack = document.getElementById('card-stack');
    const emptyStack = document.getElementById('empty-stack');
    
    if (!cardStack) return;
    
    // Clear existing cards
    cardStack.innerHTML = '';
    
    if (this.currentProfileIndex >= this.filteredProfiles.length) {
      this.showEmptyStack();
      return;
    }
    
    // Hide empty stack message
    if (emptyStack) {
      emptyStack.style.display = 'none';
    }
    cardStack.style.display = 'flex';
    
    // Show next 3 cards in stack
    for (let i = 0; i < 3 && (this.currentProfileIndex + i) < this.filteredProfiles.length; i++) {
      const profile = this.filteredProfiles[this.currentProfileIndex + i];
      const card = this.createProfileCard(profile, i);
      cardStack.appendChild(card);
    }
  }
  
  createProfileCard(profile, stackIndex) {
    const card = document.createElement('div');
    card.className = 'profile-card';
    card.style.zIndex = 10 - stackIndex;
    card.style.transform = `scale(${1 - stackIndex * 0.05}) translateY(${stackIndex * 10}px)`;
    card.dataset.profileId = profile.id;
    
    const imageUrl = profile.picture || profile.profilePicture || 'assets/placeholder-avatar.svg';
    
    // Create card content
    card.innerHTML = `
      <div class="card-image" style="background-image: url('${imageUrl}')">
        <div class="card-overlay">
          <div class="card-name-age">${profile.name}, ${profile.age}歳</div>
          <div class="card-job-school">${profile.jobSchool || profile.job_school}</div>
        </div>
      </div>
      <div class="card-details">
        <div class="bio-section">
          <h4>自己紹介</h4>
          <p class="bio-text">${profile.bio}</p>
        </div>
        <div class="profile-tags-section">
          <h4>基本情報</h4>
          <div class="profile-tags" id="profile-tags-${profile.id}">
            <!-- Tags will be populated by UI component -->
          </div>
        </div>
        <div class="interests-section">
          <h4>趣味</h4>
          <div class="interests-tags" id="interests-tags-${profile.id}">
            <!-- Interest tags will be populated by UI component -->
          </div>
        </div>
        <div class="location-section">
          <h4>現在地</h4>
          <div class="location-info">
            <span class="location-icon"></span>
            <span class="location-text">${profile.location}</span>
          </div>
        </div>
        <div class="card-action-buttons">
          <button class="action-btn pass-btn card-pass-btn" data-profile-id="${profile.id}">
            <span>✕</span>
          </button>
          <button class="action-btn like-btn card-like-btn" data-profile-id="${profile.id}">
            <span>♡</span>
          </button>
        </div>
      </div>
    `;
    
    // Populate profile tags using UI component
    setTimeout(() => {
      const tagsContainer = document.getElementById(`profile-tags-${profile.id}`);
      if (tagsContainer) {
        // Clear existing content first
        tagsContainer.innerHTML = '';
        const tags = this.ui.createProfileTags(profile);
        while (tags.firstChild) {
          tagsContainer.appendChild(tags.firstChild);
        }
      }
      
      const interestsContainer = document.getElementById(`interests-tags-${profile.id}`);
      if (interestsContainer && profile.interests) {
        // Clear existing content first
        interestsContainer.innerHTML = '';
        const interestTags = this.ui.createInterestTags(profile.interests);
        while (interestTags.firstChild) {
          interestsContainer.appendChild(interestTags.firstChild);
        }
      }
    }, 0);
    
    // Add event listeners for card action buttons (only for top card)
    if (stackIndex === 0) {
      const cardPassBtn = card.querySelector('.card-pass-btn');
      const cardLikeBtn = card.querySelector('.card-like-btn');
      
      if (cardPassBtn) {
        cardPassBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.handleSwipe(false);
        });
      }
      
      if (cardLikeBtn) {
        cardLikeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.handleSwipe(true);
        });
      }
    }
    
    return card;
  }
  
  setupSwipeInterface() {
    this.setupCardSwipe();
    this.setupActionButtons();
    this.setupKeyboardControls();
  }
  
  setupCardSwipe() {
    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let currentY = 0;
    let isDragging = false;
    let isHorizontalSwipe = false;
    let gestureDetected = false;
    let activeCard = null;
    
    const cardStack = document.getElementById('card-stack');
    if (!cardStack) return;
    
    const GESTURE_THRESHOLD = 10;
    
    // Define handler functions first
    const handleStart = (e) => {
      const topCard = cardStack.querySelector('.profile-card');
      if (!topCard) return;
      
      activeCard = topCard;
      isDragging = true;
      isHorizontalSwipe = false;
      gestureDetected = false;
      
      const clientX = e.clientX || e.touches[0].clientX;
      const clientY = e.clientY || e.touches[0].clientY;
      
      startX = clientX;
      startY = clientY;
      currentX = clientX;
      currentY = clientY;
    };
    
    const handleMove = (e) => {
      if (!isDragging || !activeCard) return;
      
      const clientX = e.clientX || e.touches[0].clientX;
      const clientY = e.clientY || e.touches[0].clientY;
      
      currentX = clientX;
      currentY = clientY;
      
      const deltaX = currentX - startX;
      const deltaY = currentY - startY;
      
      // Detect gesture direction
      if (!gestureDetected && (Math.abs(deltaX) > GESTURE_THRESHOLD || Math.abs(deltaY) > GESTURE_THRESHOLD)) {
        gestureDetected = true;
        isHorizontalSwipe = Math.abs(deltaX) > Math.abs(deltaY);
        
        if (isHorizontalSwipe) {
          activeCard.classList.add('dragging');
          e.preventDefault();
        } else {
          isDragging = false;
          return;
        }
      }
      
      // Handle horizontal swipes
      if (isHorizontalSwipe && gestureDetected) {
        const rotation = deltaX * 0.1;
        activeCard.style.transform = `translateX(${deltaX}px) translateY(${deltaY}px) rotate(${rotation}deg)`;
        
        const opacity = Math.max(0, 1 - Math.abs(deltaX) / 200);
        activeCard.style.opacity = opacity;
        
        e.preventDefault();
      }
    };
    
    const handleEnd = (e) => {
      if (!isDragging || !activeCard) return;
      
      const deltaX = currentX - startX;
      const threshold = 100;
      
      activeCard.classList.remove('dragging');
      
      if (isHorizontalSwipe && Math.abs(deltaX) > threshold) {
        const isLike = deltaX > 0;
        this.handleSwipe(isLike);
      } else if (isHorizontalSwipe) {
        // Snap back
        activeCard.style.transform = '';
        activeCard.style.opacity = '';
      }
      
      isDragging = false;
      isHorizontalSwipe = false;
      gestureDetected = false;
      activeCard = null;
    };
    
    // Add event listeners after handler functions are defined
    // Mouse events
    cardStack.addEventListener('mousedown', handleStart);
    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleEnd);
    
    // Touch events
    cardStack.addEventListener('touchstart', handleStart, { passive: true });
    document.addEventListener('touchmove', handleMove, { passive: false });
    document.addEventListener('touchend', handleEnd);
  }
  
  setupActionButtons() {
    const passBtn = document.getElementById('pass-btn');
    const likeBtn = document.getElementById('like-btn');
    
    if (passBtn) {
      passBtn.addEventListener('click', () => this.handleSwipe(false));
    }
    
    if (likeBtn) {
      likeBtn.addEventListener('click', () => this.handleSwipe(true));
    }
  }
  
  setupKeyboardControls() {
    document.addEventListener('keydown', (e) => {
      const discoverSection = document.getElementById('discover-section');
      if (discoverSection && discoverSection.classList.contains('active')) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.handleSwipe(false);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.handleSwipe(true);
        }
      }
    });
  }
  
  handleSwipe(isLike) {
    if (this.currentProfileIndex >= this.filteredProfiles.length) return;
    
    const currentProfile = this.filteredProfiles[this.currentProfileIndex];
    const topCard = document.querySelector('.profile-card');
    
    console.log(`Swiping ${isLike ? 'right' : 'left'} on profile:`, currentProfile.name, 'ID:', currentProfile.id);
    
    // Mark profile as swiped to prevent it from appearing again
    appState.addSwipedProfile(currentProfile.id);
    
    if (topCard) {
      // Animate card exit
      const direction = isLike ? 1 : -1;
      topCard.style.transform = `translateX(${direction * 400}px) rotate(${direction * 30}deg)`;
      topCard.style.opacity = '0';
      
      setTimeout(() => {
        topCard.remove();
      }, 300);
    }
    
    if (isLike) {
      // Determine match chance based on profile quality
      const matchChance = currentProfile.badProfile
        ? APP_CONFIG.MATCH_CHANCE.bad
        : APP_CONFIG.MATCH_CHANCE.good;

      // Check for match
      const isMatch = Math.random() < matchChance;
      if (isMatch) {
        this.handleMatch(currentProfile);
      }
    }
    
    this.currentProfileIndex++;
    appState.set('currentProfileIndex', this.currentProfileIndex);
    
    console.log('Updated state:', {
      currentIndex: this.currentProfileIndex,
      remainingCards: this.filteredProfiles.length - this.currentProfileIndex,
      swipedProfiles: appState.getSwipedProfiles()
    });
    
    // Load next card after animation
    setTimeout(() => {
      if (this.currentProfileIndex >= this.filteredProfiles.length) {
        console.log('No more cards, showing empty stack');
        this.showEmptyStack();
      } else {
        this.renderProfileCards();
      }
    }, 300);
  }
  
  handleMatch(profile) {
    // Add match to state
    appState.addMatch(profile);
    
    // Show match modal
    this.showMatchModal(profile);
  }
  
  showMatchModal(profile) {
    const modal = document.getElementById('match-modal');
    const userPhoto = document.getElementById('user-match-photo');
    const profilePhoto = document.getElementById('profile-match-photo');
    
    if (!modal || !userPhoto || !profilePhoto) return;
    
    const userProfile = appState.getUserProfile();
    
    // Set photos
    userPhoto.style.backgroundImage = userProfile.profilePicture ?
      `url(${userProfile.profilePicture})` :
      `url(assets/placeholder-avatar.svg)`;
    profilePhoto.style.backgroundImage = `url(${profile.picture || profile.profilePicture || 'assets/placeholder-avatar.svg'})`;
    
    modal.classList.add('show');
    
    // Setup modal buttons
    const continueBtn = document.getElementById('continue-matching');
    const startChatBtn = document.getElementById('start-chat');
    
    if (continueBtn) {
      continueBtn.onclick = () => {
        modal.classList.remove('show');
      };
    }
    
    if (startChatBtn) {
      startChatBtn.onclick = () => {
        modal.classList.remove('show');
        // Switch to chat and open conversation
        appState.set('currentSection', 'chat');
        appState.set('currentChatMatch', profile);
      };
    }
  }
  
  showEmptyStack() {
    const cardStack = document.getElementById('card-stack');
    const emptyStack = document.getElementById('empty-stack');
    
    if (cardStack) {
      cardStack.style.display = 'none';
    }
    
    if (emptyStack) {
      emptyStack.style.display = 'block';
    }
  }
  
  // Method to reset swiped profiles (for testing or when user wants to see profiles again)
  resetSwipedProfiles() {
    appState.set('swipedProfiles', []);
    appState.saveSwipedProfiles();
    this.isInitialized = false;
    this.initialize();
  }
  
  // Method to refresh filtering when preferences change
  refreshFiltering() {
    console.log('Refreshing profile filtering due to preference change');
    
    // Clear current state
    this.filteredProfiles = [];
    this.currentProfileIndex = 0;
    
    // Clear app state to force re-filtering
    appState.set('filteredProfiles', []);
    appState.set('currentProfileIndex', 0);
    
    // Re-filter and render
    this.filterProfiles();
    this.renderProfileCards();
  }
}