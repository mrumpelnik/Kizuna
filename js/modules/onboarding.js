// Kizuna App - Onboarding Module
// Handles the multi-step onboarding wizard with data-driven forms

import { appState } from '../core/state.js';
import { APP_CONFIG, PROFILE_FIELDS } from '../data/constants.js';
import { ProfileModel } from '../data/schema.js';
import { UIComponents } from '../ui/components.js';

export class OnboardingModule {
  constructor() {
    this.currentStep = 0;
    this.totalSteps = APP_CONFIG.ONBOARDING_STEPS.length;
    this.ui = new UIComponents();
    this.formData = {};
  }
  
  initialize() {
    console.log('Onboarding initialize called');
    this.setupProgressBar();
    this.setupNavigation();
    this.generateDynamicOptions();
    
    // Setup validation after form fields are generated
    setTimeout(() => {
      this.setupValidation();
      this.setupImageUpload();
      // Initial validation
      this.validateStep(0);
    }, 100);
    
    // Ensure we start at step 0 (splash screen)
    console.log('Going to step 0 (splash screen)');
    this.goToStep(0);
  }
  
  setupProgressBar() {
    const progressFill = document.getElementById('progress-fill');
    const currentStepSpan = document.getElementById('current-step');
    
    if (progressFill && currentStepSpan) {
      this.updateProgressBar();
    }
  }
  
  generateDynamicOptions() {
    // Generate ALL form fields for each step
    APP_CONFIG.ONBOARDING_STEPS.forEach(step => {
      const stepElement = document.getElementById(`step-${step.id}`);
      if (!stepElement) return;
      
      // Find insertion point (before wizard-buttons)
      const buttons = stepElement.querySelector('.wizard-buttons');
      const title = stepElement.querySelector('h2');
      
      step.fields.forEach(fieldName => {
        const field = PROFILE_FIELDS[fieldName];
        if (!field) return;
        
        // Check if field already exists
        const existingField = document.getElementById(fieldName);
        if (existingField) return; // Skip if already exists
        
        // Generate form field
        const fieldElement = this.ui.createFormField(fieldName, this.formData[fieldName]);
        if (fieldElement) {
          // Insert before buttons
          if (buttons) {
            stepElement.insertBefore(fieldElement, buttons);
          } else {
            stepElement.appendChild(fieldElement);
          }
        }
      });
    });
  }
  

  
  setupNavigation() {
    // Next/Back buttons
    for (let i = 0; i <= this.totalSteps - 1; i++) {
      const nextBtn = document.getElementById(`next-${i}`);
      const backBtn = document.getElementById(`back-${i}`);
      
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          if (this.validateStep(i)) {
            this.saveStepData(i);
            this.goToStep(i + 1);
          }
        });
      }
      
      if (backBtn) {
        backBtn.addEventListener('click', () => {
          this.goToStep(i - 1);
        });
      }
    }
    
    // Finish button
    const finishBtn = document.getElementById('finish');
    if (finishBtn) {
      finishBtn.addEventListener('click', () => {
        if (this.validateStep(this.totalSteps - 1)) {
          this.saveStepData(this.totalSteps - 1);
          this.finishOnboarding();
        }
      });
    }
  }
  
  setupValidation() {
    console.log('Setting up validation...');
    
    // Add real-time validation for all steps
    APP_CONFIG.ONBOARDING_STEPS.forEach(step => {
      step.fields.forEach(fieldName => {
        const field = PROFILE_FIELDS[fieldName];
        if (!field) return;
        
        // Add event listeners based on field type
        if (field.type === 'text' || field.type === 'textarea' || field.type === 'number') {
          const input = document.getElementById(fieldName);
          if (input) {
            console.log(`Adding validation listener to ${fieldName}`);
            input.addEventListener('input', () => {
              this.updateCharCount(input);
              this.validateStep(step.id);
            });
            
            // Apply mobile-friendly input handling
            this.makeMobileFriendlyInput(input);
          } else {
            console.warn(`Input field ${fieldName} not found`);
          }
        } else if (field.type === 'single-select' || field.type === 'multi-select') {
          // Add change listeners for radio buttons and checkboxes
          const containerId = field.type === 'multi-select' ? 
            `${fieldName}-grid` : `${fieldName}-group`;
          const container = document.getElementById(containerId);
          if (container) {
            console.log(`Adding validation listener to ${fieldName} container`);
            container.addEventListener('change', () => {
              console.log(`${fieldName} changed, validating step ${step.id}`);
              this.validateStep(step.id);
            });
          } else {
            console.warn(`Container for ${fieldName} not found`);
          }
        }
      });
    });
    
    // Age verification checkbox for splash screen
    const ageVerificationSplash = document.getElementById('age-verification-splash');
    if (ageVerificationSplash) {
      console.log('Age verification checkbox found, adding listener');
      ageVerificationSplash.addEventListener('change', () => {
        console.log('Age verification changed:', ageVerificationSplash.checked);
        this.validateStep(0);
      });
    } else {
      console.warn('Age verification checkbox not found');
    }
  }
  
  setupImageUpload() {
    const fileInput = document.getElementById('profilePicture');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        this.handleImageUpload(e);
      });
    } else {
      console.warn('Profile picture input not found');
    }
  }
  
  goToStep(step) {
    console.log(`goToStep called with step: ${step}`);
    if (step < 0 || step > this.totalSteps - 1) {
      console.log(`Step ${step} is out of range (0-${this.totalSteps - 1})`);
      return;
    }
    
    // Hide current step
    const currentStepElement = document.getElementById(`step-${this.currentStep}`);
    if (currentStepElement) {
      console.log(`Hiding step-${this.currentStep}`);
      currentStepElement.classList.remove('active');
    }
    
    // Show new step
    this.currentStep = step;
    const newStepElement = document.getElementById(`step-${this.currentStep}`);
    if (newStepElement) {
      console.log(`Showing step-${this.currentStep}`);
      newStepElement.classList.add('active');
    } else {
      console.error(`Element step-${this.currentStep} not found`);
    }
    
    // Handle progress bar visibility
    this.updateProgressVisibility();
    
    // Update progress bar and step indicator
    this.updateProgressBar();
    
    // Validate current step
    this.validateStep(this.currentStep);
  }
  
  updateProgressVisibility() {
    const wizardHeader = document.getElementById('wizard-header');
    
    if (this.currentStep === 0) {
      // Hide entire header on splash screen
      if (wizardHeader) wizardHeader.style.display = 'none';
    } else {
      // Show header on profile creation steps
      if (wizardHeader) wizardHeader.style.display = 'block';
    }
  }
  
  updateProgressBar() {
    if (this.currentStep === 0) {
      // No progress update needed for splash screen
      return;
    }
    
    // Calculate progress for steps 1-4 (profile creation steps)
    const profileSteps = this.totalSteps - 1; // Exclude splash screen
    const currentProfileStep = this.currentStep; // Step 1 = 1, Step 2 = 2, etc.
    const progress = (currentProfileStep / profileSteps) * 100;
    
    const progressFill = document.getElementById('progress-fill');
    if (progressFill) {
      progressFill.style.width = `${progress}%`;
    }
    
    // Update step indicator to show profile creation step numbers
    const currentStepSpan = document.getElementById('current-step');
    if (currentStepSpan) {
      currentStepSpan.textContent = currentProfileStep;
    }
  }
  
  validateStep(stepNumber) {
    console.log(`Validating step ${stepNumber}`);
    const step = APP_CONFIG.ONBOARDING_STEPS.find(s => s.id === stepNumber);
    if (!step) {
      console.log(`Step ${stepNumber} not found`);
      return false;
    }
    
    let isValid = true;
    const stepData = {};
    
    console.log(`Step ${stepNumber} fields:`, step.fields);
    
    // Collect and validate step data
    step.fields.forEach(fieldName => {
      const field = PROFILE_FIELDS[fieldName];
      if (!field) return;
      
      let value = this.getFieldValue(fieldName);
      stepData[fieldName] = value;
      
      console.log(`Field ${fieldName}: value="${value}", required=${field.required}`);
      
      // Validate required fields
      if (field.required) {
        if (field.type === 'multi-select') {
          if (!Array.isArray(value) || value.length === 0) {
            console.log(`${fieldName} failed: multi-select empty`);
            isValid = false;
          }
        } else {
          if (!value || value === '') {
            console.log(`${fieldName} failed: empty value`);
            isValid = false;
          }
        }
      }
      
      // Type-specific validation
      if (value && value !== '') {
        if (field.type === 'number') {
          const numValue = Number(value);
          if (isNaN(numValue)) {
            console.log(`${fieldName} failed: not a number`);
            isValid = false;
          } else if (field.min !== undefined && numValue < field.min) {
            console.log(`${fieldName} failed: ${numValue} < ${field.min}`);
            isValid = false;
          } else if (field.max !== undefined && numValue > field.max) {
            console.log(`${fieldName} failed: ${numValue} > ${field.max}`);
            isValid = false;
          }
        }
        
        if ((field.type === 'text' || field.type === 'textarea') && 
            field.maxLength && value.length > field.maxLength) {
          console.log(`${fieldName} failed: length ${value.length} > ${field.maxLength}`);
          isValid = false;
        }
      }
    });
    
    // Check age verification for splash screen
    if (step.requiresAgeVerification) {
      const ageVerification = document.getElementById('age-verification-splash');
      if (!ageVerification || !ageVerification.checked) {
        isValid = false;
      }
    }
    
    // Update button state
    const nextBtn = document.getElementById(`next-${stepNumber}`) || 
                   (stepNumber === this.totalSteps - 1 ? document.getElementById('finish') : null);
    if (nextBtn) {
      console.log(`Setting button next-${stepNumber} disabled to: ${!isValid}`);
      nextBtn.disabled = !isValid;
    } else {
      console.log(`Button next-${stepNumber} not found`);
    }
    
    console.log(`Step ${stepNumber} validation result: ${isValid}`);
    return isValid;
  }
  
  getFieldValue(fieldName) {
    const field = PROFILE_FIELDS[fieldName];
    if (!field) return null;
    
    switch (field.type) {
      case 'text':
      case 'textarea':
      case 'number':
        const input = document.getElementById(fieldName);
        return input ? input.value.trim() : '';
        
      case 'single-select':
        const radio = document.querySelector(`input[name="${fieldName}"]:checked`);
        return radio ? radio.value : '';
        
      case 'multi-select':
        const checkboxes = document.querySelectorAll(`input[name="${fieldName}"]:checked`);
        return Array.from(checkboxes).map(cb => cb.value);
        
      default:
        return null;
    }
  }
  
  saveStepData(stepNumber) {
    const step = APP_CONFIG.ONBOARDING_STEPS.find(s => s.id === stepNumber);
    if (!step) return;
    
    step.fields.forEach(fieldName => {
      const value = this.getFieldValue(fieldName);
      if (value !== null) {
        this.formData[fieldName] = value;
      }
    });
  }
  
  updateCharCount(input) {
    const maxLength = input.getAttribute('maxlength');
    const currentLength = input.value.length;
    const charCountSpan = input.parentNode.querySelector('.char-count');
    
    if (charCountSpan && maxLength) {
      charCountSpan.textContent = `${currentLength}/${maxLength}`;
      charCountSpan.style.color = currentLength >= maxLength * 0.9 ? '#e74c3c' : '#666';
    }
  }
  
  handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const field = PROFILE_FIELDS.profilePicture;
    
    // Validate file size and type
    if (file.size > field.maxSize) {
      alert('画像サイズは5MB以下にしてください。');
      event.target.value = '';
      return;
    }
    
    if (!file.type.match(/^image\/(jpeg|png)$/)) {
      alert('JPEG または PNG 形式の画像を選択してください。');
      event.target.value = '';
      return;
    }
    
    // Create image preview and resize
    const reader = new FileReader();
    reader.onload = (e) => {
      this.resizeImage(e.target.result);
    };
    reader.readAsDataURL(file);
  }
  
  resizeImage(dataUrl) {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      const field = PROFILE_FIELDS.profilePicture;
      const maxDimension = field.maxDimension;
      let { width, height } = img;
      
      // Calculate new dimensions
      if (width > height) {
        if (width > maxDimension) {
          height = (height * maxDimension) / width;
          width = maxDimension;
        }
      } else {
        if (height > maxDimension) {
          width = (width * maxDimension) / height;
          height = maxDimension;
        }
      }
      
      // Resize image
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      
      // Convert to base64 and show preview
      const resizedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
      this.showImagePreview(resizedDataUrl);
      
      // Store resized image
      this.formData.profilePicture = resizedDataUrl;
    };
    img.src = dataUrl;
  }
  
  showImagePreview(dataUrl) {
    const preview = document.getElementById('image-preview');
    if (preview) {
      preview.innerHTML = `<img src="${dataUrl}" alt="プロフィール写真プレビュー">`;
    }
  }
  
  finishOnboarding() {
    try {
      // Create profile model
      const profile = new ProfileModel(this.formData);
      
      // Validate profile
      const validation = profile.validate();
      if (!validation.isValid) {
        console.error('Profile validation failed:', validation.errors);
        alert('プロフィールの検証に失敗しました。すべての必須項目を正しく入力してください。');
        return;
      }
      
      // Save profile
      appState.setUserProfile(profile);
      
      // Notify app that onboarding is complete
      const app = window.app || document.app;
      if (app && app.onOnboardingComplete) {
        app.onOnboardingComplete();
      }
      
      console.log('Onboarding completed successfully');
      
    } catch (error) {
      console.error('Error completing onboarding:', error);
      alert('プロフィールの保存中にエラーが発生しました。');
    }
  }
  
  // Mobile-specific utility method
  makeMobileFriendlyInput(input) {
    // Prevent iOS zoom on focus by temporarily making input readonly
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    
    if (isIOS) {
      input.addEventListener('touchstart', () => {
        input.readOnly = false;
      });
      
      input.addEventListener('focus', () => {
        input.readOnly = false;
      });
      
      input.addEventListener('blur', () => {
        // Small delay to prevent zoom-out flash
        setTimeout(() => {
          input.readOnly = true;
        }, 100);
      });
      
      // Initially set to readonly
      input.readOnly = true;
    }
  }
}