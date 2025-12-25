# Frontend File Structure

```
src/
├── components/          # Shared/Global UI components
│   ├── index.ts        # Barrel export
│   ├── Icon.tsx        # Standardized icon component (lucide-react-native)
│   ├── Button.tsx      # Reusable button with variants
│   ├── Input.tsx       # Form input with validation states
│   ├── Header.tsx      # Screen header component
│   ├── BottomNav.tsx   # Bottom navigation bar
│   ├── BookCard.tsx    # Book display card
│   ├── MenuItem.tsx    # Profile/Settings menu item
│   ├── Loading.tsx     # Loading indicator
│   ├── EmptyState.tsx  # Empty content placeholder
│   └── FilePicker.tsx  # (existing) File picker modal
│
├── constants/           # App-wide constants
│   ├── index.ts
│   └── config.ts       # API config, Stripe keys, storage keys
│
├── features/            # Domain-based feature modules
│   ├── index.ts        # Barrel export
│   │
│   ├── auth/           # Authentication feature
│   │   ├── index.ts
│   │   ├── api/
│   │   │   ├── index.ts
│   │   │   └── authApi.ts      # Auth API calls
│   │   ├── hooks/
│   │   │   ├── index.ts
│   │   │   └── useAuth.ts      # Auth state hook
│   │   └── screens/
│   │       ├── index.ts
│   │       └── LoginScreen.tsx # (example refactored screen)
│   │
│   ├── books/          # Books feature
│   │   ├── index.ts
│   │   ├── api/
│   │   │   ├── index.ts
│   │   │   └── booksApi.ts     # Books, Search, Library APIs
│   │   └── hooks/
│   │       ├── index.ts
│   │       └── useBooks.ts     # Books state hook
│   │
│   ├── cart/           # Cart & Payments feature
│   │   ├── index.ts
│   │   └── api/
│   │       ├── index.ts
│   │       └── cartApi.ts      # Cart, Payments, Orders APIs
│   │
│   └── notifications/  # Notifications feature
│       ├── index.ts
│       └── api/
│           ├── index.ts
│           └── notificationsApi.ts
│
├── navigation/          # Navigation configuration
│   ├── index.ts
│   ├── types.ts        # Navigation type definitions
│   └── linking.ts      # Deep linking config
│
├── theme/               # Styling system
│   ├── index.ts        # Barrel export
│   ├── colors.ts       # Color palette
│   ├── typography.ts   # Font styles
│   ├── spacing.ts      # Spacing, borders, dimensions
│   └── shadows.ts      # Shadow presets
│
└── utils/               # Pure helper functions
    ├── index.ts
    ├── responsive.ts   # Responsive scaling utilities
    ├── formatters.ts   # Date, currency formatters
    └── validation.ts   # Form validation helpers

```