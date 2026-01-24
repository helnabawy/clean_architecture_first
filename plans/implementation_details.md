# Implementation Details - Flight Search & Booking History

## File Structure Overview

```
lib/
├── features/
│   ├── flight_search/
│   │   ├── data/
│   │   │   ├── datasources/
│   │   │   │   └── flight_search_remote_data_source.dart
│   │   │   ├── models/
│   │   │   │   ├── flight_search_params_model.dart
│   │   │   │   └── flight_result_model.dart
│   │   │   └── repositories/
│   │   │       └── flight_search_repository_impl.dart
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   ├── flight_search_params.dart
│   │   │   │   ├── flight_result.dart
│   │   │   │   └── travel_class.dart
│   │   │   ├── repositories/
│   │   │   │   └── flight_search_repository.dart
│   │   │   └── usecases/
│   │   │       └── search_flights_usecase.dart
│   │   └── presentation/
│   │       ├── bloc/
│   │       │   ├── flight_search_bloc.dart
│   │       │   ├── flight_search_event.dart
│   │       │   └── flight_search_state.dart
│   │       ├── pages/
│   │       │   └── flight_search_page.dart
│   │       └── widgets/
│   │           ├── departure_field.dart
│   │           ├── destination_field.dart
│   │           ├── date_time_picker.dart
│   │           ├── passenger_counter.dart
│   │           └── travel_class_selector.dart
│   ├── booking_history/
│   │   ├── data/
│   │   │   ├── datasources/
│   │   │   │   └── booking_remote_data_source.dart
│   │   │   ├── models/
│   │   │   │   ├── booking_model.dart
│   │   │   │   └── booking_retrieval_params_model.dart
│   │   │   └── repositories/
│   │   │       └── booking_repository_impl.dart
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   ├── booking.dart
│   │   │   │   └── booking_retrieval_params.dart
│   │   │   ├── repositories/
│   │   │   │   └── booking_repository.dart
│   │   │   └── usecases/
│   │   │       └── get_booking_history_usecase.dart
│   │   └── presentation/
│   │       ├── bloc/
│   │       │   ├── booking_history_bloc.dart
│   │       │   ├── booking_history_event.dart
│   │       │   └── booking_history_state.dart
│   │       ├── pages/
│   │       │   └── booking_history_page.dart
│   │       └── widgets/
│   │           ├── booking_reference_field.dart
│   │           ├── contact_field.dart
│   │           └── booking_list_item.dart
│   └── main_navigation/
│       ├── pages/
│       │   └── main_navigation_page.dart
│       └── widgets/
│           └── bottom_tab_bar.dart
└── core/
    └── validators/
        └── form_validators.dart
```

## Navigation Flow Diagram

```mermaid
graph TD
    A[App Launch] --> B[Onboarding]
    B --> C{Onboarding Complete?}
    C -->|No| B
    C -->|Yes| D[Main Navigation]
    
    D --> E[Flight Search Tab]
    D --> F[Booking History Tab]
    
    E --> G[Fill Search Form]
    G --> H{Valid?}
    H -->|No| E
    H -->|Yes| I[Search Flights]
    I --> J{Results Found?}
    J -->|Yes| K[Display Results]
    J -->|No| L[Show Empty State]
    
    F --> M[Enter Booking Reference]
    M --> N[Enter Email/Phone]
    N --> O{Valid?}
    O -->|No| F
    O -->|Yes| P[Retrieve Bookings]
    P --> Q{Bookings Found?}
    Q -->|Yes| R[Display Bookings]
    Q -->|No| S[Show Empty State]
    
    K --> E
    L --> E
    R --> F
    S --> F
```

## Core Components Implementation

### 1. Form Validators

```dart
// lib/core/validators/form_validators.dart
class FormValidators {
  static String? validateRequired(String? value, String fieldName) {
    if (value == null || value.isEmpty) {
      return '$fieldName is required';
    }
    return null;
  }

  static String? validateMinLength(String? value, int minLength, String fieldName) {
    if (value != null && value.length < minLength) {
      return '$fieldName must be at least $minLength characters';
    }
    return null;
  }

  static String? validateFutureDate(DateTime? date) {
    if (date == null) {
      return 'Date is required';
    }
    if (date.isBefore(DateTime.now())) {
      return 'Date must be in the future';
    }
    return null;
  }

  static String? validateEmail(String? value) {
    if (value == null || value.isEmpty) {
      return 'Email is required';
    }
    final emailRegex = RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$');
    if (!emailRegex.hasMatch(value)) {
      return 'Please enter a valid email';
    }
    return null;
  }

  static String? validatePhone(String? value) {
    if (value == null || value.isEmpty) {
      return 'Phone is required';
    }
    final phoneRegex = RegExp(r'^\+?[0-9]{10,15}$');
    if (!phoneRegex.hasMatch(value)) {
      return 'Please enter a valid phone number';
    }
    return null;
  }

  static String? validateEmailOrPhone(String? value) {
    if (value == null || value.isEmpty) {
      return 'Email or phone is required';
    }
    final emailError = validateEmail(value);
    final phoneError = validatePhone(value);
    if (emailError != null && phoneError != null) {
      return 'Please enter a valid email or phone number';
    }
    return null;
  }
}
```

### 2. Travel Class Enum

```dart
// lib/features/flight_search/domain/entities/travel_class.dart
enum TravelClass {
  economy,
  business,
  firstClass;

  String get displayName {
    switch (this) {
      case TravelClass.economy:
        return 'Economy';
      case TravelClass.business:
        return 'Business';
      case TravelClass.firstClass:
        return 'First Class';
    }
  }
}
```

### 3. Flight Search Params Entity

```dart
// lib/features/flight_search/domain/entities/flight_search_params.dart
class FlightSearchParams {
  final String departureLocation;
  final String destination;
  final DateTime departureDate;
  final DateTime? departureTime;
  final int passengerCount;
  final TravelClass travelClass;

  const FlightSearchParams({
    required this.departureLocation,
    required this.destination,
    required this.departureDate,
    this.departureTime,
    required this.passengerCount,
    required this.travelClass,
  });

  FlightSearchParams copyWith({
    String? departureLocation,
    String? destination,
    DateTime? departureDate,
    DateTime? departureTime,
    int? passengerCount,
    TravelClass? travelClass,
  }) {
    return FlightSearchParams(
      departureLocation: departureLocation ?? this.departureLocation,
      destination: destination ?? this.destination,
      departureDate: departureDate ?? this.departureDate,
      departureTime: departureTime ?? this.departureTime,
      passengerCount: passengerCount ?? this.passengerCount,
      travelClass: travelClass ?? this.travelClass,
    );
  }
}
```

### 4. Flight Result Entity

```dart
// lib/features/flight_search/domain/entities/flight_result.dart
class FlightResult {
  final String flightNumber;
  final String airline;
  final String departureLocation;
  final String destination;
  final DateTime departureTime;
  final DateTime arrivalTime;
  final double price;
  final TravelClass travelClass;
  final int availableSeats;

  const FlightResult({
    required this.flightNumber,
    required this.airline,
    required this.departureLocation,
    required this.destination,
    required this.departureTime,
    required this.arrivalTime,
    required this.price,
    required this.travelClass,
    required this.availableSeats,
  });
}
```

### 5. Booking Entity

```dart
// lib/features/booking_history/domain/entities/booking.dart
class Booking {
  final String bookingReference;
  final String flightNumber;
  final String airline;
  final String departureLocation;
  final String destination;
  final DateTime departureDate;
  final DateTime arrivalDate;
  final int passengerCount;
  final TravelClass travelClass;
  final double totalPrice;
  final BookingStatus status;

  const Booking({
    required this.bookingReference,
    required this.flightNumber,
    required this.airline,
    required this.departureLocation,
    required this.destination,
    required this.departureDate,
    required this.arrivalDate,
    required this.passengerCount,
    required this.travelClass,
    required this.totalPrice,
    required this.status,
  });
}

enum BookingStatus {
  confirmed,
  pending,
  cancelled,
  completed,
}
```

### 6. Flight Search BLoC Events

```dart
// lib/features/flight_search/presentation/bloc/flight_search_event.dart
abstract class FlightSearchEvent extends Equatable {
  const FlightSearchEvent();

  @override
  List<Object?> get props => [];
}

class UpdateDepartureLocation extends FlightSearchEvent {
  final String location;

  const UpdateDepartureLocation(this.location);

  @override
  List<Object?> get props => [location];
}

class UpdateDestination extends FlightSearchEvent {
  final String destination;

  const UpdateDestination(this.destination);

  @override
  List<Object?> get props => [destination];
}

class UpdateDepartureDate extends FlightSearchEvent {
  final DateTime date;

  const UpdateDepartureDate(this.date);

  @override
  List<Object?> get props => [date];
}

class UpdateDepartureTime extends FlightSearchEvent {
  final DateTime? time;

  const UpdateDepartureTime(this.time);

  @override
  List<Object?> get props => [time];
}

class UpdatePassengerCount extends FlightSearchEvent {
  final int count;

  const UpdatePassengerCount(this.count);

  @override
  List<Object?> get props => [count];
}

class UpdateTravelClass extends FlightSearchEvent {
  final TravelClass travelClass;

  const UpdateTravelClass(this.travelClass);

  @override
  List<Object?> get props => [travelClass];
}

class SearchFlights extends FlightSearchEvent {
  const SearchFlights();
}

class ResetSearch extends FlightSearchEvent {
  const ResetSearch();
}
```

### 7. Flight Search BLoC States

```dart
// lib/features/flight_search/presentation/bloc/flight_search_state.dart
abstract class FlightSearchState extends Equatable {
  const FlightSearchState();

  @override
  List<Object?> get props => [];
}

class FlightSearchInitial extends FlightSearchState {
  const FlightSearchInitial();
}

class FlightSearchLoading extends FlightSearchState {
  const FlightSearchLoading();
}

class FlightSearchLoaded extends FlightSearchState {
  final List<FlightResult> flights;

  const FlightSearchLoaded(this.flights);

  @override
  List<Object?> get props => [flights];
}

class FlightSearchError extends FlightSearchState {
  final String message;

  const FlightSearchError(this.message);

  @override
  List<Object?> get props => [message];
}

class FlightSearchFormState extends FlightSearchState {
  final String departureLocation;
  final String destination;
  final DateTime? departureDate;
  final DateTime? departureTime;
  final int passengerCount;
  final TravelClass travelClass;

  const FlightSearchFormState({
    this.departureLocation = '',
    this.destination = '',
    this.departureDate,
    this.departureTime,
    this.passengerCount = 1,
    this.travelClass = TravelClass.economy,
  });

  FlightSearchFormState copyWith({
    String? departureLocation,
    String? destination,
    DateTime? departureDate,
    DateTime? departureTime,
    int? passengerCount,
    TravelClass? travelClass,
  }) {
    return FlightSearchFormState(
      departureLocation: departureLocation ?? this.departureLocation,
      destination: destination ?? this.destination,
      departureDate: departureDate ?? this.departureDate,
      departureTime: departureTime ?? this.departureTime,
      passengerCount: passengerCount ?? this.passengerCount,
      travelClass: travelClass ?? this.travelClass,
    );
  }

  bool get isValid {
    return departureLocation.isNotEmpty &&
        destination.isNotEmpty &&
        departureDate != null &&
        passengerCount > 0;
  }

  @override
  List<Object?> get props => [
        departureLocation,
        destination,
        departureDate,
        departureTime,
        passengerCount,
        travelClass,
      ];
}
```

### 8. Main Navigation Page

```dart
// lib/features/main_navigation/pages/main_navigation_page.dart
class MainNavigationPage extends StatefulWidget {
  const MainNavigationPage({super.key});

  @override
  State<MainNavigationPage> createState() => _MainNavigationPageState();
}

class _MainNavigationPageState extends State<MainNavigationPage> {
  int _currentIndex = 0;

  final List<Widget> _pages = const [
    FlightSearchPage(),
    BookingHistoryPage(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: _pages,
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (index) {
          setState(() {
            _currentIndex = index;
          });
        },
        items: const [
          BottomNavigationBarItem(
            icon: Icon(Icons.flight_takeoff),
            label: 'Search',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.history),
            label: 'Bookings',
          ),
        ],
      ),
    );
  }
}
```

## Route Configuration Updates

```dart
// lib/core/router/route_names.dart - Add new routes
class AppRoutes {
  // ... existing routes
  
  // New routes
  static const String mainNavigation = '/main';
  static const String flightSearch = '/flight-search';
  static const String bookingHistory = '/booking-history';
}
```

```dart
// lib/core/router/app_router.dart - Add new routes
// Add to routes array:
GoRoute(
  path: AppRoutes.mainNavigation,
  name: AppRoutes.mainNavigation,
  builder: (context, state) {
    return const MainNavigationPage();
  },
),
```

## Service Locator Updates

```dart
// lib/di/service_locator.dart - Add new dependencies
// Flight Search
sl.registerLazySingleton<FlightSearchRemoteDataSource>(
  () => FlightSearchRemoteDataSourceImpl(sl()),
);
sl.registerLazySingleton<FlightSearchRepository>(
  () => FlightSearchRepositoryImpl(sl()),
);
sl.registerLazySingleton(() => SearchFlightsUseCase(sl()));
sl.registerFactory(() => FlightSearchBloc(searchFlights: sl()));

// Booking History
sl.registerLazySingleton<BookingRemoteDataSource>(
  () => BookingRemoteDataSourceImpl(sl()),
);
sl.registerLazySingleton<BookingRepository>(
  () => BookingRepositoryImpl(sl()),
);
sl.registerLazySingleton(() => GetBookingHistoryUseCase(sl()));
sl.registerFactory(() => BookingHistoryBloc(getBookingHistory: sl()));
```

## Internationalization Keys

Add to `lib/l10n/app_en.arb`:

```json
{
  "@@locale": "en",
  "flight_search_title": "Search Flights",
  "departure_location": "Departure Location",
  "destination": "Destination",
  "departure_date": "Departure Date",
  "departure_time": "Departure Time",
  "passengers": "Passengers",
  "travel_class": "Travel Class",
  "search_flights": "Search Flights",
  "economy": "Economy",
  "business": "Business",
  "first_class": "First Class",
  "booking_history_title": "Booking History",
  "booking_reference": "Booking Reference",
  "email_or_phone": "Email or Phone",
  "retrieve_bookings": "Retrieve Bookings",
  "no_bookings_found": "No bookings found",
  "validation_required": "This field is required",
  "validation_min_length": "Minimum {min} characters required",
  "validation_future_date": "Date must be in the future",
  "validation_email": "Please enter a valid email",
  "validation_phone": "Please enter a valid phone number",
  "error_loading_data": "Failed to load data",
  "retry": "Retry"
}
```

## Testing Strategy

### Unit Test Structure
```
test/features/
├── flight_search/
│   ├── domain/
│   │   ├── usecases/
│   │   │   └── search_flights_usecase_test.dart
│   │   └── entities/
│   │       └── flight_search_params_test.dart
│   └── data/
│       └── models/
│           └── flight_search_params_model_test.dart
└── booking_history/
    ├── domain/
    │   └── usecases/
    │       └── get_booking_history_usecase_test.dart
    └── data/
        └── models/
            └── booking_model_test.dart
```

### Widget Test Structure
```
test/features/
├── flight_search/
│   └── presentation/
│       ├── bloc/
│       │   └── flight_search_bloc_test.dart
│       ├── pages/
│       │   └── flight_search_page_test.dart
│       └── widgets/
│           ├── departure_field_test.dart
│           └── passenger_counter_test.dart
└── booking_history/
    └── presentation/
        ├── bloc/
        │   └── booking_history_bloc_test.dart
        ├── pages/
        │   └── booking_history_page_test.dart
        └── widgets/
            └── booking_reference_field_test.dart
```
