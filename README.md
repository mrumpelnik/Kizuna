# キズナ App

**キズナ** (meaning "bonds" or "connections") is an interactive matching app designed for **a Japanese language school workshop** that tries to provide a complete, realistic dating app experience in a safe, privacy-first environment. Users create their own profile, swipe through an carefully crafted set of 60+ diverse sample profiles (with intentionally poor-quality profiles as the majority to simulate real-world dating apps), and chat with AI-simulated matches to experience all the core features of modern dating apps.

Built with vanilla HTML, CSS, and JavaScript, it features a modular architecture with data-driven UI components. The interface is entirely in Japanese, and **all user data is automatically deleted when the browser tab is closed** - no backend, databases, or persistent storage means complete privacy protection for workshop participants.

## ✨ Features

- **Multi-step onboarding wizard** with real-time validation
- **Data-driven form generation** from centralized schema
- **Profile creation and management** with consistent data structure
- **Swipe-based profile browsing system** with touch and keyboard support
- **AI-simulated chat functionality** with profile-quality-based responses
- **Intelligent messaging and matching system** with differentiated behavior based on profile quality:
  - **High-quality profiles**: 100% match rate, always respond with engaging, personalized Japanese messages
  - **Lower-quality profiles**: 30% match rate, 30% response rate with short, simple messages
- **Responsive design** optimized for mobile and desktop
- **Modular architecture** for easy maintenance and extension

## 🚀 Getting Started

1. Clone the repository
2. **Serve via local server** (required for ES6 modules):
   ```bash
   # Using Python
   python -m http.server 8000

   # Using Node.js
   npx serve .

   # Using PHP
   php -S localhost:8000
   ```
3. Visit `http://localhost:8000`
4. Complete the onboarding process
5. Start swiping and matching!

> **Note**: The app must be served via HTTP server due to CORS restrictions with ES6 modules. Opening `index.html` directly in a browser will not work.

## 📁 Project Structure

```
├── index.html                 # Main HTML file
├── CLAUDE.md                  # Development guidance for Claude Code
├── PRD.md                     # Product Requirements Document
├── css/
│   └── style.css             # All styling
├── js/
│   ├── core/                 # Core application logic
│   │   ├── app.js           # Main app coordinator
│   │   └── state.js         # Centralized state management
│   ├── data/                # Data layer
│   │   ├── constants.js     # All selectable options & validation rules
│   │   └── schema.js        # Data models and validation
│   ├── modules/             # Feature modules
│   │   ├── onboarding.js    # Onboarding wizard
│   │   ├── profile.js       # Profile display
│   │   ├── matching.js      # Matching and swiping
│   │   └── chat.js          # Chat functionality
│   ├── ui/                  # UI components
│   │   └── components.js    # Reusable UI components
│   └── utils/               # Utilities
│       └── helpers.js       # General utility functions
├── assets/
│   └── placeholder-avatar.svg # Default profile image
└── profiles.json            # Sample profile data (60+ diverse profiles)
```

## 🔧 Architecture Highlights

### Data-Driven Design
- **Single source of truth**: All selectable options (interests, lifestyle choices) defined in `constants.js`
- **Consistent data structure**: User profiles and sample profiles use identical schema
- **Automatic form generation**: Onboarding forms generated from schema definitions
- **Schema-based validation**: Validation rules tied to data models

### Privacy-First Workshop Design
- **Session-only storage**: All user data cleared when browser tab closes
- **No backend required**: Runs entirely in the browser for maximum privacy
- **Safe learning environment**: Participants can experiment without data persistence concerns
- **Educational focus**: Designed specifically for interactive learning workshops

### Profile Quality Simulation System
- **Behavioral differentiation**: Profiles marked with `badProfile` flag control engagement levels
- **Realistic matching**: Simulates varying response rates to teach users about profile quality
- **Educational value**: Demonstrates the importance of complete, engaging profiles
- **Intentional bad profile majority**: The sample dataset purposely contains a majority of low-quality profiles with incomplete bios, poor photos, and minimal information to simulate real dating app experiences and teach users what makes profiles attractive

### Modular Architecture
- **Separation of concerns**: Each module handles a specific feature
- **Centralized state management**: Reactive state updates across modules
- **Reusable UI components**: Data-driven components for consistent rendering
- **Easy extensibility**: Add new features without touching existing code

### Key Benefits
- ✅ **Add new interest**: Just add one line to `constants.js`
- ✅ **Modify validation**: Update schema, affects everywhere automatically
- ✅ **Change display logic**: Update in one place, applies everywhere
- ✅ **Consistent UX**: Same data rendered identically across all screens

## 🎯 Customization Examples

The app's data-driven architecture makes it easy to extend and customize:

### Adding a New Interest
```javascript
// In js/data/constants.js
interests: {
  options: [
    // ... existing interests
    { id: 'photography', label: '写真', icon: '📸' }
  ]
}
```

### Adding a New Profile Field
```javascript
// In js/data/constants.js
newField: {
  type: 'single-select',
  required: true,
  label: 'New Field Label',
  options: [
    { id: 'option1', label: 'Option 1' },
    { id: 'option2', label: 'Option 2' }
  ]
}
```

## 🛠 Technologies Used

- **Frontend**: Vanilla HTML5, CSS3, ES6+ JavaScript
- **Architecture**: Modular ES6 modules with centralized state management
- **Storage**: SessionStorage for privacy-first data persistence
- **Styling**: CSS3 with Flexbox, Grid, and mobile-responsive design
- **Build**: No build process required - runs directly in browser
- **Dataset**: 60+ diverse sample profiles with basic behavioral simulation

## 📱 Browser Compatibility

The app should work on the most recent stable versions of:
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

*Requires ES6 module support and modern JavaScript features.*

## 🔄 How It Works

The app follows a clean data flow architecture:

1. **Constants** define all selectable options and validation rules
2. **Schema** provides data models and validation logic  
3. **UI Components** generate forms and displays from schema definitions
4. **State Management** handles reactive data updates and session persistence
5. **Modules** coordinate feature-specific functionality and user interactions

## 🎨 Configuration

The app is designed for easy customization:

- **Colors & Styling**: Modify `css/style.css`
- **Profile Options**: Update `js/data/constants.js` (interests, lifestyle choices, validation rules)
- **Validation Rules**: Modify schema in `js/data/schema.js`
- **Sample Profiles**: Edit `profiles.json` (currently contains 60+ diverse profiles)
- **Interface Text**: Update `APP_CONFIG.UI_TEXT` in `js/data/constants.js`
- **Matching Behavior**: Adjust `APP_CONFIG.MATCH_CHANCE` for profile quality simulation
- **Response Rates**: Modify messaging behavior in `js/modules/chat.js`

### Key Configuration Files
- **`PRD.md`**: Complete product requirements and specifications
- **`CLAUDE.md`**: Development guidance and architectural patterns
- **`profiles.json`**: Sample profile dataset with `badProfile` flags for behavior control

## 🚧 Development & Testing

### Development Server
The project requires serving files via HTTP server (already covered in Getting Started section above).

### Testing
No formal test framework is configured. Test manually by:
1. **Onboarding Flow**: Complete with various inputs, test validation
2. **Profile Quality Simulation**: Create both high and low-quality profiles to test different match rates
3. **Swiping Functionality**: Test mouse/touch/keyboard interactions
4. **Chat Behavior**: Verify different response rates for good vs. bad profiles
5. **Responsive Design**: Test on different screen sizes and devices
6. **Privacy Features**: Verify all data is cleared when tab closes

### Keyboard Accessibility
- **Tab**: Navigate through interactive elements
- **Arrow Keys**: Control swiping when profile card has focus (Left=Pass, Right=Like)
- **Enter/Space**: Activate focused buttons

### Troubleshooting
Common issues and solutions:
- **ES6 Module Errors**: Ensure you're serving via HTTP server, not opening files directly
- **CORS Issues**: Use one of the recommended local server commands
- **Data Not Persisting**: This is intentional - all data clears when tab closes for privacy

## 📝 Development Notes

This project was developed with assistance from AI agents. The git history has been reset to protect privacy details from the actual workshop sessions.

## 🖼️ Image Attribution

The sample profiles use external image resources:

- **Profile Photos**: High-quality stock photos from [Pexels](https://www.pexels.com) (free to use)
- **Placeholder Avatars**: Generated avatars from [UI Avatars](https://ui-avatars.com) (free API service)

**Note**: An internet connection is required to display profile images as they are loaded from external URLs.

## 📄 License

This project is dedicated to the public domain. You can copy, modify, distribute and perform the work, even for commercial purposes, all without asking permission.
