# Flight Search & Booking History Feature Plan

## Overview
Create a modern mobile application interface with bottom tab navigation featuring two distinct screens:
1. **Flight Search** - Comprehensive form for searching flights
2. **Booking History** - Retrieval form for accessing past reservations

## Architecture Diagram

```mermaid
graph TB
    subgraph "Presentation Layer"
        FP[FlightSearchPage]
        FB[FlightSearchBloc]
        BP[BookingHistoryPage]
        BB[BookingHistoryBloc]
        NB[NavigationWrapper]
    end
    
    subgraph "Domain Layer"
        FUC[SearchFlightsUseCase]
        BUC[GetBookingHistoryUseCase]
        FR[FlightRepository]
        BR[BookingRepository]
        FE[FlightSearchEntity]
        BE[BookingEntity]
    end
    
    subgraph "Data Layer"
        FDS[FlightRemoteDataSource]
        BDS[BookingRemoteDataSource]
        FRI[FlightRepositoryImpl]
        BRI[BookingRepositoryImpl]
        FM[FlightSearchModel]
        BM[BookingModel]
    end
    
    FP --> FB
    FB --> FUC
    BP --> BB
    BB --> BUC
    FUC --> FR
    BUC --> BR
    FR --> FRI
    BR --> BRI
    FRI --> FDS
    BRI --> BDS
    NB --> FP
    NB --> BP
```

## Feature Structure

### 1. Flight Search Feature

#### Domain Layer
```
lib/features/flight_search/domain/
├── entities/
│   ├── flight_search_params.dart
│   ├── flight_result.dart
│   └── travel_class.dart
├── repositories/
│   └── flight_search_repository.dart
└── usecases/
    └── search_flights_usecase.dart
```

#### Data Layer
```
lib/features/flight_search/data/
├── datasources/
│   └── flight_search_remote_data_source.dart
├── models/
│   ├── flight_search_params_model.dart
│   └── flight_result_model.dart
└── repositories/
    └── flight_search_repository_impl.dart
```

#### Presentation Layer
```
lib/features/flight_search/presentation/
├── bloc/
│   ├── flight_search_bloc.dart
│   ├── flight_search_event.dart
│   └── flight_search_state.dart
├── pages/
│   └── flight_search_page.dart
└── widgets/
    ├── departure_field.dart
    ├── destination_field.dart
    ├── date_time_picker.dart
    ├── passenger_counter.dart
    └── travel_class_selector.dart
```

### 2. Booking History Feature

#### Domain Layer
```
lib/features/booking_history/domain/
├── entities/
│   ├── booking.dart
│   └── booking_retrieval_params.dart
├── repositories/
│   └── booking_repository.dart
└── usecases/
    └── get_booking_history_usecase.dart
```

#### Data Layer
```
lib/features/booking_history/data/
├── datasources/
│   └── booking_remote_data_source.dart
├── models/
│   ├── booking_model.dart
│   └── booking_retrieval_params_model.dart
└── repositories/
    └── booking_repository_impl.dart
```

#### Presentation Layer
```
lib/features/booking_history/presentation/
├── bloc/
│   ├── booking_history_bloc.dart
│   ├── booking_history_event.dart
│   └── booking_history_state.dart
├── pages/
│   └── booking_history_page.dart
└── widgets/
    ├── booking_reference_field.dart
    ├── contact_field.dart
    └── booking_list_item.dart
```

### 3. Main Navigation

```
lib/features/main_navigation/
├── pages/
│   └── main_navigation_page.dart
└── widgets/
    └── bottom_tab_bar.dart
```

## Data Models

### Flight Search Parameters
```dart
class FlightSearchParams {
  final String departureLocation;
  final String destination;
  final DateTime departureDate;
  final DateTime? departureTime;
  final int passengerCount;
  final TravelClass travelClass;
}

enum TravelClass {
  economy,
  business,
  firstClass,
}
```

### Booking Retrieval Parameters
```dart
class BookingRetrievalParams {
  final String bookingReference;
  final String emailOrPhone;
}
```

## UI Components

### Flight Search Form Fields
1. **Departure Location** - Text input with location icon
2. **Destination** - Text input with airplane icon
3. **Departure Date** - Date picker widget
4. **Departure Time** - Time picker widget (optional)
5. **Passenger Count** - Counter widget (+/- buttons)
6. **Travel Class** - Dropdown or segmented control

### Booking History Form Fields
1. **Booking Reference** - Text input (e.g., "ABC123")
2. **Email or Phone** - Text input with validation

## State Management (BLoC)

### Flight Search BLoC States
- `FlightSearchInitial`
- `FlightSearchLoading`
- `FlightSearchLoaded` (with results)
- `FlightSearchError`

### Booking History BLoC States
- `BookingHistoryInitial`
- `BookingHistoryLoading`
- `BookingHistoryLoaded` (with bookings)
- `BookingHistoryError`

## Navigation Flow

```mermaid
sequenceDiagram
    participant U as User
    participant N as NavigationWrapper
    participant FS as FlightSearchPage
    participant BH as BookingHistoryPage
    
    U->>N: Launch App
    N->>FS: Show Flight Search (Tab 1)
    
    U->>FS: Fill search form
    FS->>FS: Validate inputs
    FS->>FS: Search flights
    
    U->>N: Switch to Tab 2
    N->>BH: Show Booking History
    
    U->>BH: Enter booking reference
    BH->>BH: Retrieve bookings
```

## Form Validation Rules

### Flight Search
- Departure and destination: Required, min 3 characters
- Departure date: Must be future date
- Passenger count: 1-10 passengers
- Travel class: Required selection

### Booking History
- Booking reference: Required, alphanumeric format
- Email/Phone: Required, valid email OR phone format

## Internationalization Keys

```dart
// Flight Search
'flight_search_title'
'departure_location'
'destination'
'departure_date'
'departure_time'
'passengers'
'travel_class'
'search_flights'
'economy'
'business'
'first_class'

// Booking History
'booking_history_title'
'booking_reference'
'email_or_phone'
'retrieve_bookings'
'no_bookings_found'

// Common
'validation_required'
'validation_min_length'
'validation_future_date'
'validation_email'
'validation_phone'
'error_loading_data'
'retry'
```

## Implementation Steps

### Phase 1: Domain Layer
1. Create entities for flight search and booking history
2. Define repository interfaces
3. Create use cases

### Phase 2: Data Layer
1. Create data models with JSON serialization
2. Implement remote data sources
3. Implement repository implementations

### Phase 3: Presentation Layer
1. Create BLoC classes (events, states, bloc)
2. Build form widgets
3. Create page widgets

### Phase 4: Navigation
1. Create main navigation wrapper with bottom tab bar
2. Configure routes
3. Update app router

### Phase 5: Integration
1. Register dependencies in service locator
2. Add internationalization keys
3. Connect navigation to app entry point

## Testing Strategy

### Unit Tests
- Use case logic
- Repository implementations
- Form validation functions
- Model serialization/deserialization

### Widget Tests
- Form field rendering
- Button interactions
- State changes
- Tab navigation

### Integration Tests
- Complete flight search flow
- Complete booking retrieval flow
- Navigation between tabs

## Dependencies

Required packages (already in pubspec.yaml):
- `flutter_bloc` - State management
- `go_router` - Navigation
- `freezed` - Immutable models
- `equatable` - Value equality

Additional packages to consider:
- `intl` - Date/time formatting
- `flutter_form_builder` - Form validation (optional)
- `table_calendar` - Date picker (optional)

## Design Guidelines

### Color Scheme
- Primary: Deep Purple (existing theme)
- Secondary: Teal/Accent
- Error: Red
- Success: Green

### Typography
- Headlines: Large, bold
- Labels: Medium, regular
- Hints: Small, grey

### Spacing
- Standard: 16px
- Small: 8px
- Large: 24px

### Border Radius
- Cards: 12px
- Buttons: 8px
- Input fields: 8px
