import 'package:flutter/material.dart';
import 'package:wt_mobile/core/i18n/language_service.dart';

/// A dropdown widget for switching between supported languages
///
/// This widget provides a user-friendly interface for language selection
/// and automatically updates the app's locale when a language is selected.
class LanguageSwitcher extends StatelessWidget {
  const LanguageSwitcher({super.key});

  @override
  Widget build(BuildContext context) {
    final languageService = LanguageService();
    final currentLocale = languageService.currentLocale;

    return DropdownButton<Locale>(
      value: currentLocale,
      icon: const Icon(Icons.language, size: 20),
      underline: const SizedBox.shrink(),
      style: Theme.of(context).textTheme.bodyMedium,
      dropdownColor: Theme.of(context).colorScheme.surface,
      items: languageService.supportedLocales.map((locale) {
        return DropdownMenuItem<Locale>(
          value: locale,
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              _buildLanguageIcon(locale),
              const SizedBox(width: 8),
              Text(languageService.getLocaleDisplayName(locale), style: const TextStyle(fontSize: 14)),
            ],
          ),
        );
      }).toList(),
      onChanged: (locale) async {
        if (locale != null) {
          try {
            await languageService.setLocale(locale);
            // The app will rebuild with the new locale
          } catch (e) {
            if (context.mounted) {
              ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed to change language: $e')));
            }
          }
        }
      },
    );
  }

  /// Build language icon based on locale
  Widget _buildLanguageIcon(Locale locale) {
    switch (locale.languageCode) {
      case 'en':
        return const Text('🇺🇸', style: TextStyle(fontSize: 18));
      case 'ar':
        return const Text('🇪🇬', style: TextStyle(fontSize: 18));
      default:
        return const Icon(Icons.translate, size: 18);
    }
  }
}
