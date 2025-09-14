// Kizuna App - Profile Module
// Handles user profile display using schema-based rendering

import { appState } from '../core/state.js';
import { getOptionLabel, PROFILE_FIELDS } from '../data/constants.js';
import { UIComponents } from '../ui/components.js';

export class ProfileModule {
  constructor() {
    console.log('🏗️ ProfileModule constructor called');
    this.ui = new UIComponents();
    console.log('✅ ProfileModule initialized');
  }
  
  test() {
    console.log('🧪 Test method called');
    alert('Test method works!');
    return 'test successful';
  }
  
  render() {
    console.log('🔵 ProfileModule.render() called');
    
    // Quick test - directly create dropdown
    const matchingPrefsElement = document.getElementById('profile-matching-preferences');
    if (matchingPrefsElement) {
      console.log('✅ Found matching preferences element');
      
      // Create a simple dropdown
      const select = document.createElement('select');
      select.style.cssText = 'background: #f8f9fa; border: 1px solid #e9ecef; border-radius: 6px; padding: 8px 12px; font-size: 14px;';
      
      const options = [
        { value: 'male', text: '男性' },
        { value: 'female', text: '女性' },
        { value: 'both', text: '両方' }
      ];
      
      options.forEach(opt => {
        const option = document.createElement('option');
        option.value = opt.value;
        option.textContent = opt.text;
        select.appendChild(option);
      });
      
      matchingPrefsElement.innerHTML = '';
      matchingPrefsElement.appendChild(select);
      
      console.log('✅ Dropdown created successfully');
    } else {
      console.log('❌ Matching preferences element not found');
    }
    
    try {
      const userProfile = appState.getUserProfile();
      
      if (!userProfile) {
        console.error('❌ No user profile found');
        return;
      }
      
      console.log('✅ User profile found:', userProfile.name);
      
      this.renderProfilePhoto(userProfile);
      this.renderBasicInfo(userProfile);
      this.renderDetailedInfo(userProfile);
      this.renderBio(userProfile);
      this.renderInterests(userProfile);
      
      console.log('✅ Profile render completed successfully');
    } catch (error) {
      console.error('❌ Error in ProfileModule.render():', error);
      console.error('Stack trace:', error.stack);
    }
  }
  
  renderProfilePhoto(profile) {
    const profilePhoto = document.getElementById('profile-photo');
    if (!profilePhoto) return;
    
    if (profile.profilePicture) {
      profilePhoto.style.backgroundImage = `url(${profile.profilePicture})`;
      profilePhoto.classList.remove('no-image');
    } else {
      profilePhoto.style.backgroundImage = '';
      profilePhoto.classList.add('no-image');
    }
  }
  
  renderBasicInfo(profile) {
    // Name
    const nameElement = document.getElementById('profile-name');
    if (nameElement) {
      nameElement.textContent = profile.name;
    }
    
    // Age and job
    const ageJobElement = document.getElementById('profile-age-job');
    if (ageJobElement) {
      ageJobElement.textContent = `${profile.age}歳 • ${profile.jobSchool}`;
    }
  }
  
  renderDetailedInfo(profile) {
    // Height
    const heightElement = document.getElementById('profile-height');
    if (heightElement && profile.height) {
      heightElement.textContent = `${profile.height}cm`;
    }
    
    
    
    // Searching for
    const searchingForElement = document.getElementById('profile-searching-for');
    if (searchingForElement && profile.searchingFor) {
      const label = getOptionLabel('searchingFor', profile.searchingFor);
      searchingForElement.textContent = label;
    }
    
    // Drinking
    const drinkingElement = document.getElementById('profile-drinking');
    if (drinkingElement && profile.drinking) {
      const label = getOptionLabel('drinking', profile.drinking);
      drinkingElement.textContent = label;
    }
    
    // Smoking
    const smokingElement = document.getElementById('profile-smoking');
    if (smokingElement && profile.smoking) {
      const label = getOptionLabel('smoking', profile.smoking);
      smokingElement.textContent = label;
    }
    
    // Want kids
    const wantKidsElement = document.getElementById('profile-want-kids');
    if (wantKidsElement && profile.wantKids) {
      const label = getOptionLabel('wantKids', profile.wantKids);
      wantKidsElement.textContent = label;
    }
    
    // Matching preferences - make it editable
    const matchingPrefsElement = document.getElementById('profile-matching-preferences');
    
    if (matchingPrefsElement) {
      if (profile.matchingPreferences) {
        console.log('🔧 Creating dropdown for matching preferences:', profile.matchingPreferences);
        this.renderEditableMatchingPreferences(matchingPrefsElement, profile);
      } else {
        console.log('⚠️ No matching preferences in profile');
        matchingPrefsElement.textContent = '未設定';
      }
    } else {
      console.log('❌ Element profile-matching-preferences not found in DOM');
    }
  }
  
  renderBio(profile) {
    const bioElement = document.getElementById('profile-bio');
    if (bioElement && profile.bio) {
      bioElement.textContent = profile.bio;
    }
  }
  
  renderInterests(profile) {
    const interestsContainer = document.getElementById('profile-interests');
    if (!interestsContainer || !profile.interests) return;
    
    // Clear existing interests
    interestsContainer.innerHTML = '';
    
    // Create interest tags using UI component
    const interestTags = this.ui.createInterestTags(profile.interests);
    
    // Move all child elements to the container
    while (interestTags.firstChild) {
      interestsContainer.appendChild(interestTags.firstChild);
    }
  }
  
  renderEditableMatchingPreferences(element, profile) {
    console.log('🎯 Creating select dropdown for matching preferences');
    
    const field = PROFILE_FIELDS.matchingPreferences;
    const currentValue = profile.matchingPreferences;
    
    // Create a select dropdown
    const select = document.createElement('select');
    select.className = 'matching-preferences-select';
    select.style.cssText = `
      background: #f8f9fa;
      border: 1px solid #e9ecef;
      border-radius: 6px;
      padding: 8px 12px;
      font-size: 14px;
      font-weight: 500;
      color: #333;
      cursor: pointer;
      outline: none;
      transition: all 0.2s ease;
    `;
    
    // Add options
    field.options.forEach(option => {
      const optionElement = document.createElement('option');
      optionElement.value = option.id;
      optionElement.textContent = option.label;
      optionElement.selected = option.id === currentValue;
      select.appendChild(optionElement);
    });
    
    // Add change event listener
    select.addEventListener('change', (e) => {
      this.updateMatchingPreferences(e.target.value);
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
    
    // Replace the text content with the select
    element.innerHTML = '';
    element.appendChild(select);
  }
  
  updateMatchingPreferences(newValue) {
    console.log('Updating matching preferences to:', newValue);
    const userProfile = appState.getUserProfile();
    if (!userProfile) {
      console.error('No user profile found');
      return;
    }
    
    const oldValue = userProfile.matchingPreferences;
    console.log('Old preference:', oldValue, 'New preference:', newValue);
    
    // Update the profile
    userProfile.matchingPreferences = newValue;
    appState.setUserProfile(userProfile);
    
    // Show a toast notification
    this.showToast('検索設定を更新しました');
    
    // Refresh the discover section to show new filtered profiles
    this.refreshDiscoverSection();
  }
  
  refreshDiscoverSection() {
    // Get the matching module and refresh filtering
    const app = window.app;
    if (app && app.getModule) {
      const matchingModule = app.getModule('matching');
      if (matchingModule && matchingModule.refreshFiltering) {
        matchingModule.refreshFiltering();
      }
    }
  }
  
  showToast(message) {
    const toast = document.getElementById('toast-notification');
    const toastMessage = document.getElementById('toast-message');
    
    if (toast && toastMessage) {
      toastMessage.textContent = message;
      toast.classList.add('show');
      
      setTimeout(() => {
        toast.classList.remove('show');
      }, 3000);
    }
  }
}