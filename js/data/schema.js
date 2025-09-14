// Kizuna App - Data Schema and Models
// Defines the structure and validation for all data models

import { PROFILE_FIELDS } from './constants.js';

// Profile data model
export class ProfileModel {
  constructor(data = {}) {
    // Basic info
    this.name = data.name || '';
    this.age = data.age || null;
    this.jobSchool = data.jobSchool || data.job_school || '';
    this.height = data.height || null;
    this.location = data.location || '';
    
    // Personality
    this.bio = data.bio || '';
    this.interests = Array.isArray(data.interests) ? data.interests : [];
    
    // Lifestyle
    this.searchingFor = data.searchingFor || data.searching_for || '';
    this.drinking = data.drinking || '';
    this.smoking = data.smoking || '';
    this.wantKids = data.wantKids || data.want_kids || '';
    
    // Preferences
    this.matchingPreferences = data.matchingPreferences || '';
    
    // Optional
    this.profilePicture = data.profilePicture || data.picture || null;
    this.gender = data.gender || '';
        this.id = data.id || null;
    this.badProfile = data.badProfile || false;
    
    // Metadata
    this.createdAt = data.createdAt || new Date().toISOString();
  }
  
  // Convert to storage format
  toStorageFormat() {
    return {
      name: this.name,
      age: this.age,
      jobSchool: this.jobSchool,
      height: this.height,
      location: this.location,
      bio: this.bio,
      interests: this.interests,
      searchingFor: this.searchingFor,
      drinking: this.drinking,
      smoking: this.smoking,
      wantKids: this.wantKids,
      matchingPreferences: this.matchingPreferences,
      profilePicture: this.profilePicture,
      createdAt: this.createdAt
    };
  }
  
  // Convert to display format (for compatibility with existing profiles.json)
  toDisplayFormat() {
    return {
      id: this.id,
      name: this.name,
      age: this.age,
      gender: this.gender,
      picture: this.profilePicture,
      job_school: this.jobSchool,
      height: this.height,
      location: this.location,
      searching_for: this.searchingFor,
      drinking: this.drinking,
      smoking: this.smoking,
      want_kids: this.wantKids,
      bio: this.bio,
      interests: this.interests
    };
  }
  
  // Validate profile data
  validate() {
    const errors = {};
    
    Object.keys(PROFILE_FIELDS).forEach(fieldName => {
      const field = PROFILE_FIELDS[fieldName];
      const value = this[fieldName];
      
      // Check required fields
      if (field.required && (!value || (Array.isArray(value) && value.length === 0))) {
        errors[fieldName] = `${field.label}は必須です`;
        return;
      }
      
      // Skip validation if field is not required and empty
      if (!field.required && (!value || value === '')) {
        return;
      }
      
      // Type-specific validation
      switch (field.type) {
        case 'text':
        case 'textarea':
          if (typeof value !== 'string') {
            errors[fieldName] = `${field.label}は文字列である必要があります`;
          } else if (field.maxLength && value.length > field.maxLength) {
            errors[fieldName] = `${field.label}は${field.maxLength}文字以内で入力してください`;
          }
          break;
          
        case 'number':
          const numValue = Number(value);
          if (isNaN(numValue)) {
            errors[fieldName] = `${field.label}は数値である必要があります`;
          } else {
            if (field.min && numValue < field.min) {
              errors[fieldName] = `${field.label}は${field.min}以上である必要があります`;
            }
            if (field.max && numValue > field.max) {
              errors[fieldName] = `${field.label}は${field.max}以下である必要があります`;
            }
          }
          break;
          
        case 'single-select':
          if (field.options && !field.options.find(opt => opt.id === value)) {
            errors[fieldName] = `${field.label}の値が無効です`;
          }
          break;
          
        case 'multi-select':
          if (!Array.isArray(value)) {
            errors[fieldName] = `${field.label}は配列である必要があります`;
          } else {
            if (field.max && value.length > field.max) {
              errors[fieldName] = `${field.label}は最大${field.max}個まで選択できます`;
            }
            // Check if all values are valid options
            if (field.options) {
              const validIds = field.options.map(opt => opt.id);
              const invalidValues = value.filter(v => !validIds.includes(v));
              if (invalidValues.length > 0) {
                errors[fieldName] = `${field.label}に無効な値が含まれています`;
              }
            }
          }
          break;
      }
    });
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
}

// Match data model
export class MatchModel {
  constructor(data = {}) {
    this.profile = data.profile || null;
    this.matchedAt = data.matchedAt || new Date().toISOString();
    this.unreadCount = data.unreadCount || 0;
    this.lastMessage = data.lastMessage || null;
  }
}

// Message data model
export class MessageModel {
  constructor(data = {}) {
    this.id = data.id || Date.now().toString();
    this.text = data.text || '';
    this.sender = data.sender || 'user'; // 'user' or 'match'
    this.timestamp = data.timestamp || new Date().toISOString();
    this.read = data.read || false;
  }
}