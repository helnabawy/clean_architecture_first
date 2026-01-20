import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_ar.dart';
import 'app_localizations_en.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations? of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations);
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('ar'),
    Locale('ar', 'EG'),
    Locale('en'),
    Locale('en', 'US'),
  ];

  /// Title of the weather app bar
  ///
  /// In en_US, this message translates to:
  /// **'Weather App'**
  String get weatherAppBarTitle;

  /// Title of the about dialog
  ///
  /// In en_US, this message translates to:
  /// **'About'**
  String get aboutDialogTitle;

  /// Content of the about dialog
  ///
  /// In en_US, this message translates to:
  /// **'Clean Architecture Weather App\n\nBuilt with Flutter, BLoC, and go_router'**
  String get aboutDialogContent;

  /// Text for close button
  ///
  /// In en_US, this message translates to:
  /// **'Close'**
  String get closeButton;

  /// Title for weather search section
  ///
  /// In en_US, this message translates to:
  /// **'Search Weather'**
  String get searchWeather;

  /// Label for city name input field
  ///
  /// In en_US, this message translates to:
  /// **'City Name'**
  String get cityNameLabel;

  /// Hint text for city name input field
  ///
  /// In en_US, this message translates to:
  /// **'e.g., Cairo, London, New York'**
  String get cityNameHint;

  /// Text for get weather button
  ///
  /// In en_US, this message translates to:
  /// **'Get Weather'**
  String get getWeatherButton;

  /// Message displayed when no city is entered
  ///
  /// In en_US, this message translates to:
  /// **'Enter a city name to get weather information'**
  String get enterCityMessage;

  /// Message displayed while fetching weather
  ///
  /// In en_US, this message translates to:
  /// **'Fetching weather data...'**
  String get fetchingWeather;

  /// Title for error display
  ///
  /// In en_US, this message translates to:
  /// **'Error'**
  String get errorTitle;

  /// Text for retry button
  ///
  /// In en_US, this message translates to:
  /// **'Retry'**
  String get retryButton;

  /// Label for humidity value
  ///
  /// In en_US, this message translates to:
  /// **'Humidity'**
  String get humidityLabel;

  /// Label for wind speed value
  ///
  /// In en_US, this message translates to:
  /// **'Wind Speed'**
  String get windSpeedLabel;

  /// Validation message when city name is empty
  ///
  /// In en_US, this message translates to:
  /// **'Please enter a city name'**
  String get pleaseEnterCity;

  /// Title of the login page
  ///
  /// In en_US, this message translates to:
  /// **'Login'**
  String get loginAppBarTitle;

  /// Label for username input field
  ///
  /// In en_US, this message translates to:
  /// **'Username'**
  String get usernameLabel;

  /// Label for password input field
  ///
  /// In en_US, this message translates to:
  /// **'Password'**
  String get passwordLabel;

  /// Validation message when username is empty
  ///
  /// In en_US, this message translates to:
  /// **'Please enter a username'**
  String get pleaseEnterUsername;

  /// Validation message when password is empty
  ///
  /// In en_US, this message translates to:
  /// **'Please enter a password'**
  String get pleaseEnterPassword;

  /// Text for login button
  ///
  /// In en_US, this message translates to:
  /// **'Login'**
  String get loginButton;

  /// Error message when login fails
  ///
  /// In en_US, this message translates to:
  /// **'Login failed: {error}'**
  String loginFailed(String error);

  /// Title for language selection
  ///
  /// In en_US, this message translates to:
  /// **'Language'**
  String get languageTitle;

  /// English language option
  ///
  /// In en_US, this message translates to:
  /// **'English'**
  String get englishLanguage;

  /// Arabic language option
  ///
  /// In en_US, this message translates to:
  /// **'Arabic'**
  String get arabicLanguage;
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['ar', 'en'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when language+country codes are specified.
  switch (locale.languageCode) {
    case 'ar':
      {
        switch (locale.countryCode) {
          case 'EG':
            return AppLocalizationsArEg();
        }
        break;
      }
    case 'en':
      {
        switch (locale.countryCode) {
          case 'US':
            return AppLocalizationsEnUs();
        }
        break;
      }
  }

  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'ar':
      return AppLocalizationsAr();
    case 'en':
      return AppLocalizationsEn();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
