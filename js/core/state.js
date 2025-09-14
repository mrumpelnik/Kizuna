// Kizuna App - Centralized State Management
// Manages application state and provides reactive updates

import { ProfileModel, MatchModel } from '../data/schema.js';

class AppState {
  constructor() {
    this.state = {
      // User data
      userProfile: null,
      
      // App data
      profilesData: [],
      filteredProfiles: [],
      currentProfileIndex: 0,
      
      // Matching data
      matches: [],
      conversations: {},
      currentChatMatch: null,
      swipedProfiles: [], // Track profiles that have been swiped
      
      // UI state
      currentSection: 'discover',
      onboardingStep: 1,
      isLoading: false,
      error: null
    };
    
    this.listeners = {};
  }
  
  // Subscribe to state changes
  subscribe(key, callback) {
    if (!this.listeners[key]) {
      this.listeners[key] = [];
    }
    this.listeners[key].push(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners[key] = this.listeners[key].filter(cb => cb !== callback);
    };
  }
  
  // Notify listeners of state changes
  notify(key, value) {
    if (this.listeners[key]) {
      this.listeners[key].forEach(callback => callback(value));
    }
  }
  
  // Get state value
  get(key) {
    return this.state[key];
  }
  
  // Set state value and notify listeners
  set(key, value) {
    const oldValue = this.state[key];
    this.state[key] = value;
    
    if (oldValue !== value) {
      this.notify(key, value);
    }
  }
  
  // Update multiple state values
  update(updates) {
    Object.keys(updates).forEach(key => {
      this.set(key, updates[key]);
    });
  }
  
  // User profile methods
  setUserProfile(profileData) {
    const profile = new ProfileModel(profileData);
    this.set('userProfile', profile);
    this.saveUserProfile();
  }
  
  getUserProfile() {
    return this.get('userProfile');
  }
  
  saveUserProfile() {
    const profile = this.get('userProfile');
    if (profile) {
      try {
        sessionStorage.setItem('userProfile', JSON.stringify(profile.toStorageFormat()));
      } catch (error) {
        console.error('Error saving user profile:', error);
        this.set('error', 'プロフィールの保存中にエラーが発生しました');
      }
    }
  }
  
  loadUserProfile() {
    try {
      const saved = sessionStorage.getItem('userProfile');
      if (saved) {
        const profileData = JSON.parse(saved);
        const profile = new ProfileModel(profileData);
        this.set('userProfile', profile);
        return profile;
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
    return null;
  }
  
  // Profiles data methods
  setProfilesData(profiles) {
    const profileModels = profiles.map(p => new ProfileModel(p));
    this.set('profilesData', profileModels);
  }
  
  // Matching methods
  addMatch(profile) {
    const matches = this.get('matches');
    const newMatch = new MatchModel({ profile });
    matches.push(newMatch);
    this.set('matches', matches);
    this.saveMatches();
  }
  
  getMatches() {
    return this.get('matches');
  }
  
  saveMatches() {
    try {
      const matches = this.get('matches');
      sessionStorage.setItem('matches', JSON.stringify(matches));
    } catch (error) {
      console.error('Error saving matches:', error);
    }
  }
  
  loadMatches() {
    try {
      const saved = sessionStorage.getItem('matches');
      if (saved) {
        const matchesData = JSON.parse(saved);
        const matches = matchesData.map(m => new MatchModel(m));
        this.set('matches', matches);
        return matches;
      }
    } catch (error) {
      console.error('Error loading matches:', error);
    }
    return [];
  }
  
  // Conversation methods
  addMessage(profileId, message) {
    const conversations = this.get('conversations');
    if (!conversations[profileId]) {
      conversations[profileId] = [];
    }
    conversations[profileId].push(message);
    this.set('conversations', conversations);
    this.saveConversations();
    
    // Update unread count for matches
    if (message.sender === 'match') {
      const matches = this.get('matches');
      const match = matches.find(m => m.profile.id == profileId);
      if (match) {
        match.unreadCount++;
        match.lastMessage = message;
        this.set('matches', matches);
        this.saveMatches();
      }
    }
  }
  
  getConversation(profileId) {
    const conversations = this.get('conversations');
    return conversations[profileId] || [];
  }
  
  markMessagesAsRead(profileId) {
    const matches = this.get('matches');
    const match = matches.find(m => m.profile.id == profileId);
    if (match) {
      match.unreadCount = 0;
      this.set('matches', matches);
      this.saveMatches();
    }
  }
  
  saveConversations() {
    try {
      const conversations = this.get('conversations');
      sessionStorage.setItem('conversations', JSON.stringify(conversations));
    } catch (error) {
      console.error('Error saving conversations:', error);
    }
  }
  
  loadConversations() {
    try {
      const saved = sessionStorage.getItem('conversations');
      if (saved) {
        const conversations = JSON.parse(saved);
        this.set('conversations', conversations);
        return conversations;
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
    }
    return {};
  }
  
  // Swiped profiles methods
  addSwipedProfile(profileId) {
    const swipedProfiles = this.get('swipedProfiles');
    if (!swipedProfiles.includes(profileId)) {
      swipedProfiles.push(profileId);
      this.set('swipedProfiles', swipedProfiles);
      this.saveSwipedProfiles();
    }
  }
  
  getSwipedProfiles() {
    return this.get('swipedProfiles');
  }
  
  saveSwipedProfiles() {
    try {
      const swipedProfiles = this.get('swipedProfiles');
      sessionStorage.setItem('swipedProfiles', JSON.stringify(swipedProfiles));
    } catch (error) {
      console.error('Error saving swiped profiles:', error);
    }
  }
  
  loadSwipedProfiles() {
    try {
      const saved = sessionStorage.getItem('swipedProfiles');
      if (saved) {
        const swipedProfiles = JSON.parse(saved);
        this.set('swipedProfiles', swipedProfiles);
        return swipedProfiles;
      }
    } catch (error) {
      console.error('Error loading swiped profiles:', error);
    }
    return [];
  }

  // Clear all data (for testing or reset)
  clearAllData() {
    try {
      sessionStorage.removeItem('userProfile');
      sessionStorage.removeItem('matches');
      sessionStorage.removeItem('conversations');
      sessionStorage.removeItem('swipedProfiles');
      
      this.state = {
        userProfile: null,
        profilesData: [],
        filteredProfiles: [],
        currentProfileIndex: 0,
        matches: [],
        conversations: {},
        currentChatMatch: null,
        swipedProfiles: [],
        currentSection: 'discover',
        onboardingStep: 1,
        isLoading: false,
        error: null
      };
      
      // Notify all listeners
      Object.keys(this.listeners).forEach(key => {
        this.notify(key, this.state[key]);
      });
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  }
}

// Create singleton instance
export const appState = new AppState();