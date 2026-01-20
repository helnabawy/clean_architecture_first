// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get weatherAppBarTitle => 'Weather App';

  @override
  String get aboutDialogTitle => 'About';

  @override
  String get aboutDialogContent =>
      'Clean Architecture Weather App\n\nBuilt with Flutter, BLoC, and go_router';

  @override
  String get closeButton => 'Close';

  @override
  String get searchWeather => 'Search Weather';

  @override
  String get cityNameLabel => 'City Name';

  @override
  String get cityNameHint => 'e.g., Cairo, London, New York';

  @override
  String get getWeatherButton => 'Get Weather';

  @override
  String get enterCityMessage => 'Enter a city name to get weather information';

  @override
  String get fetchingWeather => 'Fetching weather data...';

  @override
  String get errorTitle => 'Error';

  @override
  String get retryButton => 'Retry';

  @override
  String get humidityLabel => 'Humidity';

  @override
  String get windSpeedLabel => 'Wind Speed';

  @override
  String get pleaseEnterCity => 'Please enter a city name';

  @override
  String get loginAppBarTitle => 'Login';

  @override
  String get usernameLabel => 'Username';

  @override
  String get passwordLabel => 'Password';

  @override
  String get pleaseEnterUsername => 'Please enter a username';

  @override
  String get pleaseEnterPassword => 'Please enter a password';

  @override
  String get loginButton => 'Login';

  @override
  String loginFailed(String error) {
    return 'Login failed: $error';
  }

  @override
  String get languageTitle => 'Language';

  @override
  String get englishLanguage => 'English';

  @override
  String get arabicLanguage => 'Arabic';
}

/// The translations for English, as used in the United States (`en_US`).
class AppLocalizationsEnUs extends AppLocalizationsEn {
  AppLocalizationsEnUs() : super('en_US');

  @override
  String get weatherAppBarTitle => 'Weather App';

  @override
  String get aboutDialogTitle => 'About';

  @override
  String get aboutDialogContent =>
      'Clean Architecture Weather App\n\nBuilt with Flutter, BLoC, and go_router';

  @override
  String get closeButton => 'Close';

  @override
  String get searchWeather => 'Search Weather';

  @override
  String get cityNameLabel => 'City Name';

  @override
  String get cityNameHint => 'e.g., Cairo, London, New York';

  @override
  String get getWeatherButton => 'Get Weather';

  @override
  String get enterCityMessage => 'Enter a city name to get weather information';

  @override
  String get fetchingWeather => 'Fetching weather data...';

  @override
  String get errorTitle => 'Error';

  @override
  String get retryButton => 'Retry';

  @override
  String get humidityLabel => 'Humidity';

  @override
  String get windSpeedLabel => 'Wind Speed';

  @override
  String get pleaseEnterCity => 'Please enter a city name';

  @override
  String get loginAppBarTitle => 'Login';

  @override
  String get usernameLabel => 'Username';

  @override
  String get passwordLabel => 'Password';

  @override
  String get pleaseEnterUsername => 'Please enter a username';

  @override
  String get pleaseEnterPassword => 'Please enter a password';

  @override
  String get loginButton => 'Login';

  @override
  String loginFailed(String error) {
    return 'Login failed: $error';
  }

  @override
  String get languageTitle => 'Language';

  @override
  String get englishLanguage => 'English';

  @override
  String get arabicLanguage => 'Arabic';
}
