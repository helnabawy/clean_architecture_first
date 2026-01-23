# Weather BLoC Refactoring Plan

## Current Phase: 2 - DEVELOPMENT

## Overview
Refactor the weather feature's BLoC to match the onboarding feature's structure by splitting `weather_bloc.dart` into three separate files for better architectural consistency and maintainability.

## Current State
The weather feature currently has all BLoC components in a single file:
- `lib/features/weather/presentation/bloc/weather_bloc.dart` (59 lines)
  - Contains: `WeatherEvent`, `FetchWeather`, `WeatherState`, `WeatherInitial`, `WeatherLoading`, `WeatherLoaded`, `WeatherError`, `WeatherBloc`

## Target State
Match the onboarding feature's structure:
- `lib/features/weather/presentation/bloc/weather_event.dart` - Event classes
- `lib/features/weather/presentation/bloc/weather_state.dart` - State classes
- `lib/features/weather/presentation/bloc/weather_bloc.dart` - Bloc logic only

## Implementation Steps

### Step 1: Create weather_event.dart
Extract event-related classes from the existing file:
- `WeatherEvent` (abstract base class)
- `FetchWeather` (concrete event with cityName property)

### Step 2: Create weather_state.dart
Extract state-related classes from the existing file:
- `WeatherState` (abstract base class)
- `WeatherInitial` (initial state)
- `WeatherLoading` (loading state)
- `WeatherLoaded` (loaded state with weather property)
- `WeatherError` (error state with message property)

### Step 3: Update weather_bloc.dart
Refactor to only contain:
- `WeatherBloc` class with event handlers
- Import the newly created event and state files

### Step 4: Verify Imports
Ensure all files that import from the weather BLoC still work correctly:
- `lib/features/weather/presentation/pages/weather_page.dart`

## Architecture Diagram

```mermaid
graph TD
    A[weather_event.dart] --> D[weather_bloc.dart]
    B[weather_state.dart] --> D[weather_bloc.dart]
    C[get_weather.dart] --> D[weather_bloc.dart]
    D --> E[weather_page.dart]
```

## Benefits
1. **Consistency**: Matches the onboarding feature's structure
2. **Maintainability**: Easier to locate and modify specific components
3. **Single Responsibility**: Each file has one clear purpose
4. **Testability**: Easier to mock and test individual components

## Dependencies
- `equatable` package (already in use)
- `flutter_bloc` package (already in use)

## Files to Modify
1. Create: `lib/features/weather/presentation/bloc/weather_event.dart`
2. Create: `lib/features/weather/presentation/bloc/weather_state.dart`
3. Modify: `lib/features/weather/presentation/bloc/weather_bloc.dart`

## Files to Verify
1. `lib/features/weather/presentation/pages/weather_page.dart` (verify imports)
