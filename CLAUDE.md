# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

This is a vanilla HTML/CSS/JavaScript project with no build process required.

**Local Development:**
```bash
# Serve files locally to avoid CORS issues with ES6 modules
python -m http.server 8000
# or
npx serve .
# or
php -S localhost:8000

# Then visit http://localhost:8000
```

**Testing:**
No formal test framework is configured. Test manually by:
1. Opening the app in a browser
2. Completing the onboarding flow
3. Testing swiping functionality
4. Verifying chat interactions

## Architecture Overview

This is a modular vanilla JavaScript interactive matching app designed for educational workshops, featuring a data-driven architecture:

### Core Architecture
- **Modular ES6 structure** with clear separation of concerns
- **Centralized state management** via `js/core/state.js`
- **Data-driven UI generation** from schema definitions
- **Privacy-first session storage** - all data cleared when tab closes for workshop safety

### Key Files & Directories
```
js/
├── core/
│   ├── app.js          # Main app coordinator and lifecycle manager
│   └── state.js        # Centralized state management with reactive updates
├── data/
│   ├── constants.js    # Single source of truth for all options/validation
│   └── schema.js       # Data models (ProfileModel, MatchModel, MessageModel)
├── modules/            # Feature-specific modules
│   ├── onboarding.js   # Multi-step profile creation wizard
│   ├── matching.js     # Swipe interface and match logic
│   ├── profile.js      # User's own profile display/editing
│   └── chat.js         # Match list and messaging interface
├── ui/
│   └── components.js   # Reusable UI component generators
└── utils/
    └── helpers.js      # General utility functions

profiles.json           # Static sample profiles for swiping
```

### Critical Architecture Patterns

**Data-Driven Forms:** All form fields are generated from `PROFILE_FIELDS` in `constants.js`. To add new profile fields:
1. Add field definition to `PROFILE_FIELDS` with type, validation, and options
2. Add to appropriate `ONBOARDING_STEPS` group
3. Update `ProfileModel` in `schema.js` to handle the new field

**Modular Feature System:** Each major feature (onboarding, matching, chat, profile) is a self-contained module that:
- Manages its own DOM interactions
- Communicates through centralized state
- Uses shared UI components from `components.js`

**State Management:** The app uses reactive state management where:
- All data flows through `appState` in `state.js`
- State changes trigger automatic UI updates
- Session storage provides persistence within browser tab

## Key Development Patterns

**Adding New Profile Options:**
All selectable options (interests, lifestyle choices) are defined in `constants.js`. The UI automatically generates forms, validation, and display components from these definitions.

**Form Validation:**
Validation rules are schema-driven and automatically applied across all forms. Rules are defined in `PROFILE_FIELDS` and enforced by the `ProfileModel`.

**Sample Data:**
The app uses static profile data from `profiles.json`. All sample profiles follow the same schema as user profiles for consistency. Profiles include a `badProfile` flag that controls messaging behavior.

**Messaging System:**
The chat functionality implements profile-quality-based response behavior:
- Bad profiles (`badProfile: true`): 30% match rate, only respond 30% of the time with short, simple Japanese messages
- Good profiles (`badProfile: false`): 100% match rate, always respond with engaging, personalized Japanese messages

## Important Notes

- **No Package Manager:** This is a vanilla project with no npm/package.json
- **CORS Restrictions:** Must be served via HTTP server, not file:// protocol
- **Session Storage:** All user data is ephemeral and cleared on tab close
- **Mobile-First:** UI is responsive and touch-optimized for mobile use
- **Japanese UI:** Interface text is in Japanese, defined in `APP_CONFIG.UI_TEXT`

## Data Models

**ProfileModel:** Core user/profile data structure with validation. Includes `badProfile` boolean flag that controls messaging response behavior.
**MatchModel:** Represents matches between user and other profiles  
**MessageModel:** Individual chat messages with timestamps and sender info

All models include validation methods and format conversion for storage/display consistency.

## Messaging Implementation Details

The messaging system in `js/modules/chat.js` implements differentiated response behavior:

**simulateMatchResponse() method:**
- Checks the `badProfile` flag of the current chat match
- Bad profiles: Use `Math.random() > 0.3` to achieve 30% response rate
- Response messages are sourced from different arrays based on profile quality
- Bad profile responses: Short, simple messages like "こんにちは", "はい", "ありがとう"
- Good profile responses: Longer, engaging messages with personalization using the profile name