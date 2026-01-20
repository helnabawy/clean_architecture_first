// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Arabic (`ar`).
class AppLocalizationsAr extends AppLocalizations {
  AppLocalizationsAr([String locale = 'ar']) : super(locale);

  @override
  String get weatherAppBarTitle => 'تطبيق الطقس';

  @override
  String get aboutDialogTitle => 'حول التطبيق';

  @override
  String get aboutDialogContent =>
      'تطبيق طقس ببنية نظيفة\n\nتم بناؤه باستخدام Flutter و BLoC و go_router';

  @override
  String get closeButton => 'إغلاق';

  @override
  String get searchWeather => 'بحث الطقس';

  @override
  String get cityNameLabel => 'اسم المدينة';

  @override
  String get cityNameHint => 'مثل: القاهرة، لندن، نيويورك';

  @override
  String get getWeatherButton => 'الحصول على الطقس';

  @override
  String get enterCityMessage => 'أدخل اسم المدينة للحصول على معلومات الطقس';

  @override
  String get fetchingWeather => 'جاري جلب بيانات الطقس...';

  @override
  String get errorTitle => 'خطأ';

  @override
  String get retryButton => 'إعادة المحاولة';

  @override
  String get humidityLabel => 'الرطوبة';

  @override
  String get windSpeedLabel => 'سرعة الرياح';

  @override
  String get pleaseEnterCity => 'الرجاء إدخال اسم المدينة';

  @override
  String get loginAppBarTitle => 'تسجيل الدخول';

  @override
  String get usernameLabel => 'اسم المستخدم';

  @override
  String get passwordLabel => 'كلمة المرور';

  @override
  String get pleaseEnterUsername => 'الرجاء إدخال اسم المستخدم';

  @override
  String get pleaseEnterPassword => 'الرجاء إدخال كلمة المرور';

  @override
  String get loginButton => 'تسجيل الدخول';

  @override
  String loginFailed(String error) {
    return 'فشل تسجيل الدخول: $error';
  }

  @override
  String get languageTitle => 'اللغة';

  @override
  String get englishLanguage => 'الإنجليزية';

  @override
  String get arabicLanguage => 'العربية';
}

/// The translations for Arabic, as used in Egypt (`ar_EG`).
class AppLocalizationsArEg extends AppLocalizationsAr {
  AppLocalizationsArEg() : super('ar_EG');

  @override
  String get weatherAppBarTitle => 'تطبيق الطقس';

  @override
  String get aboutDialogTitle => 'حول التطبيق';

  @override
  String get aboutDialogContent =>
      'تطبيق طقس ببنية نظيفة\n\nتم بناؤه باستخدام Flutter و BLoC و go_router';

  @override
  String get closeButton => 'إغلاق';

  @override
  String get searchWeather => 'بحث الطقس';

  @override
  String get cityNameLabel => 'اسم المدينة';

  @override
  String get cityNameHint => 'مثل: القاهرة، لندن، نيويورك';

  @override
  String get getWeatherButton => 'الحصول على الطقس';

  @override
  String get enterCityMessage => 'أدخل اسم المدينة للحصول على معلومات الطقس';

  @override
  String get fetchingWeather => 'جاري جلب بيانات الطقس...';

  @override
  String get errorTitle => 'خطأ';

  @override
  String get retryButton => 'إعادة المحاولة';

  @override
  String get humidityLabel => 'الرطوبة';

  @override
  String get windSpeedLabel => 'سرعة الرياح';

  @override
  String get pleaseEnterCity => 'الرجاء إدخال اسم المدينة';

  @override
  String get loginAppBarTitle => 'تسجيل الدخول';

  @override
  String get usernameLabel => 'اسم المستخدم';

  @override
  String get passwordLabel => 'كلمة المرور';

  @override
  String get pleaseEnterUsername => 'الرجاء إدخال اسم المستخدم';

  @override
  String get pleaseEnterPassword => 'الرجاء إدخال كلمة المرور';

  @override
  String get loginButton => 'تسجيل الدخول';

  @override
  String loginFailed(String error) {
    return 'فشل تسجيل الدخول: $error';
  }

  @override
  String get languageTitle => 'اللغة';

  @override
  String get englishLanguage => 'الإنجليزية';

  @override
  String get arabicLanguage => 'العربية';
}
