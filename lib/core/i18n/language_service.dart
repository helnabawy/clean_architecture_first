import 'dart:async';

import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:wt_mobile/core/constants/supported_locales.dart';

/// Service for managing application language/locale
///
/// This service handles:
/// - Getting and setting the current locale
/// - Persisting language preference using SharedPreferences
/// - Providing a stream of locale changes for reactive updates
class LanguageService {
  LanguageService._();

  static final LanguageService _instance = LanguageService._internal();
  factory LanguageService() => _instance;
  LanguageService._internal();

  /// Key for storing language preference in SharedPreferences
  static const String _languageKey = 'app_language';

  /// Stream controller for locale changes
  final StreamController<Locale> _localeController = StreamController<Locale>.broadcast();

  /// Current locale
  Locale? _currentLocale;

  /// Stream of locale changes
  Stream<Locale> get localeStream => _localeController.stream;

  /// Get current locale
  Locale? get currentLocale => _currentLocale;

  /// Get initial locale
  ///
  /// Returns the saved locale from SharedPreferences, or the device locale
  /// if no saved preference exists. Falls back to English if device locale
  /// is not supported.
  Future<Locale> getInitialLocale() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final savedLanguageCode = prefs.getString(_languageKey);

      if (savedLanguageCode != null) {
        final savedLocale = SupportedLocales.getLocaleByCode(savedLanguageCode);
        if (savedLocale != null) {
          _currentLocale = savedLocale;
          return savedLocale;
        }
      }

      // Use device locale if supported, otherwise fallback to English
      final deviceLocale = WidgetsBinding.instance.platformDispatcher.locale;
      final supportedLocale = SupportedLocales.getLocaleByCode(deviceLocale.languageCode);

      _currentLocale = supportedLocale ?? SupportedLocales.english;
      return _currentLocale!;
    } catch (e) {
      // Fallback to English if there's an error
      _currentLocale = SupportedLocales.english;
      return _currentLocale!;
    }
  }

  /// Set the current locale
  ///
  /// [locale] - The locale to set
  ///
  /// Saves the locale preference to SharedPreferences and notifies
  /// listeners of the change.
  Future<void> setLocale(Locale locale) async {
    if (!SupportedLocales.all.contains(locale)) {
      throw ArgumentError('Unsupported locale: $locale');
    }

    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_languageKey, locale.languageCode);

      _currentLocale = locale;
      _localeController.add(locale);
    } catch (e) {
      throw Exception('Failed to save language preference: $e');
    }
  }

  /// Get all supported locales
  List<Locale> get supportedLocales => SupportedLocales.all;

  /// Get display name for a locale
  String getLocaleDisplayName(Locale locale) {
    return SupportedLocales.getLocaleDisplayName(locale);
  }

  /// Dispose the service
  void dispose() {
    _localeController.close();
  }
}
