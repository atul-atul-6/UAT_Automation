/**
 * AI Test Case Generator Service
 * Analyzes website structure and generates comprehensive test cases
 */

export interface GeneratedTestStep {
  stepNumber: number;
  action: string;
  target: string | null;
  targetType: "url" | "selector" | "button" | "input" | "link" | "dropdown" | "checkbox" | "modal" | "other";
  value: string | null;
  description: string;
  expectedResult: string;
  waitForSelector: string | null;
  timeout: number;
  screenshotAfter: boolean;
}

export interface GeneratedTestCase {
  name: string;
  description: string;
  functionName: string;
  priority: "low" | "medium" | "high" | "critical";
  steps: GeneratedTestStep[];
}

/**
 * Common test patterns for different types of web applications
 */
const COMMON_TEST_PATTERNS: Record<string, GeneratedTestCase[]> = {
  login: [
    {
      name: "Valid Login Test",
      description: "Test successful login with valid credentials",
      functionName: "login",
      priority: "critical",
      steps: [
        {
          stepNumber: 1,
          action: "navigate",
          target: "{loginUrl}",
          targetType: "url",
          value: null,
          description: "Navigate to login page",
          expectedResult: "Login page loads successfully",
          waitForSelector: "{usernameField}",
          timeout: 30000,
          screenshotAfter: true,
        },
        {
          stepNumber: 2,
          action: "fill",
          target: "{usernameField}",
          targetType: "input",
          value: "{username}",
          description: "Enter username in the username field",
          expectedResult: "Username is entered correctly",
          waitForSelector: null,
          timeout: 10000,
          screenshotAfter: true,
        },
        {
          stepNumber: 3,
          action: "fill",
          target: "{passwordField}",
          targetType: "input",
          value: "{password}",
          description: "Enter password in the password field",
          expectedResult: "Password is entered correctly (masked)",
          waitForSelector: null,
          timeout: 10000,
          screenshotAfter: true,
        },
        {
          stepNumber: 4,
          action: "click",
          target: "{submitButton}",
          targetType: "button",
          value: null,
          description: "Click the login/submit button",
          expectedResult: "User is logged in and redirected to dashboard",
          waitForSelector: "body",
          timeout: 30000,
          screenshotAfter: true,
        },
      ],
    },
    {
      name: "Invalid Login - Wrong Password",
      description: "Test login with incorrect password shows error",
      functionName: "login",
      priority: "high",
      steps: [
        {
          stepNumber: 1,
          action: "navigate",
          target: "{loginUrl}",
          targetType: "url",
          value: null,
          description: "Navigate to login page",
          expectedResult: "Login page loads successfully",
          waitForSelector: "{usernameField}",
          timeout: 30000,
          screenshotAfter: true,
        },
        {
          stepNumber: 2,
          action: "fill",
          target: "{usernameField}",
          targetType: "input",
          value: "{username}",
          description: "Enter valid username",
          expectedResult: "Username is entered correctly",
          waitForSelector: null,
          timeout: 10000,
          screenshotAfter: true,
        },
        {
          stepNumber: 3,
          action: "fill",
          target: "{passwordField}",
          targetType: "input",
          value: "wrong_password_12345",
          description: "Enter incorrect password",
          expectedResult: "Password is entered",
          waitForSelector: null,
          timeout: 10000,
          screenshotAfter: true,
        },
        {
          stepNumber: 4,
          action: "click",
          target: "{submitButton}",
          targetType: "button",
          value: null,
          description: "Click login button",
          expectedResult: "Error message is displayed for invalid credentials",
          waitForSelector: "body",
          timeout: 30000,
          screenshotAfter: true,
        },
      ],
    },
    {
      name: "Empty Fields Validation",
      description: "Test form validation with empty fields",
      functionName: "login",
      priority: "medium",
      steps: [
        {
          stepNumber: 1,
          action: "navigate",
          target: "{loginUrl}",
          targetType: "url",
          value: null,
          description: "Navigate to login page",
          expectedResult: "Login page loads successfully",
          waitForSelector: "{usernameField}",
          timeout: 30000,
          screenshotAfter: true,
        },
        {
          stepNumber: 2,
          action: "click",
          target: "{submitButton}",
          targetType: "button",
          value: null,
          description: "Click login without entering credentials",
          expectedResult: "Validation error is shown for required fields",
          waitForSelector: "body",
          timeout: 15000,
          screenshotAfter: true,
        },
      ],
    },
  ],
  navigation: [
    {
      name: "Main Navigation Links Test",
      description: "Test all main navigation links are working",
      functionName: "navigation",
      priority: "high",
      steps: [
        {
          stepNumber: 1,
          action: "navigate",
          target: "{baseUrl}",
          targetType: "url",
          value: null,
          description: "Navigate to homepage",
          expectedResult: "Homepage loads successfully",
          waitForSelector: "nav, header, .navbar, .navigation",
          timeout: 30000,
          screenshotAfter: true,
        },
        {
          stepNumber: 2,
          action: "click",
          target: "nav a:first-child, header a:first-child",
          targetType: "link",
          value: null,
          description: "Click first navigation link",
          expectedResult: "Page navigates to the linked section",
          waitForSelector: "body",
          timeout: 15000,
          screenshotAfter: true,
        },
      ],
    },
  ],
  form: [
    {
      name: "Form Submission Test",
      description: "Test form validation and submission",
      functionName: "form",
      priority: "high",
      steps: [
        {
          stepNumber: 1,
          action: "navigate",
          target: "{baseUrl}",
          targetType: "url",
          value: null,
          description: "Navigate to the page with form",
          expectedResult: "Page loads with form visible",
          waitForSelector: "form, input, textarea",
          timeout: 30000,
          screenshotAfter: true,
        },
        {
          stepNumber: 2,
          action: "fill",
          target: "input[type='text'], input:not([type])",
          targetType: "input",
          value: "Test User",
          description: "Fill text input field",
          expectedResult: "Text is entered in the field",
          waitForSelector: null,
          timeout: 10000,
          screenshotAfter: true,
        },
        {
          stepNumber: 3,
          action: "fill",
          target: "input[type='email']",
          targetType: "input",
          value: "test@example.com",
          description: "Fill email field",
          expectedResult: "Email is entered correctly",
          waitForSelector: null,
          timeout: 10000,
          screenshotAfter: true,
        },
        {
          stepNumber: 4,
          action: "click",
          target: "button[type='submit'], input[type='submit']",
          targetType: "button",
          value: null,
          description: "Submit the form",
          expectedResult: "Form is submitted and success message or next page appears",
          waitForSelector: "body",
          timeout: 30000,
          screenshotAfter: true,
        },
      ],
    },
  ],
  search: [
    {
      name: "Search Functionality Test",
      description: "Test search feature with various inputs",
      functionName: "search",
      priority: "medium",
      steps: [
        {
          stepNumber: 1,
          action: "navigate",
          target: "{baseUrl}",
          targetType: "url",
          value: null,
          description: "Navigate to website",
          expectedResult: "Page loads successfully",
          waitForSelector: "input[type='search'], .search, [placeholder*='search' i]",
          timeout: 30000,
          screenshotAfter: true,
        },
        {
          stepNumber: 2,
          action: "fill",
          target: "input[type='search'], .search input, [placeholder*='search' i]",
          targetType: "input",
          value: "test query",
          description: "Enter search query",
          expectedResult: "Search term is entered",
          waitForSelector: null,
          timeout: 10000,
          screenshotAfter: true,
        },
        {
          stepNumber: 3,
          action: "click",
          target: "button[type='submit'], .search button",
          targetType: "button",
          value: null,
          description: "Submit search",
          expectedResult: "Search results are displayed",
          waitForSelector: "body",
          timeout: 30000,
          screenshotAfter: true,
        },
      ],
    },
  ],
  responsive: [
    {
      name: "Responsive Layout Test",
      description: "Test page renders correctly at different viewports",
      functionName: "responsive",
      priority: "medium",
      steps: [
        {
          stepNumber: 1,
          action: "navigate",
          target: "{baseUrl}",
          targetType: "url",
          value: null,
          description: "Navigate to homepage",
          expectedResult: "Page loads successfully",
          waitForSelector: "body",
          timeout: 30000,
          screenshotAfter: true,
        },
        {
          stepNumber: 2,
          action: "screenshot",
          target: null,
          targetType: "other",
          value: "desktop",
          description: "Capture desktop viewport screenshot (1280x720)",
          expectedResult: "Desktop layout is rendered correctly",
          waitForSelector: null,
          timeout: 5000,
          screenshotAfter: true,
        },
        {
          stepNumber: 3,
          action: "screenshot",
          target: null,
          targetType: "other",
          value: "tablet",
          description: "Capture tablet viewport screenshot (768x1024)",
          expectedResult: "Tablet layout is rendered correctly",
          waitForSelector: null,
          timeout: 5000,
          screenshotAfter: true,
        },
        {
          stepNumber: 4,
          action: "screenshot",
          target: null,
          targetType: "other",
          value: "mobile",
          description: "Capture mobile viewport screenshot (375x667)",
          expectedResult: "Mobile layout is rendered correctly",
          waitForSelector: null,
          timeout: 5000,
          screenshotAfter: true,
        },
      ],
    },
  ],
  accessibility: [
    {
      name: "Basic Accessibility Check",
      description: "Test basic accessibility features",
      functionName: "accessibility",
      priority: "medium",
      steps: [
        {
          stepNumber: 1,
          action: "navigate",
          target: "{baseUrl}",
          targetType: "url",
          value: null,
          description: "Navigate to homepage",
          expectedResult: "Page loads successfully",
          waitForSelector: "body",
          timeout: 30000,
          screenshotAfter: true,
        },
        {
          stepNumber: 2,
          action: "check",
          target: "img",
          targetType: "selector",
          value: "alt attributes",
          description: "Check all images have alt attributes",
          expectedResult: "All images have meaningful alt text or are marked as decorative",
          waitForSelector: null,
          timeout: 10000,
          screenshotAfter: true,
        },
        {
          stepNumber: 3,
          action: "check",
          target: "[role], [aria-label], [aria-labelledby]",
          targetType: "selector",
          value: "ARIA attributes",
          description: "Check ARIA landmarks and labels",
          expectedResult: "Page has proper ARIA landmarks and labels",
          waitForSelector: null,
          timeout: 10000,
          screenshotAfter: true,
        },
      ],
    },
  ],
};

/**
 * Generate test cases based on function name or URL analysis
 */
export function generateTestCases(
  functionName: string,
  websiteUrl: string,
  loginUrl?: string | null,
  username?: string | null,
  usernameField?: string | null,
  passwordField?: string | null,
  submitButtonSelector?: string | null
): GeneratedTestCase[] {
  const normalizedFunction = functionName.toLowerCase().trim();

  // Determine which test patterns to use
  const patterns: GeneratedTestCase[] = [];

  // Always include login tests if credentials are provided
  if (loginUrl && username) {
    patterns.push(...COMMON_TEST_PATTERNS.login);
  }

  // Add function-specific tests
  switch (normalizedFunction) {
    case "login":
    case "authentication":
    case "signin":
    case "sign-in":
      if (!patterns.length) patterns.push(...COMMON_TEST_PATTERNS.login);
      break;
    case "navigation":
    case "nav":
    case "menu":
      patterns.push(...COMMON_TEST_PATTERNS.navigation);
      break;
    case "form":
    case "forms":
    case "input":
    case "registration":
    case "signup":
      patterns.push(...COMMON_TEST_PATTERNS.form);
      break;
    case "search":
    case "find":
    case "query":
      patterns.push(...COMMON_TEST_PATTERNS.search);
      break;
    case "responsive":
    case "mobile":
    case "layout":
      patterns.push(...COMMON_TEST_PATTERNS.responsive);
      break;
    case "accessibility":
    case "a11y":
    case "wcag":
      patterns.push(...COMMON_TEST_PATTERNS.accessibility);
      break;
    case "all":
    case "full":
    case "complete":
    case "comprehensive":
      // Include all test patterns
      if (!patterns.length) patterns.push(...COMMON_TEST_PATTERNS.login);
      patterns.push(
        ...COMMON_TEST_PATTERNS.navigation,
        ...COMMON_TEST_PATTERNS.form,
        ...COMMON_TEST_PATTERNS.search,
        ...COMMON_TEST_PATTERNS.responsive,
        ...COMMON_TEST_PATTERNS.accessibility
      );
      break;
    default:
      // For unknown functions, try to match partial names
      if (normalizedFunction.includes("login") || normalizedFunction.includes("auth")) {
        if (!patterns.length) patterns.push(...COMMON_TEST_PATTERNS.login);
      } else if (normalizedFunction.includes("nav")) {
        patterns.push(...COMMON_TEST_PATTERNS.navigation);
      } else if (normalizedFunction.includes("form") || normalizedFunction.includes("register")) {
        patterns.push(...COMMON_TEST_PATTERNS.form);
      } else if (normalizedFunction.includes("search")) {
        patterns.push(...COMMON_TEST_PATTERNS.search);
      } else {
        // Default: generate a generic page test
        patterns.push({
          name: `Test: ${functionName}`,
          description: `Automated test for ${functionName} functionality`,
          functionName: normalizedFunction,
          priority: "medium",
          steps: [
            {
              stepNumber: 1,
              action: "navigate",
              target: websiteUrl,
              targetType: "url",
              value: null,
              description: `Navigate to ${functionName} page`,
              expectedResult: "Page loads without errors",
              waitForSelector: "body",
              timeout: 30000,
              screenshotAfter: true,
            },
            {
              stepNumber: 2,
              action: "screenshot",
              target: null,
              targetType: "other",
              value: "full-page",
              description: "Capture full page screenshot",
              expectedResult: "Page is visually complete",
              waitForSelector: null,
              timeout: 5000,
              screenshotAfter: true,
            },
            {
              stepNumber: 3,
              action: "check",
              target: "body",
              targetType: "selector",
              value: "console-errors",
              description: "Check for JavaScript console errors",
              expectedResult: "No critical JavaScript errors in console",
              waitForSelector: null,
              timeout: 5000,
              screenshotAfter: true,
            },
          ],
        });
      }
  }

  // Replace placeholders in all patterns
  return patterns.map((pattern) => ({
    ...pattern,
    steps: pattern.steps.map((step) => ({
      ...step,
      target: step.target
        ?.replace("{loginUrl}", loginUrl || websiteUrl)
        .replace("{baseUrl}", websiteUrl)
        .replace("{username}", username || "testuser")
        .replace("{usernameField}", usernameField || "input[name='username'], input[name='email'], input[type='email']")
        .replace("{passwordField}", passwordField || "input[name='password'], input[type='password']")
        .replace("{submitButton}", submitButtonSelector || "button[type='submit'], input[type='submit']")
        ?? null,
      value: step.value
        ?.replace("{username}", username || "testuser")
        ?? null,
    })),
  }));
}

/**
 * Analyze page elements and suggest test cases
 */
export function analyzePageAndSuggestTests(pageTitle: string, url: string, visibleElements: string[]): GeneratedTestCase[] {
  const suggestions: GeneratedTestCase[] = [];
  const elementsLower = visibleElements.map((e) => e.toLowerCase());
  const titleLower = pageTitle.toLowerCase();

  // Check for login-related elements
  if (
    elementsLower.some((e) => e.includes("login") || e.includes("sign in") || e.includes("password")) ||
    titleLower.includes("login") ||
    titleLower.includes("sign in")
  ) {
    suggestions.push(...COMMON_TEST_PATTERNS.login);
  }

  // Check for search-related elements
  if (elementsLower.some((e) => e.includes("search") || e.includes("find"))) {
    suggestions.push(...COMMON_TEST_PATTERNS.search);
  }

  // Check for form elements
  if (elementsLower.some((e) => e.includes("form") || e.includes("submit") || e.includes("input"))) {
    suggestions.push(...COMMON_TEST_PATTERNS.form);
  }

  // Always add navigation test
  if (elementsLower.some((e) => e.includes("nav") || e.includes("menu") || e.includes("home") || e.includes("about"))) {
    suggestions.push(...COMMON_TEST_PATTERNS.navigation);
  }

  // Replace placeholders
  return suggestions.map((s) => ({
    ...s,
    steps: s.steps.map((step) => ({
      ...step,
      target: step.target?.replace("{baseUrl}", url).replace("{loginUrl}", url) ?? null,
    })),
  }));
}
