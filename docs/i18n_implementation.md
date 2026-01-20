# Internationalization (i18n) Implementation Guide

## Overview
This document describes the bilingual support implementation for the Wonder Travel Mobile App, supporting English (US) and Arabic (Egypt) with automatic RTL layout for Arabic.

## Technology Stack
- **Flutter's Built-in `flutter_localizations`** - Official Flutter solution
- **ARB (Application Resource Bundle) files** - For translation management
- **`shared_preferences`** - For persisting language preference
- **Code generation** - Type-safe translations via `flutter gen-l10n`

## Architecture

### Files Structure
```
lib/
├── core/
│   ├── i18n/
│   │   ├── language_service.dart (Singleton for locale management)
│   │   └── language_switcher.dart (UI component for language switching)
│   └── constants/
│       └── supported_locales.dart (Supported locales constants)
├── l10n/
│   ├── app_en.arb (English base translations)
│   ├── app_en_US.arb (English US translations)
│   ├── app_ar.arb (Arabic base translations)
│   ├── app_ar_EG.arb (Arabic Egypt translations)
│   ├── app_localizations.dart (Generated main class)
│   ├── app_localizations_en.dart (Generated English class)
│   └── app_localizations_ar.dart (Generated Arabic class)
```

### Configuration Files
- **`l10n.yaml`** - Localization configuration
- **`pubspec.yaml`** - Dependencies and code generation settings

## Key Components

### 1. LanguageService (`lib/core/i18n/language_service.dart`)
A singleton service that manages application language/locale.

**Features:**
- Get initial locale from SharedPreferences or device locale
- Set locale and persist to SharedPreferences
- Stream of locale changes for reactive UI updates
- Fallback to English if device locale not supported

**Usage:**
```dart
final languageService = LanguageService();
final initialLocale = await languageService.getInitialLocale();
await languageService.setLocale(Locale('ar', 'EG'));
languageService.localeStream.listen((locale) {
  // React to locale changes
});
```

### 2. LanguageSwitcher (`lib/core/i18n/language_switcher.dart`)
A dropdown widget for switching between supported languages.

**Features:**
- Displays language name with flag emoji
- Updates LanguageService on selection
- Shows error message if language change fails

**Usage:**
```dart
const LanguageSwitcher()
```

### 3. SupportedLocales (`lib/core/constants/supported_locales.dart`)
Constants for supported locales and helper methods.

**Features:**
- English (US) and Arabic (Egypt) constants
- Get locale display name
- Get locale by language code

**Usage:**
```dart
final english = SupportedLocales.english;
final arabic = SupportedLocales.arabic;
final displayName = SupportedLocales.getLocaleDisplayName(english);
```

## Implementation Steps

### Step 1: Add Dependencies
Add to `pubspec.yaml`:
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
template-arb-file: app_en_US.arb
output-localization-file: app_localizations.dart
```

### Step 3: Create ARB Translation Files

**English (US)** - `lib/l10n/app_en_US.arb`:
```json
{
  "@@locale": "en_US",
  "weatherAppBarTitle": "Weather App",
  "searchWeather": "Search Weather",
  "cityNameLabel": "City Name",
  "getWeatherButton": "Get Weather",
  "humidityLabel": "Humidity",
  "windSpeedLabel": "Wind Speed",
  "loginAppBarTitle": "Login",
  "usernameLabel": "Username",
  "passwordLabel": "Password",
  "loginButton": "Login",
  "loginFailed": "Login failed: {error}",
  "languageTitle": "Language",
  "englishLanguage": "English",
  "arabicLanguage": "Arabic"
}
```

**Arabic (Egypt)** - `lib/l10n/app_ar_EG.arb`:
```json
{
  "@@locale": "ar_EG",
  "weatherAppBarTitle": "تطبيق الطقس",
  "searchWeather": "بحث الطقس",
  "cityNameLabel": "اسم المدينة",
  "getWeatherButton": "الحصول على الطقس",
  "humidityLabel": "الرطوبة",
  "windSpeedLabel": "سرعة الرياح",
  "loginAppBarTitle": "تسجيل الدخول",
  "usernameLabel": "اسم المستخدم",
  "passwordLabel": "كلمة المرور",
  "loginButton": "تسجيل الدخول",
  "loginFailed": "فشل تسجيل الدخول: {error}",
  "languageTitle": "اللغة",
  "englishLanguage": "الإنجليزية",
  "arabicLanguage": "العربية"
}
```

**Base locale files** (required by Flutter):
- `app_en.arb` - Base English locale
- `app_ar.arb` - Base Arabic locale

### Step 4: Generate Localization Code
```bash
flutter gen-l10n
```

This generates:
- `app_localizations.dart` - Main localization class
- `app_localizations_en.dart` - English translations
- `app_localizations_ar.dart` - Arabic translations

### Step 5: Configure MaterialApp
In `main.dart`:
```dart
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:wt_mobile/l10n/app_localizations.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await LanguageService().getInitialLocale();
  setupServiceLocator();
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final languageService = LanguageService();
    
    return StreamBuilder<Locale>(
      stream: languageService.localeStream,
      initialData: languageService.currentLocale,
      builder: (context, snapshot) {
        final locale = snapshot.data ?? SupportedLocales.english;
        
        return MaterialApp.router(
          locale: locale,
          localizationsDelegates: const [
            AppLocalizations.delegate,
            GlobalMaterialLocalizations.delegate,
            GlobalWidgetsLocalizations.delegate,
            GlobalCupertinoLocalizations.delegate,
          ],
          supportedLocales: SupportedLocales.all,
          // ... rest of app config
        );
      },
    );
  }
}
```

### Step 6: Use Localizations in Widgets
```dart
class MyWidget extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final localizations = AppLocalizations.of(context)!;
    
    return Text(localizations.weatherAppBarTitle);
  }
}
```

### Step 7: Add Language Switcher to UI
```dart
AppBar(
  title: Text(localizations.weatherAppBarTitle),
  actions: [
    const LanguageSwitcher(),
    // ... other actions
  ],
)
```

## RTL (Right-to-Left) Support

Flutter automatically handles RTL layout when locale is set to Arabic. No additional code needed.

**Features:**
- Text direction automatically flips
- Layout components (Row, Column) automatically adjust
- Padding and margins automatically flip
- Icons and text alignment automatically adjust

## Adding New Translations

### 1. Add to ARB files
Add the new key to both English and Arabic ARB files:

**English:**
```json
{
  "newKey": "New text",
  "@newKey": {
    "description": "Description of what this text is for"
  }
}
```

**Arabic:**
```json
{
  "newKey": "النص الجديد"
}
```

### 2. Regenerate localization code
```bash
flutter gen-l10n
```

### 3. Use in code
```dart
Text(AppLocalizations.of(context)!.newKey)
```

## Adding New Languages

### 1. Create new ARB file
Create `lib/l10n/app_fr_FR.arb` for French:
```json
{
  "@@locale": "fr_FR",
  "weatherAppBarTitle": "Application Météo",
  // ... other translations
}
```

### 2. Create base locale file
Create `lib/l10n/app_fr.arb`:
```json
{
  "@@locale": "fr",
  "weatherAppBarTitle": "Application Météo",
  // ... other translations
}
```

### 3. Update SupportedLocales
```dart
class SupportedLocales {
  static const Locale french = Locale('fr', 'FR');
  
  static const List<Locale> all = [english, arabic, french];
  
  static String getLocaleDisplayName(Locale locale) {
    switch (locale.languageCode) {
      case 'en':
        return 'English';
      case 'ar':
        return 'العربية';
      case 'fr':
        return 'Français';
      default:
        return locale.languageCode;
    }
  }
}
```

### 4. Regenerate localization code
```bash
flutter gen-l10n
```

## Best Practices

### 1. Use Descriptive Keys
```dart
// Good
"weatherAppBarTitle"

// Bad
"title"
"text1"
```

### 2. Add Descriptions to ARB Files
```json
{
  "weatherAppBarTitle": "Weather App",
  "@weatherAppBarTitle": {
    "description": "Title of the weather app bar"
  }
}
```

### 3. Handle Placeholders
```json
{
  "loginFailed": "Login failed: {error}",
  "@loginFailed": {
    "description": "Error message when login fails",
    "placeholders": {
      "error": {
        "type": "String",
        "example": "Invalid credentials"
      }
    }
  }
}
```

Usage:
```dart
Text(localizations.loginFailed(e.toString()))
```

### 4. Test Both Languages
- Test UI in English
- Test UI in Arabic
- Verify RTL layout works correctly
- Verify all translations are displayed

### 5. Keep Translations Consistent
- Use consistent terminology
- Maintain same tone across languages
- Review translations with native speakers

## Troubleshooting

### Issue: Localization not working
**Solution:**
1. Run `flutter gen-l10n` to regenerate code
2. Check that `generate: true` is in `pubspec.yaml`
3. Verify import path: `package:wt_mobile/l10n/app_localizations.dart`

### Issue: Arabic not showing RTL
**Solution:**
1. Verify locale is set correctly: `Locale('ar', 'EG')`
2. Check that locale is passed to MaterialApp
3. Ensure StreamBuilder is listening to locale changes

### Issue: Language not persisting
**Solution:**
1. Check SharedPreferences is initialized
2. Verify language key is being saved
3. Check that LanguageService is initialized in main()

### Issue: Missing translations
**Solution:**
1. Add missing key to all ARB files
2. Regenerate localization code
3. Check for typos in key names

## Testing

### Unit Tests
```dart
test('LanguageService returns initial locale', () async {
  final service = LanguageService();
  final locale = await service.getInitialLocale();
  expect(locale, isA<Locale>());
});
```

### Widget Tests
```dart
testWidgets('LanguageSwitcher displays languages', (tester) async {
  await tester.pumpWidget(
    MaterialApp(
      localizationsDelegates: AppLocalizations.localizationsDelegates,
      supportedLocales: SupportedLocales.all,
      home: const LanguageSwitcher(),
    ),
  );
  
  expect(find.text('English'), findsOneWidget);
  expect(find.text('العربية'), findsOneWidget);
});
```

## Commands Reference

```bash
# Generate localization files
flutter gen-l10n

# Run tests
flutter test

# Analyze code
flutter analyze

# Format code
dart format .

# Build app
flutter build apk --release
flutter build ipa --release
```

## Resources

- [Flutter Internationalization Guide](https://docs.flutter.dev/ui/accessibility-and-internationalization/internationalization)
- [ARB File Format](https://github.com/google/app-resource-bundle/wiki)
- [Flutter Localization Samples](https://github.com/flutter/samples/tree/main/internationalization)

## Summary

The bilingual support implementation provides:
1. **Type-safe translations** via code generation
2. **Automatic RTL support** for Arabic
3. **Persistent language preference** using SharedPreferences
4. **Easy language switching** via LanguageSwitcher widget
5. **Clean Architecture** compliance with separate i18n layer
6. **Scalable design** for adding more languages

All hardcoded strings in WeatherPage and LoginPage have been replaced with localized strings, and the app now supports English (US) and Arabic (Egypt) with proper RTL layout.
