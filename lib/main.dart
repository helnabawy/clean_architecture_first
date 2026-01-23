import 'package:flutter/material.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:wt_mobile/core/i18n/language_service.dart';
import 'package:wt_mobile/di/service_locator.dart';
import 'package:wt_mobile/wt_app.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  setupTools();

  await setupServiceLocator();

  await LanguageService().getInitialLocale();

  runApp(const WtApp());
}

void setupTools() async {
  try {
    await dotenv.load(fileName: '.env');
  } catch (e) {
    print('Error loading .env file: $e');
  }
}
