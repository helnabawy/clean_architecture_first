import 'package:dartz/dartz.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:wt_mobile/core/network/failure.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/flight_result.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/flight_search_params.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/travel_class.dart';
import 'package:wt_mobile/features/flight_search/domain/usecases/search_flights_usecase.dart';
import 'package:wt_mobile/features/flight_search/presentation/bloc/flight_search_bloc.dart';
import 'package:wt_mobile/features/flight_search/presentation/bloc/flight_search_event.dart';
import 'package:wt_mobile/features/flight_search/presentation/bloc/flight_search_state.dart';

class MockSearchFlightsUseCase extends Mock implements SearchFlightsUseCase {}

class FakeFlightSearchParams extends Fake implements FlightSearchParams {}

void main() {
  late FlightSearchBloc bloc;
  late MockSearchFlightsUseCase mockSearchFlights;

  setUpAll(() {
    registerFallbackValue(FakeFlightSearchParams());
  });

  setUp(() {
    mockSearchFlights = MockSearchFlightsUseCase();
    bloc = FlightSearchBloc(mockSearchFlights);
  });

  tearDown(() {
    bloc.close();
  });

  group('FlightSearchBloc', () {
    final tDepartureDate = DateTime(2024, 6, 15);
    final tDepartureTime = DateTime(2024, 6, 15, 10, 30);

    final tFlights = [
      FlightResult(
        flightNumber: 'BA123',
        airline: 'British Airways',
        departureLocation: 'Cairo',
        destination: 'London',
        departureTime: tDepartureTime,
        arrivalTime: tDepartureTime.add(const Duration(hours: 5)),
        price: 500.0,
        travelClass: TravelClass.economy,
        availableSeats: 50,
      ),
      FlightResult(
        flightNumber: 'MS456',
        airline: 'EgyptAir',
        departureLocation: 'Cairo',
        destination: 'London',
        departureTime: tDepartureTime.add(const Duration(hours: 2)),
        arrivalTime: tDepartureTime.add(const Duration(hours: 7)),
        price: 450.0,
        travelClass: TravelClass.economy,
        availableSeats: 30,
      ),
    ];

    test('initial state should be FlightSearchFormState', () {
      // assert
      expect(bloc.state, isA<FlightSearchFormState>());
      final formState = bloc.state as FlightSearchFormState;
      expect(formState.departureLocation, '');
      expect(formState.destination, '');
      expect(formState.departureDate, isNull);
      expect(formState.passengerCount, 1);
      expect(formState.travelClass, TravelClass.economy);
    });

    group('UpdateDepartureLocation', () {
      test('should update departure location when event is added', () async {
        // act
        bloc.add(const UpdateDepartureLocation('Cairo'));

        // assert - wait for state change
        await expectLater(
          bloc.stream,
          emits(isA<FlightSearchFormState>().having((s) => s.departureLocation, 'departureLocation', 'Cairo')),
        );
      });
    });

    group('UpdateDestination', () {
      test('should update destination when event is added', () async {
        // act
        bloc.add(const UpdateDestination('London'));

        // assert - wait for state change
        await expectLater(
          bloc.stream,
          emits(isA<FlightSearchFormState>().having((s) => s.destination, 'destination', 'London')),
        );
      });
    });

    group('UpdateDepartureDate', () {
      test('should update departure date when event is added', () async {
        // act
        bloc.add(UpdateDepartureDate(tDepartureDate));

        // assert - wait for state change
        await expectLater(
          bloc.stream,
          emits(isA<FlightSearchFormState>().having((s) => s.departureDate, 'departureDate', tDepartureDate)),
        );
      });
    });

    group('UpdateDepartureTime', () {
      test('should update departure time when event is added', () async {
        // act
        bloc.add(UpdateDepartureTime(tDepartureTime));

        // assert - wait for state change
        await expectLater(
          bloc.stream,
          emits(isA<FlightSearchFormState>().having((s) => s.departureTime, 'departureTime', tDepartureTime)),
        );
      });
    });

    group('UpdatePassengerCount', () {
      test('should update passenger count when event is added', () async {
        // act
        bloc.add(const UpdatePassengerCount(3));

        // assert - wait for state change
        await expectLater(
          bloc.stream,
          emits(isA<FlightSearchFormState>().having((s) => s.passengerCount, 'passengerCount', 3)),
        );
      });
    });

    group('UpdateTravelClass', () {
      test('should update travel class when event is added', () async {
        // act
        bloc.add(const UpdateTravelClass(TravelClass.business));

        // assert - wait for state change
        await expectLater(
          bloc.stream,
          emits(isA<FlightSearchFormState>().having((s) => s.travelClass, 'travelClass', TravelClass.business)),
        );
      });
    });

    group('SearchFlights', () {
      test('should emit loading state when SearchFlights event is added with valid form', () async {
        // arrange
        when(() => mockSearchFlights(any())).thenAnswer((_) async => Right(tFlights));

        // act
        bloc.add(const UpdateDepartureLocation('Cairo'));
        bloc.add(const UpdateDestination('London'));
        bloc.add(UpdateDepartureDate(tDepartureDate));
        bloc.add(const SearchFlights());

        // assert
        final states = <FlightSearchState>[];
        final subscription = bloc.stream.listen(states.add);
        await Future.delayed(const Duration(milliseconds: 500));
        await subscription.cancel();

        expect(states, contains(isA<FlightSearchLoading>()));
        verify(() => mockSearchFlights(any())).called(1);
      });

      test('should emit error state when form is invalid on SearchFlights', () async {
        // act
        bloc.add(const SearchFlights());

        // assert
        final states = <FlightSearchState>[];
        final subscription = bloc.stream.listen(states.add);
        await Future.delayed(const Duration(milliseconds: 100));
        await subscription.cancel();

        expect(states, contains(isA<FlightSearchError>()));
        verifyNever(() => mockSearchFlights(any()));
      });

      test('should emit loaded state when flights are retrieved successfully', () async {
        // arrange
        when(() => mockSearchFlights(any())).thenAnswer((_) async => Right(tFlights));

        // act
        bloc.add(const UpdateDepartureLocation('Cairo'));
        bloc.add(const UpdateDestination('London'));
        bloc.add(UpdateDepartureDate(tDepartureDate));
        bloc.add(const SearchFlights());

        // assert
        final states = <FlightSearchState>[];
        final subscription = bloc.stream.listen(states.add);
        await Future.delayed(const Duration(milliseconds: 500));
        await subscription.cancel();

        expect(states, contains(isA<FlightSearchLoaded>()));
      });

      test('should emit error state when use case returns failure', () async {
        // arrange
        const tFailure = ServerFailure('Failed to search flights', 500);
        when(() => mockSearchFlights(any())).thenAnswer((_) async => const Left(tFailure));

        // act
        bloc.add(const UpdateDepartureLocation('Cairo'));
        bloc.add(const UpdateDestination('London'));
        bloc.add(UpdateDepartureDate(tDepartureDate));
        bloc.add(const SearchFlights());

        // assert
        final states = <FlightSearchState>[];
        final subscription = bloc.stream.listen(states.add);
        await Future.delayed(const Duration(milliseconds: 500));
        await subscription.cancel();

        expect(states, contains(isA<FlightSearchError>()));
      });

      test('should emit error state when use case throws exception', () async {
        // arrange
        when(() => mockSearchFlights(any())).thenThrow(Exception('Unexpected error'));

        // act
        bloc.add(const UpdateDepartureLocation('Cairo'));
        bloc.add(const UpdateDestination('London'));
        bloc.add(UpdateDepartureDate(tDepartureDate));
        bloc.add(const SearchFlights());

        // assert
        final states = <FlightSearchState>[];
        final subscription = bloc.stream.listen(states.add);
        await Future.delayed(const Duration(milliseconds: 500));
        await subscription.cancel();

        expect(states, contains(isA<FlightSearchError>()));
      });

      test('should call use case with correct parameters', () async {
        // arrange
        when(() => mockSearchFlights(any())).thenAnswer((_) async => Right(tFlights));

        // act
        bloc.add(const UpdateDepartureLocation('Cairo'));
        bloc.add(const UpdateDestination('London'));
        bloc.add(UpdateDepartureDate(tDepartureDate));
        bloc.add(UpdateDepartureTime(tDepartureTime));
        bloc.add(const UpdatePassengerCount(2));
        bloc.add(const UpdateTravelClass(TravelClass.business));
        bloc.add(const SearchFlights());

        // assert
        await Future.delayed(const Duration(milliseconds: 500));
        final captured = verify(() => mockSearchFlights(captureAny())).captured;
        expect(captured.length, 1);
        final params = captured.first as FlightSearchParams;
        expect(params.departureLocation, 'Cairo');
        expect(params.destination, 'London');
        expect(params.departureDate, tDepartureDate);
        expect(params.departureTime, tDepartureTime);
        expect(params.passengerCount, 2);
        expect(params.travelClass, TravelClass.business);
      });

      test('should handle empty flights list', () async {
        // arrange
        when(() => mockSearchFlights(any())).thenAnswer((_) async => const Right(<FlightResult>[]));

        // act
        bloc.add(const UpdateDepartureLocation('Cairo'));
        bloc.add(const UpdateDestination('London'));
        bloc.add(UpdateDepartureDate(tDepartureDate));
        bloc.add(const SearchFlights());

        // assert
        final states = <FlightSearchState>[];
        final subscription = bloc.stream.listen(states.add);
        await Future.delayed(const Duration(milliseconds: 500));
        await subscription.cancel();

        expect(states, contains(isA<FlightSearchLoaded>()));
      });

      test('should handle NetworkFailure', () async {
        // arrange
        const tFailure = NetworkFailure('No internet connection');
        when(() => mockSearchFlights(any())).thenAnswer((_) async => const Left(tFailure));

        // act
        bloc.add(const UpdateDepartureLocation('Cairo'));
        bloc.add(const UpdateDestination('London'));
        bloc.add(UpdateDepartureDate(tDepartureDate));
        bloc.add(const SearchFlights());

        // assert
        final states = <FlightSearchState>[];
        final subscription = bloc.stream.listen(states.add);
        await Future.delayed(const Duration(milliseconds: 500));
        await subscription.cancel();

        expect(states, contains(isA<FlightSearchError>()));
      });
    });

    group('ResetSearch', () {
      test('should reset form when ResetSearch event is added', () async {
        // act
        bloc.add(const UpdateDepartureLocation('Cairo'));
        bloc.add(const UpdateDestination('London'));
        bloc.add(const ResetSearch());

        // assert - wait for final reset state
        await Future.delayed(const Duration(milliseconds: 100));
        final formState = bloc.state as FlightSearchFormState;
        expect(formState.departureLocation, '');
        expect(formState.destination, '');
      });
    });

    group('Form Validation', () {
      test('should return false for isValid when departure location is empty', () async {
        // act
        bloc.add(const UpdateDestination('London'));
        bloc.add(UpdateDepartureDate(tDepartureDate));

        // assert
        await Future.delayed(const Duration(milliseconds: 100));
        final formState = bloc.state as FlightSearchFormState;
        expect(formState.isValid, isFalse);
      });

      test('should return false for isValid when destination is empty', () async {
        // act
        bloc.add(const UpdateDepartureLocation('Cairo'));
        bloc.add(UpdateDepartureDate(tDepartureDate));

        // assert
        await Future.delayed(const Duration(milliseconds: 100));
        final formState = bloc.state as FlightSearchFormState;
        expect(formState.isValid, isFalse);
      });

      test('should return false for isValid when departure date is null', () async {
        // act
        bloc.add(const UpdateDepartureLocation('Cairo'));
        bloc.add(const UpdateDestination('London'));

        // assert
        await Future.delayed(const Duration(milliseconds: 100));
        final formState = bloc.state as FlightSearchFormState;
        expect(formState.isValid, isFalse);
      });

      test('should return true for isValid when all required fields are filled', () async {
        // act
        bloc.add(const UpdateDepartureLocation('Cairo'));
        bloc.add(const UpdateDestination('London'));
        bloc.add(UpdateDepartureDate(tDepartureDate));

        // assert
        await Future.delayed(const Duration(milliseconds: 100));
        final formState = bloc.state as FlightSearchFormState;
        expect(formState.isValid, isTrue);
      });
    });
  });
}
