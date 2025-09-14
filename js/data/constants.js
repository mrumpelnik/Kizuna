// Kizuna App - Centralized Constants and Schema
// Single source of truth for all selectable options and validation rules

export const PROFILE_FIELDS = {
  // Basic Information
  name: {
    type: 'text',
    required: true,
    maxLength: 40,
    label: '名前',
    placeholder: ''
  },
  
  age: {
    type: 'number',
    required: true,
    min: 18,
    max: 100,
    label: '年齢'
  },
  
  jobSchool: {
    type: 'text',
    required: true,
    maxLength: 50,
    label: '職業/学校',
    placeholder: ''
  },
  
  height: {
    type: 'number',
    required: true,
    min: 100,
    max: 250,
    label: '身長 (cm)'
  },
  
  // Personality
  bio: {
    type: 'textarea',
    required: true,
    maxLength: 300,
    label: '自己紹介',
    placeholder: 'あなたについて教えてください...'
  },
  
  interests: {
    type: 'multi-select',
    required: true,
    max: 5,
    label: '趣味',
    description: '最大5つまで選択',
    options: [
      { id: 'movies', label: '映画鑑賞', icon: '🎬' },
      { id: 'music', label: '音楽', icon: '🎵' },
      { id: 'travel', label: '旅行', icon: '✈️' },
      { id: 'cooking', label: '料理', icon: '🍳' },
      { id: 'sports', label: 'スポーツ', icon: '⚽' },
      { id: 'reading', label: '読書', icon: '📚' },
      { id: 'gaming', label: 'ゲーム', icon: '🎮' },
      { id: 'cafe', label: 'カフェ巡り', icon: '☕' },
      { id: 'art', label: 'アート', icon: '🎨' },
      { id: 'hiking', label: 'ハイキング', icon: '🥾' }
    ]
  },
  
  // Lifestyle
  searchingFor: {
    type: 'single-select',
    required: true,
    label: '目的',
    options: [
      { id: 'relationship', label: '恋人' },
      { id: 'friends', label: '友達' },
      { id: 'fun', label: '楽しいこと' },
      { id: 'chat', label: 'まずはチャットから' }
    ]
  },
  
  drinking: {
    type: 'single-select',
    required: true,
    label: '飲酒',
    icon: '🍺',
    options: [
      { id: 'often', label: 'よく' },
      { id: 'sometimes', label: '時々' },
      { id: 'never', label: 'しない' }
    ]
  },
  
  smoking: {
    type: 'single-select',
    required: true,
    label: '喫煙',
    icon: '🚬',
    options: [
      { id: 'often', label: 'よく' },
      { id: 'sometimes', label: '時々' },
      { id: 'never', label: 'しない' }
    ]
  },
  
  wantKids: {
    type: 'single-select',
    required: true,
    label: '子供の希望',
    icon: '👶',
    options: [
      { id: 'yes', label: '欲しい' },
      { id: 'no', label: '欲しくない' },
      { id: 'maybe', label: '未定' }
    ]
  },
  
  // Preferences
  matchingPreferences: {
    type: 'single-select',
    required: true,
    label: '探している相手',
    options: [
      { id: 'male', label: '男性' },
      { id: 'female', label: '女性' },
      { id: 'both', label: '両方' }
    ]
  },
  
  // Optional
  profilePicture: {
    type: 'file',
    required: false,
    label: 'プロフィール写真',
    accept: 'image/jpeg,image/png',
    maxSize: 5 * 1024 * 1024, // 5MB
    maxDimension: 600
  }
};

// App Configuration
export const APP_CONFIG = {
    MATCH_CHANCE: {
    good: 1.0, // 100% match rate
    bad: 0.3   // 30% match rate
  },
  
  // UI Text
  UI_TEXT: {
    APP_TITLE: 'キズナ',
    PRIVACY_NOTICE: 'プロフィールとマッチング情報は、このセッションの間のみブラウザに保存されます。タブを閉じると、すべてのデータが消去されます。',
    AGE_VERIFICATION: '私は18歳以上です。',
    MATCH_SUCCESS: 'マッチしました！',
    EMPTY_STACK: '新しいプロフィールは以上です。後でもう一度お試しください。',
    CONTINUE_MATCHING: 'マッチングを続ける',
    START_CHAT: 'チャットする'
  },
  
  // Onboarding Steps
  ONBOARDING_STEPS: [
    {
      id: 0,
      title: 'ようこそ',
      fields: [],
      isSplashScreen: true,
      requiresAgeVerification: true
    },
    {
      id: 1,
      title: '基本情報',
      fields: ['name', 'age', 'jobSchool', 'height']
    },
    {
      id: 2,
      title: 'パーソナリティ',
      fields: ['bio', 'interests']
    },
    {
      id: 3,
      title: 'ライフスタイル',
      fields: ['searchingFor', 'drinking', 'smoking', 'wantKids']
    },
    {
      id: 4,
      title: '最終設定',
      fields: ['profilePicture', 'matchingPreferences']
    }
  ]
};

// Helper functions to get option labels
export const getOptionLabel = (fieldName, optionId) => {
  const field = PROFILE_FIELDS[fieldName];
  if (!field || !field.options) return optionId;
  
  const option = field.options.find(opt => opt.id === optionId);
  return option ? option.label : optionId;
};

export const getOptionIcon = (fieldName, optionId) => {
  const field = PROFILE_FIELDS[fieldName];
  if (!field || !field.options) return '';
  
  const option = field.options.find(opt => opt.id === optionId);
  return option ? option.icon || '' : '';
};

// Get all options for a field
export const getFieldOptions = (fieldName) => {
  const field = PROFILE_FIELDS[fieldName];
  return field ? field.options || [] : [];
};