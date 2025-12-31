import 'package:clean_architecture_first/di/service_locator.dart';
import 'package:clean_architecture_first/features/weather/presentation/bloc/weather_bloc.dart';
import 'package:clean_architecture_first/features/weather/presentation/pages/weather_page.dart';
import 'package:flutter/material.dart';

void main() {
  setupServiceLocator();
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  // This widget is the root of your application.
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Flutter Demo',
      theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: Colors.deepPurple)),
      home: WeatherPage(bloc: sl<WeatherBloc>()),
    );
  }
}
