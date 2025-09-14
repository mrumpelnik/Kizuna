// Kizuna App - Reusable UI Components
// Data-driven UI components that work with the schema

import { PROFILE_FIELDS, getOptionLabel, getOptionIcon } from '../data/constants.js';

export class UIComponents {
  constructor() {
    this.components = new Map();
  }
  
  // Create form field based on schema
  createFormField(fieldName, value = null, options = {}) {
    const field = PROFILE_FIELDS[fieldName];
    if (!field) {
      console.error(`Field ${fieldName} not found in schema`);
      return null;
    }
    
    console.log(`Creating form field: ${fieldName}, type: ${field.type}`);
    
    const container = document.createElement('div');
    container.className = 'form-group';
    
    // Create label
    const label = document.createElement('label');
    label.setAttribute('for', fieldName);
    label.textContent = field.label + (field.required ? ' *' : '');
    container.appendChild(label);
    
    // Create input based on field type
    let input;
    switch (field.type) {
      case 'text':
        input = this.createTextInput(fieldName, field, value);
        break;
      case 'number':
        input = this.createNumberInput(fieldName, field, value);
        break;
      case 'textarea':
        input = this.createTextarea(fieldName, field, value);
        break;
      case 'single-select':
        input = this.createRadioGroup(fieldName, field, value);
        break;
      case 'multi-select':
        input = this.createCheckboxGroup(fieldName, field, value);
        break;
      case 'file':
        input = this.createFileInput(fieldName, field);
        break;
      default:
        console.error(`Unknown field type: ${field.type}`);
        return null;
    }
    
    container.appendChild(input);
    
    // Add character count for text fields
    if ((field.type === 'text' || field.type === 'textarea') && field.maxLength) {
      const charCount = document.createElement('span');
      charCount.className = 'char-count';
      charCount.textContent = `0/${field.maxLength}`;
      container.appendChild(charCount);
    }
    
    // Add description if available
    if (field.description) {
      const description = document.createElement('p');
      description.className = 'field-description';
      description.textContent = field.description;
      container.appendChild(description);
    }
    
    return container;
  }
  
  createTextInput(fieldName, field, value) {
    const input = document.createElement('input');
    input.type = 'text';
    input.id = fieldName;
    input.name = fieldName;
    input.value = value || '';
    
    if (field.maxLength) input.maxLength = field.maxLength;
    if (field.placeholder) input.placeholder = field.placeholder;
    if (field.required) input.required = true;
    
    return input;
  }
  
  createNumberInput(fieldName, field, value) {
    const input = document.createElement('input');
    input.type = 'number';
    input.id = fieldName;
    input.name = fieldName;
    input.value = value || '';
    
    if (field.min !== undefined) input.min = field.min;
    if (field.max !== undefined) input.max = field.max;
    if (field.required) input.required = true;
    
    return input;
  }
  
  createTextarea(fieldName, field, value) {
    const textarea = document.createElement('textarea');
    textarea.id = fieldName;
    textarea.name = fieldName;
    textarea.value = value || '';
    
    if (field.maxLength) textarea.maxLength = field.maxLength;
    if (field.placeholder) textarea.placeholder = field.placeholder;
    if (field.required) textarea.required = true;
    
    return textarea;
  }
  
  createRadioGroup(fieldName, field, value) {
    const container = document.createElement('div');
    container.className = 'radio-group';
    container.id = `${fieldName}-group`;
    
    field.options.forEach(option => {
      const item = document.createElement('div');
      item.className = 'radio-item';
      
      const input = document.createElement('input');
      input.type = 'radio';
      input.id = `${fieldName}-${option.id}`;
      input.name = fieldName;
      input.value = option.id;
      input.checked = value === option.id;
      
      const label = document.createElement('label');
      label.setAttribute('for', `${fieldName}-${option.id}`);
      label.textContent = option.label;
      
      item.appendChild(input);
      item.appendChild(label);
      
      // Add click handler for the entire item
      item.addEventListener('click', () => {
        // Uncheck all other radio buttons in this group
        container.querySelectorAll('input[type="radio"]').forEach(radio => {
          radio.checked = false;
          radio.closest('.radio-item').classList.remove('selected');
        });
        
        // Check this radio button
        input.checked = true;
        item.classList.add('selected');
        
        // Trigger change event
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      
      if (input.checked) {
        item.classList.add('selected');
      }
      
      container.appendChild(item);
    });
    
    return container;
  }
  
  createCheckboxGroup(fieldName, field, value) {
    const container = document.createElement('div');
    container.className = 'checkbox-group';
    container.id = `${fieldName}-grid`;
    
    // For interests, use grid layout
    if (fieldName === 'interests') {
      container.className = 'interests-grid';
    }
    
    const selectedValues = Array.isArray(value) ? value : [];
    
    field.options.forEach(option => {
      const item = document.createElement('div');
      item.className = fieldName === 'interests' ? 'interest-item' : 'checkbox-item';
      
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.id = `${fieldName}-${option.id}`;
      input.name = fieldName;
      input.value = option.id;
      input.checked = selectedValues.includes(option.id);
      input.style.display = 'none'; // Hide actual checkbox
      
      const span = document.createElement('span');
      span.textContent = option.icon ? `${option.icon} ${option.label}` : option.label;
      
      item.appendChild(input);
      item.appendChild(span);
      
      // Add click handler
      item.addEventListener('click', (e) => {
        e.preventDefault();
        
        const selectedInputs = container.querySelectorAll('input[type="checkbox"]:checked');
        
        // Check if we can select more items
        if (!input.checked && field.max && selectedInputs.length >= field.max) {
          return; // Don't allow more selections
        }
        
        // Toggle selection
        input.checked = !input.checked;
        item.classList.toggle('selected', input.checked);
        
        // Trigger change event
        input.dispatchEvent(new Event('change', { bubbles: true }));
        
        // Update count for interests
        if (fieldName === 'interests') {
          this.updateInterestCount(container);
        }
      });
      
      if (input.checked) {
        item.classList.add('selected');
      }
      
      container.appendChild(item);
    });
    
    // Add selection count for interests
    if (fieldName === 'interests') {
      const countContainer = document.createElement('p');
      countContainer.className = 'selection-count';
      countContainer.innerHTML = `選択済み: <span id="selected-count">0</span>/${field.max}`;
      
      // Update initial count
      setTimeout(() => this.updateInterestCount(container), 0);
      
      const wrapper = document.createElement('div');
      wrapper.appendChild(container);
      wrapper.appendChild(countContainer);
      return wrapper;
    }
    
    return container;
  }
  
  updateInterestCount(container) {
    const selectedCount = container.querySelectorAll('input[type="checkbox"]:checked').length;
    const countSpan = document.getElementById('selected-count');
    if (countSpan) {
      countSpan.textContent = selectedCount;
    }
  }
  
  createFileInput(fieldName, field) {
    const container = document.createElement('div');
    
    const input = document.createElement('input');
    input.type = 'file';
    input.id = fieldName;
    input.name = fieldName;
    
    if (field.accept) input.accept = field.accept;
    
    container.appendChild(input);
    
    // Add preview container
    const preview = document.createElement('div');
    preview.className = 'image-preview';
    preview.id = 'image-preview';
    container.appendChild(preview);
    
    return container;
  }
  
  // Create profile display components
  createProfileTags(profile) {
    const container = document.createElement('div');
    container.className = 'profile-tags';
    
    // Height
    if (profile.height) {
      const tag = this.createProfileTag('📏', `${profile.height}cm`);
      container.appendChild(tag);
    }
    
    // Searching for
    if (profile.searchingFor || profile.searching_for) {
      const searchingFor = profile.searchingFor || profile.searching_for;
      const label = getOptionLabel('searchingFor', searchingFor);
      const tag = this.createProfileTag('🎯', label);
      container.appendChild(tag);
    }
    
    // Drinking
    if (profile.drinking) {
      const label = getOptionLabel('drinking', profile.drinking);
      const tag = this.createProfileTag('🍺', label);
      container.appendChild(tag);
    }
    
    // Smoking
    if (profile.smoking) {
      const label = getOptionLabel('smoking', profile.smoking);
      const tag = this.createProfileTag('🚬', label);
      container.appendChild(tag);
    }
    
    // Want kids
    if (profile.wantKids || profile.want_kids) {
      const wantKids = profile.wantKids || profile.want_kids;
      const label = getOptionLabel('wantKids', wantKids);
      const tag = this.createProfileTag('👶', label);
      container.appendChild(tag);
    }
    
    return container;
  }
  
  createProfileTag(icon, text) {
    const tag = document.createElement('span');
    tag.className = 'profile-tag';
    tag.textContent = `${icon} ${text}`;
    return tag;
  }
  
  createInterestTags(interests) {
    const container = document.createElement('div');
    container.className = 'interests-tags';
    
    interests.forEach(interestId => {
      const label = getOptionLabel('interests', interestId);
      const icon = getOptionIcon('interests', interestId);
      
      const tag = document.createElement('span');
      tag.className = 'interest-tag';
      tag.textContent = icon ? `${icon} ${label}` : label;
      container.appendChild(tag);
    });
    
    return container;
  }
  
  // Utility method to get form data
  getFormData(container) {
    const data = {};
    const inputs = container.querySelectorAll('input, textarea, select');
    
    inputs.forEach(input => {
      const fieldName = input.name;
      if (!fieldName) return;
      
      const field = PROFILE_FIELDS[fieldName];
      if (!field) return;
      
      if (field.type === 'multi-select') {
        if (input.type === 'checkbox') {
          if (!data[fieldName]) data[fieldName] = [];
          if (input.checked) {
            data[fieldName].push(input.value);
          }
        }
      } else if (field.type === 'single-select') {
        if (input.type === 'radio' && input.checked) {
          data[fieldName] = input.value;
        }
      } else {
        data[fieldName] = input.value;
      }
    });
    
    return data;
  }
}