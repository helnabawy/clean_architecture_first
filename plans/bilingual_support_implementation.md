# Bilingual Support Implementation Plan
**English (US) and Arabic (Egypt)**

## Executive Summary
This plan outlines the implementation of bilingual support for the Wonder Travel Mobile App using Flutter's built-in `flutter_localizations` with ARB (Application Resource Bundle) files. This approach provides type-safe translations, automatic RTL support for Arabic, and requires no external dependencies.

---

## 1. Technology Selection

### Chosen Solution: Flutter's Built-in `flutter_localizations`

**Rationale:**
- Official Flutter solution with guaranteed long-term support
- Type-safe translations via code generation
- Built-in RTL (Right-to-Left) support for Arabic
- No external dependencies required
- Excellent tooling support (VS Code extensions)
- Follows Clean Architecture principles

**Alternatives Considered:**
- `easy_localization` package - Good but adds external dependency
- `GetX` translations - Too heavy, not following Flutter best practices

---

## 2. Architecture Overview

```mermaid
graph TB
    subgraph "Presentation Layer"
        A[UI Widgets] --> B[AppLocalizations]
        B --> C[Language Switcher Widget]
    end
    
    subgraph "Core Layer"
        D[LanguageService]
        D --> E[SharedPreferences]
        D --> F[Locale Provider]
    end
    
    subgraph "Assets"
        G[app_en.arb]
        H[app_ar.arb]
    end
    
    C --> D
    B --> G
    B --> H
    D --> E
```

---

## 3. Identified Strings for Localization

### WeatherPage
| Key | English (US) | Arabic (Egypt) |
|-----|--------------|----------------|
| `weatherAppBarTitle` | Weather App | تطبيق الطقس |
| `aboutDialogTitle` | About | حول التطبيق |
| `aboutDialogContent` | Clean Architecture Weather App\n\nBuilt with Flutter, BLoC, and go_router | تطبيق طقس ببنية نظيفة\n\nتم بناؤه باستخدام Flutter و BLoC و go_router |
| `closeButton` | Close | إغلاق |
| `searchWeather` | Search Weather | بحث الطقس |
| `cityNameLabel` | City Name | اسم المدينة |
| `cityNameHint` | e.g., Cairo, London, New York | مثل: القاهرة، لندن، نيويورك |
| `getWeatherButton` | Get Weather | الحصول على الطقس |
| `enterCityMessage` | Enter a city name to get weather information | أدخل اسم المدينة للحصول على معلومات الطقس |
| `fetchingWeather` | Fetching weather data... | جاري جلب بيانات الطقس... |
| `errorTitle` | Error | خطأ |
| `retryButton` | Retry | إعادة المحاولة |
| `humidityLabel` | Humidity | الرطوبة |
| `windSpeedLabel` | Wind Speed | سرعة الرياح |
| `pleaseEnterCity` | Please enter a city name | الرجاء إدخال اسم المدينة |

### LoginPage
| Key | English (US) | Arabic (Egypt) |
|-----|--------------|----------------|
| `loginAppBarTitle` | Login | تسجيل الدخول |
| `usernameLabel` | Username | اسم المستخدم |
| `passwordLabel` | Password | كلمة المرور |
| `pleaseEnterUsername` | Please enter a username | الرجاء إدخال اسم المستخدم |
| `pleaseEnterPassword` | Please enter a password | الرجاء إدخال كلمة المرور |
| `loginButton` | Login | تسجيل الدخول |
| `loginFailed` | Login failed: {error} | فشل تسجيل الدخول: {error} |

### Common
| Key | English (US) | Arabic (Egypt) |
|-----|--------------|----------------|
| `languageTitle` | Language | اللغة |
| `englishLanguage` | English | الإنجليزية |
| `arabicLanguage` | Arabic | العربية |

---

## 4. Folder Structure

```
lib/
├── core/
│   ├── i18n/
│   │   ├── app_localizations.dart (generated)
│   │   ├── app_localizations_en.dart (generated)
│   │   ├── app_localizations_ar.dart (generated)
│   │   └── language_service.dart
│   └── constants/
│       └── supported_locales.dart
├── l10n/
│   ├── app_en.arb
│   └── app_ar.arb
```

---

## 5. Implementation Steps

### Step 1: Update pubspec.yaml
Add `flutter_localizations` and `shared_preferences` dependencies:
```yaml
dependencies:
  flutter_localizations:
    sdk: flutter
  shared_preferences: ^2.2.2

flutter:
  generate: true
```

### Step 2: Create l10n.yaml Configuration
```yaml
arb-dir: lib/l10n
template-arb-file: app_en.arb
output-localization-file: app_localizations.dart
```

### Step 3: Create ARB Files
- `lib/l10n/app_en.arb` - English translations
- `lib/l10n/app_ar.arb` - Arabic translations

### Step 4: Configure MaterialApp
Update [`main.dart`](lib/main.dart) to include:
- `localizationsDelegates`
- `supportedLocales`
- `locale` from LanguageService

### Step 5: Create LanguageService
Implement `lib/core/i18n/language_service.dart`:
- Manage current locale
- Persist language preference using SharedPreferences
- Provide locale stream for reactive updates

### Step 6: Create Supported Locales Constant
Implement `lib/core/constants/supported_locales.dart`:
- Define supported locales (en_US, ar_EG)
- Provide locale display names

### Step 7: Create Language Switcher Widget
Implement reusable language selector component:
- Dropdown or segmented control
- RTL-aware positioning
- Updates LanguageService on selection

### Step 8: Refactor WeatherPage
Replace hardcoded strings with `AppLocalizations.of(context)!.keyName`

### Step 9: Refactor LoginPage
Replace hardcoded strings with `AppLocalizations.of(context)!.keyName`

### Step 10: Add Language Switcher to UI
Place language switcher in app bar of main pages

### Step 11: Update Service Locator
Register LanguageService in [`service_locator.dart`](lib/di/service_locator.dart)

### Step 12: Generate Localization Code
Run `flutter gen-l10n` to generate type-safe localization classes

### Step 13: Test Language Switching
- Verify English to Arabic switching
- Verify Arabic to English switching
- Verify RTL layout for Arabic
- Verify language persistence across app restarts

### Step 14: Document Implementation
Create documentation for future developers

---

## 6. Design Decisions

### Default Language
**Decision:** Default to device locale, fallback to English (US)

**Rationale:** Provides best user experience by respecting system preferences

### Language Switcher Location
**Decision:** Place in app bar (top-right for LTR, top-left for RTL)

**Rationale:** Easily accessible, follows Material Design guidelines

### Language Persistence
**Decision:** Use SharedPreferences to store language preference

**Rationale:** Simple, reliable, no external dependencies

### RTL Handling
**Decision:** Rely on Flutter's automatic RTL support

**Rationale:** Flutter handles RTL layout automatically when locale is set to Arabic

### Number Formatting
**Decision:** Use locale-aware number formatting

**Rationale:** Arabic users expect Arabic numerals (٠١٢٣٤٥٦٧٨٩)

---

## 7. Code Examples

### LanguageService Interface
```dart
class LanguageService {
  Future<Locale> getInitialLocale();
  Future<void> setLocale(Locale locale);
  Stream<Locale> get localeStream;
  List<Locale> get supportedLocales;
}
```

### Usage in Widget
```dart
Text(AppLocalizations.of(context)!.weatherAppBarTitle)
```

### Language Switcher Widget
```dart
DropdownButton<Locale>(
  value: currentLocale,
  items: supportedLocales.map((locale) {
    return DropdownMenuItem(
      value: locale,
      child: Text(locale.languageCode == 'ar' ? 'العربية' : 'English'),
    );
  }).toList(),
  onChanged: (locale) => languageService.setLocale(locale!),
)
```

---

## 8. Testing Strategy

### Unit Tests
- LanguageService locale management
- Locale persistence
- Fallback behavior

### Widget Tests
- Language switcher renders correctly
- Translations display correctly
- RTL layout applies for Arabic

### Integration Tests
- Language switching flow
- Language persistence across app restarts
- All pages display correct translations

---

## 9. Future Enhancements

- Add more languages (French, German, etc.)
- Implement language detection based on user location
- Add translation management dashboard
- Support for pluralization and gender
- Date/time formatting per locale

---

## 10. Risks and Mitigations

| Risk | Mitigation |
|------|------------|
| Missing translations | Use English as fallback, log warnings |
| RTL layout issues | Test thoroughly on Arabic locale |
| Performance impact | Minimal - Flutter handles efficiently |
| Translation errors | Review by native speakers |

---

## 11. Success Criteria

- [ ] App supports English (US) and Arabic (Egypt)
- [ ] Language can be switched at runtime
- [ ] Language preference persists across app restarts
- [ ] Arabic displays with correct RTL layout
- [ ] All hardcoded strings are localized
- [ ] Code compiles without errors
- [ ] All tests pass
- [ ] Documentation is complete

---

## 12. Dependencies to Add

```yaml
dependencies:
  flutter_localizations:
    sdk: flutter
  shared_preferences: ^2.2.2
```

---

## 13. Commands to Run

```bash
# Add dependencies
flutter pub get

# Generate localization files
flutter gen-l10n

# Run tests
flutter test

# Build app
flutter build apk --release
```

---

## 14. Notes

- Ensure all ARB files are valid JSON
- Run `flutter gen-l10n` after modifying ARB files
- Test on both LTR and RTL devices
- Consider using VS Code extension for ARB file editing
- Keep translations consistent across all keys
