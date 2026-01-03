# Coding Standards & Conventions

## Flutter/Dart Standards

### File Naming
- Use `snake_case` for file names: `weather_page.dart`, `weather_bloc.dart`
- Use `lowercase_with_underscores` for directories: `data/`, `domain/`, `presentation/`

### Class Naming
- Use `PascalCase` for classes: `WeatherPage`, `WeatherBloc`, `WeatherModel`
- Use `PascalCase` for enums: `WeatherStatus`, `ApiErrorType`

### Variable & Function Naming
- Use `camelCase` for variables and functions: `weatherData`, `fetchWeather()`
- Use `lowerCamelCase` for private members: `_weatherData`, `_fetchWeather()`
- Use `SCREAMING_SNAKE_CASE` for constants: `API_BASE_URL`, `DEFAULT_TIMEOUT`

### Import Organization
```dart
// 1. Dart SDK imports
import 'dart:async';

// 2. Flutter framework imports
import 'package:flutter/material.dart';

// 3. Package imports
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:dio/dio.dart';

// 4. Project imports (relative)
import '../../core/network/failure.dart';
import '../domain/entities/weather.dart';
```

### Code Formatting
- Use `dart format` to format all files
- Maximum line length: 120 characters
- Use 2 spaces for indentation (no tabs)

### Documentation
- Use `///` for public API documentation
- Use `//` for inline comments
- Document all public classes, methods, and parameters

```dart
/// Fetches weather data for the given city.
/// 
/// Throws [NetworkException] if the request fails.
/// Returns [Weather] entity on success.
Future<Weather> fetchWeather(String city) async {
  // implementation
}
```

### Type Safety
- Always specify types explicitly (no `var` for class-level fields)
- Avoid `dynamic` types - use proper types or generics
- Use `?` for nullable types, `!` only when absolutely certain

```dart
// Good
String cityName;
List<Weather>? forecasts;
final WeatherRepository repository;

// Bad
var cityName;
dynamic weatherData;
```

### Null Safety
- Initialize all non-nullable fields in constructors or with default values
- Use `late` only when the value is guaranteed to be set before use
- Prefer `??` operator over explicit null checks

### Async/Await
- Always use `async/await` instead of `.then()` for readability
- Handle errors with `try/catch` blocks
- Specify return types for async functions

```dart
// Good
Future<Weather> getWeather(String city) async {
  try {
    final response = await client.get('/weather/$city');
    return Weather.fromJson(response.data);
  } catch (e) {
    throw NetworkException('Failed to fetch weather');
  }
}
```

### Error Handling
- Wrap all async operations in `try/catch`
- Create custom exception classes for domain-specific errors
- Provide user-friendly error messages

### Clean Architecture Layers

#### Domain Layer
- Contains business logic and entities
- No dependencies on other layers
- Use abstract interfaces for repositories

```dart
// Entity
class Weather {
  final String city;
  final double temperature;
  
  const Weather({required this.city, required this.temperature});
}

// Repository Interface
abstract class WeatherRepository {
  Future<Weather> getWeather(String city);
}

// Use Case
class GetWeatherUseCase {
  final WeatherRepository repository;
  
  GetWeatherUseCase(this.repository);
  
  Future<Weather> call(String city) {
    return repository.getWeather(city);
  }
}
```

#### Data Layer
- Contains data sources and repository implementations
- Converts data models to domain entities
- Handles API calls and local storage

```dart
// Model
class WeatherModel extends Weather {
  WeatherModel({required String city, required double temperature})
      : super(city: city, temperature: temperature);
  
  factory WeatherModel.fromJson(Map<String, dynamic> json) {
    return WeatherModel(
      city: json['city'],
      temperature: json['temp'],
    );
  }
}

// Data Source
class WeatherRemoteDataSource {
  final Dio client;
  
  WeatherRemoteDataSource(this.client);
  
  Future<WeatherModel> getWeather(String city) async {
    final response = await client.get('/weather/$city');
    return WeatherModel.fromJson(response.data);
  }
}

// Repository Implementation
class WeatherRepositoryImpl implements WeatherRepository {
  final WeatherRemoteDataSource remoteDataSource;
  
  WeatherRepositoryImpl(this.remoteDataSource);
  
  @override
  Future<Weather> getWeather(String city) async {
    return await remoteDataSource.getWeather(city);
  }
}
```

#### Presentation Layer
- Contains UI widgets and state management
- Uses BLoC pattern for state management
- Separates business logic from UI

```dart
// Event
abstract class WeatherEvent {}

class FetchWeather extends WeatherEvent {
  final String city;
  
  FetchWeather(this.city);
}

// State
abstract class WeatherState {}

class WeatherInitial extends WeatherState {}
class WeatherLoading extends WeatherState {}
class WeatherLoaded extends WeatherState {
  final Weather weather;
  
  WeatherLoaded(this.weather);
}
class WeatherError extends WeatherState {
  final String message;
  
  WeatherError(this.message);
}

// BLoC
class WeatherBloc extends Bloc<WeatherEvent, WeatherState> {
  final GetWeatherUseCase getWeather;
  
  WeatherBloc(this.getWeather) : super(WeatherInitial()) {
    on<FetchWeather>(_onFetchWeather);
  }
  
  Future<void> _onFetchWeather(
    FetchWeather event,
    Emitter<WeatherState> emit,
  ) async {
    emit(WeatherLoading());
    try {
      final weather = await getWeather(event.city);
      emit(WeatherLoaded(weather));
    } catch (e) {
      emit(WeatherError('Failed to load weather'));
    }
  }
}
```

### Widget Best Practices
- Split widgets into smaller, reusable components
- Use `const` constructors where possible
- Prefer `StatelessWidget` over `StatefulWidget` when possible

```dart
class WeatherPage extends StatelessWidget {
  const WeatherPage({super.key});
  
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Weather')),
      body: BlocBuilder<WeatherBloc, WeatherState>(
        builder: (context, state) {
          if (state is WeatherLoading) {
            return const WeatherLoadingWidget();
          } else if (state is WeatherLoaded) {
            return WeatherDisplayWidget(weather: state.weather);
          } else if (state is WeatherError) {
            return WeatherErrorWidget(message: state.message);
          }
          return const WeatherInitialWidget();
        },
      ),
    );
  }
}
```

### Testing Standards
- Write unit tests for all business logic
- Write widget tests for all screens
- Use descriptive test names

```dart
void main() {
  group('GetWeatherUseCase', () {
    late GetWeatherUseCase useCase;
    late MockWeatherRepository mockRepository;
    
    setUp(() {
      mockRepository = MockWeatherRepository();
      useCase = GetWeatherUseCase(mockRepository);
    });
    
    test('should return weather from repository', () async {
      // arrange
      const tWeather = Weather(city: 'Cairo', temperature: 25.0);
      when(() => mockRepository.getWeather('Cairo'))
          .thenAnswer((_) async => tWeather);
      
      // act
      final result = await useCase('Cairo');
      
      // assert
      expect(result, tWeather);
      verify(() => mockRepository.getWeather('Cairo'));
      verifyNoMoreInteractions(mockRepository);
    });
  });
}
```

### Git Commit Conventions
- Use conventional commits format: `type(scope): description`
- Types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`
- Keep commit messages under 50 characters for the title

```
feat(weather): add city search functionality
fix(auth): resolve token refresh issue
refactor(core): simplify error handling
docs(readme): update setup instructions
test(weather): add unit tests for use case
chore(deps): upgrade flutter_bloc to v8.0.0
```

### Performance Guidelines
- Use `const` widgets and constructors
- Avoid unnecessary rebuilds with `const` and `buildWhen`
- Use `ListView.builder` for long lists
- Cache expensive computations

### Security Guidelines
- Never commit API keys or secrets
- Use environment variables for configuration
- Validate all user inputs
- Use HTTPS for all API calls

### Accessibility
- Provide semantic labels for widgets
- Use proper contrast ratios
- Support screen readers with `Semantics` widget
- Test with accessibility tools

## Code Review Checklist

### Before Submitting PR
- [ ] Code follows project naming conventions
- [ ] All public APIs have documentation comments
- [ ] No commented-out code remains
- [ ] No console.log or print statements for debugging
- [ ] All imports are organized and unused imports removed
- [ ] Code is formatted with `dart format`
- [ ] No linting warnings or errors
- [ ] Tests pass: `flutter test`
- [ ] Build succeeds: `flutter build apk --debug`

### Code Quality
- [ ] Functions are small and single-purpose (< 50 lines)
- [ ] No code duplication (DRY principle)
- [ ] Meaningful variable and function names
- [ ] Proper error handling with try/catch
- [ ] No hardcoded values (use constants)
- [ ] Type safety maintained (no dynamic types)

### Architecture
- [ ] Clean Architecture layers respected
- [ ] Domain layer has no dependencies on other layers
- [ ] Repository interfaces in domain, implementations in data
- [ ] Use cases contain business logic
- [ ] Presentation layer only handles UI and state
- [ ] No direct API calls from presentation layer

### Testing
- [ ] Unit tests for all business logic
- [ ] Widget tests for all new screens
- [ ] Integration tests for critical flows
- [ ] Edge cases covered
- [ ] Mock dependencies properly
- [ ] Test coverage above 80%

### Performance
- [ ] No unnecessary widget rebuilds
- [ ] `const` constructors used where possible
- [ ] `ListView.builder` for long lists
- [ ] Images optimized and compressed
- [ ] No memory leaks (dispose resources)

### Security
- [ ] No API keys or secrets in code
- [ ] User inputs validated
- [ ] HTTPS used for all API calls
- [ ] Sensitive data encrypted at rest
- [ ] Proper authentication/authorization

### Documentation
- [ ] README updated if needed
- [ ] API documentation updated
- [ ] Changelog entry added
- [ ] Breaking changes documented

## CI/CD Pipeline Configuration

### GitHub Actions Workflow

#### `.github/workflows/flutter-ci.yml`
```yaml
name: Flutter CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  analyze:
    name: Analyze Code
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Flutter
        uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.24.0'
          channel: 'stable'
          cache: true
      
      - name: Get dependencies
        run: flutter pub get
      
      - name: Analyze code
        run: flutter analyze --fatal-infos
      
      - name: Check formatting
        run: dart format --set-exit-if-changed .

  test:
    name: Run Tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Flutter
        uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.24.0'
          channel: 'stable'
          cache: true
      
      - name: Get dependencies
        run: flutter pub get
      
      - name: Run unit tests
        run: flutter test --coverage
      
      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v4
        with:
          files: coverage/lcov.info

  build-android:
    name: Build Android
    runs-on: ubuntu-latest
    needs: [analyze, test]
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Flutter
        uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.24.0'
          channel: 'stable'
          cache: true
      
      - name: Get dependencies
        run: flutter pub get
      
      - name: Build APK
        run: flutter build apk --release
      
      - name: Upload APK
        uses: actions/upload-artifact@v4
        with:
          name: release-apk
          path: build/app/outputs/flutter-apk/app-release.apk

  build-ios:
    name: Build iOS
    runs-on: macos-latest
    needs: [analyze, test]
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Flutter
        uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.24.0'
          channel: 'stable'
          cache: true
      
      - name: Get dependencies
        run: flutter pub get
      
      - name: Build IPA
        run: flutter build ipa --release
      
      - name: Upload IPA
        uses: actions/upload-artifact@v4
        with:
          name: release-ipa
          path: build/ios/ipa/*.ipa
```

### Pre-commit Hooks (Husky)

#### `.husky/pre-commit`
```bash
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

# Run dart format
echo "Running dart format..."
dart format --set-exit-if-changed .

# Run flutter analyze
echo "Running flutter analyze..."
flutter analyze --fatal-infos

# Run tests
echo "Running tests..."
flutter test
```

### Environment Configuration

#### `.env.example`
```env
# API Configuration
API_BASE_URL=https://api.example.com
API_KEY=your_api_key_here
API_TIMEOUT=30000

# Feature Flags
ENABLE_ANALYTICS=true
ENABLE_CRASH_REPORTING=true
DEBUG_MODE=false

# Third-party Services
FIREBASE_API_KEY=your_firebase_api_key
FIREBASE_PROJECT_ID=your_project_id
SENTRY_DSN=your_sentry_dsn
```

## Performance Monitoring & Analytics

### Firebase Analytics Integration

#### `lib/core/analytics/analytics_service.dart`
```dart
import 'package:firebase_analytics/firebase_analytics.dart';
import 'package:firebase_analytics/observer.dart';

class AnalyticsService {
  final FirebaseAnalytics _analytics;
  
  AnalyticsService(this._analytics);
  
  static AnalyticsService? _instance;
  
  static AnalyticsService get instance {
    _instance ??= AnalyticsService(FirebaseAnalytics.instance);
    return _instance!;
  }
  
  FirebaseAnalyticsObserver get analyticsObserver =>
      FirebaseAnalyticsObserver(analytics: _analytics);
  
  /// Log a custom event
  Future<void> logEvent({
    required String name,
    Map<String, Object?>? parameters,
  }) async {
    await _analytics.logEvent(
      name: name,
      parameters: parameters,
    );
  }
  
  /// Log screen view
  Future<void> logScreenView({
    required String screenName,
    String? screenClass,
  }) async {
    await _analytics.logScreenView(
      screenName: screenName,
      screenClassOverride: screenClass,
    );
  }
  
  /// Set user ID
  Future<void> setUserId(String? id) async {
    await _analytics.setUserId(id: id);
  }
  
  /// Set user property
  Future<void> setUserProperty({
    required String name,
    required String? value,
  }) async {
    await _analytics.setUserProperty(name: name, value: value);
  }
}
```

### Sentry Error Tracking

#### `lib/core/error_tracking/sentry_service.dart`
```dart
import 'package:sentry_flutter/sentry_flutter.dart';

class SentryService {
  static Future<void> initialize({
    required String dsn,
    String environment = 'production',
    bool enablePerformance = true,
  }) async {
    await SentryFlutter.init(
      (options) {
        options.dsn = dsn;
        options.environment = environment;
        options.enablePerformanceMonitoring = enablePerformance;
        options.tracesSampleRate = 0.1;
        options.profilesSampleRate = 0.1;
        options.beforeSend = (event, hint) {
          // Filter out sensitive data
          event.request?.headers?.removeWhere(
            (key, _) => key.toLowerCase() == 'authorization',
          );
          return event;
        };
      },
      appRunner: () => runApp(MyApp()),
    );
  }
  
  /// Capture exception
  static Future<void> captureException(
    dynamic exception, {
    StackTrace? stackTrace,
    Map<String, dynamic>? extra,
  }) async {
    await Sentry.captureException(
      exception,
      stackTrace: stackTrace,
      hint: extra != null ? Hint.withMap(extra) : null,
    );
  }
  
  /// Capture message
  static Future<void> captureMessage(
    String message, {
    SentryLevel level = SentryLevel.info,
  }) async {
    await Sentry.captureMessage(
      message,
      level: level,
    );
  }
  
  /// Add breadcrumb
  static void addBreadcrumb({
    required String message,
    String? category,
    Map<String, dynamic>? data,
  }) {
    Sentry.addBreadcrumb(
      Breadcrumb(
        message: message,
        category: category,
        data: data,
      ),
    );
  }
  
  /// Set user context
  static void setUser({
    String? id,
    String? email,
    String? username,
    Map<String, dynamic>? extra,
  }) {
    Sentry.setUser(
      SentryUser(
        id: id,
        email: email,
        username: username,
        extras: extra,
      ),
    );
  }
}
```

### Performance Monitoring

#### `lib/core/performance/performance_monitor.dart`
```dart
import 'package:flutter/foundation.dart';

class PerformanceMonitor {
  final Map<String, DateTime> _startTimes = {};
  
  /// Start tracking a named operation
  void start(String operationName) {
    _startTimes[operationName] = DateTime.now();
  }
  
  /// End tracking and log duration
  void end(String operationName) {
    final startTime = _startTimes[operationName];
    if (startTime == null) {
      debugPrint('Performance: No start time found for $operationName');
      return;
    }
    
    final duration = DateTime.now().difference(startTime);
    _startTimes.remove(operationName);
    
    debugPrint('Performance: $operationName took ${duration.inMilliseconds}ms');
    
    // Log slow operations (> 100ms)
    if (duration.inMilliseconds > 100) {
      debugPrint('Performance Warning: $operationName is slow!');
    }
  }
  
  /// Measure a function execution time
  Future<T> measure<T>(
    String operationName,
    Future<T> Function() operation,
  ) async {
    start(operationName);
    try {
      return await operation();
    } finally {
      end(operationName);
    }
  }
  
  /// Measure a synchronous function execution time
  T measureSync<T>(
    String operationName,
    T Function() operation,
  ) {
    start(operationName);
    try {
      return operation();
    } finally {
      end(operationName);
    }
  }
}
```

### Usage Examples

#### In BLoC Events
```dart
class WeatherBloc extends Bloc<WeatherEvent, WeatherState> {
  final GetWeatherUseCase getWeather;
  final AnalyticsService analytics;
  final PerformanceMonitor performance;
  
  WeatherBloc({
    required this.getWeather,
    required this.analytics,
    required this.performance,
  }) : super(WeatherInitial()) {
    on<FetchWeather>(_onFetchWeather);
  }
  
  Future<void> _onFetchWeather(
    FetchWeather event,
    Emitter<WeatherState> emit,
  ) async {
    emit(WeatherLoading());
    
    // Add breadcrumb for error tracking
    SentryService.addBreadcrumb(
      message: 'Fetching weather for ${event.city}',
      category: 'weather',
    );
    
    try {
      final weather = await performance.measure(
        'fetch_weather_${event.city}',
        () => getWeather(event.city),
      );
      
      emit(WeatherLoaded(weather));
      
      // Log analytics event
      await analytics.logEvent(
        name: 'weather_fetched',
        parameters: {
          'city': event.city,
          'temperature': weather.temperature,
        },
      );
      
    } catch (e, stackTrace) {
      // Capture exception
      await SentryService.captureException(
        e,
        stackTrace: stackTrace,
        extra: {'city': event.city},
      );
      
      emit(WeatherError('Failed to load weather'));
      
      // Log error event
      await analytics.logEvent(
        name: 'weather_fetch_failed',
        parameters: {'city': event.city, 'error': e.toString()},
      );
    }
  }
}
```

#### In Widget Navigation
```dart
class WeatherPage extends StatelessWidget {
  const WeatherPage({super.key});
  
  @override
  Widget build(BuildContext context) {
    // Log screen view
    WidgetsBinding.instance.addPostFrameCallback((_) {
      AnalyticsService.instance.logScreenView(
        screenName: 'WeatherPage',
        screenClass: 'WeatherPage',
      );
    });
    
    return Scaffold(
      appBar: AppBar(title: const Text('Weather')),
      body: BlocBuilder<WeatherBloc, WeatherState>(
        builder: (context, state) {
          // ... widget code
        },
      ),
    );
  }
}
```

### Recommended Packages

Add to `pubspec.yaml`:

```yaml
dependencies:
  firebase_analytics: ^11.3.0
  firebase_core: ^3.4.0
  sentry_flutter: ^8.7.0
  performance_monitoring: ^0.1.0  # or custom implementation
```
