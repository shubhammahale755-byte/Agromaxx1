import type { AssistantAnswerKey } from "../lib/assistant";

export type LanguageCode = "en" | "hi" | "mr";

export const LANGUAGE_OPTIONS: Array<{ code: LanguageCode; label: string }> = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "mr", label: "मराठी" },
];

export interface Translations {
  common: {
    appName: string;
    language: string;
    tagline: string;
    motto: string;
    copyright: string;
    educationalNote: string;
    backToWelcome: string;
    logout: string;
    userAccount: string;
    adminAccount: string;
    welcomeUser: string;
    all: string;
    date: string;
    status: string;
    completed: string;
    demoDataBadge: string;
    rupeesPerQuintal: string;
  };
  nav: {
    welcomeHome: string;
    about: string;
    services: string;
    contact: string;
    home: string;
    cropRecommendation: string;
    cropLibrary: string;
    weather: string;
    mandiPrices: string;
    marketComparison: string;
    fertilizerGuide: string;
    farmingAssistant: string;
    cartTransactions: string;
    adminDashboard: string;
  };
  welcome: {
    heroTitle: string;
    heroSubtitle: string;
    heroDesc: string;
    ctaButton: string;
    exploreServicesBtn: string;
    servicesTitle: string;
    servicesSubtitle: string;
    serviceCropTitle: string;
    serviceCropDesc: string;
    serviceWeatherTitle: string;
    serviceWeatherDesc: string;
    serviceMandiTitle: string;
    serviceMandiDesc: string;
    serviceLibraryTitle: string;
    serviceLibraryDesc: string;
    serviceFertilizerTitle: string;
    serviceFertilizerDesc: string;
    serviceAssistantTitle: string;
    serviceAssistantDesc: string;
    aboutTitle: string;
    aboutSubtitle: string;
    aboutBody1: string;
    aboutBody2: string;
    aboutProblemTitle: string;
    aboutProblemBody: string;
    aboutFeaturesTitle: string;
    aboutFeaturesList: string[];
    aboutTechTitle: string;
    aboutTechList: string[];
    aboutLimitsTitle: string;
    aboutLimitsList: string[];
    contactTitle: string;
    contactSubtitle: string;
    contactPortalTitle: string;
    contactLocationLabel: string;
    contactLocationValue: string;
    contactProjectLabel: string;
    contactProjectValue: string;
    contactLanguagesLabel: string;
    contactLanguagesValue: string;
    contactText: string;
    contactFormTitle: string;
    contactFormNote: string;
    contactNameLabel: string;
    contactNamePlaceholder: string;
    contactEmailLabel: string;
    contactEmailPlaceholder: string;
    contactMessageLabel: string;
    contactMessagePlaceholder: string;
    contactSendBtn: string;
    contactErrRequired: string;
    contactSentTitle: string;
    contactSentBody: string;
  };
  auth: {
    brandSubtitle: string;
    heading: string;
    subheading: string;
    loginTab: string;
    signupTab: string;
    adminTab: string;
    loginTitle: string;
    signupTitle: string;
    adminTitle: string;
    username: string;
    password: string;
    confirmPassword: string;
    usernamePlaceholder: string;
    passwordPlaceholder: string;
    chooseUsernamePlaceholder: string;
    minPasswordPlaceholder: string;
    confirmPasswordPlaceholder: string;
    showPassword: string;
    rememberMe: string;
    loginButton: string;
    signupButton: string;
    adminLoginButton: string;
    adminUsername: string;
    adminPassword: string;
    signingIn: string;
    demoAccountNotice: string;
    adminServerNotice: string;
    adminNotConfiguredHint: string;
    adminSetupTitle: string;
    adminSetupDesc: string;
    adminSetupButton: string;
    adminSetupSuccess: string;
    loginSuccess: string;
    signupSuccess: string;
    signupSuccessHint: string;
    adminLoginSuccess: string;
    errRequired: string;
    errUsernameShort: string;
    errPasswordShort: string;
    errUsernameExists: string;
    errPasswordMismatch: string;
    errInvalidLogin: string;
    errServerUnreachable: string;
  };
  home: {
    heroTitle: string;
    heroSubtitle: string;
    heroMotto: string;
    cropLibraryLabel: string;
    cropLibrarySub: string;
    marketRecordsLabel: string;
    marketRecordsSub: string;
    registeredUsersLabel: string;
    registeredUsersSub: string;
    myTransactionsLabel: string;
    myTransactionsSub: string;
    exploreHeading: string;
    cardCropTitle: string;
    cardCropDesc: string;
    cardWeatherTitle: string;
    cardWeatherDesc: string;
    cardFertilizerTitle: string;
    cardFertilizerDesc: string;
    cardLibraryTitle: string;
    cardLibraryDesc: string;
    cardMandiTitle: string;
    cardMandiDesc: string;
    cardCartTitle: string;
    cardCartDesc: string;
    demoNote: string;
  };
  cropRec: {
    title: string;
    subtitle: string;
    modelLoadedLabel: string;
    treesUnit: string;
    cropsUnit: string;
    uploadModelButton: string;
    modelMissingTitle: string;
    modelMissingBody: string;
    modelErrorPrefix: string;
    formTitle: string;
    loadSampleInputs: string;
    nitrogen: string;
    phosphorus: string;
    potassium: string;
    temperature: string;
    humidity: string;
    ph: string;
    rainfall: string;
    submitButton: string;
    recommendedCrop: string;
    top3Title: string;
    rank: string;
    probabilityLabel: string;
    chartTitle: string;
    warningText: string;
  };
  library: {
    title: string;
    subtitlePrefix: string;
    subtitleSuffix: string;
    searchLabel: string;
    searchPlaceholder: string;
    categoryLabel: string;
    seasonLabel: string;
    showingPrefix: string;
    showingSuffix: string;
    noMatches: string;
    infoNote: string;
  };
  weather: {
    title: string;
    cityLabel: string;
    cityPlaceholder: string;
    fetchLiveButton: string;
    fetching: string;
    useDemoButton: string;
    liveSourceBadge: string;
    liveBannerPrefix: string;
    lastUpdatedLabel: string;
    demoWarning: string;
    fallbackNotice: string;
    errCityEmpty: string;
    errCityNotFound: string;
    errFetchFailed: string;
    locationHeading: string;
    summaryHeading: string;
    temperature: string;
    feelsLike: string;
    humidity: string;
    rainfall: string;
    windSpeed: string;
    uvIndex: string;
    condition: string;
    sunrise: string;
    sunset: string;
    liveForecastHeading: string;
    forecastHeading: string;
    liveForecastCaption: string;
    forecastCaption: string;
    colDate: string;
    colDay: string;
    colCondition: string;
    minMaxLabel: string;
    tipsHeading: string;
    tipNormal: string;
    tipHighRain: string;
    tipHighTemp: string;
    tipHighHumidity: string;
    manualHeading: string;
    updateButton: string;
    conditions: Record<string, string>;
  };
  mandi: {
    title: string;
    sampleSearchPlaceholder: string;
    addToggleOpen: string;
    cropName: string;
    cropPlaceholder: string;
    marketName: string;
    marketPlaceholder: string;
    stateName: string;
    priceLabel: string;
    priceDate: string;
    savePriceButton: string;
    errFieldsRequired: string;
    errInvalidPrice: string;
    savedSuccess: string;
    noRecords: string;
    colCrop: string;
    colMarket: string;
    colPrice: string;
    colDate: string;
    colState: string;
    colSource: string;
    sampleHeading: string;
    samplePriceCol: string;
    sampleTypeCol: string;
  };
  comparison: {
    title: string;
    subtitle: string;
    selectCrop: string;
    noData: string;
    highestPrice: string;
    lowestPrice: string;
    priceDifference: string;
    chartTitleSuffix: string;
    colMarket: string;
    colAvgPrice: string;
    caption: string;
  };
  fertilizer: {
    title: string;
    subtitle: string;
    infoBanner: string;
    commonSource: string;
    nTitle: string;
    nDesc: string;
    nSource: string;
    pTitle: string;
    pDesc: string;
    pSource: string;
    kTitle: string;
    kDesc: string;
    kSource: string;
    formTitle: string;
    rangeHint: string;
    resetButton: string;
    presetsLabel: string;
    presetLowN: string;
    presetLowP: string;
    presetLowK: string;
    presetBalanced: string;
    cropGroupLabel: string;
    cropGroups: string[];
    cropGroupNotes: string[];
    stageLabel: string;
    stages: string[];
    stageTips: string[];
    analyzeButton: string;
    analysisTitle: string;
    selectedStage: string;
    levelLow: string;
    levelMid: string;
    levelHigh: string;
    bandLow: string;
    bandMid: string;
    bandHigh: string;
    suggestionsHeading: string;
    suggestionsSubtitle: string;
    conventionalLabel: string;
    organicLabel: string;
    nSuggestLowConv: string;
    nSuggestLowOrg: string;
    nSuggestMidConv: string;
    nSuggestMidOrg: string;
    nSuggestHighConv: string;
    nSuggestHighOrg: string;
    pSuggestLowConv: string;
    pSuggestLowOrg: string;
    pSuggestMidConv: string;
    pSuggestMidOrg: string;
    pSuggestHighConv: string;
    pSuggestHighOrg: string;
    kSuggestLowConv: string;
    kSuggestLowOrg: string;
    kSuggestMidConv: string;
    kSuggestMidOrg: string;
    kSuggestHighConv: string;
    kSuggestHighOrg: string;
    timingHeading: string;
    fieldTipsHeading: string;
    fieldTips: string[];
    warningText: string;
  };
  assistant: {
    title: string;
    subtitle: string;
    clearChat: string;
    offlineNote: string;
    welcomeMessage: string;
    emptyState: string;
    quickPromptsLabel: string;
    quickPrompts: string[];
    placeholder: string;
    sendButton: string;
    answers: Record<AssistantAnswerKey, string>;
  };
  cart: {
    title: string;
    infoBanner: string;
    addItemHeading: string;
    itemName: string;
    itemPlaceholder: string;
    quantity: string;
    unitPrice: string;
    addButton: string;
    errItemRequired: string;
    addedSuccess: string;
    yourCartHeading: string;
    emptyCart: string;
    colItem: string;
    colQty: string;
    colUnitPrice: string;
    colTotal: string;
    remove: string;
    grandTotal: string;
    completeButton: string;
    clearCartButton: string;
    transactionSaved: string;
    historyHeading: string;
    noTransactions: string;
    totalTransactions: string;
    totalAmount: string;
  };
  admin: {
    title: string;
    accessDenied: string;
    loggedInBanner: string;
    registeredUsers: string;
    transactions: string;
    totalValue: string;
    usersTableHeading: string;
    noUsers: string;
    colId: string;
    colUsername: string;
    colCreatedAt: string;
    allTransactionsHeading: string;
    noTransactions: string;
    colTotalAmount: string;
    colDate: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  en: {
    common: {
      appName: "AgroMaxx",
      language: "Language",
      tagline: "Smart Crop Recommendation & Market Insights Portal",
      motto: "Helping farmers make informed decisions.",
      copyright: "© AgroMaxx Smart Agriculture Information Portal",
      educationalNote: "Educational & demo portal. Always confirm crop, fertilizer, and market decisions with local Krishi Vigyan Kendra (KVK) experts.",
      backToWelcome: "Back",
      logout: "Logout",
      userAccount: "Farmer Account",
      adminAccount: "Administrator",
      welcomeUser: "Welcome back",
      all: "All",
      date: "Date",
      status: "Status",
      completed: "Completed",
      demoDataBadge: "Demo Data",
      rupeesPerQuintal: "₹ per quintal",
    },
    nav: {
      welcomeHome: "Home",
      about: "About Us",
      services: "Farmer Services",
      contact: "Contact",
      home: "Home",
      cropRecommendation: "Crop Recommendation",
      cropLibrary: "Crop Library",
      weather: "Weather",
      mandiPrices: "Mandi Prices",
      marketComparison: "Market Comparison",
      fertilizerGuide: "Fertilizer Guide",
      farmingAssistant: "Farming Assistant",
      cartTransactions: "Cart & Transactions",
      adminDashboard: "Admin Dashboard",
    },
    welcome: {
      heroTitle: "Smart Farming Starts With Better Data",
      heroSubtitle: "AgroMaxx: Crop Recommendation, Weather & Market Insights",
      heroDesc:
        "Explore soil-based crop predictions, live 7-day weather forecasts, 119 Indian crop guides, mandi price analytics, NPK fertilizer screening, and an offline multilingual farming assistant.",
      ctaButton: "Login / Register",
      exploreServicesBtn: "Explore Services",
      servicesTitle: "Our Farmer Services",
      servicesSubtitle: "Select any service card below to try a live interactive preview before signing in.",
      serviceCropTitle: "Crop Recommendation",
      serviceCropDesc: "Get suitable crop suggestions for better farming decisions using soil and weather parameters.",
      serviceWeatherTitle: "Weather Information",
      serviceWeatherDesc: "Understand weather conditions, rainfall, humidity and 7-day forecasts.",
      serviceMandiTitle: "Mandi Prices",
      serviceMandiDesc: "Explore agricultural market price records, charts and cross-market comparisons.",
      serviceLibraryTitle: "Crop Library",
      serviceLibraryDesc: "Explore Indian crop information, growing seasons and categories.",
      serviceFertilizerTitle: "Fertilizer Guide",
      serviceFertilizerDesc: "Learn about NPK nutrients, crop nutrition and soil screening bands.",
      serviceAssistantTitle: "Farming Assistant",
      serviceAssistantDesc: "Get quick answers to common farming questions from the offline keyword assistant.",
      aboutTitle: "About AgroMaxx",
      aboutSubtitle: "A multilingual smart agriculture information portal built to simplify seasonal crop planning.",
      aboutBody1: "AgroMaxx brings soil nutrition, crop catalogues, weather lookup, and market analytics together in English, Hindi, and Marathi.",
      aboutBody2: "Farmers can test soil inputs against a Random Forest crop model, browse 119 Indian crops, inspect simulated mandi trends, and maintain local purchase records without complex setup.",
      aboutProblemTitle: "Why AgroMaxx?",
      aboutProblemBody: "Many growers rely on scattered sources when deciding what to sow, how to balance fertilizers, and which nearby market offers a stronger rate. Bringing these tools into one clear portal reduces guesswork during critical sowing and selling windows.",
      aboutFeaturesTitle: "Key Capabilities",
      aboutFeaturesList: [
        "Client-side Random Forest model predicting top 3 suitable crops from N, P, K, temperature, humidity, pH, and rainfall.",
        "119-crop Indian library with instant search, category filters, hover tooltips, and care modals.",
        "Live Open-Meteo weather lookup with automatic demo fallback and manual override.",
        "Interactive Mandi Price analytics with crop rail, KPI cards, charts, and cross-market comparisons.",
        "Rule-based NPK fertilizer guide with conventional and organic suggestions.",
        "Offline keyword farming assistant supporting English, Hindi, and Marathi.",
      ],
      aboutTechTitle: "How It Works",
      aboutTechList: [
        "Built with React, TypeScript, Tailwind CSS, and Recharts for responsive dashboards.",
        "Random Forest decision-tree JSON loaded directly in the browser for fast offline prediction.",
        "Open-Meteo geocoding and forecast APIs fetch real-time local conditions on demand.",
        "Express backend handles server-side admin verification with timing-safe checks and in-memory tokens.",
      ],
      aboutLimitsTitle: "Important Limitations & Disclaimers",
      aboutLimitsList: [
        "Mandi analytics include simulated demo prices for planning practice — they are not live government Agmarknet feeds.",
        "Farmer accounts, cart items, and transaction logs are stored locally in your browser (localStorage) for demonstration.",
        "Crop and NPK recommendations are educational screening tools; verify dosages with a certified soil lab or KVK agronomist.",
      ],
      contactTitle: "Contact & Portal Info",
      contactSubtitle: "Reach out with questions, feedback, or suggestions for AgroMaxx.",
      contactPortalTitle: "Portal Details",
      contactLocationLabel: "Focus Region",
      contactLocationValue: "Maharashtra & All India",
      contactProjectLabel: "Portal Scope",
      contactProjectValue: "Smart Agriculture Information & Demo Analytics",
      contactLanguagesLabel: "Languages",
      contactLanguagesValue: "English, हिन्दी (Hindi), मराठी (Marathi)",
      contactText: "Sign in or create a local farmer account to save market records and manage your cart.",
      contactFormTitle: "Send Local Feedback",
      contactFormNote: "Demo form — validates input locally without sending external emails.",
      contactNameLabel: "Your Name",
      contactNamePlaceholder: "Enter your name",
      contactEmailLabel: "Email or Phone (optional)",
      contactEmailPlaceholder: "name@example.com",
      contactMessageLabel: "Message",
      contactMessagePlaceholder: "Share your feedback or question...",
      contactSendBtn: "Send Feedback",
      contactErrRequired: "Please enter both your name and a message.",
      contactSentTitle: "Thank you for your feedback!",
      contactSentBody: "Your note was recorded in this demo session.",
    },
    auth: {
      brandSubtitle: "SMART AGRICULTURE PORTAL",
      heading: "Access Your Farming Workspace",
      subheading: "Sign in, create a local farmer account, or open Admin access.",
      loginTab: "Login",
      signupTab: "Sign Up",
      adminTab: "Admin",
      loginTitle: "Farmer Sign In",
      signupTitle: "Create Farmer Account",
      adminTitle: "Administrator Login",
      username: "Username",
      password: "Password",
      confirmPassword: "Confirm Password",
      usernamePlaceholder: "Enter username",
      passwordPlaceholder: "Enter password",
      chooseUsernamePlaceholder: "Choose a username (min 3 chars)",
      minPasswordPlaceholder: "Minimum 6 characters",
      confirmPasswordPlaceholder: "Re-enter password",
      showPassword: "Toggle password visibility",
      rememberMe: "Remember username on this device",
      loginButton: "Sign In",
      signupButton: "Create Account",
      adminLoginButton: "Sign In as Admin",
      adminUsername: "Admin Username",
      adminPassword: "Admin Password",
      signingIn: "Please wait...",
      demoAccountNotice: "Farmer accounts are stored locally in this browser with Web Crypto PBKDF2 hashing.",
      adminServerNotice: "Admin credentials are verified strictly on the server and never stored in browser code.",
      adminNotConfiguredHint: "No admin password is set on the server yet. Set AGROMAXX_ADMIN_PASSWORD in Secrets, or claim initial preview setup below.",
      adminSetupTitle: "First-Time Admin Setup",
      adminSetupDesc: "Create a temporary server-side admin password for this preview session (overridden if AGROMAXX_ADMIN_PASSWORD is set).",
      adminSetupButton: "Set Admin Password & Enter",
      adminSetupSuccess: "Admin password configured and signed in.",
      loginSuccess: "Signed in successfully.",
      signupSuccess: "Account created! You can now sign in.",
      signupSuccessHint: "Switch to the Login tab to enter your workspace.",
      adminLoginSuccess: "Admin signed in successfully.",
      errRequired: "Please fill in all required fields.",
      errUsernameShort: "Username must be at least 3 characters.",
      errPasswordShort: "Password must be at least 6 characters.",
      errUsernameExists: "That username is already registered in this browser.",
      errPasswordMismatch: "Passwords do not match.",
      errInvalidLogin: "Invalid username or password.",
      errServerUnreachable: "Could not reach the server. Please try again.",
    },
    home: {
      heroTitle: "Welcome to AgroMaxx",
      heroSubtitle: "Your workspace for smarter crop, weather, and market planning.",
      heroMotto: "Practical insights for every season.",
      cropLibraryLabel: "Crop Library",
      cropLibrarySub: "Indian crop profiles",
      marketRecordsLabel: "Saved Prices",
      marketRecordsSub: "Local mandi records",
      registeredUsersLabel: "Local Users",
      registeredUsersSub: "In this browser",
      myTransactionsLabel: "My Transactions",
      myTransactionsSub: "Completed logs",
      exploreHeading: "Explore AgroMaxx Tools",
      cardCropTitle: "Crop Recommendation",
      cardCropDesc: "Run soil NPK, pH, temperature, humidity, and rainfall through the Random Forest model.",
      cardWeatherTitle: "Weather Information",
      cardWeatherDesc: "Check live Open-Meteo conditions and 7-day forecasts for your city.",
      cardFertilizerTitle: "Fertilizer Guide",
      cardFertilizerDesc: "Understand NPK nutrients and basic fertilizer selection guidance.",
      cardLibraryTitle: "Crop Library",
      cardLibraryDesc: "Explore information about Indian crops, their seasons and categories.",
      cardMandiTitle: "Mandi Prices",
      cardMandiDesc: "Explore saved mandi prices and compare crop prices across markets.",
      cardCartTitle: "Cart & Transactions",
      cardCartDesc: "Manage your cart and maintain local transaction records (no payments).",
      demoNote: "Note: Saved accounts, cart items, and market entries are stored locally in your browser. Mandi charts use simulated demo data alongside your entries.",
    },
    cropRec: {
      title: "Crop Recommendation",
      subtitle: "Enter soil nutrient and weather readings to predict the top 3 suitable crops.",
      modelLoadedLabel: "Model ready",
      treesUnit: "trees",
      cropsUnit: "crops",
      uploadModelButton: "Upload custom crop_model.json",
      modelMissingTitle: "Crop model file not found",
      modelMissingBody: "Upload a valid crop_model.json Random Forest file to run predictions.",
      modelErrorPrefix: "Prediction error",
      formTitle: "Soil & Weather Inputs",
      loadSampleInputs: "Load Rice sample inputs",
      nitrogen: "Nitrogen (N)",
      phosphorus: "Phosphorus (P)",
      potassium: "Potassium (K)",
      temperature: "Temperature (°C)",
      humidity: "Humidity (%)",
      ph: "Soil pH",
      rainfall: "Rainfall (mm)",
      submitButton: "Recommend Crop",
      recommendedCrop: "Recommended Crop",
      top3Title: "Top 3 Crop Matches",
      rank: "Rank",
      probabilityLabel: "confidence",
      chartTitle: "Top 3 Prediction Probabilities",
      warningText: "Predictions are generated by a demo Random Forest model for educational planning. Confirm final crop selection with local soil testing and KVK guidance.",
    },
    library: {
      title: "Crop Library",
      subtitlePrefix: "Browse",
      subtitleSuffix: "Indian crop profiles with seasons, categories, and quick care tips.",
      searchLabel: "Search Crops",
      searchPlaceholder: "Search by crop name, category, or season...",
      categoryLabel: "Category",
      seasonLabel: "Season",
      showingPrefix: "Showing",
      showingSuffix: "crop entries",
      noMatches: "No crops matched your search and category filter.",
      infoNote: "Hover over any crop card (or click it) to inspect water needs, suitable soil types, and basic nutrition tips.",
    },
    weather: {
      title: "Weather Information",
      cityLabel: "City / Town",
      cityPlaceholder: "e.g., Nashik, Pune, Nagpur, Delhi",
      fetchLiveButton: "Fetch Live Weather",
      fetching: "Fetching live weather from Open-Meteo...",
      useDemoButton: "Use Demo",
      liveSourceBadge: "Live Open-Meteo",
      liveBannerPrefix: "Showing live weather data for",
      lastUpdatedLabel: "updated",
      demoWarning: "Showing simulated demo weather data. Search a city and click Fetch Live Weather for real-time Open-Meteo readings.",
      fallbackNotice: "Switched to demo fallback data so you can continue exploring.",
      errCityEmpty: "Please enter a city or town name.",
      errCityNotFound: "City not found. Try a larger nearby town or district name.",
      errFetchFailed: "Could not reach Open-Meteo right now. Check your connection.",
      locationHeading: "Location",
      summaryHeading: "Current Conditions",
      temperature: "Temperature",
      feelsLike: "Feels like",
      humidity: "Humidity",
      rainfall: "Rainfall",
      windSpeed: "Wind Speed",
      uvIndex: "UV Index",
      condition: "Condition",
      sunrise: "Sunrise",
      sunset: "Sunset",
      liveForecastHeading: "Live 7-Day Forecast",
      forecastHeading: "Sample 7-Day Forecast (Demo)",
      liveForecastCaption: "Live daily forecast provided by Open-Meteo (temperatures in °C, rainfall in mm).",
      forecastCaption: "Deterministic sample forecast for offline practice (not live meteorological data).",
      colDate: "Date",
      colDay: "Day",
      colCondition: "Condition",
      minMaxLabel: "Min / Max",
      tipsHeading: "Field Advisory",
      tipNormal: "Conditions look moderate for routine scouting, weeding, and light irrigation.",
      tipHighRain: "Heavy rainfall indicated — ensure proper field drainage and pause fertilizer top-dressing or spraying.",
      tipHighTemp: "High temperature — schedule irrigation for early morning or late evening to reduce evaporation stress.",
      tipHighHumidity: "High humidity — monitor leaves closely for fungal blight or mildew and keep canopy airflow clear.",
      manualHeading: "Manual / Demo Weather Override",
      updateButton: "Save Demo Weather",
      conditions: {
        Sunny: "Sunny",
        "Partly Cloudy": "Partly Cloudy",
        Cloudy: "Cloudy",
        Rainy: "Rainy",
        Thunderstorm: "Thunderstorm",
        Foggy: "Foggy",
      },
    },
    mandi: {
      title: "Mandi Prices",
      sampleSearchPlaceholder: "Filter crop or market...",
      addToggleOpen: "Add Market Price Record",
      cropName: "Crop Name",
      cropPlaceholder: "e.g., Onion",
      marketName: "Market / Mandi",
      marketPlaceholder: "e.g., Lasalgaon",
      stateName: "State",
      priceLabel: "Price (₹/quintal)",
      priceDate: "Date",
      savePriceButton: "Save Price",
      errFieldsRequired: "Please enter both crop name and market name.",
      errInvalidPrice: "Please enter a valid price greater than zero.",
      savedSuccess: "Market price saved locally!",
      noRecords: "No saved records match this filter yet.",
      colCrop: "Crop",
      colMarket: "Market",
      colPrice: "Price (₹/qtl)",
      colDate: "Date",
      colState: "State",
      colSource: "Source",
      sampleHeading: "Simulated Demo Price Quotes",
      samplePriceCol: "Demo Price (₹/qtl)",
      sampleTypeCol: "Data Type",
    },
    comparison: {
      title: "Market Comparison",
      subtitle: "Compare your saved mandi prices for any crop across different markets.",
      selectCrop: "Select Crop",
      noData: "No saved market price records yet. Add entries on the Mandi Prices page to compare them here.",
      highestPrice: "Highest Average",
      lowestPrice: "Lowest Average",
      priceDifference: "Price Spread",
      chartTitleSuffix: "Average Price by Market",
      colMarket: "Market",
      colAvgPrice: "Average Price (₹/qtl)",
      caption: "Calculated from saved local market records in your browser.",
    },
    fertilizer: {
      title: "Fertilizer & NPK Guide",
      subtitle: "Screen soil N, P, K readings to review general nutrient bands and practical organic/conventional options.",
      infoBanner: "Educational screening guide only — exact dosages should always follow a certified soil health card and local agronomist advice.",
      commonSource: "Common sources",
      nTitle: "Nitrogen (N)",
      nDesc: "Drives lush leafy growth, stem vigour, and healthy green chlorophyll.",
      nSource: "Urea, Ammonium Sulphate, Vermicompost, Green Manure",
      pTitle: "Phosphorus (P)",
      pDesc: "Supports strong root development, flowering, and seed formation.",
      pSource: "DAP, SSP, Rock Phosphate, Bone Meal",
      kTitle: "Potassium (K)",
      kDesc: "Improves water regulation, stalk strength, disease tolerance, and fruit quality.",
      kSource: "MOP, SOP, Wood Ash, Composted Banana Peel",
      formTitle: "NPK Soil Screening Tool",
      rangeHint: "Typical screening ranges: Low (< 30), Medium (30–80), High (> 80).",
      resetButton: "Reset",
      presetsLabel: "Quick examples:",
      presetLowN: "Low Nitrogen",
      presetLowP: "Low Phosphorus",
      presetLowK: "Low Potassium",
      presetBalanced: "Balanced",
      cropGroupLabel: "Crop Group",
      cropGroups: ["Cereals & Millets", "Pulses & Legumes", "Vegetables & Fruits", "Oilseeds & Cash Crops"],
      cropGroupNotes: [
        "Split nitrogen into basal and active tillering doses to reduce leaching.",
        "Legumes fix atmospheric nitrogen via root nodules — focus on phosphorus and starter N.",
        "Higher potassium supports fruit sizing, flavour, and post-harvest shelf life.",
        "Sulphur and balanced micronutrients often improve oilseed yield and cotton boll retention.",
      ],
      stageLabel: "Growth Stage",
      stages: [
        "Basal / Before Sowing",
        "Early Vegetative",
        "Active Growth / Tillering",
        "Flowering & Fruiting",
      ],
      stageTips: [
        "Incorporate phosphorus, potassium, and well-decomposed compost thoroughly before sowing.",
        "Provide light starter nutrients and maintain consistent soil moisture for root establishment.",
        "Apply split nitrogen top-dressing when soil is moist (avoid right before heavy rain).",
        "Emphasise potassium and micronutrients; avoid excess nitrogen that delays maturity.",
      ],
      analyzeButton: "Analyse NPK Levels",
      analysisTitle: "Nutrient Screening Summary",
      selectedStage: "Stage",
      levelLow: "Low",
      levelMid: "Medium",
      levelHigh: "High",
      bandLow: "Below 30 — consider replenishment after soil testing.",
      bandMid: "30 to 80 — moderate band; maintain with split, balanced nutrition.",
      bandHigh: "Above 80 — sufficient/high; avoid over-application to save cost and protect soil.",
      suggestionsHeading: "Practical Nutrient Options",
      suggestionsSubtitle: "General educational guidance comparing conventional and organic practices.",
      conventionalLabel: "Conventional practice",
      organicLabel: "Organic / integrated option",
      nSuggestLowConv: "Apply a split dose of Urea or Ammonium Sulphate according to soil test recommendations.",
      nSuggestLowOrg: "Incorporate FYM, vermicompost, neem cake, or leguminous green manure before top-dressing.",
      nSuggestMidConv: "Maintain moderate split Urea doses timed with active vegetative growth.",
      nSuggestMidOrg: "Top-dress with vermicompost or composted manure alongside mulching.",
      nSuggestHighConv: "Pause or cut back extra nitrogen to prevent lodging and excess vegetative growth.",
      nSuggestHighOrg: "Focus on carbon-rich mulch and balanced crop rotation without extra N cakes.",
      pSuggestLowConv: "Apply basal SSP or DAP placed near the root zone at sowing.",
      pSuggestLowOrg: "Use rock phosphate mixed with compost and phosphate-solubilising bacteria (PSB).",
      pSuggestMidConv: "Use moderate basal NPK or SSP as recommended for your crop group.",
      pSuggestMidOrg: "Enrich compost with PSB biofertilizer to sustain phosphorus availability.",
      pSuggestHighConv: "Skip extra phosphate fertilizers this season to avoid micronutrient lock-up.",
      pSuggestHighOrg: "Rely on living soil microbes and crop residue recycling.",
      kSuggestLowConv: "Apply MOP or Sulphate of Potash (for chloride-sensitive crops) in split or basal doses.",
      kSuggestLowOrg: "Add wood ash (sparingly on alkaline soils), potash-rich compost, or KSB biofertilizer.",
      kSuggestMidConv: "Maintain balanced potassium during vegetative and pre-flowering stages.",
      kSuggestMidOrg: "Return healthy crop residues and apply matured compost to replenish potash.",
      kSuggestHighConv: "Hold extra potash applications; monitor calcium and magnesium balance.",
      kSuggestHighOrg: "Continue regular organic matter cycling without additional potash concentrates.",
      timingHeading: "Timing & Crop Context",
      fieldTipsHeading: "Safe Field Practices",
      fieldTips: [
        "Always apply fertilizers to moist soil — never to completely dry cracked fields.",
        "Avoid top-dressing immediately before heavy rain to prevent runoff loss.",
        "Follow label precautions and keep granular fertilizers dry and out of children’s reach.",
        "Test soil every 2–3 seasons to track pH and secondary micronutrients.",
      ],
      warningText: "These bands are simplified reference indicators only. Always verify exact fertilizer types and quantities with a certified soil testing lab or agricultural officer.",
    },
    assistant: {
      title: "Offline Farming Assistant",
      subtitle: "Ask quick questions about crops, fertilizers, weather, mandi prices, or soil testing.",
      clearChat: "Clear Chat",
      offlineNote: "Runs completely offline using keyword matching — no external AI server or internet required.",
      welcomeMessage: "Namaste! I am your offline AgroMaxx assistant. Ask me about crop recommendations, NPK fertilizers, weather forecasts, mandi prices, or soil health.",
      emptyState: "Chat cleared. Type a question or tap a quick prompt below.",
      quickPromptsLabel: "Try asking:",
      quickPrompts: [
        "How do I recommend a crop?",
        "What is NPK fertilizer?",
        "Where are mandi prices?",
        "Weather forecast tips",
      ],
      placeholder: "Ask a farming question in English, Hindi, or Marathi...",
      sendButton: "Send",
      answers: {
        greeting: "Namaste! Ask me about crop selection, NPK fertilizers, soil pH, weather conditions, or mandi price trends.",
        crop: "Open the Crop Recommendation page and enter N, P, K, temperature, humidity, soil pH, and rainfall. AgroMaxx runs a Random Forest model right in your browser and shows the top 3 matches.",
        fertilizer: "Balanced nutrition covers Nitrogen (leaf growth), Phosphorus (roots & flowers), and Potassium (strength & immunity). Use the Fertilizer Guide page to screen your N-P-K levels and see organic and conventional options.",
        mandi: "Visit Mandi Prices to explore simulated market price charts by crop and district, or log your own quotes. Then open Market Comparison to compare averages side by side.",
        weather: "Use the Weather page to search your city for live Open-Meteo conditions and a 7-day forecast, including field tips for rain, heat, and humidity.",
        soil: "Test soil pH and NPK before sowing. Most Indian field crops prefer pH 6.0 to 7.5. Acidic soils can be managed with agricultural lime, while alkaline soils benefit from gypsum and organic matter.",
        library: "Open the Crop Library page to browse 119 Indian crops filtered by category and season. Hover or tap any card to see water needs, soil type, and nutrient notes.",
        cart: "Use Cart & Transactions to track seeds, tools, or inputs with quantities and unit prices. Everything is saved locally in your browser with no real payment processing.",
        default: "I can help with crop recommendations, NPK fertilizers, mandi prices, weather forecasts, soil pH, the 119-crop library, and local cart records. Try asking about one of those topics!",
      },
    },
    cart: {
      title: "Cart & Local Transactions",
      infoBanner: "Local record-keeping tool only — no real online payments or orders are processed.",
      addItemHeading: "Add Input or Produce Item",
      itemName: "Item Name",
      itemPlaceholder: "e.g., Urea Bag (45 kg)",
      quantity: "Quantity",
      unitPrice: "Unit Price (₹)",
      addButton: "Add to Cart",
      errItemRequired: "Please enter an item name.",
      addedSuccess: "Item added to cart.",
      yourCartHeading: "Current Cart",
      emptyCart: "Your cart is empty. Add an item above to start a record.",
      colItem: "Item",
      colQty: "Qty",
      colUnitPrice: "Unit Price",
      colTotal: "Total",
      remove: "Remove",
      grandTotal: "Grand Total",
      completeButton: "Save as Transaction",
      clearCartButton: "Clear Cart",
      transactionSaved: "Saved to your local transaction history.",
      historyHeading: "Transaction History",
      noTransactions: "No completed local transactions yet.",
      totalTransactions: "Total Records",
      totalAmount: "Total Recorded Value",
    },
    admin: {
      title: "Admin Dashboard",
      accessDenied: "Access denied. Please sign in with verified administrator credentials.",
      loggedInBanner: "Verified administrator session active (token held in memory only).",
      registeredUsers: "Local Users",
      transactions: "All Transactions",
      totalValue: "Total Value",
      usersTableHeading: "Registered Local Users",
      noUsers: "No local farmer accounts have been registered in this browser yet.",
      colId: "ID",
      colUsername: "Username",
      colCreatedAt: "Created At",
      allTransactionsHeading: "All Local Transactions",
      noTransactions: "No transactions recorded yet.",
      colTotalAmount: "Total Amount",
      colDate: "Date",
    },
  },
  hi: {
    common: {
      appName: "AgroMaxx",
      language: "भाषा",
      tagline: "स्मार्ट फसल अनुशंसा और मंडी विश्लेषण पोर्टल",
      motto: "किसानों को सही निर्णय लेने में सहायता।",
      copyright: "© AgroMaxx स्मार्ट कृषि सूचना पोर्टल",
      educationalNote: "शैक्षिक और डेमो पोर्टल। अंतिम फसल, खाद व बाज़ार निर्णय अपने स्थानीय कृषि विज्ञान केंद्र (KVK) विशेषज्ञों से सत्यापित करें।",
      backToWelcome: "वापस",
      logout: "लॉगआउट",
      userAccount: "किसान खाता",
      adminAccount: "प्रशासक",
      welcomeUser: "पुनः स्वागत है",
      all: "सभी",
      date: "तिथि",
      status: "स्थिति",
      completed: "पूर्ण",
      demoDataBadge: "डेमो डेटा",
      rupeesPerQuintal: "₹ प्रति क्विंटल",
    },
    nav: {
      welcomeHome: "होम",
      about: "हमारे बारे में",
      services: "किसान सेवाएं",
      contact: "संपर्क",
      home: "होम",
      cropRecommendation: "फसल अनुशंसा",
      cropLibrary: "फसल पुस्तकालय",
      weather: "मौसम",
      mandiPrices: "मंडी भाव",
      marketComparison: "बाज़ार तुलना",
      fertilizerGuide: "उर्वरक मार्गदर्शिका",
      farmingAssistant: "कृषि सहायक",
      cartTransactions: "कार्ट व लेनदेन",
      adminDashboard: "एडमिन डैशबोर्ड",
    },
    welcome: {
      heroTitle: "बेहतर डेटा से शुरू होती है स्मार्ट खेती",
      heroSubtitle: "AgroMaxx: फसल अनुशंसा, मौसम और मंडी जानकारी",
      heroDesc:
        "मिट्टी आधारित फसल पूर्वानुमान, 7-दिन का लाइव मौसम पूर्वानुमान, 119 भारतीय फसलों की जानकारी, मंडी भाव चार्ट, NPK खाद जांच और ऑफ़लाइन कृषि सहायक का उपयोग करें।",
      ctaButton: "लॉगिन / पंजीकरण",
      exploreServicesBtn: "सेवाएं देखें",
      servicesTitle: "हमारी किसान सेवाएं",
      servicesSubtitle: "लॉगिन से पहले लाइव प्रीव्यू देखने के लिए किसी भी सेवा कार्ड पर क्लिक करें।",
      serviceCropTitle: "फसल अनुशंसा",
      serviceCropDesc: "मिट्टी और मौसम मापदंडों के आधार पर उपयुक्त फसल सुझाव पाएं।",
      serviceWeatherTitle: "मौसम जानकारी",
      serviceWeatherDesc: "वर्षा, आर्द्रता, तापमान और 7-दिन का पूर्वानुमान देखें।",
      serviceMandiTitle: "मंडी भाव",
      serviceMandiDesc: "कृषि बाज़ार भाव रिकॉर्ड, चार्ट और बाज़ार तुलना देखें।",
      serviceLibraryTitle: "फसल पुस्तकालय",
      serviceLibraryDesc: "भारतीय फसलों, मौसम और श्रेणियों की जानकारी खोजें।",
      serviceFertilizerTitle: "उर्वरक मार्गदर्शिका",
      serviceFertilizerDesc: "NPK पोषक तत्वों और मिट्टी जांच स्तरों को समझें।",
      serviceAssistantTitle: "कृषि सहायक",
      serviceAssistantDesc: "ऑफ़लाइन कीवर्ड सहायक से खेती से जुड़े सामान्य उत्तर पाएं।",
      aboutTitle: "AgroMaxx के बारे में",
      aboutSubtitle: "मौसमी फसल योजना को आसान बनाने वाला बहुभाषी कृषि सूचना पोर्टल।",
      aboutBody1: "AgroMaxx अंग्रेज़ी, हिन्दी और मराठी में मिट्टी पोषण, फसल सूची, मौसम और बाज़ार विश्लेषण को एक जगह लाता है।",
      aboutBody2: "किसान Random Forest मॉडल से फसल सुझाव जांच सकते हैं, 119 फसलों को देख सकते हैं और स्थानीय लेनदेन रिकॉर्ड रख सकते हैं।",
      aboutProblemTitle: "AgroMaxx क्यों?",
      aboutProblemBody: "बुवाई से पहले कौन सी फसल लगाएं, कितनी खाद दें और किस मंडी में बेहतर भाव है — इन सवालों के लिए अलग-अलग स्रोतों पर निर्भर रहना पड़ता है। AgroMaxx इन्हें एक सरल पोर्टल में लाता है।",
      aboutFeaturesTitle: "मुख्य सुविधाएं",
      aboutFeaturesList: [
        "N, P, K, तापमान, आर्द्रता, pH और वर्षा से शीर्ष 3 फसलें सुझाने वाला Random Forest मॉडल।",
        "त्वरित खोज, श्रेणी फ़िल्टर और देखभाल जानकारी के साथ 119 भारतीय फसलों का पुस्तकालय।",
        "लाइव Open-Meteo मौसम खोज और डेमो फॉलबैक विकल्प।",
        "मंडी भाव डैशबोर्ड, KPI कार्ड, चार्ट और बाज़ार तुलना।",
        "पारंपरिक और जैविक विकल्पों के साथ NPK उर्वरक मार्गदर्शिका।",
        "अंग्रेज़ी, हिन्दी और मराठी समर्थित ऑफ़लाइन कृषि सहायक।",
      ],
      aboutTechTitle: "यह कैसे काम करता है",
      aboutTechList: [
        "React, TypeScript, Tailwind CSS और Recharts से निर्मित।",
        "तेज़ ऑफ़लाइन पूर्वानुमान के लिए ब्राउज़र में चलने वाला Random Forest मॉडल।",
        "लाइव स्थानीय मौसम के लिए Open-Meteo API।",
        "सुरक्षित एडमिन सत्यापन के लिए Express सर्वर।",
      ],
      aboutLimitsTitle: "महत्वपूर्ण सीमाएं",
      aboutLimitsList: [
        "मंडी चार्ट में अभ्यास हेतु डेमो भाव शामिल हैं — ये लाइव सरकारी भाव नहीं हैं।",
        "खाते, कार्ट और लेनदेन केवल आपके ब्राउज़र (localStorage) में सहेजे जाते हैं।",
        "अंतिम निर्णय के लिए प्रमाणित मिट्टी परीक्षण व KVK सलाह अवश्य लें।",
      ],
      contactTitle: "संपर्क और पोर्टल जानकारी",
      contactSubtitle: "AgroMaxx के बारे में अपने सुझाव या प्रश्न साझा करें।",
      contactPortalTitle: "पोर्टल विवरण",
      contactLocationLabel: "प्रमुख क्षेत्र",
      contactLocationValue: "महाराष्ट्र और संपूर्ण भारत",
      contactProjectLabel: "पोर्टल दायरा",
      contactProjectValue: "स्मार्ट कृषि सूचना एवं डेमो विश्लेषण",
      contactLanguagesLabel: "भाषाएं",
      contactLanguagesValue: "English, हिन्दी, मराठी",
      contactText: "बाज़ार रिकॉर्ड और कार्ट सहेजने के लिए किसान खाता बनाएं या लॉगिन करें।",
      contactFormTitle: "स्थानीय फ़ीडबैक भेजें",
      contactFormNote: "डेमो फ़ॉर्म — कोई बाहरी ईमेल नहीं भेजा जाता।",
      contactNameLabel: "आपका नाम",
      contactNamePlaceholder: "अपना नाम लिखें",
      contactEmailLabel: "ईमेल या फ़ोन (वैकल्पिक)",
      contactEmailPlaceholder: "name@example.com",
      contactMessageLabel: "संदेश",
      contactMessagePlaceholder: "अपना प्रश्न या सुझाव लिखें...",
      contactSendBtn: "फ़ीडबैक भेजें",
      contactErrRequired: "कृपया नाम और संदेश दोनों भरें।",
      contactSentTitle: "आपके सुझाव के लिए धन्यवाद!",
      contactSentBody: "आपका संदेश इस डेमो सत्र में दर्ज कर लिया गया है।",
    },
    auth: {
      brandSubtitle: "स्मार्ट कृषि पोर्टल",
      heading: "अपने कृषि कार्यक्षेत्र में प्रवेश करें",
      subheading: "लॉगिन करें, नया किसान खाता बनाएं या एडमिन प्रवेश खोलें।",
      loginTab: "लॉगिन",
      signupTab: "साइन अप",
      adminTab: "एडमिन",
      loginTitle: "किसान लॉगिन",
      signupTitle: "नया किसान खाता बनाएं",
      adminTitle: "प्रशासक लॉगिन",
      username: "यूज़रनेम",
      password: "पासवर्ड",
      confirmPassword: "पासवर्ड की पुष्टि करें",
      usernamePlaceholder: "यूज़रनेम दर्ज करें",
      passwordPlaceholder: "पासवर्ड दर्ज करें",
      chooseUsernamePlaceholder: "कम से कम 3 अक्षर",
      minPasswordPlaceholder: "कम से कम 6 अक्षर",
      confirmPasswordPlaceholder: "पासवर्ड दोबारा दर्ज करें",
      showPassword: "पासवर्ड दिखाएं/छुपाएं",
      rememberMe: "इस डिवाइस पर यूज़रनेम याद रखें",
      loginButton: "लॉगिन करें",
      signupButton: "खाता बनाएं",
      adminLoginButton: "एडमिन लॉगिन करें",
      adminUsername: "एडमिन यूज़रनेम",
      adminPassword: "एडमिन पासवर्ड",
      signingIn: "कृपया प्रतीक्षा करें...",
      demoAccountNotice: "किसान खाते सुरक्षित PBKDF2 हैशिंग के साथ इस ब्राउज़र में सहेजे जाते हैं।",
      adminServerNotice: "एडमिन पासवर्ड केवल सर्वर पर सत्यापित होता है।",
      adminNotConfiguredHint: "सर्वर पर एडमिन पासवर्ड सेट नहीं है। Secrets में AGROMAXX_ADMIN_PASSWORD सेट करें या नीचे प्रारंभिक सेटअप करें।",
      adminSetupTitle: "प्रारंभिक एडमिन सेटअप",
      adminSetupDesc: "इस प्रीव्यू सत्र के लिए अस्थायी सर्वर एडमिन पासवर्ड सेट करें।",
      adminSetupButton: "पासवर्ड सेट करें और लॉगिन करें",
      adminSetupSuccess: "एडमिन पासवर्ड सेट हुआ और लॉगिन सफल रहा।",
      loginSuccess: "लॉगिन सफल रहा।",
      signupSuccess: "खाता बन गया! अब आप लॉगिन कर सकते हैं।",
      signupSuccessHint: "लॉगिन टैब पर जाकर प्रवेश करें।",
      adminLoginSuccess: "एडमिन लॉगिन सफल।",
      errRequired: "कृपया सभी आवश्यक फ़ील्ड भरें।",
      errUsernameShort: "यूज़रनेम कम से कम 3 अक्षरों का होना चाहिए।",
      errPasswordShort: "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।",
      errUsernameExists: "यह यूज़रनेम पहले से मौजूद है।",
      errPasswordMismatch: "दोनों पासवर्ड मेल नहीं खाते।",
      errInvalidLogin: "गलत यूज़रनेम या पासवर्ड।",
      errServerUnreachable: "सर्वर से संपर्क नहीं हो सका।",
    },
    home: {
      heroTitle: "AgroMaxx में आपका स्वागत है",
      heroSubtitle: "फसल, मौसम और बाज़ार योजना के लिए आपका कार्यक्षेत्र।",
      heroMotto: "हर मौसम के लिए व्यावहारिक जानकारी।",
      cropLibraryLabel: "फसल पुस्तकालय",
      cropLibrarySub: "भारतीय फसलें",
      marketRecordsLabel: "सहेजे गए भाव",
      marketRecordsSub: "स्थानीय मंडी रिकॉर्ड",
      registeredUsersLabel: "स्थानीय उपयोगकर्ता",
      registeredUsersSub: "इस ब्राउज़र में",
      myTransactionsLabel: "मेरे लेनदेन",
      myTransactionsSub: "पूर्ण रिकॉर्ड",
      exploreHeading: "AgroMaxx उपकरण देखें",
      cardCropTitle: "फसल अनुशंसा",
      cardCropDesc: "Random Forest मॉडल से उपयुक्त फसलों की जांच करें।",
      cardWeatherTitle: "मौसम जानकारी",
      cardWeatherDesc: "अपने शहर का लाइव Open-Meteo मौसम और पूर्वानुमान देखें।",
      cardFertilizerTitle: "उर्वरक मार्गदर्शिका",
      cardFertilizerDesc: "NPK पोषक तत्व और खाद चयन मार्गदर्शन।",
      cardLibraryTitle: "फसल पुस्तकालय",
      cardLibraryDesc: "भारतीय फसलों, मौसम और श्रेणियों की जानकारी।",
      cardMandiTitle: "मंडी भाव",
      cardMandiDesc: "सहेजे गए भाव देखें और बाज़ारों की तुलना करें।",
      cardCartTitle: "कार्ट व लेनदेन",
      cardCartDesc: "कार्ट और स्थानीय लेनदेन रिकॉर्ड प्रबंधित करें।",
      demoNote: "नोट: खाते, कार्ट और सहेजे गए भाव आपके ब्राउज़र में स्थानीय रूप से संग्रहित हैं।",
    },
    cropRec: {
      title: "फसल अनुशंसा",
      subtitle: "शीर्ष 3 उपयुक्त फसलों के लिए मिट्टी व मौसम मान दर्ज करें।",
      modelLoadedLabel: "मॉडल तैयार",
      treesUnit: "ट्रीज़",
      cropsUnit: "फसलें",
      uploadModelButton: "कस्टम crop_model.json अपलोड करें",
      modelMissingTitle: "फसल मॉडल फ़ाइल नहीं मिली",
      modelMissingBody: "पूर्वानुमान के लिए एक मान्य crop_model.json अपलोड करें।",
      modelErrorPrefix: "पूर्वानुमान त्रुटि",
      formTitle: "मिट्टी और मौसम इनपुट",
      loadSampleInputs: "धान नमूना मान भरें",
      nitrogen: "नाइट्रोजन (N)",
      phosphorus: "फास्फोरस (P)",
      potassium: "पोटेशियम (K)",
      temperature: "तापमान (°C)",
      humidity: "आर्द्रता (%)",
      ph: "मिट्टी का pH",
      rainfall: "वर्षा (mm)",
      submitButton: "फसल सुझाएं",
      recommendedCrop: "अनुशंसित फसल",
      top3Title: "शीर्ष 3 फसल सुझाव",
      rank: "रैंक",
      probabilityLabel: "संभावना",
      chartTitle: "शीर्ष 3 संभावना चार्ट",
      warningText: "यह परिणाम शैक्षिक Random Forest मॉडल पर आधारित हैं। अंतिम चयन से पहले मिट्टी जांच व KVK सलाह लें।",
    },
    library: {
      title: "फसल पुस्तकालय",
      subtitlePrefix: "कुल",
      subtitleSuffix: "भारतीय फसलों की श्रेणी, मौसम और देखभाल जानकारी देखें।",
      searchLabel: "फसल खोजें",
      searchPlaceholder: "फसल का नाम, श्रेणी या मौसम लिखें...",
      categoryLabel: "श्रेणी",
      seasonLabel: "मौसम",
      showingPrefix: "दिखाई जा रही हैं",
      showingSuffix: "फसलें",
      noMatches: "इस खोज के लिए कोई फसल नहीं मिली।",
      infoNote: "पानी, मिट्टी और पोषण टिप्स देखने के लिए किसी भी कार्ड पर होवर या क्लिक करें।",
    },
    weather: {
      title: "मौसम जानकारी",
      cityLabel: "शहर / कस्बा",
      cityPlaceholder: "जैसे: Nashik, Pune, Nagpur",
      fetchLiveButton: "लाइव मौसम लाएं",
      fetching: "Open-Meteo से लाइव मौसम प्राप्त हो रहा है...",
      useDemoButton: "डेमो उपयोग करें",
      liveSourceBadge: "लाइव Open-Meteo",
      liveBannerPrefix: "लाइव मौसम दिखाया जा रहा है:",
      lastUpdatedLabel: "अपडेट",
      demoWarning: "अभी डेमो मौसम डेटा दिखाया जा रहा है। लाइव जानकारी के लिए शहर खोजें।",
      fallbackNotice: "डेमो फॉलबैक डेटा पर स्विच किया गया है।",
      errCityEmpty: "कृपया शहर का नाम दर्ज करें।",
      errCityNotFound: "शहर नहीं मिला। नज़दीकी बड़े शहर का नाम आज़माएं।",
      errFetchFailed: "Open-Meteo से संपर्क नहीं हो सका।",
      locationHeading: "स्थान",
      summaryHeading: "वर्तमान स्थिति",
      temperature: "तापमान",
      feelsLike: "महसूस तापमान",
      humidity: "आर्द्रता",
      rainfall: "वर्षा",
      windSpeed: "हवा की गति",
      uvIndex: "UV सूचकांक",
      condition: "मौसम स्थिति",
      sunrise: "सूर्योदय",
      sunset: "सूर्यास्त",
      liveForecastHeading: "लाइव 7-दिन पूर्वानुमान",
      forecastHeading: "नमूना 7-दिन पूर्वानुमान (डेमो)",
      liveForecastCaption: "Open-Meteo से प्राप्त दैनिक पूर्वानुमान (°C और mm में)।",
      forecastCaption: "अभ्यास के लिए डेमो पूर्वानुमान डेटा।",
      colDate: "तिथि",
      colDay: "दिन",
      colCondition: "स्थिति",
      minMaxLabel: "न्यून / अधि",
      tipsHeading: "खेत सलाह",
      tipNormal: "नियमित निरीक्षण, निराई और हल्की सिंचाई के लिए मौसम अनुकूल है।",
      tipHighRain: "अधिक वर्षा — जल निकासी सुनिश्चित करें और छिड़काव या टॉप-ड्रेसिंग टालें।",
      tipHighTemp: "अधिक तापमान — सुबह या शाम को सिंचाई करें।",
      tipHighHumidity: "उच्च आर्द्रता — फफूंद रोगों के लिए पत्तियों की निगरानी करें।",
      manualHeading: "मैनुअल / डेमो मौसम बदलें",
      updateButton: "डेमो मौसम सहेजें",
      conditions: {
        Sunny: "धूप",
        "Partly Cloudy": "आंशिक बादल",
        Cloudy: "बादल",
        Rainy: "बारिश",
        Thunderstorm: "आंधी-तूफ़ान",
        Foggy: "कोहरा",
      },
    },
    mandi: {
      title: "मंडी भाव",
      sampleSearchPlaceholder: "फसल या मंडी खोजें...",
      addToggleOpen: "नया बाज़ार भाव जोड़ें",
      cropName: "फसल का नाम",
      cropPlaceholder: "जैसे: Onion",
      marketName: "मंडी / बाज़ार",
      marketPlaceholder: "जैसे: Lasalgaon",
      stateName: "राज्य",
      priceLabel: "मूल्य (₹/क्विंटल)",
      priceDate: "तिथि",
      savePriceButton: "भाव सहेजें",
      errFieldsRequired: "कृपया फसल और मंडी दोनों का नाम भरें।",
      errInvalidPrice: "कृपया शून्य से अधिक सही भाव दर्ज करें।",
      savedSuccess: "बाज़ार भाव सहेजा गया!",
      noRecords: "इस फ़िल्टर के लिए कोई सहेजा गया रिकॉर्ड नहीं है।",
      colCrop: "फसल",
      colMarket: "मंडी",
      colPrice: "भाव (₹/क्विंटल)",
      colDate: "तिथि",
      colState: "राज्य",
      colSource: "स्रोत",
      sampleHeading: "सिम्युलेटेड डेमो मंडी भाव",
      samplePriceCol: "डेमो भाव (₹/क्विंटल)",
      sampleTypeCol: "डेटा प्रकार",
    },
    comparison: {
      title: "बाज़ार तुलना",
      subtitle: "विभिन्न मंडियों में अपने सहेजे गए भावों की तुलना करें।",
      selectCrop: "फसल चुनें",
      noData: "अभी कोई सहेजा गया भाव नहीं है। पहले मंडी भाव पेज पर प्रविष्टि जोड़ें।",
      highestPrice: "उच्चतम औसत",
      lowestPrice: "न्यूनतम औसत",
      priceDifference: "भाव अंतर",
      chartTitleSuffix: "मंडी अनुसार औसत भाव",
      colMarket: "मंडी",
      colAvgPrice: "औसत भाव (₹/क्विंटल)",
      caption: "आपके ब्राउज़र में सहेजे गए रिकॉर्ड से गणना की गई।",
    },
    fertilizer: {
      title: "उर्वरक और NPK मार्गदर्शिका",
      subtitle: "मिट्टी में N, P, K मान दर्ज कर जैविक व पारंपरिक सुझाव देखें।",
      infoBanner: "यह केवल शैक्षिक मार्गदर्शिका है — सही मात्रा के लिए मृदा स्वास्थ्य कार्ड की जांच कराएं।",
      commonSource: "प्रमुख स्रोत",
      nTitle: "नाइट्रोजन (N)",
      nDesc: "पत्तों की वृद्धि, हरियाली और तने की मजबूती के लिए आवश्यक।",
      nSource: "यूरिया, अमोनियम सल्फेट, वर्मीकम्पोस्ट, हरी खाद",
      pTitle: "फास्फोरस (P)",
      pDesc: "जड़ों के विकास, फूल और दाना बनने में सहायक।",
      pSource: "DAP, SSP, रॉक फॉस्फेट",
      kTitle: "पोटेशियम (K)",
      kDesc: "रोग प्रतिरोधक क्षमता, जल संतुलन और फल की गुणवत्ता बढ़ाता है।",
      kSource: "MOP, SOP, राख, जैविक खाद",
      formTitle: "NPK जांच उपकरण",
      rangeHint: "सामान्य स्तर: कम (< 30), मध्यम (30–80), अधिक (> 80)।",
      resetButton: "रीसेट",
      presetsLabel: "त्वरित उदाहरण:",
      presetLowN: "कम नाइट्रोजन",
      presetLowP: "कम फास्फोरस",
      presetLowK: "कम पोटेशियम",
      presetBalanced: "संतुलित",
      cropGroupLabel: "फसल समूह",
      cropGroups: ["अनाज व मिलेट्स", "दलहन", "सब्जियां व फल", "तिलहन व नकदी फसलें"],
      cropGroupNotes: [
        "नाइट्रोजन को किस्तों में दें ताकि नुकसान कम हो।",
        "दलहन फसलें हवा से नाइट्रोजन लेती हैं — फास्फोरस पर ध्यान दें।",
        "फल और सब्जी की गुणवत्ता के लिए पोटेशियम महत्वपूर्ण है।",
        "तिलहन में सल्फर और संतुलित सूक्ष्म पोषक तत्व उपज बढ़ाते हैं।",
      ],
      stageLabel: "वृद्धि अवस्था",
      stages: ["बुवाई से पहले (बेसल)", "प्रारंभिक वानस्पतिक", "सक्रिय वृद्धि", "फूल व फल अवस्था"],
      stageTips: [
        "बुवाई से पहले फास्फोरस, पोटेशियम और गोबर खाद मिलाएं।",
        "जड़ विकास के लिए हल्के पोषक तत्व और उचित नमी रखें।",
        "नम मिट्टी में नाइट्रोजन की टॉप-ड्रेसिंग करें।",
        "पोटेशियम पर ध्यान दें; अत्यधिक नाइट्रोजन से बचें।",
      ],
      analyzeButton: "NPK स्तर जांचें",
      analysisTitle: "पोषक तत्व जांच सारांश",
      selectedStage: "अवस्था",
      levelLow: "कम",
      levelMid: "मध्यम",
      levelHigh: "अधिक",
      bandLow: "30 से कम — मिट्टी जांच के बाद पूर्ति करें।",
      bandMid: "30 से 80 — संतुलित स्तर; किस्तों में बनाए रखें।",
      bandHigh: "80 से अधिक — पर्याप्त स्तर; अनावश्यक खाद से बचें।",
      suggestionsHeading: "व्यावहारिक उर्वरक विकल्प",
      suggestionsSubtitle: "पारंपरिक और जैविक तरीकों की सामान्य तुलना।",
      conventionalLabel: "पारंपरिक विकल्प",
      organicLabel: "जैविक विकल्प",
      nSuggestLowConv: "मिट्टी जांच के अनुसार यूरिया या अमोनियम सल्फेट किस्तों में दें।",
      nSuggestLowOrg: "गोबर खाद, वर्मीकम्पोस्ट या नीम खली का उपयोग करें।",
      nSuggestMidConv: "सक्रिय वृद्धि के समय सीमित मात्रा में यूरिया दें।",
      nSuggestMidOrg: "मल्चिंग के साथ वर्मीकम्पोस्ट का उपयोग करें।",
      nSuggestHighConv: "अतिरिक्त नाइट्रोजन रोकें।",
      nSuggestHighOrg: "जैविक मल्च और फसल चक्र अपनाएं।",
      pSuggestLowConv: "बुवाई के समय DAP या SSP जड़ क्षेत्र के पास दें।",
      pSuggestLowOrg: "कम्पोस्ट व PSB जीवाणु खाद के साथ रॉक फॉस्फेट डालें।",
      pSuggestMidConv: "फसल के अनुसार मध्यम NPK या SSP दें।",
      pSuggestMidOrg: "PSB के साथ खाद समृद्ध करें।",
      pSuggestHighConv: "इस सीज़न अतिरिक्त फास्फेट न डालें।",
      pSuggestHighOrg: "फसल अवशेष और सूक्ष्मजीवों पर निर्भर रहें।",
      kSuggestLowConv: "MOP या SOP को बेसल या किस्तों में दें।",
      kSuggestLowOrg: "लकड़ी की राख या पोटेशियम युक्त कम्पोस्ट मिलाएं।",
      kSuggestMidConv: "फूल आने से पहले संतुलित पोटाश बनाए रखें।",
      kSuggestMidOrg: "अच्छी सड़ी कम्पोस्ट का उपयोग करें।",
      kSuggestHighConv: "अतिरिक्त पोटाश रोकें।",
      kSuggestHighOrg: "सामान्य जैविक खाद चक्र जारी रखें।",
      timingHeading: "समय व फसल संदर्भ",
      fieldTipsHeading: "सुरक्षित खेत अभ्यास",
      fieldTips: [
        "खाद हमेशा नम मिट्टी में ही डालें।",
        "भारी बारिश से ठीक पहले टॉप-ड्रेसिंग न करें।",
        "खाद को सूखे स्थान पर और बच्चों की पहुंच से दूर रखें।",
        "हर 2–3 सीज़न में मिट्टी की जांच कराएं।",
      ],
      warningText: "यह केवल सामान्य संदर्भ स्तर हैं। सटीक मात्रा के लिए कृषि अधिकारी या मिट्टी जांच प्रयोगशाला से परामर्श लें।",
    },
    assistant: {
      title: "ऑफ़लाइन कृषि सहायक",
      subtitle: "फसल, खाद, मौसम, मंडी भाव और मिट्टी जांच पर तुरंत उत्तर पाएं।",
      clearChat: "चैट साफ़ करें",
      offlineNote: "पूरी तरह ऑफ़लाइन कीवर्ड आधारित सहायक।",
      welcomeMessage: "नमस्ते! मैं AgroMaxx कृषि सहायक हूँ। फसल अनुशंसा, खाद, मौसम, मंडी भाव या मिट्टी के बारे में पूछें।",
      emptyState: "चैट साफ़ है। नया प्रश्न लिखें या नीचे से चुनें।",
      quickPromptsLabel: "सुझाए गए प्रश्न:",
      quickPrompts: [
        "फसल अनुशंसा कैसे करें?",
        "NPK खाद क्या है?",
        "मंडी भाव कहां देखें?",
        "मौसम सलाह",
      ],
      placeholder: "हिन्दी, मराठी या अंग्रेज़ी में प्रश्न लिखें...",
      sendButton: "भेजें",
      answers: {
        greeting: "नमस्ते! फसल, खाद, मिट्टी pH, मौसम या मंडी भाव के बारे में पूछें।",
        crop: "फसल अनुशंसा पेज पर N, P, K, तापमान, आर्द्रता, pH और वर्षा दर्ज करें। Random Forest मॉडल शीर्ष 3 फसलें बताएगा।",
        fertilizer: "उर्वरक मार्गदर्शिका पेज पर अपने NPK मान डालें और पारंपरिक व जैविक विकल्प देखें।",
        mandi: "मंडी भाव पेज पर डेमो चार्ट देखें और अपने भाव दर्ज करें। बाज़ार तुलना पेज पर उनकी तुलना करें।",
        weather: "मौसम पेज पर अपना शहर खोजें और लाइव Open-Meteo 7-दिन का पूर्वानुमान देखें।",
        soil: "अधिकांश फसलों के लिए मिट्टी का pH 6.0 से 7.5 उपयुक्त होता है।",
        library: "फसल पुस्तकालय में 119 भारतीय फसलों की श्रेणी, मौसम और देखभाल टिप्स उपलब्ध हैं।",
        cart: "कार्ट व लेनदेन पेज पर बीज व खाद की स्थानीय खरीद सूची सहेजी जा सकती है।",
        default: "मैं फसल अनुशंसा, NPK खाद, मंडी भाव, मौसम और मिट्टी pH से जुड़े प्रश्नों में मदद कर सकता हूँ।",
      },
    },
    cart: {
      title: "कार्ट व स्थानीय लेनदेन",
      infoBanner: "केवल रिकॉर्ड रखने के लिए — कोई वास्तविक ऑनलाइन भुगतान नहीं होता।",
      addItemHeading: "वस्तु जोड़ें",
      itemName: "वस्तु का नाम",
      itemPlaceholder: "जैसे: यूरिया बोरी (45 kg)",
      quantity: "मात्रा",
      unitPrice: "इकाई मूल्य (₹)",
      addButton: "कार्ट में जोड़ें",
      errItemRequired: "कृपया वस्तु का नाम लिखें।",
      addedSuccess: "वस्तु कार्ट में जोड़ी गई।",
      yourCartHeading: "वर्तमान कार्ट",
      emptyCart: "आपका कार्ट खाली है।",
      colItem: "वस्तु",
      colQty: "मात्रा",
      colUnitPrice: "दर",
      colTotal: "कुल",
      remove: "हटाएं",
      grandTotal: "कुल योग",
      completeButton: "लेनदेन सहेजें",
      clearCartButton: "कार्ट खाली करें",
      transactionSaved: "स्थानीय लेनदेन इतिहास में सहेजा गया।",
      historyHeading: "लेनदेन इतिहास",
      noTransactions: "अभी कोई लेनदेन दर्ज नहीं है।",
      totalTransactions: "कुल रिकॉर्ड",
      totalAmount: "कुल मूल्य",
    },
    admin: {
      title: "एडमिन डैशबोर्ड",
      accessDenied: "पहुंच अस्वीकृत। कृपया मान्य एडमिन लॉगिन करें।",
      loggedInBanner: "सत्यापित एडमिन सत्र सक्रिय है (टोकन केवल मेमोरी में)।",
      registeredUsers: "स्थानीय उपयोगकर्ता",
      transactions: "कुल लेनदेन",
      totalValue: "कुल मूल्य",
      usersTableHeading: "पंजीकृत स्थानीय उपयोगकर्ता",
      noUsers: "अभी कोई किसान खाता पंजीकृत नहीं है।",
      colId: "ID",
      colUsername: "यूज़रनेम",
      colCreatedAt: "बनाने की तिथि",
      allTransactionsHeading: "सभी स्थानीय लेनदेन",
      noTransactions: "अभी कोई लेनदेन नहीं है।",
      colTotalAmount: "कुल राशि",
      colDate: "तिथि",
    },
  },
  mr: {
    common: {
      appName: "AgroMaxx",
      language: "भाषा",
      tagline: "स्मार्ट पीक शिफारस व बाजारभाव माहिती पोर्टल",
      motto: "शेतकऱ्यांना योग्य निर्णय घेण्यास मदत.",
      copyright: "© AgroMaxx स्मार्ट कृषी माहिती पोर्टल",
      educationalNote: "शैक्षणिक आणि डेमो पोर्टल. पीक, खते व बाजार निर्णय स्थानिक कृषी विज्ञान केंद्र (KVK) तज्ज्ञांकडून तपासा.",
      backToWelcome: "मागे",
      logout: "लॉगआउट",
      userAccount: "शेतकरी खाते",
      adminAccount: "प्रशासक",
      welcomeUser: "पुन्हा स्वागत आहे",
      all: "सर्व",
      date: "दिनांक",
      status: "स्थिती",
      completed: "पूर्ण",
      demoDataBadge: "डेमो डेटा",
      rupeesPerQuintal: "₹ प्रति क्विंटल",
    },
    nav: {
      welcomeHome: "होम",
      about: "आमच्याबद्दल",
      services: "शेतकरी सेवा",
      contact: "संपर्क",
      home: "होम",
      cropRecommendation: "पीक शिफारस",
      cropLibrary: "पीक ग्रंथालय",
      weather: "हवामान",
      mandiPrices: "बाजारभाव",
      marketComparison: "बाजार तुलना",
      fertilizerGuide: "खत मार्गदर्शिका",
      farmingAssistant: "शेती सहाय्यक",
      cartTransactions: "कार्ट व व्यवहार",
      adminDashboard: "अॅडमिन डॅशबोर्ड",
    },
    welcome: {
      heroTitle: "चांगल्या डेटासह स्मार्ट शेतीची सुरुवात",
      heroSubtitle: "AgroMaxx: पीक शिफारस, हवामान आणि बाजारभाव माहिती",
      heroDesc:
        "माती आधारित पीक अंदाज, थेट 7-दिवसीय हवामान अंदाज, 119 भारतीय पिकांची माहिती, बाजारभाव आलेख, NPK खत तपासणी आणि ऑफलाईन शेती सहाय्यक वापरा.",
      ctaButton: "लॉगिन / नोंदणी",
      exploreServicesBtn: "सेवा पहा",
      servicesTitle: "आमच्या शेतकरी सेवा",
      servicesSubtitle: "लॉगिन करण्यापूर्वी पूर्वावलोकन पाहण्यासाठी कोणत्याही कार्डवर क्लिक करा.",
      serviceCropTitle: "पीक शिफारस",
      serviceCropDesc: "माती आणि हवामान घटकांच्या आधारे योग्य पीक सुचवा.",
      serviceWeatherTitle: "हवामान माहिती",
      serviceWeatherDesc: "पाऊस, आर्द्रता, तापमान आणि 7-दिवसीय हवामान अंदाज पहा.",
      serviceMandiTitle: "बाजारभाव",
      serviceMandiDesc: "बाजारभाव नोंदी, आलेख आणि विविध बाजारांची तुलना पहा.",
      serviceLibraryTitle: "पीक ग्रंथालय",
      serviceLibraryDesc: "भारतीय पिके, हंगाम आणि वर्गांची माहिती शोधा.",
      serviceFertilizerTitle: "खत मार्गदर्शिका",
      serviceFertilizerDesc: "NPK अन्नद्रव्ये आणि माती तपासणी पातळी समजून घ्या.",
      serviceAssistantTitle: "शेती सहाय्यक",
      serviceAssistantDesc: "ऑफलाईन सहाय्यकाकडून शेती प्रश्नांची झटपट उत्तरे मिळवा.",
      aboutTitle: "AgroMaxx बद्दल",
      aboutSubtitle: "हंगामी पीक नियोजन सोपे करणारे बहुभाषिक कृषी माहिती पोर्टल.",
      aboutBody1: "AgroMaxx इंग्रजी, हिंदी आणि मराठीमध्ये माती पोषण, पीक यादी, हवामान आणि बाजार विश्लेषण एकत्र आणते.",
      aboutBody2: "शेतकरी Random Forest मॉडेल वापरून पीक शिफारस पाहू शकतात, 119 पिकांची माहिती तपासू शकतात आणि स्थानिक नोंदी ठेवू शकतात.",
      aboutProblemTitle: "AgroMaxx का?",
      aboutProblemBody: "पेरणीपूर्वी कोणते पीक घ्यावे, खत कसे द्यावे आणि कोणत्या बाजारात चांगला दर मिळेल यासाठी अनेक स्रोतांचा आधार घ्यावा लागतो. AgroMaxx हे सर्व एकाच ठिकाणी देते.",
      aboutFeaturesTitle: "मुख्य वैशिष्ट्ये",
      aboutFeaturesList: [
        "N, P, K, तापमान, आर्द्रता, pH आणि पावसावर आधारित शीर्ष 3 पीक शिफारशी.",
        "शोध, वर्ग फिल्टर आणि काळजी टिप्ससह 119 भारतीय पिकांचे ग्रंथालय.",
        "थेट Open-Meteo हवामान शोध आणि डेमो पर्याय.",
        "बाजारभाव डॅशबोर्ड, KPI कार्ड्स, आलेख आणि बाजार तुलना.",
        "रासायनिक व सेंद्रिय पर्यायांसह NPK खत मार्गदर्शिका.",
        "इंग्रजी, हिंदी व मराठीत ऑफलाईन शेती सहाय्यक.",
      ],
      aboutTechTitle: "हे कसे कार्य करते",
      aboutTechList: [
        "React, TypeScript, Tailwind CSS आणि Recharts वापरून तयार.",
        "वेगवान ऑफलाईन अंदाजासाठी ब्राउझरमधील Random Forest मॉडेल.",
        "थेट हवामानासाठी Open-Meteo API.",
        "सुरक्षित अॅडमिन पडताळणीसाठी Express सर्व्हर.",
      ],
      aboutLimitsTitle: "महत्वाच्या मर्यादा",
      aboutLimitsList: [
        "बाजारभाव आलेखातील नमुना दर हे डेमो डेटा आहेत — ते थेट सरकारी दर नाहीत.",
        "खाती, कार्ट आणि व्यवहार केवळ तुमच्या ब्राउझरमध्ये (localStorage) जतन होतात.",
        "अंतिम निर्णयापूर्वी माती परीक्षण आणि KVK सल्ला अवश्य घ्या.",
      ],
      contactTitle: "संपर्क व पोर्टल माहिती",
      contactSubtitle: "AgroMaxx बद्दल तुमच्या सूचना किंवा प्रश्न कळवा.",
      contactPortalTitle: "पोर्टल तपशील",
      contactLocationLabel: "मुख्य क्षेत्र",
      contactLocationValue: "महाराष्ट्र आणि संपूर्ण भारत",
      contactProjectLabel: "पोर्टल व्याप्ती",
      contactProjectValue: "स्मार्ट कृषी माहिती व डेमो विश्लेषण",
      contactLanguagesLabel: "भाषा",
      contactLanguagesValue: "English, हिन्दी, मराठी",
      contactText: "बाजार नोंदी व कार्ट जतन करण्यासाठी लॉगिन किंवा नोंदणी करा.",
      contactFormTitle: "स्थानिक अभिप्राय पाठवा",
      contactFormNote: "डेमो फॉर्म — बाह्य ईमेल पाठवला जात नाही.",
      contactNameLabel: "तुमचे नाव",
      contactNamePlaceholder: "तुमचे नाव लिहा",
      contactEmailLabel: "ईमेल किंवा फोन (ऐच्छिक)",
      contactEmailPlaceholder: "name@example.com",
      contactMessageLabel: "संदेश",
      contactMessagePlaceholder: "तुमचा प्रश्न किंवा सूचना लिहा...",
      contactSendBtn: "अभिप्राय पाठवा",
      contactErrRequired: "कृपया नाव आणि संदेश दोन्ही भरा.",
      contactSentTitle: "अभिप्रायाबद्दल धन्यवाद!",
      contactSentBody: "तुमचा संदेश या डेमो सत्रात नोंदवला गेला आहे.",
    },
    auth: {
      brandSubtitle: "स्मार्ट कृषी पोर्टल",
      heading: "तुमच्या शेती कार्यक्षेत्रात प्रवेश करा",
      subheading: "लॉगिन करा, नवीन खाते उघडा किंवा अॅडमिन प्रवेश निवडा.",
      loginTab: "लॉगिन",
      signupTab: "नोंदणी",
      adminTab: "अॅडमिन",
      loginTitle: "शेतकरी लॉगिन",
      signupTitle: "नवीन शेतकरी खाते तयार करा",
      adminTitle: "प्रशासक लॉगिन",
      username: "युझरनेम",
      password: "पासवर्ड",
      confirmPassword: "पासवर्डची खात्री करा",
      usernamePlaceholder: "युझरनेम टाका",
      passwordPlaceholder: "पासवर्ड टाका",
      chooseUsernamePlaceholder: "किमान 3 अक्षरे",
      minPasswordPlaceholder: "किमान 6 अक्षरे",
      confirmPasswordPlaceholder: "पासवर्ड पुन्हा टाका",
      showPassword: "पासवर्ड दाखवा/लपवा",
      rememberMe: "या डिव्हाइसवर युझरनेम लक्षात ठेवा",
      loginButton: "लॉगिन करा",
      signupButton: "खाते तयार करा",
      adminLoginButton: "अॅडमिन लॉगिन करा",
      adminUsername: "अॅडमिन युझरनेम",
      adminPassword: "अॅडमिन पासवर्ड",
      signingIn: "कृपया थांबा...",
      demoAccountNotice: "शेतकरी खाती सुरक्षित PBKDF2 हॅशिंगसह या ब्राउझरमध्ये जतन केली जातात.",
      adminServerNotice: "अॅडमिन पासवर्ड फक्त सर्व्हरवर तपासला जातो.",
      adminNotConfiguredHint: "सर्व्हरवर अॅडमिन पासवर्ड सेट नाही. Secrets मध्ये AGROMAXX_ADMIN_PASSWORD सेट करा किंवा खाली प्रारंभिक सेटअप करा.",
      adminSetupTitle: "प्रारंभिक अॅडमिन सेटअप",
      adminSetupDesc: "या प्रिव्ह्यू सत्रासाठी तात्पुरता सर्व्हर अॅडमिन पासवर्ड सेट करा.",
      adminSetupButton: "पासवर्ड सेट करा आणि प्रवेश करा",
      adminSetupSuccess: "अॅडमिन पासवर्ड सेट झाला आणि लॉगिन यशस्वी.",
      loginSuccess: "लॉगिन यशस्वी.",
      signupSuccess: "खाते तयार झाले! आता लॉगिन करा.",
      signupSuccessHint: "लॉगिन टॅबवरून प्रवेश करा.",
      adminLoginSuccess: "अॅडमिन लॉगिन यशस्वी.",
      errRequired: "कृपया सर्व आवश्यक माहिती भरा.",
      errUsernameShort: "युझरनेम किमान 3 अक्षरांचे असावे.",
      errPasswordShort: "पासवर्ड किमान 6 अक्षरांचा असावा.",
      errUsernameExists: "हे युझरनेम आधीच नोंदणीकृत आहे.",
      errPasswordMismatch: "पासवर्ड जुळत नाहीत.",
      errInvalidLogin: "चुकीचे युझरनेम किंवा पासवर्ड.",
      errServerUnreachable: "सर्व्हरशी संपर्क होऊ शकला नाही.",
    },
    home: {
      heroTitle: "AgroMaxx मध्ये आपले स्वागत आहे",
      heroSubtitle: "पीक, हवामान आणि बाजार नियोजनासाठी तुमचे कार्यक्षेत्र.",
      heroMotto: "प्रत्येक हंगामासाठी उपयुक्त माहिती.",
      cropLibraryLabel: "पीक ग्रंथालय",
      cropLibrarySub: "भारतीय पिके",
      marketRecordsLabel: "जतन केलेले दर",
      marketRecordsSub: "स्थानिक नोंदी",
      registeredUsersLabel: "स्थानिक वापरकर्ते",
      registeredUsersSub: "या ब्राउझरमध्ये",
      myTransactionsLabel: "माझे व्यवहार",
      myTransactionsSub: "पूर्ण नोंदी",
      exploreHeading: "AgroMaxx साधने पहा",
      cardCropTitle: "पीक शिफारस",
      cardCropDesc: "Random Forest मॉडेलने योग्य पिके शोधा.",
      cardWeatherTitle: "हवामान माहिती",
      cardWeatherDesc: "तुमच्या शहराचे थेट हवामान आणि 7-दिवसीय अंदाज पहा.",
      cardFertilizerTitle: "खत मार्गदर्शिका",
      cardFertilizerDesc: "NPK अन्नद्रव्ये आणि खत निवड मार्गदर्शन.",
      cardLibraryTitle: "पीक ग्रंथालय",
      cardLibraryDesc: "भारतीय पिके, हंगाम आणि वर्गांची माहिती.",
      cardMandiTitle: "बाजारभाव",
      cardMandiDesc: "जतन केलेले दर पहा आणि बाजारांची तुलना करा.",
      cardCartTitle: "कार्ट व व्यवहार",
      cardCartDesc: "कार्ट आणि स्थानिक व्यवहार नोंदी सांभाळा.",
      demoNote: "टीप: खाती, कार्ट आणि नोंदी फक्त तुमच्या ब्राउझरमध्ये जतन होतात.",
    },
    cropRec: {
      title: "पीक शिफारस",
      subtitle: "शीर्ष 3 योग्य पिकांसाठी माती आणि हवामानाची माहिती भरा.",
      modelLoadedLabel: "मॉडेल तयार",
      treesUnit: "ट्रीज",
      cropsUnit: "पिके",
      uploadModelButton: "कस्टम crop_model.json अपलोड करा",
      modelMissingTitle: "पीक मॉडेल फाईल सापडली नाही",
      modelMissingBody: "अंदाजासाठी वैध crop_model.json फाईल अपलोड करा.",
      modelErrorPrefix: "अंदाज त्रुटी",
      formTitle: "माती व हवामान इनपुट",
      loadSampleInputs: "भात नमुना मूल्ये भरा",
      nitrogen: "नायट्रोजन (N)",
      phosphorus: "फॉस्फरस (P)",
      potassium: "पोटॅशियम (K)",
      temperature: "तापमान (°C)",
      humidity: "आर्द्रता (%)",
      ph: "मातीचा pH",
      rainfall: "पाऊस (mm)",
      submitButton: "पीक सुचवा",
      recommendedCrop: "शिफारस केलेले पीक",
      top3Title: "शीर्ष 3 पीक पर्याय",
      rank: "क्रमांक",
      probabilityLabel: "शक्यता",
      chartTitle: "शीर्ष 3 शक्यता आलेख",
      warningText: "हा अंदाज शैक्षणिक मॉडेलवर आधारित आहे. अंतिम निर्णयासाठी माती परीक्षण व KVK सल्ला घ्या.",
    },
    library: {
      title: "पीक ग्रंथालय",
      subtitlePrefix: "एकूण",
      subtitleSuffix: "भारतीय पिकांची वर्ग, हंगाम आणि काळजी माहिती पहा.",
      searchLabel: "पीक शोधा",
      searchPlaceholder: "पिकाचे नाव, वर्ग किंवा हंगाम शोधा...",
      categoryLabel: "वर्ग",
      seasonLabel: "हंगाम",
      showingPrefix: "दाखवत आहे",
      showingSuffix: "पिके",
      noMatches: "या शोधासाठी कोणतेही पीक आढळले नाही.",
      infoNote: "पाणी, माती व पोषण माहितीसाठी कोणत्याही कार्डवर क्लिक किंवा होवर करा.",
    },
    weather: {
      title: "हवामान माहिती",
      cityLabel: "शहर / गाव",
      cityPlaceholder: "उदा., Nashik, Pune, Nagpur",
      fetchLiveButton: "थेट हवामान आणा",
      fetching: "Open-Meteo कडून थेट हवामान येत आहे...",
      useDemoButton: "डेमो वापरा",
      liveSourceBadge: "थेट Open-Meteo",
      liveBannerPrefix: "थेट हवामान दाखवत आहे:",
      lastUpdatedLabel: "अपडेट",
      demoWarning: "सध्या डेमो हवामान डेटा दाखवत आहे. थेट माहितीसाठी शहर शोधा.",
      fallbackNotice: "डेमो डेटावर बदलले आहे.",
      errCityEmpty: "कृपया शहराचे नाव टाका.",
      errCityNotFound: "शहर सापडले नाही. जवळचे मोठे शहर शोधा.",
      errFetchFailed: "Open-Meteo शी संपर्क होऊ शकला नाही.",
      locationHeading: "ठिकाण",
      summaryHeading: "सध्याची स्थिती",
      temperature: "तापमान",
      feelsLike: "जाणवणारे तापमान",
      humidity: "आर्द्रता",
      rainfall: "पाऊस",
      windSpeed: "वाऱ्याचा वेग",
      uvIndex: "UV निर्देशांक",
      condition: "स्थिती",
      sunrise: "सूर्योदय",
      sunset: "सूर्यास्त",
      liveForecastHeading: "थेट 7-दिवसीय अंदाज",
      forecastHeading: "नमुना 7-दिवसीय अंदाज (डेमो)",
      liveForecastCaption: "Open-Meteo कडून मिळालेला दैनंदिन अंदाज (°C आणि mm).",
      forecastCaption: "सरावासाठी डेमो अंदाज डेटा.",
      colDate: "दिनांक",
      colDay: "वार",
      colCondition: "स्थिती",
      minMaxLabel: "किमान / कमाल",
      tipsHeading: "शेती सल्ला",
      tipNormal: "नियमित निरीक्षण आणि हलक्या सिंचनासाठी हवामान अनुकूल आहे.",
      tipHighRain: "जास्त पाऊस — पाण्याचा निचरा करा व फवारणी पुढे ढकला.",
      tipHighTemp: "जास्त तापमान — सकाळी किंवा संध्याकाळी सिंचन करा.",
      tipHighHumidity: "जास्त आर्द्रता — बुरशीजन्य रोगांसाठी निरीक्षण करा.",
      manualHeading: "मॅन्युअल / डेमो हवामान बदला",
      updateButton: "डेमो हवामान जतन करा",
      conditions: {
        Sunny: "स्वच्छ ऊन",
        "Partly Cloudy": "अंशतः ढगाळ",
        Cloudy: "ढगाळ",
        Rainy: "पावसाळी",
        Thunderstorm: "वादळी पाऊस",
        Foggy: "धुके",
      },
    },
    mandi: {
      title: "बाजारभाव",
      sampleSearchPlaceholder: "पीक किंवा बाजार शोधा...",
      addToggleOpen: "नवीन बाजारभाव जोडा",
      cropName: "पिकाचे नाव",
      cropPlaceholder: "उदा., Onion",
      marketName: "बाजारपेठ",
      marketPlaceholder: "उदा., Lasalgaon",
      stateName: "राज्य",
      priceLabel: "दर (₹/क्विंटल)",
      priceDate: "दिनांक",
      savePriceButton: "दर जतन करा",
      errFieldsRequired: "कृपया पीक व बाजार दोन्ही नावे भरा.",
      errInvalidPrice: "कृपया योग्य दर टाका.",
      savedSuccess: "बाजारभाव जतन झाला!",
      noRecords: "या फिल्टरसाठी जतन नोंदी नाहीत.",
      colCrop: "पीक",
      colMarket: "बाजार",
      colPrice: "दर (₹/क्विंटल)",
      colDate: "दिनांक",
      colState: "राज्य",
      colSource: "स्रोत",
      sampleHeading: "डेमो बाजारभाव यादी",
      samplePriceCol: "डेमो दर (₹/क्विंटल)",
      sampleTypeCol: "डेटा प्रकार",
    },
    comparison: {
      title: "बाजार तुलना",
      subtitle: "विविध बाजारातील जतन दरांची तुलना करा.",
      selectCrop: "पीक निवडा",
      noData: "जतन बाजारभाव नोंदी नाहीत. प्रथम बाजारभाव पृष्ठावर नोंद करा.",
      highestPrice: "कमाल सरासरी",
      lowestPrice: "किमान सरासरी",
      priceDifference: "दर फरक",
      chartTitleSuffix: "बाजारानुसार सरासरी दर",
      colMarket: "बाजार",
      colAvgPrice: "सरासरी दर (₹/क्विंटल)",
      caption: "तुमच्या ब्राउझरमधील नोंदींनुसार गणना.",
    },
    fertilizer: {
      title: "खत व NPK मार्गदर्शिका",
      subtitle: "मातीतील N, P, K मूल्यांनुसार सेंद्रिय व पारंपरिक पर्याय पहा.",
      infoBanner: "फक्त शैक्षणिक मार्गदर्शिका — अचूक मात्रेसाठी माती परीक्षण करा.",
      commonSource: "मुख्य स्रोत",
      nTitle: "नायट्रोजन (N)",
      nDesc: "पानांच्या वाढीसाठी आणि हिरवळ टिकवण्यासाठी आवश्यक.",
      nSource: "युरिया, अमोनियम सल्फेट, गांडूळ खत, हिरवळीचे खत",
      pTitle: "फॉस्फरस (P)",
      pDesc: "मुळांची वाढ, फुलोरा आणि दाणा भरण्यासाठी उपयुक्त.",
      pSource: "DAP, SSP, रॉक फॉस्फेट",
      kTitle: "पोटॅशियम (K)",
      kDesc: "रोगप्रतिकार शक्ती व फळांचा दर्जा सुधारतो.",
      kSource: "MOP, SOP, राख, कंपोस्ट",
      formTitle: "NPK तपासणी साधन",
      rangeHint: "पातळी: कमी (< 30), मध्यम (30–80), जास्त (> 80).",
      resetButton: "रीसेट",
      presetsLabel: "त्वरित उदाहरणे:",
      presetLowN: "कमी नायट्रोजन",
      presetLowP: "कमी फॉस्फरस",
      presetLowK: "कमी पोटॅशियम",
      presetBalanced: "संतुलित",
      cropGroupLabel: "पीक गट",
      cropGroups: ["तृणधान्ये व भरडधान्ये", "कडधान्ये", "भाजीपाला व फळे", "तेलबिया व नगदी पिके"],
      cropGroupNotes: [
        "नायट्रोजन टप्प्याटप्प्याने द्या.",
        "कडधान्ये हवेतील नायट्रोजन स्थिर करतात — फॉस्फरसवर लक्ष द्या.",
        "फळांच्या दर्जासाठी पोटॅशियम महत्त्वाचे आहे.",
        "तेलबियांसाठी सल्फर व सूक्ष्म अन्नद्रव्ये फायदेशीर ठरतात.",
      ],
      stageLabel: "वाढीची अवस्था",
      stages: ["पेरणीपूर्वी (बेसल)", "सुरुवातीची वाढ", "सक्रिय वाढ", "फुलोरा व फळ अवस्था"],
      stageTips: [
        "पेरणीपूर्वी फॉस्फरस, पोटॅशियम व शेणखत मिसळा.",
        "मुळांच्या वाढीसाठी ओलावा टिकवा.",
        "ओलसर मातीत नायट्रोजनचा दुसरा हप्ता द्या.",
        "पोटॅशियम द्या; अतिरिक्त नायट्रोजन टाळा.",
      ],
      analyzeButton: "NPK पातळी तपासा",
      analysisTitle: "अन्नद्रव्य तपासणी सारांश",
      selectedStage: "अवस्था",
      levelLow: "कमी",
      levelMid: "मध्यम",
      levelHigh: "जास्त",
      bandLow: "30 पेक्षा कमी — माती परीक्षणानंतर भरपाई करा.",
      bandMid: "30 ते 80 — संतुलित पातळी.",
      bandHigh: "80 पेक्षा जास्त — अतिरिक्त खत टाळा.",
      suggestionsHeading: "उपयुक्त खत पर्याय",
      suggestionsSubtitle: "पारंपरिक आणि सेंद्रिय पद्धतींची माहिती.",
      conventionalLabel: "पारंपरिक पर्याय",
      organicLabel: "सेंद्रिय पर्याय",
      nSuggestLowConv: "माती परीक्षणानुसार युरिया टप्प्याटप्प्याने द्या.",
      nSuggestLowOrg: "शेणखत, गांडूळ खत किंवा निंबोळी पेंड वापरा.",
      nSuggestMidConv: "वाढीच्या काळात मर्यादित युरिया द्या.",
      nSuggestMidOrg: "मल्चिंगसह गांडूळ खत वापरा.",
      nSuggestHighConv: "अतिरिक्त नायट्रोजन टाळा.",
      nSuggestHighOrg: "सेंद्रिय आच्छादन व पीक फेरपालट करा.",
      pSuggestLowConv: "पेरणीवेळी DAP किंवा SSP मुळांजवळ द्या.",
      pSuggestLowOrg: "कंपोस्ट व PSB सोबत रॉक फॉस्फेट वापरा.",
      pSuggestMidConv: "मध्यम NPK किंवा SSP द्या.",
      pSuggestMidOrg: "PSB जिवाणू खत वापरा.",
      pSuggestHighConv: "अतिरिक्त फॉस्फेट टाळा.",
      pSuggestHighOrg: "पीक अवशेष कुजवून वापरा.",
      kSuggestLowConv: "MOP किंवा SOP वापरा.",
      kSuggestLowOrg: "राख किंवा पालापाचोळ्याचे कंपोस्ट वापरा.",
      kSuggestMidConv: "फुलोऱ्यापूर्वी संतुलित पोटाश द्या.",
      kSuggestMidOrg: "कुजलेले कंपोस्ट वापरा.",
      kSuggestHighConv: "अतिरिक्त पोटाश टाळा.",
      kSuggestHighOrg: "नियमित सेंद्रिय व्यवस्थापन चालू ठेवा.",
      timingHeading: "वेळ व पीक संदर्भ",
      fieldTipsHeading: "सुरक्षित शेती सवयी",
      fieldTips: [
        "खते नेहमी ओलसर मातीत द्या.",
        "जोराच्या पावसापूर्वी खते टाकू नका.",
        "खते कोरड्या जागी व मुलांच्या आवाक्याबाहेर ठेवा.",
        "दर 2–3 हंगामांनी माती परीक्षण करा.",
      ],
      warningText: "ही सामान्य मार्गदर्शिका आहे. अचूक प्रमाणासाठी कृषी अधिकाऱ्यांचा सल्ला घ्या.",
    },
    assistant: {
      title: "ऑफलाईन शेती सहाय्यक",
      subtitle: "पीक, खते, हवामान आणि बाजारभावाबद्दल झटपट उत्तरे.",
      clearChat: "चॅट साफ करा",
      offlineNote: "पूर्णपणे ऑफलाईन कीवर्ड आधारित सहाय्यक.",
      welcomeMessage: "नमस्कार! मी AgroMaxx सहाय्यक आहे. पीक शिफारस, खते, हवामान किंवा बाजारभावाबद्दल विचारा.",
      emptyState: "चॅट साफ झाले. नवीन प्रश्न विचारा.",
      quickPromptsLabel: "उदाहरणे:",
      quickPrompts: [
        "पीक शिफारस कशी करावी?",
        "NPK खत म्हणजे काय?",
        "बाजारभाव कुठे पहावे?",
        "हवामान सल्ला",
      ],
      placeholder: "मराठी, हिंदी किंवा इंग्रजीत विचारा...",
      sendButton: "पाठवा",
      answers: {
        greeting: "नमस्कार! पीक, खत, हवामान, माती pH किंवा बाजारभावाबद्दल विचारा.",
        crop: "पीक शिफारस पृष्ठावर N, P, K, तापमान, आर्द्रता, pH आणि पाऊस भरा.",
        fertilizer: "खत मार्गदर्शिका पृष्ठावर NPK मूल्ये टाकून सेंद्रिय व पारंपरिक पर्याय पहा.",
        mandi: "बाजारभाव पृष्ठावर आलेख पहा व स्वतःच्या नोंदी जोडा.",
        weather: "हवामान पृष्ठावर शहराचे नाव टाकून थेट Open-Meteo अंदाज पहा.",
        soil: "बहुतेक पिकांसाठी मातीचा pH 6.0 ते 7.5 चांगला असतो.",
        library: "पीक ग्रंथालयात 119 भारतीय पिकांची माहिती उपलब्ध आहे.",
        cart: "कार्ट व व्यवहार पृष्ठावर स्थानिक खरेदीच्या नोंदी जतन करू शकता.",
        default: "मी पीक शिफारस, NPK खते, हवामान, बाजारभाव आणि माती pH याविषयी मदत करू शकतो.",
      },
    },
    cart: {
      title: "कार्ट व स्थानिक व्यवहार",
      infoBanner: "फक्त नोंदी ठेवण्यासाठी — कोणतेही प्रत्यक्ष पेमेंट होत नाही.",
      addItemHeading: "वस्तू जोडा",
      itemName: "वस्तूचे नाव",
      itemPlaceholder: "उदा., युरिया गोणी (45 kg)",
      quantity: "प्रमाण",
      unitPrice: "दर (₹)",
      addButton: "कार्टमध्ये जोडा",
      errItemRequired: "कृपया वस्तूचे नाव टाका.",
      addedSuccess: "वस्तू जोडली.",
      yourCartHeading: "सध्याचे कार्ट",
      emptyCart: "कार्ट रिकामे आहे.",
      colItem: "वस्तू",
      colQty: "प्रमाण",
      colUnitPrice: "दर",
      colTotal: "एकूण",
      remove: "काढा",
      grandTotal: "एकूण रक्कम",
      completeButton: "व्यवहार जतन करा",
      clearCartButton: "कार्ट रिकामा करा",
      transactionSaved: "व्यवहार इतिहासात जतन केला.",
      historyHeading: "व्यवहार इतिहास",
      noTransactions: "कोणतेही व्यवहार नाहीत.",
      totalTransactions: "एकूण नोंदी",
      totalAmount: "एकूण मूल्य",
    },
    admin: {
      title: "अॅडमिन डॅशबोर्ड",
      accessDenied: "प्रवेश नाकारला. कृपया अॅडमिन लॉगिन करा.",
      loggedInBanner: "प्रमाणित अॅडमिन सत्र सुरू आहे (टोकन फक्त मेमरीमध्ये).",
      registeredUsers: "स्थानिक वापरकर्ते",
      transactions: "एकूण व्यवहार",
      totalValue: "एकूण मूल्य",
      usersTableHeading: "नोंदणीकृत वापरकर्ते",
      noUsers: "अद्याप कोणतेही खाते नाही.",
      colId: "ID",
      colUsername: "युझरनेम",
      colCreatedAt: "नोंदणी दिनांक",
      allTransactionsHeading: "सर्व स्थानिक व्यवहार",
      noTransactions: "कोणतेही व्यवहार नाहीत.",
      colTotalAmount: "एकूण रक्कम",
      colDate: "दिनांक",
    },
  },
};
