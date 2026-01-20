import 'package:flutter/material.dart';

/// Supported locales for the application
class SupportedLocales {
  SupportedLocales._();

  static const Locale english = Locale('en', 'US');

  static const Locale arabic = Locale('ar', 'EG');

  static const List<Locale> all = [english, arabic];

  static String getLocaleDisplayName(Locale locale) {
    switch (locale.languageCode) {
      case 'en':
        return 'English';
      case 'ar':
        return 'العربية';
      default:
        return locale.languageCode;
    }
  }

  static Locale? getLocaleByCode(String languageCode) {
    for (final locale in all) {
      if (locale.languageCode == languageCode) {
        return locale;
      }
    }
    return null;
  }
}
