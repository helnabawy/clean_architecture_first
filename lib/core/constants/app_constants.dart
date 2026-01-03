import 'package:flutter_dotenv/flutter_dotenv.dart';

class AppConstants {
  static const String baseUrl = "https://api.open-meteo.com/v1/forecast";
  static final String weatherApiKey = dotenv.env['WEATHER_API_KEY'] ?? '';
}
