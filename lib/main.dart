import 'package:flutter/material.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:wt_mobile/core/router/app_router.dart';
import 'package:wt_mobile/di/service_locator.dart';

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
      title: 'WT Mobile',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: Colors.deepPurple), useMaterial3: true),
      routerConfig: appRouter,
    );
  }
}
