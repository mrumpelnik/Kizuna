// Kizuna App - Chat Module
// Handles chat functionality and match management

import { appState } from '../core/state.js';
import { MessageModel } from '../data/schema.js';
import { getOptionLabel } from '../data/constants.js';

export class ChatModule {
  constructor() {
    console.log('🏗️ ChatModule constructor called');
    this.currentChatMatch = null;
    this.setupEventListeners();
    console.log('✅ ChatModule initialized');
  }
  
  setupEventListeners() {
    // Listen for current chat match changes
    appState.subscribe('currentChatMatch', (match) => {
      if (match) {
        this.openChat(match);
      }
    });
  }
  
  test() {
    console.log('🧪 ChatModule test method called');
    return 'chat test successful';
  }
  
  renderMatches() {
    console.log('🔄 Rendering matches');
    const matchesContainer = document.getElementById('matches-container');
    if (!matchesContainer) {
      console.log('❌ Matches container not found');
      return;
    }
    
    const matches = appState.getMatches();
    console.log('📋 Found matches:', matches.length);
    
    // Clear existing matches
    matchesContainer.innerHTML = '';
    
    if (matches.length === 0) {
      console.log('📭 No matches found, showing empty message');
      const emptyMessage = document.createElement('div');
      emptyMessage.className = 'empty-matches';
      emptyMessage.innerHTML = '<p>まだマッチがありません。</p><p>プロフィールをスワイプしてマッチを見つけましょう！</p>';
      matchesContainer.appendChild(emptyMessage);
      return;
    }
    
    // Render each match
    matches.forEach((match, index) => {
      console.log(`✅ Creating match element ${index + 1}:`, match.profile.name);
      const matchElement = this.createMatchElement(match);
      matchesContainer.appendChild(matchElement);
    });
    
    console.log('✅ Matches rendering completed');
  }
  
  createMatchElement(match) {
    const matchItem = document.createElement('div');
    matchItem.className = 'match-item';
    matchItem.dataset.profileId = match.profile.id;
    
    // Profile picture
    const avatar = document.createElement('div');
    avatar.className = 'match-avatar';
    const imageUrl = match.profile.profilePicture || 'assets/placeholder-avatar.svg';
    avatar.style.backgroundImage = `url('${imageUrl}')`;
    avatar.style.backgroundColor = '#f0f0f0';
    
    // Match info
    const info = document.createElement('div');
    info.className = 'match-info';
    
    const name = document.createElement('div');
    name.className = 'match-name';
    name.textContent = match.profile.name;
    
    const preview = document.createElement('div');
    preview.className = 'match-preview';
    
    // Show last message or default text
    if (match.lastMessage) {
      const messageText = match.lastMessage.text;
      preview.textContent = messageText.length > 30 ? messageText.substring(0, 30) + '...' : messageText;
    } else {
      preview.textContent = 'チャットを開始しましょう！';
    }
    
    info.appendChild(name);
    info.appendChild(preview);
    
    matchItem.appendChild(avatar);
    matchItem.appendChild(info);
    
    // Add unread indicator
    if (match.unreadCount > 0) {
      const unreadIndicator = document.createElement('div');
      unreadIndicator.className = 'unread-indicator';
      matchItem.appendChild(unreadIndicator);
    }
    
    // Add click handler
    matchItem.addEventListener('click', () => {
      console.log('Match clicked:', match.profile.name);
      this.openChat(match.profile);
    });
    
    return matchItem;
  }
  
  openChat(profile) {
    this.currentChatMatch = profile;
    
    // Blur any active input to prevent mobile zoom during transition
    this.blurActiveInputs();
    
    // Update UI
    this.showChatWindow();
    this.updateChatHeader(profile);
    this.loadConversation(profile.id);
    this.markMessagesAsRead(profile.id);
    
    // Update active match in list
    this.updateActiveMatch(profile.id);
    
    // Setup chat input after opening chat with mobile-safe delay
    setTimeout(() => {
      console.log('Setting up chat input after timeout');
      this.setupChatInput();
    }, 150); // Slightly longer delay for mobile
  }
  
  showChatWindow() {
    const matchesList = document.getElementById('matches-list');
    const chatWindow = document.getElementById('chat-window');
    
    if (matchesList && chatWindow) {
      matchesList.classList.add('hidden');
      chatWindow.classList.add('active');
    }
  }
  
  hideChatWindow() {
    const matchesList = document.getElementById('matches-list');
    const chatWindow = document.getElementById('chat-window');
    
    if (matchesList && chatWindow) {
      matchesList.classList.remove('hidden');
      chatWindow.classList.remove('active');
    }
    
    this.currentChatMatch = null;
  }
  
  updateChatHeader(profile) {
    const chatHeader = document.getElementById('chat-header');
    if (!chatHeader) return;
    
    const imageUrl = profile.profilePicture || 'assets/placeholder-avatar.svg';
    
    chatHeader.innerHTML = `
      <button class="back-btn" id="chat-back-btn">←</button>
      <div class="chat-header-avatar chat-header-avatar-clickable" id="chat-header-avatar" style="background-image: url('${imageUrl}'); background-color: #f0f0f0; background-size: cover; background-position: center;"></div>
      <div class="chat-header-info chat-header-clickable" id="chat-header-info">
        <h3>${profile.name}</h3>
        <span class="chat-header-status">オンライン</span>
      </div>
    `;
    
    // Setup back button
    const backBtn = document.getElementById('chat-back-btn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        this.hideChatWindow();
      });
    }
    
    // Setup profile overlay click handlers
    const avatar = document.getElementById('chat-header-avatar');
    const info = document.getElementById('chat-header-info');
    
    const openProfileOverlay = () => {
      this.openProfileOverlay(profile);
    };
    
    if (avatar) {
      avatar.addEventListener('click', openProfileOverlay);
    }
    
    if (info) {
      info.addEventListener('click', openProfileOverlay);
    }
  }
  
  loadConversation(profileId) {
    const messagesContainer = document.getElementById('chat-messages');
    if (!messagesContainer) return;
    
    // Clear existing messages
    messagesContainer.innerHTML = '';
    
    const conversation = appState.getConversation(profileId);
    
    if (conversation.length === 0) {
      // Show welcome message
      const welcomeMessage = document.createElement('div');
      welcomeMessage.className = 'welcome-message';
      welcomeMessage.innerHTML = '<p>新しいマッチです！最初のメッセージを送ってみましょう。</p>';
      messagesContainer.appendChild(welcomeMessage);
    } else {
      // Display existing messages
      conversation.forEach(message => {
        this.displayMessage(message);
      });
    }
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // Show chat input
    const chatInputContainer = document.getElementById('chat-input-container');
    if (chatInputContainer) {
      chatInputContainer.style.display = 'flex';
    }
  }
  
  displayMessage(message) {
    const messagesContainer = document.getElementById('chat-messages');
    if (!messagesContainer) return;
    
    // Remove welcome message if it exists (when first message is sent)
    const welcomeMessage = messagesContainer.querySelector('.welcome-message');
    if (welcomeMessage) {
      console.log('Removing welcome message');
      welcomeMessage.remove();
    }
    
    const messageElement = document.createElement('div');
    const messageClass = message.sender === 'user' ? 'sent' : 'received';
    messageElement.className = `message ${messageClass}`;
    
    // Add profile picture for received messages
    if (message.sender === 'match' && this.currentChatMatch) {
      const avatar = document.createElement('div');
      avatar.className = 'message-avatar';
      const imageUrl = this.currentChatMatch.profilePicture || 'assets/placeholder-avatar.svg';
      avatar.style.backgroundImage = `url('${imageUrl}')`;
      messageElement.appendChild(avatar);
    }
    
    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    bubble.textContent = message.text;
    
    // Add timestamp
    const timestamp = document.createElement('div');
    timestamp.className = 'message-timestamp';
    const time = new Date(message.timestamp);
    timestamp.textContent = time.toLocaleTimeString('ja-JP', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    messageContent.appendChild(bubble);
    messageContent.appendChild(timestamp);
    
    messageElement.appendChild(messageContent);
    messagesContainer.appendChild(messageElement);
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }
  
  setupChatInput() {
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    
    console.log('Setting up chat input:', { chatInput, sendBtn });
    
    if (!chatInput || !sendBtn) {
      console.log('Chat input elements not found');
      return;
    }
    
    // Apply mobile-safe focus handling
    this.makeMobileFriendlyInput(chatInput);
    
    // Send message on button click
    sendBtn.addEventListener('click', () => {
      console.log('Send button clicked!');
      this.sendMessage();
    });
    
    // Send message on Enter key
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.sendMessage();
      }
    });
  }
  
  sendMessage() {
    const chatInput = document.getElementById('chat-input');
    if (!chatInput || !this.currentChatMatch) return;
    
    const messageText = chatInput.value.trim();
    if (!messageText) return;
    
    console.log('Sending message:', messageText);
    
    // Create message
    const message = new MessageModel({
      text: messageText,
      sender: 'user',
      timestamp: new Date().toISOString()
    });
    
    // Add to conversation
    appState.addMessage(this.currentChatMatch.id, message);
    
    // Remove welcome message explicitly before displaying the first message
    const messagesContainer = document.getElementById('chat-messages');
    const welcomeMessage = messagesContainer?.querySelector('.welcome-message');
    if (welcomeMessage) {
      console.log('Explicitly removing welcome message in sendMessage');
      welcomeMessage.remove();
    }
    
    // Display message
    console.log('About to display message');
    this.displayMessage(message);
    
    // Clear input
    chatInput.value = '';
    
    // Simulate response from match to create realistic engagement
    setTimeout(() => {
      this.simulateMatchResponse();
    }, 1000 + Math.random() * 2000);
  }
  
  simulateMatchResponse() {
    if (!this.currentChatMatch) return;
    
    // Check if this profile is a bad profile
    const isBadProfile = this.currentChatMatch.badProfile;
    
    // Bad profiles only respond 30% of the time
    if (isBadProfile && Math.random() > 0.3) {
      return; // Don't respond this time
    }
    
    let selectedResponse;
    
    if (isBadProfile) {
      // Bad profile responses - short and simple
      const badResponses = [
        'こんにちは',
        'おつかれ',
        'はい',
        'そうですね',
        'ありがとう',
        'いいね',
        'そうなんですね',
        'なるほど',
        'わかりました',
        'こんばんは',
        'おはよう',
        'お疲れ様',
        'はじめまして'
      ];
      selectedResponse = badResponses[Math.floor(Math.random() * badResponses.length)];
    } else {
      // Good profile responses - more engaging and personalized
      const goodResponses = [
        `こんにちは！マッチしてくれてありがとうございます。私は${this.currentChatMatch.name}です。よろしくお願いします！`,
        `はじめまして！${this.currentChatMatch.name}と申します。お話できて嬉しいです。`,
        'マッチしていただき、ありがとうございます！プロフィールを拝見しましたが、とても素敵ですね。',
        'こんにちは！お疲れ様です。今度お時間があるときにお話ししませんか？',
        'はじめまして！共通の趣味がありそうですね。ぜひいろいろお聞かせください。',
        'マッチしてくださってありがとうございます！どんなことをお話ししましょうか？',
        'こんにちは！プロフィールを見て、とても興味深い方だと思いました。',
        'はじめまして！お互いのことをもっと知れたら嬉しいです。',
        'マッチありがとうございます！素敵な出会いになりそうで楽しみです。',
        'こんにちは！同じ趣味をお持ちなんですね。今度詳しくお話を聞かせてください。',
        'はじめまして！お話できることを楽しみにしています。よろしくお願いします。',
        'マッチしてくれてありがとうございます！どんなことがお好きなのか、ぜひ教えてください。'
      ];
      selectedResponse = goodResponses[Math.floor(Math.random() * goodResponses.length)];
    }
    
    const message = new MessageModel({
      text: selectedResponse,
      sender: 'match',
      timestamp: new Date().toISOString()
    });
    
    // Add to conversation
    appState.addMessage(this.currentChatMatch.id, message);
    
    // Display message
    this.displayMessage(message);
    
    // Show toast notification if user is not in this chat
    const currentSection = appState.get('currentSection');
    if (currentSection !== 'chat' || !document.getElementById('chat-window').classList.contains('active')) {
      this.showToastNotification(`${this.currentChatMatch.name}さんから新しいメッセージです`);
    }
    
    // Update matches list
    this.renderMatches();
  }
  
  markMessagesAsRead(profileId) {
    appState.markMessagesAsRead(profileId);
    this.renderMatches(); // Refresh to remove unread indicators
  }
  
  updateActiveMatch(profileId) {
    // Remove active class from all matches
    document.querySelectorAll('.match-item').forEach(item => {
      item.classList.remove('active');
    });
    
    // Add active class to current match
    const activeMatch = document.querySelector(`[data-profile-id="${profileId}"]`);
    if (activeMatch) {
      activeMatch.classList.add('active');
    }
  }
  
  showToastNotification(message) {
    const toast = document.getElementById('toast-notification');
    const toastMessage = document.getElementById('toast-message');
    
    if (!toast || !toastMessage) return;
    
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    // Hide after 3 seconds
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
  
  // Mobile-specific utility methods
  blurActiveInputs() {
    // Remove focus from any currently focused input to prevent zoom
    const activeElement = document.activeElement;
    if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
      activeElement.blur();
    }
  }
  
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
  
  // Profile Overlay Methods
  createProfileOverlay(profile) {
    // Remove existing overlay if it exists
    const existingOverlay = document.getElementById('profile-overlay');
    if (existingOverlay) {
      existingOverlay.remove();
    }
    
    const overlay = document.createElement('div');
    overlay.id = 'profile-overlay';
    overlay.className = 'profile-overlay';
    
    const card = document.createElement('div');
    card.className = 'profile-overlay-card';
    
    // Close button
    const closeBtn = document.createElement('button');
    closeBtn.className = 'close-overlay-btn';
    closeBtn.innerHTML = '×';
    closeBtn.addEventListener('click', () => {
      this.closeProfileOverlay();
    });
    
    const imageUrl = profile.profilePicture || 'assets/placeholder-avatar.svg';
    
    // Create profile card content (exactly like matching module)
    card.innerHTML = `
      <div class="card-image" style="background-image: url('${imageUrl}'); background-size: cover; background-position: center; background-color: #f0f0f0;">
        <div class="card-overlay">
          <div class="card-name-age">${profile.name}, ${profile.age}歳</div>
          <div class="card-job-school">${profile.job_school || ''}</div>
        </div>
      </div>
      <div class="card-details">
        <div class="bio-section">
          <h4>自己紹介</h4>
          <p class="bio-text">${profile.bio || '自己紹介がありません。'}</p>
        </div>
        <div class="profile-tags-section">
          <h4>基本情報</h4>
          <div class="profile-info-grid">
            <div class="info-item">
              <span class="info-label">身長</span>
              <span class="info-value">${profile.height || '未設定'}cm</span>
            </div>
            <div class="info-item">
              <span class="info-label">年齢</span>
              <span class="info-value">${profile.age}歳</span>
            </div>
            <div class="info-item">
              <span class="info-label">職業</span>
              <span class="info-value">${profile.job_school || '未設定'}</span>
            </div>
            ${profile.searching_for ? `
            <div class="info-item">
              <span class="info-label">目的</span>
              <span class="info-value">${getOptionLabel('searchingFor', profile.searching_for)}</span>
            </div>` : ''}
            ${profile.drinking ? `
            <div class="info-item">
              <span class="info-label">飲酒</span>
              <span class="info-value">${getOptionLabel('drinking', profile.drinking)}</span>
            </div>` : ''}
            ${profile.smoking ? `
            <div class="info-item">
              <span class="info-label">喫煙</span>
              <span class="info-value">${getOptionLabel('smoking', profile.smoking)}</span>
            </div>` : ''}
          </div>
        </div>
        ${profile.interests && profile.interests.length > 0 ? `
        <div class="interests-section">
          <h4>趣味</h4>
          <div class="interests-tags">
            ${profile.interests.map(interest => `<span class="interest-tag">${interest}</span>`).join('')}
          </div>
        </div>` : ''}
      </div>
    `;
    
    card.appendChild(closeBtn);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    
    return overlay;
  }
  
  openProfileOverlay(profile) {
    const overlay = this.createProfileOverlay(profile);
    
    // Show overlay with animation
    setTimeout(() => {
      overlay.classList.add('show');
    }, 10);
    
    // Add event listeners
    this.setupOverlayEventListeners(overlay);
  }
  
  closeProfileOverlay() {
    const overlay = document.getElementById('profile-overlay');
    if (!overlay) return;
    
    overlay.classList.remove('show');
    setTimeout(() => {
      overlay.remove();
    }, 300); // Wait for animation to complete
  }
  
  setupOverlayEventListeners(overlay) {
    // Close on backdrop click
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        this.closeProfileOverlay();
      }
    });
    
    // Close on ESC key
    const handleKeyPress = (e) => {
      if (e.key === 'Escape') {
        this.closeProfileOverlay();
        document.removeEventListener('keydown', handleKeyPress);
      }
    };
    
    document.addEventListener('keydown', handleKeyPress);
  }
}