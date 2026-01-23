import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:wt_mobile/core/constants/supported_locales.dart';
import 'package:wt_mobile/core/i18n/language_service.dart';
import 'package:wt_mobile/features/weather/domain/entities/weather.dart';
import 'package:wt_mobile/features/weather/presentation/bloc/weather_bloc.dart';
import 'package:wt_mobile/features/weather/presentation/pages/weather_page.dart';
import 'package:wt_mobile/l10n/app_localizations.dart';

import '../../../../helpers/test_helper.mocks.dart';

void main() {
  late MockWeatherBloc mockWeatherBloc;

  setUp(() {
    mockWeatherBloc = MockWeatherBloc();
  });

  Widget createTestWidget({WeatherBloc? bloc}) {
    return MaterialApp(
      locale: SupportedLocales.english,
      localizationsDelegates: const [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      supportedLocales: SupportedLocales.all,
      home: WeatherPage(bloc: bloc ?? mockWeatherBloc),
    );
  }

  group('WeatherPage Widget Tests', () {
    testWidgets('renders correctly with initial state', (tester) async {
      when(() => mockWeatherBloc.state).thenReturn(WeatherInitial());

      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      expect(find.text('Weather App'), findsOneWidget);
      expect(find.text('Search Weather'), findsOneWidget);
    });

    testWidgets('displays cloud icon and message in initial state', (tester) async {
      when(() => mockWeatherBloc.state).thenReturn(WeatherInitial());

      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      expect(find.byIcon(Icons.cloud_outlined), findsOneWidget);
      expect(find.text('Enter a city name to get weather information'), findsOneWidget);
    });

    testWidgets('displays loading indicator when state is loading', (tester) async {
      when(() => mockWeatherBloc.state).thenReturn(WeatherLoading());

      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      expect(find.byType(CircularProgressIndicator), findsOneWidget);
      expect(find.text('Fetching weather data...'), findsOneWidget);
    });

    testWidgets('displays weather data when state is loaded', (tester) async {
      final tWeather = Weather(
        cityName: 'Cairo',
        temperature: 25.0,
        description: 'clear sky',
        humidity: 45,
        windSpeed: 12.5,
      );

      when(() => mockWeatherBloc.state).thenReturn(WeatherLoaded(tWeather));

      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      expect(find.text('Cairo'), findsOneWidget);
      expect(find.text('25.0°C'), findsOneWidget);
      expect(find.text('clear sky'), findsOneWidget);
      expect(find.text('45%'), findsOneWidget);
      expect(find.text('12.5 km/h'), findsOneWidget);
    });

    testWidgets('displays error message when state is error', (tester) async {
      const errorMessage = 'Failed to fetch weather data';
      when(() => mockWeatherBloc.state).thenReturn(const WeatherError(errorMessage));

      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      expect(find.byIcon(Icons.error_outline), findsOneWidget);
      expect(find.text('Error'), findsOneWidget);
      expect(find.text(errorMessage), findsOneWidget);
      expect(find.text('Retry'), findsOneWidget);
    });

    testWidgets('triggers FetchWeather event when button is tapped', (tester) async {
      when(() => mockWeatherBloc.state).thenReturn(WeatherInitial());

      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      await tester.enterText(find.byType(TextField), 'London');
      await tester.tap(find.text('Get Weather'));
      await tester.pump();

      verify(() => mockWeatherBloc.add(FetchWeather('London'))).called(1);
    });

    testWidgets('triggers FetchWeather event when text is submitted', (tester) async {
      when(() => mockWeatherBloc.state).thenReturn(WeatherInitial());

      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      await tester.enterText(find.byType(TextField), 'Paris');
      await tester.testTextInput.receiveAction(TextInputAction.search);
      await tester.pump();

      verify(() => mockWeatherBloc.add(FetchWeather('Paris'))).called(1);
    });

    testWidgets('shows snackbar when city name is empty', (tester) async {
      when(() => mockWeatherBloc.state).thenReturn(WeatherInitial());

      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      await tester.tap(find.text('Get Weather'));
      await tester.pump();

      expect(find.text('Please enter a city name'), findsOneWidget);
      verifyNever(() => mockWeatherBloc.add(any()));
    });

    testWidgets('language switcher is present in app bar', (tester) async {
      when(() => mockWeatherBloc.state).thenReturn(WeatherInitial());

      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      expect(find.byType(LanguageSwitcher), findsOneWidget);
    });

    testWidgets('about dialog opens when info button is tapped', (tester) async {
      when(() => mockWeatherBloc.state).thenReturn(WeatherInitial());

      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      await tester.tap(find.byIcon(Icons.info_outline));
      await tester.pumpAndSettle();

      expect(find.text('About'), findsOneWidget);
      expect(find.text('Clean Architecture Weather App'), findsOneWidget);
      expect(find.text('Close'), findsOneWidget);
    });

    testWidgets('about dialog closes when close button is tapped', (tester) async {
      when(() => mockWeatherBloc.state).thenReturn(WeatherInitial());

      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      await tester.tap(find.byIcon(Icons.info_outline));
      await tester.pumpAndSettle();

      await tester.tap(find.text('Close'));
      await tester.pumpAndSettle();

      expect(find.text('About'), findsNothing);
    });

    testWidgets('retry button triggers FetchWeather event', (tester) async {
      const errorMessage = 'Failed to fetch weather data';
      when(() => mockWeatherBloc.state).thenReturn(const WeatherError(errorMessage));

      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      await tester.enterText(find.byType(TextField), 'Berlin');
      await tester.tap(find.text('Retry'));
      await tester.pump();

      verify(() => mockWeatherBloc.add(FetchWeather('Berlin'))).called(1);
    });

    testWidgets('clear button removes text from text field', (tester) async {
      when(() => mockWeatherBloc.state).thenReturn(WeatherInitial());

      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      await tester.enterText(find.byType(TextField), 'Tokyo');
      expect(find.text('Tokyo'), findsOneWidget);

      await tester.tap(find.byIcon(Icons.clear));
      await tester.pump();

      expect(find.text('Tokyo'), findsNothing);
    });

    testWidgets('displays all weather detail icons in loaded state', (tester) async {
      final tWeather = Weather(
        cityName: 'Dubai',
        temperature: 30.0,
        description: 'sunny',
        humidity: 60,
        windSpeed: 15.0,
      );

      when(() => mockWeatherBloc.state).thenReturn(WeatherLoaded(tWeather));

      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      expect(find.byIcon(Icons.location_on), findsOneWidget);
      expect(find.byIcon(Icons.thermostat), findsOneWidget);
      expect(find.byIcon(Icons.water_drop), findsOneWidget);
      expect(find.byIcon(Icons.air), findsOneWidget);
    });

    testWidgets('trims whitespace from city name before fetching', (tester) async {
      when(() => mockWeatherBloc.state).thenReturn(WeatherInitial());

      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      await tester.enterText(find.byType(TextField), '  Madrid  ');
      await tester.tap(find.text('Get Weather'));
      await tester.pump();

      verify(() => mockWeatherBloc.add(FetchWeather('Madrid'))).called(1);
    });
  });
}
