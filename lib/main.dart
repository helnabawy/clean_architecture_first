import 'package:clean_architecture_first/core/router/app_router.dart';
import 'package:clean_architecture_first/di/service_locator.dart';
import 'package:flutter/material.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  setupTools();

  setupServiceLocator();
  runApp(const MyApp());
}

void setupTools() async {
  try {
    await dotenv.load(fileName: '.env');
    print('Environment variables loaded: ${dotenv.env}');
  } catch (e) {
    print('Error loading .env file: $e');
  }
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'Clean Architecture Weather',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: Colors.deepPurple), useMaterial3: true),
      routerConfig: appRouter,
    );
  }
}
