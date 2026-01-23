# Global Context Service Implementation Plan

## Architecture Diagram

```mermaid
graph TB
    subgraph App Layer
        MyApp[MyApp]
        GCP[GlobalContextProvider]
        MAR[MaterialApp.router]
    end
    
    subgraph Router Layer
        GR[GoRouter]
        NK[NavigatorKey]
    end
    
    subgraph Service Layer
        GCS[GlobalContextService]
        SL[Service Locator]
    end
    
    subgraph Usage Layer
        BLOC[BLoCs]
        UC[Use Cases]
        SVC[Services]
    end
    
    MyApp --> GCP
    GCP --> MAR
    MAR --> GR
    GR --> NK
    GCP -->|initialize| GCS
    NK -->|reference| GCS
    SL -->|register| GCS
    BLOC -->|access| GCS
    UC -->|access| GCS
    SVC -->|access| GCS
    
    GCS -->|navigateTo| GR
    GCS -->|localizations| AppLocalizations
    
    style GCS fill:#e1f5ff
    style GCP fill:#fff4e1
    style GR fill:#f0e1ff
```

## Overview
Create a global shared service for accessing context throughout the application, specifically for routing and localization purposes.

## Current Architecture Analysis

### Existing Components
- **Router**: [`go_router`](lib/core/router/app_router.dart:2) with [`appRouter`](lib/core/router/app_router.dart:18)
- **Localization**: [`AppLocalizations`](lib/l10n/app_localizations.dart) with [`LanguageService`](lib/core/i18n/language_service.dart:13)
- **DI**: [`get_it`](lib/di/service_locator.dart:11) service locator

### Requirements
- Access navigation methods from non-widget classes (BLoCs, use cases, services)
- Access localized strings from anywhere in the app
- Maintain Clean Architecture principles
- Provide type-safe navigation
- Support error handling

## Proposed Architecture

### 1. Global Context Service

#### File: `lib/core/context/global_context_service.dart`

```dart
/// Global service for accessing context-dependent functionality
/// 
/// This service provides:
/// - Navigation using go_router
/// - Access to localized strings
/// - UI utilities (dialogs, snackbars)
/// 
/// Usage:
/// ```dart
/// final contextService = GlobalContextService();
/// 
/// // Navigation
/// await contextService.navigateTo(AppRoutes.weather);
/// await contextService.goBack();
/// 
/// // Localization
/// final title = contextService.localizations.welcomeTitle;
/// ```
class GlobalContextService {
  // Singleton pattern
  GlobalContextService._();
  static final GlobalContextService _instance = GlobalContextService._internal();
  factory GlobalContextService() => _instance;
  GlobalContextService._internal();

  // Store references
  GlobalKey<NavigatorState>? _navigatorKey;
  AppLocalizations? _localizations;
  BuildContext? _context;

  // Initialize with navigator key
  void initialize(GlobalKey<NavigatorState> navigatorKey) {
    _navigatorKey = navigatorKey;
  }

  // Update context reference
  void updateContext(BuildContext context) {
    _context = context;
    _localizations = AppLocalizations.of(context);
  }

  // Navigation methods
  Future<void> navigateTo(String path, {Object? extra}) async {
    // Implementation
  }

  void goBack<T>([T? result]) {
    // Implementation
  }

  // Localization access
  AppLocalizations get localizations {
    if (_localizations == null) {
      throw StateError('GlobalContextService not initialized');
    }
    return _localizations!;
  }

  // Context access
  BuildContext get context {
    if (_context == null) {
      throw StateError('GlobalContextService not initialized');
    }
    return _context!;
  }
}
```

### 2. Context Provider Widget

#### File: `lib/core/context/global_context_provider.dart`

```dart
/// Widget that initializes and provides the GlobalContextService
/// 
/// This widget should wrap the entire app and:
/// - Initializes the GlobalContextService with the navigator key
/// - Updates context reference on build
/// - Ensures context is always available
class GlobalContextProvider extends StatefulWidget {
  final Widget child;
  final GlobalKey<NavigatorState> navigatorKey;

  const GlobalContextProvider({
    super.key,
    required this.child,
    required this.navigatorKey,
  });

  @override
  State<GlobalContextProvider> createState() => _GlobalContextProviderState();
}

class _GlobalContextProviderState extends State<GlobalContextProvider> {
  @override
  void initState() {
    super.initState();
    // Initialize the service
    GlobalContextService().initialize(widget.navigatorKey);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // Update context reference
    GlobalContextService().updateContext(context);
  }

  @override
  Widget build(BuildContext context) {
    return widget.child;
  }
}
```

### 3. Integration with App Router

#### File: `lib/core/router/app_router.dart` (Modified)

Add navigator key:
```dart
final GlobalKey<NavigatorState> navigatorKey = GlobalKey<NavigatorState>();

final appRouter = GoRouter(
  navigatorKey: navigatorKey,
  initialLocation: AppRoutes.home,
  // ... rest of configuration
);
```

### 4. Integration with Main App

#### File: `lib/main.dart` (Modified)

Wrap with GlobalContextProvider:
```dart
class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    final languageService = LanguageService();

    return StreamBuilder<Locale>(
      stream: languageService.localeStream,
      initialData: languageService.currentLocale,
      builder: (context, snapshot) {
        final locale = snapshot.data ?? SupportedLocales.english;

        return GlobalContextProvider(
          navigatorKey: navigatorKey,
          child: MaterialApp.router(
            // ... existing configuration
          ),
        );
      },
    );
  }
}
```

### 5. Service Locator Registration

#### File: `lib/di/service_locator.dart` (Modified)

```dart
// Core
sl.registerLazySingleton<GlobalContextService>(() => GlobalContextService());
```

## Implementation Steps

### Step 1: Create Global Context Service
- Create `lib/core/context/` directory
- Implement `GlobalContextService` class with singleton pattern
- Add navigation methods (navigateTo, goBack, replace, etc.)
- Add localization accessor
- Add context accessor
- Add error handling for uninitialized state

### Step 2: Create Context Provider Widget
- Implement `GlobalContextProvider` widget
- Handle initialization and context updates
- Ensure proper lifecycle management

### Step 3: Modify App Router
- Add `GlobalKey<NavigatorState>` to router configuration
- Export navigator key for use in provider

### Step 4: Update Main App
- Wrap app with `GlobalContextProvider`
- Pass navigator key to provider
- Test initialization flow

### Step 5: Register in Service Locator
- Add `GlobalContextService` to service locator
- Ensure singleton registration

### Step 6: Create Usage Examples
- Document how to use in BLoCs
- Document how to use in use cases
- Document how to use in services
- Provide examples for navigation
- Provide examples for localization

## Usage Examples

### In BLoC
```dart
class WeatherBloc extends Bloc<WeatherEvent, WeatherState> {
  final GetWeatherUseCase getWeather;
  final GlobalContextService contextService;

  WeatherBloc({
    required this.getWeather,
    required this.contextService,
  }) : super(WeatherInitial()) {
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
      
      // Show success message
      ScaffoldMessenger.of(contextService.context).showSnackBar(
        SnackBar(
          content: Text(contextService.localizations.weatherLoaded),
        ),
      );
    } catch (e) {
      emit(WeatherError(contextService.localizations.errorLoadingWeather));
      
      // Navigate to error page
      await contextService.navigateTo(AppRoutes.error);
    }
  }
}
```

### In Use Case
```dart
class GetWeatherUseCase {
  final WeatherRepository repository;
  final GlobalContextService contextService;

  GetWeatherUseCase(this.repository, this.contextService);

  Future<Weather> call(String city) async {
    try {
      return await repository.getWeather(city);
    } catch (e) {
      // Log error with localized message
      debugPrint(contextService.localizations.errorFetchingWeather(city));
      rethrow;
    }
  }
}
```

### In Service
```dart
class AuthService {
  final GlobalContextService contextService;

  AuthService(this.contextService);

  Future<void> logout() async {
    // Clear user data
    // Navigate to login
    await contextService.navigateTo(AppRoutes.login);
  }
}
```

## Benefits

1. **Clean Architecture Compliance**: No context dependencies in domain/data layers
2. **Type Safety**: Compile-time checking for navigation paths
3. **Centralized Management**: Single source of truth for context access
4. **Testability**: Easy to mock for unit tests
5. **Flexibility**: Can be used from anywhere in the app
6. **Error Handling**: Proper error states for uninitialized service

## Testing Considerations

### Unit Tests
- Mock `GlobalContextService` for testing BLoCs and use cases
- Test navigation calls without actual navigation
- Test localization access without context

### Integration Tests
- Test actual navigation flow
- Test context initialization
- Test localization updates

## Potential Issues & Solutions

### Issue 1: Context Not Available During App Startup
**Solution**: Initialize service in `GlobalContextProvider` after first frame

### Issue 2: Null Safety
**Solution**: Use late initialization with proper error messages

### Issue 3: Multiple Navigator Keys
**Solution**: Use single navigator key for entire app (go_router pattern)

### Issue 4: Memory Leaks
**Solution**: Proper disposal in provider widget

## Alternative Approaches Considered

### Approach 1: Using only GlobalKey
- **Pros**: Simple, lightweight
- **Cons**: No localization access, limited functionality
- **Decision**: Not sufficient for requirements

### Approach 2: InheritedWidget
- **Pros**: Flutter standard pattern
- **Cons**: Requires context to access, not suitable for non-widget classes
- **Decision**: Not suitable for use case

### Approach 3: Service Locator with Context
- **Pros**: Can access from anywhere, follows existing patterns
- **Cons**: Requires careful initialization
- **Decision**: Selected approach

## Dependencies

No new dependencies required. Uses existing:
- `flutter` (core)
- `go_router` (navigation)
- `flutter_localizations` (localization)
- `get_it` (service locator)

## Files to Create

1. `lib/core/context/global_context_service.dart`
2. `lib/core/context/global_context_provider.dart`

## Files to Modify

1. `lib/core/router/app_router.dart` - Add navigator key
2. `lib/main.dart` - Wrap with provider
3. `lib/di/service_locator.dart` - Register service

## Documentation

Add to `docs/architecture.md`:
- Global Context Service section
- Usage guidelines
- Best practices
- Testing guidelines

## Migration Path

1. Create new service and provider
2. Update main app to use provider
3. Gradually migrate existing code to use service
4. Remove old context passing patterns
5. Update tests

## Success Criteria

- [ ] Service can be accessed from anywhere in the app
- [ ] Navigation works from BLoCs, use cases, and services
- [ ] Localization strings can be accessed from anywhere
- [ ] No context passing required in constructors
- [ ] Proper error handling for uninitialized state
- [ ] All tests pass
- [ ] No memory leaks
- [ ] Clean Architecture principles maintained
