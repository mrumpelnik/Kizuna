## **Product Requirements Document: "キズナ"**

**Version:** 1.0

**Date:** August 11, 2025

### **1. Core Concept & User Experience**

This document outlines the requirements for "キズナ," an interactive matching app designed for educational workshops and interactive learning. Its purpose is to provide the complete user experience of a modern matching app within a self-contained, browser-based environment.

The application is designed as an interactive matching experience. Users will interact with a **predefined, static list of profiles** loaded from a local file. It is not a live service connecting real-time users. The entire experience is transient, with all user-generated data (profile, swipes, matches, and chats) being deleted when the browser tab is closed, ensuring participant privacy and workshop safety.

### **2. User Profile & Onboarding**

The onboarding process is a critical entry point and must be a user-friendly, guided, multi-step wizard presented entirely in Japanese.

#### **2.1. Onboarding Wizard Flow**

The profile creation process is broken down into the following steps:
1.  **Step 1: Core Info** (Name, Age, Job/School, Height).
2.  **Step 2: Personality** (Bio, Interests).
3.  **Step 3: Lifestyle** (Drinking, Smoking, Want Kids).
4.  **Step 4: Finalize** (Upload optional picture, Set Matching Preferences, Agree to Age Verification).

#### **2.2. Onboarding Flow and Validation**

*   **Real-time Validation:** Validation must occur at each step. The "Next" (次へ) button for a step must remain **disabled** until all required fields in that step are filled out correctly (e.g., Name is not empty, Age is 18+).
*   **State Persistence:** The onboarding flow is transient. If the user reloads the page mid-wizard, their progress is **not** saved. They will start over from Step 1.

#### **2.3. Profile Data, Limits, & Predefined Lists**

*   **Name (名前):** Text input (40 character limit).
*   **Age (年齢):** Numerical input, restricted to values of **18 or greater**.
*   **Height (身長):** Numerical input (in cm).
*   **Job/School (職業/学校):** Text input (50 character limit).
*   **Bio (自己紹介):** Text area (300 character limit).
*   **Profile Picture (プロフィール写真):** Optional image upload.
*   **Interests (趣味):** Multi-selection of up to 5 from the list: `["映画鑑賞", "音楽", "旅行", "料理", "スポーツ", "読書", "ゲーム", "カフェ巡り", "アート", "ハイキング"]`.
*   **Searching For (目的):** Single selection from `["恋人", "友達", "楽しいこと", "まずはチャットから"]`.
*   **Drinking/Smoking (飲酒/喫煙):** Single selection from `["よく", "時々", "しない"]`.
*   **Want Kids (子供の希望):** Single selection from `["欲しい", "欲しくない", "未定"]`.
*   **Matching Preferences (探している相手):** Single selection from "Males (男性)," "Females (女性)," or "Both (両方)."

#### **2.4. Notifications and Verification**

*   **Enhanced Onboarding Flow:** The actual implementation includes a **5-step wizard** (Steps 0-4):
    *   **Step 0: Welcome Screen** - Splash screen with app features, privacy notice, and age verification
    *   **Steps 1-4:** Profile creation as originally specified
*   **Local Storage Notification:** A message must state: **「プロフィールとマッチング情報は、このセッションの間のみブラウザに保存されます。タブを閉じると、すべてのデータが消去されます。」**
*   **Age Verification:** A mandatory checkbox: **「私は18歳以上です。」**

### **3. Profile Card UI & Matching Logic**

The design should be inspired by **Bumble**, focusing on a clean layout and intuitive interactions.

#### **3.1. Profile Card Layout & Interaction**

*   **Summary View:** Displays the profile **Picture**, with **Name** and **Age** overlaid. A subtle icon indicates the card is expandable.
*   **Detailed View:** Revealed on tap/click. It shows the **Bio**, icon+text pairs for stats, and **Interests** as tags.
*   **Collapse Interaction:** In Detailed View, a **second tap anywhere on the card** toggles it back to the Summary View.

#### **3.2. Matching & Filtering Logic**

*   **Filtering:** "Matching Preferences" **must act as a filter** on the profiles from `profiles.json`.
*   **Advanced Match Chance System:** The implementation uses **profile-quality-based matching rates**:
    *   **Good Profiles (`badProfile: false`):** 100% match rate - always match when liked
    *   **Bad Profiles (`badProfile: true`):** 30% match rate - lower engagement simulation
    *   Configurable via `APP_CONFIG.MATCH_CHANCE` in `constants.js`
*   **Match Notification:** A successful match triggers a pop-up modal: **「マッチしました！」**.
*   **Profile Stack Management:** Swiped profiles will not reappear in the session. An empty stack shows a message: **「新しいプロフィールは以上です。後でもう一度お試しください。」**.

### **4. Enhanced Chat Functionality**

*   **Chat Tab (チャット):** Lists all successful matches with profile information.
*   **Unread Message Indicator:** A visual indicator (e.g., a small colored dot) **must** appear next to a match's name if there are unread messages.
*   **Real-time Message Notification (Toast):** If a message arrives while the user is active on the app but *not* in that specific chat window, a small, non-intrusive "toast" notification should appear briefly at the top or bottom of the screen (e.g., **"さくらさんから新しいメッセージです"** - "New message from Sakura").
*   **Intelligent Response System:** The chat implements **profile-quality-based messaging behavior**:
    *   **Bad Profiles (`badProfile: true`):** Only respond 30% of the time with short, simple messages ("こんにちは", "はい", "ありがとう")
    *   **Good Profiles (`badProfile: false`):** Always respond with engaging, personalized messages using the profile name
*   **Chat Interface:** The chat is strictly **text-based** with timestamp display and mobile-optimized input handling.

### **5. Technical Implementation & Architecture**

#### **5.1. Core Technologies & Architecture**
*   **Technologies:** Vanilla **HTML, CSS, and JavaScript** with modern ES6 modules.
*   **Architecture:** Modular system with centralized state management and reactive updates:
    *   `js/core/` - Application coordinator (`app.js`) and centralized state management (`state.js`)
    *   `js/modules/` - Feature modules (onboarding, matching, profile, chat)
    *   `js/ui/` - Reusable UI components
    *   `js/data/` - Data models, validation, and constants
    *   `js/utils/` - Utility functions
*   **State Management:** Reactive state system with session storage persistence
*   **Asset Hosting:** All assets must be hosted locally with the project.
*   **Profile Picture Placeholder:** Development must source a simple, gender-neutral, commercially-free icon.

#### **5.2. Client-Side Image Handling & Storage**
*   **Initial Upload Check:** Check for **5MB** size limit and `image/jpeg` or `image/png` type.
*   **Client-Side Resizing:** Use HTML `<canvas>` to resize images to a **max dimension of 600px**.
*   **Storage Format:** Store the resized image as a **Base64 data URL string** in `sessionStorage`.

#### **5.3. Accessibility (a11y)**
A baseline for keyboard accessibility is required.
*   **Focus Management:** All interactive elements (cards, buttons, form fields) must be focusable using the **Tab** key.
*   **Swipe Actions:** When a profile card has focus:
    *   **Left Arrow** key must trigger a "Pass" action.
    *   **Right Arrow** key must trigger a "Like" action.
*   **Button Actions:** When the "YES" or "NO" buttons have focus, the **Enter** or **Space** key must trigger their respective actions.

#### **5.4. Data Models & Validation**
*   **ProfileModel:** Comprehensive user/profile data structure with built-in validation methods
*   **MatchModel:** Represents successful matches with metadata
*   **MessageModel:** Individual chat messages with timestamps and sender information
*   **Schema-Driven Validation:** All data validation handled automatically through field definitions in `PROFILE_FIELDS`

#### **5.5. General Requirements**
*   **Graceful Failure:** A clear error message must be shown if `sessionStorage` or JavaScript is disabled.
*   **Browser Support:** Must be tested on the two most recent stable versions of Chrome, Firefox, Safari, and Edge.
*   **Mobile Optimization:** Enhanced mobile-friendly input handling and touch interactions
*   **Toast Notifications:** System-wide notification system for user feedback

### **6. Profile Data Structure & Dataset**

User profiles are structured in JSON format and stored in `profiles.json`. The current implementation includes **approximately 60 diverse profiles** with sophisticated behavioral modeling.

#### **6.1. Profile Quality System**
The dataset implements a **`badProfile` boolean flag** that controls engagement behavior:
*   **Good Profiles (`badProfile: false`):** High engagement, always respond to messages, 100% match rate
*   **Bad Profiles (`badProfile: true`):** Low engagement, 30% message response rate, 30% match rate

#### **6.2. Profile Schema**
Each profile includes standard fields plus the behavioral flag:
*   Standard user data (name, age, gender, bio, interests, etc.)
*   **`badProfile`**: Boolean controlling engagement simulation
*   Pexels-hosted profile images for demonstration

***Disclaimer:** The image URLs are for demonstration. For final implementation, images should be properly licensed and hosted locally.*

**File: `profiles.json` - Sample Structure**
```json
[
  {
    "id": 1,
    "name": "陽翔",
    "age": 20,
    "gender": "male",
    "picture": "https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg",
    "job_school": "建築家",
    "height": 175,
    "location": "港区",
    "searching_for": "fun",
    "drinking": "sometimes",
    "smoking": "sometimes", 
    "want_kids": "no",
    "bio": "建築の仕事をしながら、週末は山登りや写真撮影を楽しんでいます。音楽を聴きながらヨガをするのが日課です。",
    "interests": ["ハイキング", "音楽", "ヨガ", "写真", "美容"],
    "badProfile": false
  },
  {
    "id": 2,
    "name": "美月", 
    "age": 28,
    "gender": "female",
    "picture": "https://images.pexels.com/photos/70497/pexels-photo-70497.jpeg",
    "job_school": "デザイナー",
    "height": 165,
    "location": "渋谷区",
    "searching_for": "relationship",
    "drinking": "often",
    "smoking": "never",
    "want_kids": "yes",
    "bio": "クリエイティブな仕事をしています。カフェ巡りと読書が趣味で、美味しいコーヒーを飲みながらお話ししたいです。",
    "interests": ["カフェ巡り", "読書", "アート", "料理"],
    "badProfile": true
  }
  // ... approximately 58 more diverse profiles
]
```

#### **6.3. Current Dataset Features**
*   **60 diverse profiles** with varied demographics and interests
*   **Balanced gender distribution** with male/female profiles
*   **Age range:** 18-45 years old representing different life stages  
*   **Mix of profile quality:** Both high-engagement and low-engagement profiles for realistic simulation
*   **Diverse interests and lifestyles:** Representing wide range of Japanese dating preferences

### **7. Configuration Management**

The application implements centralized configuration through `js/data/constants.js`:

#### **7.1. APP_CONFIG Object**
```javascript
export const APP_CONFIG = {
  MATCH_CHANCE: {
    good: 1.0, // 100% match rate for good profiles
    bad: 0.3   // 30% match rate for bad profiles
  },
  
  UI_TEXT: {
    APP_TITLE: 'キズナ',
    PRIVACY_NOTICE: 'プロフィールとマッチング情報は...',
    AGE_VERIFICATION: '私は18歳以上です。',
    MATCH_SUCCESS: 'マッチしました！',
    // ... other UI text constants
  },
  
  ONBOARDING_STEPS: [
    // Step definitions with field mappings
  ]
};
```

#### **7.2. PROFILE_FIELDS Schema**
Comprehensive field definitions with validation rules, UI labels, and constraints that drive:
*   Automatic form generation
*   Built-in validation
*   Consistent UI rendering
*   Data model structure
