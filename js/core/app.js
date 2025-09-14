// Kizuna App - Main Application Controller
// Coordinates all modules and manages app lifecycle

import { appState } from './state.js';
import { OnboardingModule } from '../modules/onboarding.js';
import { ProfileModule } from '../modules/profile.js';
import { MatchingModule } from '../modules/matching.js';
import { ChatModule } from '../modules/chat.js';
import { UIComponents } from '../ui/components.js';

class KizunaApp {
  constructor() {
    this.modules = {};
    this.initialized = false;
  }
  
  async initialize() {
    if (this.initialized) return;
    
    try {
      // Check for browser compatibility
      this.checkCompatibility();
      
      // Initialize modules
      this.modules.onboarding = new OnboardingModule();
      this.modules.profile = new ProfileModule();
      this.modules.matching = new MatchingModule();
      this.modules.chat = new ChatModule();
      this.modules.ui = new UIComponents();
      
      // Load saved data
      await this.loadSavedData();
      
      // Load profiles data
      await this.loadProfilesData();
      
      // Setup navigation
      this.setupNavigation();
      
      // Determine initial view
      this.determineInitialView();
      
      this.initialized = true;
      console.log('Kizuna App initialized successfully');
      
    } catch (error) {
      console.error('Error initializing app:', error);
      this.showError('アプリケーションの初期化中にエラーが発生しました。');
    }
  }
  
  checkCompatibility() {
    // Check for sessionStorage
    if (!this.isSessionStorageAvailable()) {
      throw new Error('SessionStorage is not available');
    }
    
    // Check for required APIs
    if (!window.FileReader) {
      console.warn('FileReader API not available - image upload may not work');
    }
  }
  
  isSessionStorageAvailable() {
    try {
      const test = '__test__';
      sessionStorage.setItem(test, test);
      sessionStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }
  
  async loadSavedData() {
    // Load user profile
    const userProfile = appState.loadUserProfile();
    
    // Load matches and conversations if user exists
    if (userProfile) {
      appState.loadMatches();
      appState.loadConversations();
      appState.loadSwipedProfiles();
    }
  }
  
  async loadProfilesData() {
    try {
      appState.set('isLoading', true);
      
      const response = await fetch('profiles.json');
      if (!response.ok) {
        throw new Error('Failed to load profiles');
      }
      
      const profilesData = await response.json();
      appState.setProfilesData(profilesData);
      
      console.log('Profiles loaded:', profilesData.length);
      
    } catch (error) {
      console.error('Error loading profiles:', error);
      appState.set('error', 'プロフィールデータの読み込み中にエラーが発生しました。');
    } finally {
      appState.set('isLoading', false);
    }
  }
  
  setupNavigation() {
    console.log('🔧 Setting up navigation');
    // Tab navigation
    const tabs = ['profile', 'discover', 'chat'];
    tabs.forEach(tab => {
      const tabElement = document.getElementById(`${tab}-tab`);
      console.log(`Tab ${tab}:`, tabElement);
      if (tabElement) {
        tabElement.addEventListener('click', () => {
          console.log(`🔄 Switching to ${tab} section`);
          this.switchSection(tab);
        });
      }
    });
    
    // Listen for section changes
    appState.subscribe('currentSection', (section) => {
      this.updateActiveSection(section);
    });
  }
  
  switchSection(section) {
    console.log(`🔄 switchSection called with: ${section}`);
    
    // Blur active inputs before navigation to prevent mobile zoom
    this.blurActiveInputs();
    
    appState.set('currentSection', section);
    
    // Initialize section-specific functionality
    switch (section) {
      case 'profile':
        // Create the matching preferences dropdown
        this.createMatchingPreferencesDropdown();
        
        // Render the rest of the profile
        if (this.modules.profile && this.modules.profile.render) {
          this.modules.profile.render();
        }
        break;
      case 'discover':
        console.log('🔍 Calling matching.initialize()');
        // Only initialize if not already done, otherwise just render
        this.modules.matching.initialize();
        break;
      case 'chat':
        this.modules.chat.renderMatches();
        // Setup welcome message removal
        this.setupWelcomeMessageRemoval();
        break;
    }
  }
  
  updateActiveSection(section) {
    // Update tab buttons
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.classList.remove('active');
    });
    const activeTab = document.getElementById(`${section}-tab`);
    if (activeTab) {
      activeTab.classList.add('active');
    }
    
    // Update sections
    document.querySelectorAll('.app-section').forEach(sec => {
      sec.classList.remove('active');
    });
    const activeSection = document.getElementById(`${section}-section`);
    if (activeSection) {
      activeSection.classList.add('active');
    }
  }
  
  determineInitialView() {
    const userProfile = appState.getUserProfile();
    
    if (userProfile) {
      // User exists, show main app
      this.showMainApp();
    } else {
      // No user, show onboarding
      this.showOnboarding();
    }
  }
  
  showOnboarding() {
    console.log('showOnboarding called');
    document.getElementById('onboarding-container').style.display = 'block';
    document.getElementById('main-app-container').style.display = 'none';
    
    // Initialize onboarding
    console.log('Initializing onboarding module');
    this.modules.onboarding.initialize();
  }
  
  showMainApp() {
    console.log('🚀 Showing main app');
    document.getElementById('onboarding-container').style.display = 'none';
    document.getElementById('main-app-container').style.display = 'block';
    
    // Initialize main app modules
    console.log('🔧 Initializing main app modules');
    this.modules.matching.initialize();
    this.modules.profile.render();
    
    // Set initial section
    const currentSection = appState.get('currentSection');
    console.log('📍 Initial section:', currentSection);
    this.switchSection(currentSection);
  }
  
  // Called when onboarding is completed
  onOnboardingComplete() {
    this.showMainApp();
  }
  
  showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `<h2>エラー</h2><p>${message}</p>`;
    document.body.appendChild(errorDiv);
  }
  
  // Setup welcome message removal
  setupWelcomeMessageRemoval() {
    const sendBtn = document.getElementById('send-btn');
    const chatInput = document.getElementById('chat-input');
    
    if (sendBtn && chatInput) {
      const removeWelcomeMessage = () => {
        const messagesContainer = document.getElementById('chat-messages');
        const welcomeMessage = messagesContainer?.querySelector('.welcome-message');
        if (welcomeMessage) {
          welcomeMessage.remove();
        }
      };
      
      // Remove existing listeners to avoid duplicates
      sendBtn.replaceWith(sendBtn.cloneNode(true));
      const newSendBtn = document.getElementById('send-btn');
      
      // Remove welcome message when sending a message
      newSendBtn.addEventListener('click', removeWelcomeMessage);
      
      chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          removeWelcomeMessage();
        }
      });
    }
  }

  // Direct dropdown creation as workaround
  createMatchingPreferencesDropdown() {
    const matchingPrefsElement = document.getElementById('profile-matching-preferences');
    if (!matchingPrefsElement) {
      return;
    }
    
    const userProfile = appState.getUserProfile();
    if (!userProfile) {
      return;
    }
    
    // Create dropdown with proper styling
    const select = document.createElement('select');
    select.className = 'matching-preferences-select';
    select.style.cssText = `
      background: #f8f9fa !important;
      border: 1px solid #e9ecef !important;
      border-radius: 6px !important;
      padding: 8px 12px !important;
      font-size: 14px !important;
      font-weight: 500 !important;
      color: #333 !important;
      cursor: pointer !important;
      outline: none !important;
      transition: all 0.2s ease !important;
      width: 100% !important;
      max-width: 120px !important;
    `;
    
    const options = [
      { id: 'male', label: '男性' },
      { id: 'female', label: '女性' },
      { id: 'both', label: '両方' }
    ];
    
    options.forEach(option => {
      const optionElement = document.createElement('option');
      optionElement.value = option.id;
      optionElement.textContent = option.label;
      optionElement.selected = option.id === userProfile.matchingPreferences;
      select.appendChild(optionElement);
    });
    
    // Add hover effects
    select.addEventListener('mouseenter', () => {
      select.style.borderColor = '#ff6b7a';
      select.style.backgroundColor = '#ffffff';
    });
    
    select.addEventListener('mouseleave', () => {
      select.style.borderColor = '#e9ecef';
      select.style.backgroundColor = '#f8f9fa';
    });
    
    // Add change event listener
    select.addEventListener('change', (e) => {
      this.updateMatchingPreferences(e.target.value);
    });
    
    // Replace content
    matchingPrefsElement.innerHTML = '';
    matchingPrefsElement.appendChild(select);
  }
  
  updateMatchingPreferences(newValue) {
    const userProfile = appState.getUserProfile();
    if (!userProfile) return;
    
    userProfile.matchingPreferences = newValue;
    appState.setUserProfile(userProfile);
    
    // Show toast notification
    const toast = document.getElementById('toast-notification');
    const toastMessage = document.getElementById('toast-message');
    if (toast && toastMessage) {
      toastMessage.textContent = '検索設定を更新しました';
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 3000);
    }
    
    // Refresh discover section to show new filtered profiles
    const matchingModule = this.getModule('matching');
    if (matchingModule && matchingModule.refreshFiltering) {
      matchingModule.refreshFiltering();
    }
  }

  // Public API for modules
  getModule(name) {
    return this.modules[name];
  }
  
  // Mobile utility method
  blurActiveInputs() {
    // Remove focus from any currently focused input to prevent zoom
    const activeElement = document.activeElement;
    if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
      activeElement.blur();
    }
  }
}

// Create and export app instance
export const app = new KizunaApp();

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  app.initialize();
});

// Expose app globally for module callbacks
window.app = app;